# Assemble a film from captured shots (scanvid/shots/*.mp4): captions burned in with ffmpeg drawtext, segments concatenated.
#   python3 -I assemble.py <film.json>
# film.json: {"out": "...mp4", "crf": 20, "segs": [ {"type": "title", "secs": 2, "lines": [...]},
#   {"type": "full", "shot": "name", "cap": "text" | [[t0, t1, "text"], ...]},
#   {"type": "pair", "left": "name", "right": "name", "ll": "label", "rl": "label", "cap": ...},
#   {"type": "phone", "shot": "name", "cap": ..., "side": ["line", ...]} ]}
import json, os, subprocess, sys, math
SV = os.path.dirname(os.path.abspath(__file__)); SH = os.path.join(SV, 'shots'); TX = os.path.join(SV, 'txt'); os.makedirs(TX, exist_ok=True)
FB = '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'; FR = '/usr/share/fonts/opentype/inter/Inter-Medium.otf'
spec = json.load(open(sys.argv[1])); CRF = str(spec.get('crf', 20)); work = os.path.join(SV, 'segs-' + os.path.splitext(os.path.basename(spec['out']))[0]); os.makedirs(work, exist_ok=True)
n_txt = [0]
def tfile(s):
    n_txt[0] += 1; p = os.path.join(TX, f"{os.path.basename(work)}-{n_txt[0]}.txt"); open(p, 'w').write(s); return p
def dt(text, x, y, size, font=FB, color='white', extra=''):
    return f"drawtext=fontfile={font}:textfile={tfile(text)}:x={x}:y={y}:fontsize={size}:fontcolor={color}{extra}"
def caption(cap, ybar=984, h=96):
    f = [f"drawbox=x=0:y={ybar}:w=iw:h={h}:color=0x0b0e12@0.95:t=fill"]
    items = [[0, 1e9, cap]] if isinstance(cap, str) else cap
    for t0, t1, s in items:
        f.append(dt(s, 44, f"{ybar}+({h}-th)/2", 38, extra=f":enable='between(t,{t0},{t1})'"))
    return f
def dur(path):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]).decode().strip())
enc = ['-c:v', 'libx264', '-preset', 'medium', '-crf', CRF, '-pix_fmt', 'yuv420p', '-r', '30', '-profile:v', 'high', '-movflags', '+faststart', '-an']
segs = []
for i, S in enumerate(spec['segs']):
    o = os.path.join(work, f"seg{i:02d}.mp4"); T = S['type']
    if T == 'title':
        L = S['lines']; f = ["format=yuv420p"]
        f.append(dt(L[0], '(w-tw)/2', '(h/2)-110', 64))
        for j, s in enumerate(L[1:]): f.append(dt(s, '(w-tw)/2', f"(h/2)+{10 + j*52}", 34, font=FR, color='0xb8c6d0'))
        cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', f"color=c=0x12161b:s=1920x1080:r=30:d={S['secs']}", '-vf', ','.join(f)] + enc + [o]
    elif T == 'full':
        f = ([f"crop=iw/{S['zoom']}:ih/{S['zoom']}:(iw-iw/{S['zoom']})/2:(ih-ih/{S['zoom']})/2-{S.get('zy', 0)},scale=1920:1080:flags=lanczos"] if S.get('zoom') else []) + caption(S['cap'])
        if S.get('call'):   # where to look: a small label just above the scanner for the first 3 s (the scanner sits at the frame's centre)
            cx, cy = S.get('cxy', [960, 540])
            below = S.get('below')   # (ground forces and fleets: the label under the counter, pointing up at its dot)
            f.append(dt(('\u25B2 ' + S['call']) if below else (S['call'] + ' \u25BC'), f"{cx}-tw/2", f"{cy}+{below}" if below else f"{cy}-th-{S.get('lift', 46)}", 30, font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', color='0xffe680',
                        extra=":box=1:boxcolor=0x0b0e12@0.7:boxborderw=8:enable='lt(t,3)'"))
        cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(SH, S['shot'] + '.mp4'), '-vf', ','.join(f)] + enc + [o]
    elif T == 'pair':
        lab = lambda s, x: dt(s, x, 18, 34, extra=":box=1:boxcolor=0x0b0e12@0.78:boxborderw=12")
        f = [f"[0:v]pad=1920:1080:0:0:color=0x12161b[a]", "[a][1:v]overlay=960:0[b]", "[b]drawbox=x=958:y=0:w=4:h=984:color=0xffffff@0.85:t=fill," + ','.join([lab(S['ll'], 30), lab(S['rl'], 990)] + caption(S['cap']))]
        cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(SH, S['left'] + '.mp4'), '-i', os.path.join(SH, S['right'] + '.mp4'), '-filter_complex', ';'.join(f), '-shortest'] + enc + [o]
    elif T == 'phone':
        side = S.get('side', []); f = ["pad=1920:1080:(1920-iw)/2:0:color=0x12161b"]
        for j, s in enumerate(side): f.append(dt(s, 60, 120 + j*50, 32, font=FR, color='0xc8d4dc'))
        for text, x, y in S.get('calls', []):   # labels just below a scanner's dot (the counter plate is above it), first 3.5 s
            f.append(dt('\u25B2 ' + text, f"{x}-12", f"{y}+22", 26, font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', color='0xffe680',
                        extra=":box=1:boxcolor=0x0b0e12@0.7:boxborderw=6:enable='lt(t,3.5)'"))
        f += caption(S['cap'])
        cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(SH, S['shot'] + '.mp4'), '-vf', ','.join(f)] + enc + [o]
    elif T == 'phone2':   # left: the phone's whole map area as on the phone; right: a part of it enlarged from the phone's own (3x) pixels
        I = S['inset']; LW, LH = 758, 990; k = LW/S['nat'][0]; RW = 1920 - 60 - LW - 50 - 50; RX = 60 + LW + 50
        rx, ry, rw, rh = round(I[0]*k), round(I[1]*k), round(I[2]*k), round(I[3]*k)
        f = [f"[0:v]split[a][b]", f"[b]crop={I[2]}:{I[3]}:{I[0]}:{I[1]},scale={RW}:-2:flags=lanczos[r]",
             f"[a]scale={LW}:{LH}:flags=lanczos,pad=1920:1080:60:0:color=0x12161b,drawbox=x={60 + rx}:y={ry}:w={rw}:h={rh}:color=0xffe680@0.95:t=3[l]",
             f"[l][r]overlay={RX}:{S.get('ry', 70)}," + ','.join([dt(S['lt'], 60 + 14, 14, 26, extra=":box=1:boxcolor=0x0b0e12@0.78:boxborderw=8"),
                 dt(S['rt'], RX, 18, 30, font=FB, color='0xffe680')] + [dt(t, f"{RX}+{x}", f"{S.get('ry', 70)}+{y}", 28, font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', color='0xffe680', extra=":box=1:boxcolor=0x0b0e12@0.7:boxborderw=6:enable='lt(t," + str(S.get('rcall_t', 4)) + ")'") for t, x, y in S.get('rcalls', [])] + caption(S['cap']))]
        cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(SH, S['shot'] + '.mp4'), '-filter_complex', ';'.join(f)] + enc + [o]
    subprocess.check_call(cmd); segs.append(o); print(i, T, round(dur(o), 2), 's', flush=True)
lst = os.path.join(work, 'list.txt'); open(lst, 'w').write(''.join(f"file '{s}'\n" for s in segs))
subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', '-movflags', '+faststart', spec['out']])
# timeline
t = 0; tl = []
for S, s in zip(spec['segs'], segs):
    d = dur(s); c = S.get('cap') or S.get('lines', [''])[0]; c = c if isinstance(c, str) else ' / '.join(x[2] for x in c)
    tl.append(f"{t:6.2f}-{t + d:6.2f}  {c}"); t += d
open(spec['out'] + '.timeline.txt', 'w').write('\n'.join(tl) + '\n'); print('\n'.join(tl))
D = dur(spec['out']); print('film', spec['out'], round(D, 2), 's', os.path.getsize(spec['out']), 'bytes')
# contact sheet: one frame every 2 s, 4 across, time stamped
n = math.ceil(D/2); rows = math.ceil(n/4); sheet = os.path.splitext(spec['out'])[0] + '-sheet.jpg'
subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-i', spec['out'], '-vf',
  f"fps=1/2,scale=480:-1,drawtext=fontfile={FB}:text='%{{pts\\:hms}}':x=w-tw-8:y=h-th-30:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=4,tile=4x{rows}:padding=4:margin=4:color=0x12161b",
  '-frames:v', '1', '-q:v', '3', sheet])
print('sheet', sheet)
