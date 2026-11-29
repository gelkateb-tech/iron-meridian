# The game-hour dimming (a whole-map dim for 1-3 frames at a game-hour tick, seen in master and patrol-loop alike, see notes): find it in a
# shot (luma drop > 4 that comes back within 4 frames) and repeat the frame before it over those frames. Writes <shot>-df.mp4, prints what it did.
#   python3 -I deflash.py <shot name> ...
import subprocess, sys, os
SH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shots')
for nm in sys.argv[1:]:
    src = os.path.join(SH, nm + '.mp4'); dst = os.path.join(SH, nm + '-df.mp4')
    out = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', src, '-vf', 'signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-', '-f', 'null', '-'], capture_output=True, text=True).stdout
    Y = [float(l.split('=')[1]) for l in out.splitlines() if 'YAVG' in l]; runs = []; i = 1
    while i < len(Y):
        if Y[i - 1] - Y[i] > 4:
            j = next((j for j in range(i + 1, min(i + 5, len(Y))) if abs(Y[j] - Y[i - 1]) < 2.5), None)
            if j: runs.append((i, j - 1)); i = j; continue
        i += 1
    if not runs: print(nm, 'clean'); continue
    f = '[0:v]split=2[a][b];[a]' + ''.join(f"[b{k}]" if False else '' for k in range(0)) 
    chain, n = '[0:v]split=%d' % (len(runs) + 1) + ''.join(f'[s{k}]' for k in range(len(runs) + 1)) + ';', '[s0]'
    for k, (a, b) in enumerate(runs):
        chain += f"{n}[s{k + 1}]freezeframes=first={a}:last={b}:replace={a - 1}[o{k}];"; n = f'[o{k}]'
    chain = chain.rstrip(';')
    subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-filter_complex', chain, '-map', n, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', '-r', '30', dst])
    print(nm, 'frames repeated over the dim:', runs)
