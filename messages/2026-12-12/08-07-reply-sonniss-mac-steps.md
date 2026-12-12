# Reply to the owner, 12 Dec 2026 08:07 UTC (main session): city fixes live; the Sonniss steps below (also docs/SONNISS-MAC-STEPS.md)

# Sonniss sounds: the steps on the owner's Mac (12 December)

What they are for: the three warhead booms (conventional, chemical, nuclear) in the game, plus the trailer sounds (booms, launches, a bass
hit, tension beds). The licence lets us use them commercially without credit, but not republish them unchanged and not use them to train AI.
So the raw files go ONLY into a **private** repository. The public game repository gets only our own trimmed and mixed game sounds.

## 1. Download and unzip (about 30 minutes, mostly waiting)

1. On the Sonniss GDC 2026 bundle page, download every part into **Downloads**. It is large (tens of GB), so check the Mac's free space
   first (Apple menu > About This Mac > More Info > Storage).
2. Double-click each zip in Finder so it unpacks next to itself, inside Downloads.

## 2. Collect the candidates with one paste (2 minutes)

Open **Terminal** (Cmd+Space, type Terminal, Return), paste the whole block below, and press Return. It reads only your Downloads folder and
copies the matching sound files (under 25 MB each, at most 25 per group) into a new folder **IM-sfx** on your Desktop. It changes and deletes
nothing. It also writes a full list of every match per group (the `*-all.txt` files), so that I can ask for a specific file later.

```bash
SRC="$HOME/Downloads"; OUT="$HOME/Desktop/IM-sfx"; mkdir -p "$OUT"
pick() { g="$1"; shift; mkdir -p "$OUT/$g"; : > "$OUT/$g-all.txt"; for w in "$@"; do find "$SRC" -type f \( -iname "*.wav" -o -iname "*.aif" -o -iname "*.aiff" -o -iname "*.flac" \) -iname "*$w*" -size +40k -size -25M 2>/dev/null >> "$OUT/$g-all.txt"; done; sort -u -o "$OUT/$g-all.txt" "$OUT/$g-all.txt"; awk 'BEGIN{srand(7)}{print rand()"\t"$0}' "$OUT/$g-all.txt" | sort -n | cut -f2- | head -25 | while IFS= read -r f; do cp -n "$f" "$OUT/$g/"; done; echo "$g: $(wc -l < "$OUT/$g-all.txt") found, $(ls "$OUT/$g" | wc -l) copied"; }
pick boom-conventional EXPLReal EXPLDsgn explosion blast detonation "missile impact" artillery
pick boom-chemical AIRBrst AIRHiss "gas release" canister "smoke grenade" aerosol valve
pick boom-nuclear "huge explosion" massive "distant explosion" "sub boom" shockwave nuclear atomic
pick launch "missile launch" "rocket launch" launch "rocket" "whoosh" "flyby" "jet pass"
pick bass-hit "sub drop" subdrop braam "cinematic impact" "low impact" "bass hit" "trailer hit"
pick tension riser drone "tension" "dark ambience" "rumble" "war ambience" "alarm" "siren"
open "$OUT"
```

When it finishes, it prints one line per group (for example `boom-nuclear: 64 found, 25 copied`) and opens the IM-sfx folder. If a group
says `0 found`, that is fine: send what there is.

## 3. Hand them over through a private GitHub repository (10 minutes)

1. On github.com: the **+** at the top right > **New repository**. Name it `iron-meridian-sfx-raw`, choose **Private**, and tick
   **Add a README file**. Then click **Create repository**.
2. Let Claude reach it. Go to github.com/settings/installations > **Claude** > **Configure** > Repository access. Either add
   `iron-meridian-sfx-raw`, or leave it on All repositories. Save.
3. In the new repository: **Add file** > **Upload files**. Drag in the six group folders from IM-sfx plus the six `*-all.txt` files
   (GitHub takes up to 100 files per upload, so do it in two or three goes if needed), then click **Commit changes**.
4. Tell the main session "sounds uploaded". It attaches the private repository read-only, picks the best candidates by listening tests,
   mixes the three warhead booms and the trailer sounds, and commits only those processed sounds. You hear them in the game and in the trailer
   before anything is kept.

Nothing from the private repository is ever copied unchanged into the public game repository or onto the shots branch.
