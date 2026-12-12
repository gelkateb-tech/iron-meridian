"""Generates building pictures with the Gemini API (Nano Banana 2.1, 1K, square) into assets/art-src/ba-<name>.png.

Two kinds of picture:
- SUBJECTS: a short description of the building level, then one shared STYLE paragraph (the 8 Higgsfield prompts' style
  for the HQ, Airbase 1-5 and Recruiting Office 2-3, minus their base pad: buildings stand straight on the grey background)
- REDRAWS: a picture redrawn with another architecture, everything else kept (the regional capital HQs)
- ICONS: map icons, a full prompt each (or ICON_EDITS: an edit of another icon), drawn on grey and saved as
  assets/art-src/<name>.grey.png plus a transparent cut-out <name>.png
- RES_ICONS: resource icons for the top bar (assets/art-src/icon-<name>.png, raw on light grey: tools/prep-res.py cuts them
  out), drawn in the style of the owner's icon-iron.png and icon-electronics.png, sent as references (RES_REFS_BY: an icon
  drawn from other references, e.g. the gold candidates icon-gold-coins and icon-gold-ingot from icon-iron.png alone; RES_STYLE_BY:
  an icon with its own style paragraph, e.g. the C14 painted sets icon-g1-<resource> .. icon-g3-<resource>, RES_SETS)
- RESEARCH: the research screen's art (R_BANNERS: one wide scene per category, 21:9 at 2K; R_ICONS: one square scene per
  category, unit unlock, unique upgrade and shared upgrade type (R_SHARE), 1K), every one with the same R_STYLE paragraph
  and each unit's R_LOOK; sources saved as webp q92; --prep-research crops and shrinks them into assets/art/ (banners
  rbs-<category>.webp 2240x560, icons ri-<key>.webp 256x256, with a light grain)
- LOBBY_PICS: the menu, shop and deal pictures and the 12 menu icons (lb-*; --prep-lobby makes assets/art/lb-*.webp), and the 30 rank
  insignia (rk-01 .. rk-30, cut out the same way; --prep-lobby makes assets/art/rk-*.webp)
- MOMENTS: the war warning's and the end screens' wide scenes (21:9 at 2K, the start screen's room sent with --ref; see MOMENTS)
- GROWS: the next level of a building made from the picture of the level before (ba-<before>.png, shrunk to SHRINK in
  the middle of the frame) with a list of additions, so the levels share their pieces and grow visibly

One try per name per run, never an automatic retry. Every call is logged with its tokens and estimated cost in
assets/art-src/gen-art-log.jsonl (--cost sums it).

The API key is never read, printed or stored here: the session's network proxy adds it to every request to
generativelanguage.googleapis.com (header x-goog-api-key). Run elsewhere, set GEMINI_API_KEY and it is sent in that header.

usage: python3 -I tools/gen-art.py [options] <name> [<name> ...]     e.g. naval-yard-1
       python3 -I tools/gen-art.py --list | --cost
       python3 -I tools/gen-art.py [--batch] --edit <picture> <name> "<change>"   a small change, everything else kept
       python3 -I tools/gen-art.py --batch --review --force --redo <picture> <name>   one of the step 1 redos (AB_REDOS), an edit of <picture>
       python3 -I tools/gen-art.py --batch --review ab-arms-industry-2 ...   all buildings step 2 (AB_GROWS): levels 2-5, one batch a level
options: --batch         send the pictures as one batch job (half price, slower; waits for it; --collect if interrupted)
         --collect <job> save the pictures of a batch job sent earlier (batches/...)
         --force         overwrite an existing picture (otherwise the new one is saved as ba-<name>.v2.png, .v3 ...)
         --ref <file>    a style reference picture sent with a SUBJECTS prompt (repeatable)
         --print         print the prompts (and the pictures attached to each) and stop: NO API call. --dry-run is the same.
         --review        after each picture is made, send it (and the reference it was made from) to a Gemini text model
                         with the Art Bible checklist; it writes PASS or FLAG with short reasons to the log row and to
                         <picture>.review.txt. It ONLY flags: nothing is redone automatically (standing rule: show the
                         owner the problem and ask first). Its cost is logged, so --cost includes it.
         --prep-research <name> ...   crop and shrink research pictures from assets/art-src/ into assets/art/ (no API call)
         --prep-lobby [<name> ...]    crop and shrink the lobby pictures (LOBBY_PICS) into assets/art/
         --prep-moments <name> ...    crop and shrink the big-moment pictures (MOMENTS: moment-war, moment-victory, moment-defeat) the same way
"""
import sys, os, json, base64, io, time, urllib.request, urllib.error

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'art-src')
MODEL = 'gemini-nano-banana-2.1'   # "Nano Banana 2.1"

STYLE = ("Style: a clean, simplified 3D game-asset render of a modern military facility, in the same look as a strategy game's "
         "unit models. Few large, clear shapes with crisp edges and low clutter, so it stays readable when shown very small. "
         "Matte materials in a muted palette: pale sand-grey concrete, olive-green and slate-grey roofs, dark asphalt, small "
         "touches of khaki. Camera: orthographic three-quarter view from above, about 45 degrees down, looking at the compound's "
         "front corner so its layout runs diagonally across the frame. Lighting: soft, even daylight from the upper left with "
         "short, soft shadows falling to the lower right. The buildings and vehicles stand directly on the plain grey background, "
         "each with only its own soft contact shadow, as loose cut-out game pieces. Cropped tight and centred: the facility "
         "fills about 90 percent of the frame. Background: a plain, flat, uniform light grey (#D9D9D9) everywhere around and "
         "between the buildings. Square 1:1 image. No base platform, no slab, no square tile, no ground plane, no terrain, no "
         "horizon. No text, no letters, no numbers, no flags, no emblems, no logos, no watermark.")

# one entry per building level; the HQ, Airbase 1-5 and Recruiting Office 2-3 come from Higgsfield, not from here
SUBJECTS = {
    'naval-yard-1': (
        "A country's military naval base, level 1 of 5, drawn as separate cut-out game pieces. Three long, straight, parallel "
        "concrete piers of equal length all point toward the bottom right of the picture: each pier's long axis runs from the "
        "upper left down to the lower right, with its free outer end at the lower right. Their inner ends line up along one "
        "diagonal line running from the lower left to the upper right. Two grey modern frigates lie alongside the piers, "
        "parallel to them, bows pointing to the lower right. Beside the piers, one dry dock: a long, narrow, open concrete box with low walls, pointing "
        "the same way, holding a third grey warship hull. Two large pale-grey dockside gantry cranes stand at the inner end of "
        "the dry dock, and the dry dock also points to the lower right. Behind the piers' inner ends, toward the upper left: a row of three long grey warehouses with slate-grey "
        "roofs (every roof the same slate grey) and one two-storey command building of pale concrete with a flat roof and a short radio mast. Every piece "
        "(buildings, cranes, piers, dry dock and ships) sits directly on the same plain flat light grey background, which "
        "stands in for both land and sea; the game's map supplies the real coast and water later. The pieces are large in the "
        "frame and the group spans most of its width. No coastline, no beach, no land strip, no water, no waves."),
}

# the realistic look (matches the detail of the Airbase pictures), for the buildings named here; the others use STYLE
STYLE_REAL = ("Style: a realistic, detailed 3D render of a modern military facility, like a sharp aerial photograph of a real "
              "base and not a toy or a cartoon: true-to-life materials and textures (weathered concrete, asphalt, corrugated "
              "metal and tiled roofs, real vehicles, real soldiers in uniform), natural muted colours (sand, khaki, olive, "
              "grey). Camera: three-quarter view from above, about 45 degrees down, looking at the facility's front corner so "
              "its layout runs diagonally across the frame. Lighting: soft daylight from the upper left with soft shadows "
              "falling to the lower right. The buildings, people and vehicles stand directly on the plain grey background with "
              "only their own soft shadows; paved areas such as yards and parade grounds are separate flat pieces lying on the "
              "grey. There is no slab, base platform, ground plane or outline around the whole facility. Cropped tight and "
              "centred: the facility fills about 85 percent of the frame and every piece is fully inside it with a small "
              "margin, nothing cut off. Background: a plain, flat, uniform light grey (#D9D9D9). Square 1:1 image. No text, "
              "no letters, no numbers, no emblems, no logos, no watermark.")
# the same realistic look kept simple and clean (Fortifications, Hospital): few elements, a painted roof symbol allowed
STYLE_CLEAN = STYLE_REAL.replace("No text, no letters, no numbers, no emblems, no logos, no watermark.",
              "Keep it simple and clean, not overdone: few elements, uncluttered, no extra props or debris. No text, no "
              "letters, no numbers, no flags, no logos, no watermark.")
STYLES = {'recruiting-office': STYLE_REAL, 'fortifications': STYLE_CLEAN, 'hospital': STYLE_CLEAN}
# the Army Base (building key 'fac') and the construction pictures: the default STYLE (the Airbase look)
STYLES['construction'] = STYLE.replace("of a modern military facility", "of a building site").replace("the compound's front corner", "the site's front corner").replace("the facility", "the site")
SUBJECTS['army-base-1'] = (
    "A temporary army field camp, level 1 of 5: a few green canvas military tents in two short rows, low khaki sandbag walls "
    "around the tents and at the gate, a chain-link fence around the whole camp with one gate and a small sandbagged guard "
    "post beside it, bare packed earth inside the fence, and two olive-green army trucks parked beside the tents.")
# ---- ARMY BASE AS ONE BUILDING: owner's Gemini test of 2026-12-03 (one round, nothing in the game). Reference: the owner's Blender
# test 3 (assets/art-src/ref-army-base-test-3-single.png, flattened on grey) for layout and camera; ba-hospital-2.png for the look.
STYLES['army-single'] = STYLE_REAL.replace("No text, no letters, no numbers, no emblems, no logos, no watermark.",
    "One single building with its few props, not a compound: no fence, no wall around it, no lawn, no trees, no paved yard, no "
    "ground patch, no road. A plain flag without any emblem is allowed. No text, no letters, no numbers, no emblems, no logos, "
    "no watermark.").replace("the facility fills about 85 percent", "the building and its props fill about 85 percent").replace(
    "; paved areas such as yards and parade grounds are separate flat pieces lying on the grey", "")
REF_INTRO = {'army-single': ("Two reference pictures are attached. The FIRST is a simple 3D mock-up: copy its layout, proportions and camera "
    "angle (one chunky flat-roofed military headquarters block with a lower side wing, an entrance canopy at the front, sandbags at "
    "the entrance and a tank parked in front, seen from its front-left corner from above). Do NOT copy its clean, flat toy look. "
    "The SECOND is one of this game's building pictures: match its realistic rendering, materials, weathering, lighting direction, "
    "soft shadows, camera height and plain light grey background.\n\n")}
ARMY_SINGLE = ("Army Base, level 1 of 5, as ONE realistic military headquarters building: a chunky two-storey block of weathered "
    "concrete painted dark olive green with sand-coloured trim, a flat roof with a low parapet, rows of dark windows, and a lower "
    "one-storey side wing on its left with a closed vehicle garage door. On the roof: a small radar dish and a tall thin radio "
    "antenna, and a roof hatch housing. ")
SUBJECTS['army-single-a'] = ARMY_SINGLE + ("At the front, a concrete entrance canopy over short steps, guarded by a clearly visible "
    "L-shaped wall of stacked khaki sandbags about waist high. A tall flagpole beside the entrance with a large plain olive-and-sand "
    "flag. An olive-green main battle tank parked in front of the building to the right of the entrance, its gun pointing to the "
    "right; the tank is large and easy to see. Dark olive and sand colours, strongly military even when shown very small.")
SUBJECTS['army-single-b'] = ARMY_SINGLE + ("At the front, an entrance canopy with a curved wall of stacked khaki sandbags in front "
    "of it, and a second small sandbag ring with a machine-gun position at the front corner. A big plain olive flag on a pole on the "
    "roof, clearly visible. An olive-green main battle tank parked diagonally in front of the right half of the building, large in "
    "the frame. Darker olive walls, sand trim, a little dust and weathering. Strongly military even when shown very small.")
SUBJECTS['army-single-c'] = ARMY_SINGLE + ("The building is a little wider and blockier, with a sand-coloured ground floor and dark "
    "olive upper floor. At the entrance, a thick double row of khaki sandbags in a U shape around the steps. A tall flagpole at the "
    "front corner with a large plain sand-coloured flag with an olive stripe. A sand-and-olive main battle tank parked in front, "
    "turret turned toward the viewer, large and easy to see. Strongly military even when shown very small.")
SUBJECTS['construction-1'] = (
    "A building site, generic and for any kind of building: a rectangular excavated pad of bare brown earth with a shallow "
    "pit and a ramp, a yellow tower crane standing beside it with its jib reaching over the pad, a small white site cabin "
    "with a flat roof, stacks of building materials (pallets of concrete blocks, a pile of steel beams, a stack of timber) "
    "and a low orange safety fence along one side. No building yet.")
SUBJECTS['construction-2'] = (
    "A building under construction, generic and for any kind of building: a rectangular scaffold frame of steel poles and "
    "platforms wrapped in green safety netting around the lower floors of a plain concrete building about three storeys "
    "high, with an open unfinished top; a yellow tower crane standing beside it; a small white site cabin and a few "
    "stacks of building materials on the ground.")
SUBJECTS['construction-3'] = (
    "A half-built building, generic and for any kind of building: the concrete and steel skeleton of a rectangular "
    "building halfway up (floor slabs and columns, four storeys, no walls yet, rebar sticking out of the top), steel "
    "scaffolding on one side only, a yellow tower crane beside it lifting a long steel beam on its hook above the frame, "
    "a small white site cabin and a few stacks of building materials on the ground.")
SUBJECTS['fortifications-1'] = (
    "A small military defensive position, level 1 of 5: one short straight line of stacked khaki sandbag walls, about chest "
    "high, and at one end of it one small square bunker of sandbags and timber with a low roof and a narrow firing slit.")
SUBJECTS['hospital-1'] = (
    "A small military clinic, level 1 of 5: one single-storey building of pale concrete with a flat roof, a GREEN cross on a "
    "white square painted on the roof (never a red cross: a red cross on white is a protected emblem, owner 2026-12-04), a covered entrance with double doors, and a short paved path in front.")
SUBJECTS['recruiting-office-1'] = (
    "A small military recruiting office, level 1 of 5: one single-storey office building of pale concrete with a flat roof, "
    "a glass front entrance with a short canopy and a blank sign board above the door (no lettering), a few steps and a "
    "short paved path in front, and beside the entrance a tall white flagpole flying a plain olive-green flag with no "
    "emblem. Two small shrubs by the door.")

# the regional capital HQs: the owner's western HQ (ba-hq-western.png) redrawn with another architecture, everything else kept
REDRAW = ("The attached picture is the capital headquarters of one region in a strategy game. Make the matching headquarters "
          "for another region by changing only the architecture of the building to this: {}. Keep exactly everything else: "
          "the same camera angle and three-quarter view from above, the same footprint (the same outline, size and position of "
          "the building in the frame), about the same height, the same eight empty flagpoles in two rows of four at the same "
          "places at the lower left (bare poles, no flags on them), the same simple clean rendering style and level of detail, "
          "the same soft daylight from the upper left with shadows to the lower right, and the same plain flat light grey "
          "background with no ground, slab or outline. No text, no letters, no flags, no emblems, no logos.")
REDRAWS = {   # name: (the picture it is redrawn from, the new architecture)
    'hq-eastern-europe': ('ba-hq-western.png',
        "a large Stalinist-style government building of pale stone: a massive symmetrical stepped block whose tall central "
        "tower rises in tiers to a slim spire, tall vertical pilasters along the walls and a pillared main entrance"),
    'hq-middle-east': ('ba-hq-western.png',
        "a palace of sand-coloured stone with a large central dome and smaller domes on the wings, rows of pointed arches "
        "along the facades and a tall arched main entrance"),
    'hq-east-asia': ('ba-hq-western.png',
        "a government hall with layered, gently curved dark grey tiled roofs, stacked in two tiers on the central hall and "
        "single curved roofs on the wings, red-brown columns along the front and a wide stone staircase at the entrance"),
    'hq-south-asia': ('ba-hq-western.png',
        "a grand building of red sandstone with a large pale stone central dome, small domed pavilions on the corners of the "
        "wings, and arched colonnades along the front"),
    'hq-africa': ('ba-hq-western.png',
        "a modern government building of warm ochre and sand-coloured stone, with a tall row of slim columns across the "
        "front under a flat projecting roof, and clean modern lines"),
    'hq-latin-america': ('ba-hq-western.png',
        "a colonial-style palace with white and pale yellow walls, a central dome, a portico of columns at the entrance, "
        "terracotta tile roofs on the wings and arched windows"),
}

# map icons: a full prompt each (no STYLE), drawn on plain grey; saved as <name>.grey.png and cut out into a transparent
# <name>.png (cutout). ICON_EDITS: an icon made by editing another icon's grey picture, so the two match exactly.
HELMET = ("A small game map icon, an original design: a modern military combat helmet on its own, seen exactly from the side, "
          "with no head, face or person, its front brim to the right. A smooth rounded dome with a short brim at the front and "
          "the rim curving gently down at the back; plain matte olive-green paint. A simple bold shape with a clean, crisp "
          "outline and light soft shading only: a gentle highlight on the upper dome and a slightly darker green toward the "
          "rim. No texture, no camouflage pattern, no netting, no straps, no goggles, no insignia. It must read clearly at 16 "
          "pixels. Centred in the frame, filling about 75 percent of its width. Background: a plain, flat, uniform light grey "
          "(#D9D9D9) with no cast shadow and no ground. Square 1:1 image. No text, no letters, no numbers, no flag, no badge, "
          "no border.")
ICONS = {
    'icon-infantry': HELMET,
    'icon-infantry-motorized': None,   # see ICON_EDITS
}
RES_REFS = ['icon-iron.png', 'icon-electronics.png']   # the owner's resource icons: the style to match
RES_STYLE = ("Match exactly the attached reference icons: the same realistic, glossy product-render look with shiny highlights, the "
             "same soft studio lighting from the upper left, the same three-quarter view from slightly above, the same framing "
             "(one object, centred, filling most of the frame with a small even margin) and the same plain, flat, uniform light "
             "grey background with only a faint soft contact shadow under the object. One single object, cropped tight. No text, "
             "no letters, no numbers, no logos, no symbols, no portraits, no watermark. Square 1:1 image.")
RES_REFS_BY = {}   # a resource icon drawn from other references than RES_REFS (name: [files in assets/art-src/])
RES_ICONS = {
    'icon-cash': ("A game resource icon for money: one neat stack of green banknotes held together by a plain cream paper band "
                  "around the middle, seen at a three-quarter angle so the top and two sides of the stack show. The notes are "
                  "plain green with subtle generic engraved patterns only (no faces, no numbers, no real currency)."),
    'icon-oil': ("A game resource icon for oil: one red metal jerry can (a classic fuel canister) with its three-bar carrying "
                 "handle and a short spout cap on top, the embossed X-shaped stiffening ribs on its side, glossy red paint with "
                 "a few small worn edges, standing upright at a three-quarter angle."),
}
# GOLD (owner, 2 December 2026: "Gold: a Gemini icon similar in style to the iron icon"): the premium currency of the top bar, drawn
# from the iron icon alone, so it shares its outline, light, angle and detail. Two candidates; prep-res.py makes res-gold (the pick)
# and res-gold-b (the other) for the test switch ?gold=1|2. It must never look like the money icon (green banknotes).
GOLD_TAIL = (" Warm, rich, polished yellow gold (deep honey-gold in the shadows, bright pale-gold highlights), clearly precious metal "
             "and never green, never paper, never silver or grey. Draw it exactly like the attached iron-ingot icon: the same "
             "product-render finish with the same crisp rounded edges and bevels, the same soft studio light from the upper left, "
             "the same three-quarter view from slightly above, the same level of detail with only a few fine surface scratches, "
             "and the same size in the frame. It must read clearly at 26 pixels in a game's top bar.")
RES_ICONS['icon-gold-coins'] = (
    "A game resource icon for gold, the premium currency: a short neat stack of three thick gold coins lying flat, slightly offset "
    "from one another, seen at a three-quarter angle so the top face of the top coin and the reeded (finely ridged) edges of all "
    "three show. Each coin face carries only a plain raised, simple pattern of a globe with a few curved meridian and latitude "
    "lines and a raised rim; no portrait, no letters, no numbers, no real currency." + GOLD_TAIL)
RES_ICONS['icon-gold-ingot'] = (
    "A game resource icon for gold, the premium currency: one single thick gold ingot (a bar with a trapezoid section and bevelled "
    "edges, plain and unstamped) lying at a three-quarter angle, with one thick gold coin leaning against its front side. The coin "
    "has a raised rim, reeded (finely ridged) edges and a plain raised globe with a few curved meridian lines on its face; no "
    "portrait, no letters, no numbers, no real currency. Only these two objects, touching, as one compact group." + GOLD_TAIL)
RES_REFS_BY.update({'icon-gold-coins': ['icon-iron.png'], 'icon-gold-ingot': ['icon-iron.png']})

# C14 PAINTED SETS (owner, 30 November 2026: "Resource and manpower icons: remake them modern and a bit cartoonish, easy on the eyes";
# 2 December: "make them with Gemini"; go of 3 December). Three clearly different styles of all 7 icons, for the owner to pick one:
# g1 soft painted, g2 glossy, g3 flat and calm. Names icon-<set>-<resource>; prep-res.py makes res-<resource>.<set>.webp (64 px, @2x
# 128 px), shown only by the test switch ?opt14=g1|g2|g3. The subjects carry the C14 fixes: oil shows an oil drop (no X ribs that read
# as "cancel"), iron is light blue steel that does not vanish on the dark bar, every icon fills its place, money and iron are wider.
# Made in two batches: the style test (iron and oil of each set, no reference), then the other 5 of each set with that set's two
# test icons attached (RES_REFS_BY), so a set keeps one angle, light, outline weight and fill of the frame.
RES_SETS = ('g1', 'g2', 'g3')
RES_SET_FRAME = (" It is a resource icon for the top bar of a strategy game, drawn on its own. One single object (or one compact group), "
                 "centred, filling about 85 percent of the frame with a small even margin, nothing cut off. It must read clearly at 26 "
                 "pixels on a dark navy top bar: a bold, simple silhouette, a few large shapes, strong contrast between light and dark "
                 "parts, no fine detail and no thin parts. Background: a plain, flat, uniform light grey (#D9D9D9) everywhere, with no "
                 "shadow, no glow, no ground and no gradient. Square 1:1 image. No text, no letters, no numbers, no logos, no flags, no "
                 "watermark, no frame, no badge, no circle or tile behind the object.")
RES_SET_STYLE = {
    'g1': ("Style: a soft painted cartoon icon, modern and friendly, easy on the eyes. Slightly chunky, rounded, simplified "
           "proportions. Smooth hand-painted shading with gentle colour gradients (no hard bands), warm soft light from the upper "
           "left: a gentle highlight on the upper-left surfaces and a soft darker tone toward the lower right. A clean, even, dark "
           "charcoal-brown outline (about 2 percent of the icon's width) around the whole silhouette and the main inner shapes. "
           "Medium-bright, slightly warm colours, never neon. Seen in a three-quarter view from slightly above, so the top and the "
           "front of the object show." + RES_SET_FRAME),
    'g2': ("Style: a glossy, polished mobile-game item icon, modern and a bit cartoonish. Smooth, clean, slightly rounded shapes "
           "with rich, saturated but not neon colours. Glossy shading: a bright soft shine on the upper left of each main surface, "
           "a deeper tone toward the lower right, and a thin bright light rim along the upper and left edges of the object, just "
           "inside a crisp, thin, dark navy outline that runs around the whole silhouette. Shiny and inviting but simple. Seen in a "
           "three-quarter view from slightly above, light from the upper left." + RES_SET_FRAME),
    'g3': ("Style: a flat-shaded modern icon in a calm, muted palette (soft sage greens, dusty brick reds, slate blues, warm sand, "
           "muted gold), quiet and easy on the eyes. Simple geometric shapes with flat colour fills: two or three flat tones per "
           "colour only (a lit side, a base tone and one shadow tone, with hard edges), no gradients, no texture, no shine. A thin, "
           "even, dark slate outline around the whole silhouette and the main inner shapes. Seen straight from the front, a flat "
           "front view with no perspective, showing a little of the top only where the object needs it to read. Clean and minimal, "
           "like the illustrations of a modern app." + RES_SET_FRAME),
}
RES_SET_SUBJ = {
    'money': ("A game resource icon for money: a thick bundle of green banknotes held by one yellow-gold paper band around its middle, "
              "with a second bundle fanned slightly behind it, so the icon is about 1.4 times as wide as it is tall. The notes are "
              "plain green with only a simple oval panel and a border: no faces, no numbers, no real currency."),
    'oil': ("A game resource icon for oil: a red fuel jerry can (the classic metal fuel canister) with its carrying handle and a "
            "short spout cap on top. Its side is a smooth flat panel (no X-shaped ribs, no cross) with one large glossy black oil "
            "drop shape on it, so the icon clearly reads as oil."),
    'materials': ("A game resource icon for building materials: one sturdy closed supply crate, a cube, olive green with lighter "
                  "green plank lines, darker green corner guards and one simple latch on the front. Plain: no stencils, no markings."),
    'iron': ("A game resource icon for iron and steel: a neat stack of three steel ingots, two side by side at the bottom and one on "
             "top, about 1.4 times as wide as tall. Light, bright, slightly blue steel (pale blue-silver with bright highlights), "
             "never dark grey, so it stands out on a dark background. Plain unstamped bars with bevelled edges."),
    'electronics': ("A game resource icon for electronics: one square green circuit-board chip: a dark grey-black processor square "
                    "in the middle, a few simple gold circuit lines from it to the edges, and a row of short gold pins along each "
                    "of the four sides."),
    'rare-materials': ("A game resource icon for rare materials: one sealed glass capsule (a short glass cylinder with rounded "
                       "dark steel caps at both ends) lying diagonally from the lower left to the upper right, filled with glowing "
                       "orange crystal shards (the glow stays inside the glass), and one small four-pointed white sparkle near its "
                       "upper end."),
    'manpower': ("A game resource icon for manpower (soldiers): the head and shoulders of one generic, friendly cartoon soldier "
                 "facing the viewer: an olive-green combat helmet with a simple chin strap, a simple face with minimal features "
                 "(two small dark dot eyes and a short line for the mouth) in a neutral warm skin tone, and an olive uniform collar "
                 "and shoulders. No insignia, no badges, no flag, not a real person."),
}
RES_SET_TEST = ('iron', 'oil')   # the style test: these two of each set first, then the other five with them attached
RES_SET_LEAD = ("The attached icons are two icons of the same set. Match them exactly in style: the same outline colour and weight, "
                "the same shading, light and shine, the same angle of view, the same colour saturation and the same size in the "
                "frame. Draw the object described here, not theirs.\n\n")
RES_STYLE_BY = {}   # a resource icon with its own style paragraph (else RES_STYLE)
for _g in RES_SETS:
    for _n, _t in RES_SET_SUBJ.items():
        _k = f'icon-{_g}-{_n}'; RES_STYLE_BY[_k] = RES_SET_STYLE[_g]
        RES_ICONS[_k] = _t if _n in RES_SET_TEST else RES_SET_LEAD + _t
        RES_REFS_BY[_k] = [] if _n in RES_SET_TEST else [f'icon-{_g}-{t}.png' for t in RES_SET_TEST]

# GOLD IN STYLE 2 (owner, 3 December 2026: "c14 go with style 2 (glossy)", then "make a new gold icon matching my decision and show me"):
# the two gold candidates (coin stack, ingot with a coin) redrawn in the glossy C14 set, with that set's iron and money icons attached so
# gold sits in the same family (outline, shine, angle, fill). prep-res.py makes res-gold.g2 and res-gold-b.g2; ?opt14=g2&gold=1|2 shows them.
GOLD_G2_TAIL = (" Warm, rich, glossy yellow gold (deep honey-gold in the shadows, a bright pale-gold shine), clearly precious metal: never "
                "green, never paper, never silver, grey or blue, so it can never be mistaken for the money icon (green banknotes) or the "
                "iron icon (pale blue steel ingots).")
RES_ICONS['icon-g2-gold-coins'] = (RES_SET_LEAD +
    "A game resource icon for gold, the premium currency: a short neat stack of three thick gold coins lying flat, slightly offset "
    "from one another, seen at a three-quarter angle so the top face of the top coin and the ridged edges of all three show, about "
    "1.2 times as wide as it is tall. Each coin face carries only a plain raised globe with a few curved meridian and latitude lines "
    "and a raised rim; no portrait, no letters, no numbers, no real currency." + GOLD_G2_TAIL)
RES_ICONS['icon-g2-gold-ingot'] = (RES_SET_LEAD +
    "A game resource icon for gold, the premium currency: one single thick gold ingot (a bar with a trapezoid section and bevelled "
    "edges, plain and unstamped) lying at a three-quarter angle, with one thick gold coin leaning against its front side, about 1.3 "
    "times as wide as it is tall. The coin has a raised rim, ridged edges and a plain raised globe with a few curved meridian lines "
    "on its face; no portrait, no letters, no numbers, no real currency. Only these two objects, touching, as one compact group." + GOLD_G2_TAIL)
# GOLD, ITS OWN SHAPE (owner, 3 December 2026: "Gold icon: it can't be told from iron by colour alone. Keep the style, but give it its own
# shape at phone size, like a small stack of gold bars or bars with a stamped face and a soft shine. Show me it next to the iron icon at
# phone size."): the Style 2 iron icon is a wide 2+1 stack of flat bars, so each candidate gets a silhouette that is NOT a wide low stack.
# Drawn with Style 2's money and oil attached (no bars among the references, so the iron shape does not leak in).
GOLD_OWN = (" It must NOT look like a wide, low stack of three flat bars lying side by side (that is the iron icon): its outline at 24 "
            "pixels must be clearly different.")
RES_ICONS['icon-g2-gold-upright'] = (RES_SET_LEAD +
    "A game resource icon for gold, the premium currency: one single thick gold bar standing UPRIGHT on its short end, slightly turned, "
    "so the icon is taller than wide (about 0.8 times as wide as tall). On its large front face, a deep stamped recessed panel with a "
    "plain raised globe of a few curved meridian and latitude lines inside it. One soft four-pointed white shine sparkle near its upper "
    "corner. No letters, no numbers, no real hallmark." + GOLD_G2_TAIL + GOLD_OWN)
RES_ICONS['icon-g2-gold-crossed'] = (RES_SET_LEAD +
    "A game resource icon for gold, the premium currency: a small, chunky criss-cross stack of four short, thick gold bars, two lying "
    "side by side at the bottom and two lying across them on top at a right angle, like a little log pile, so the whole stack is a compact "
    "near-cube, about as wide as it is tall. Each top bar has a stamped recessed panel on its upper face with a tiny plain globe mark. "
    "One soft four-pointed white shine sparkle on the top. No letters, no numbers, no real hallmark." + GOLD_G2_TAIL + GOLD_OWN)
RES_ICONS['icon-g2-gold-stamped'] = (RES_SET_LEAD +
    "A game resource icon for gold, the premium currency: one single big, thick gold bar seen from steeply above, so its broad top face "
    "fills most of the icon, with a bold stamped recessed panel holding a large plain raised globe of a few curved meridian and latitude "
    "lines, and a raised bevelled rim all round. A soft white shine across the top face and one four-pointed sparkle at its upper right "
    "corner. Only this one bar. No letters, no numbers, no real hallmark." + GOLD_G2_TAIL + GOLD_OWN)
for _k in ('icon-g2-gold-upright', 'icon-g2-gold-crossed', 'icon-g2-gold-stamped'):
    RES_STYLE_BY[_k] = RES_SET_STYLE['g2']; RES_REFS_BY[_k] = ['icon-g2-money.png', 'icon-g2-oil.png']
for _k in ('icon-g2-gold-coins', 'icon-g2-gold-ingot'):
    RES_STYLE_BY[_k] = RES_SET_STYLE['g2']; RES_REFS_BY[_k] = ['icon-g2-iron.png', 'icon-g2-money.png']

ICON_EDITS = {
    'icon-infantry-motorized': ('icon-infantry',
        "Edit the attached picture. Add only one small wheel directly under the middle of the helmet: a simple dark grey tyre "
        "seen from the side (a dark grey circle with a lighter grey round hub in its centre), about one third as wide as the "
        "helmet, separated from the helmet's rim by a small gap, with the same light soft shading. Move the helmet up a little "
        "only if needed so the helmet and wheel together stay centred in the frame. Keep the helmet exactly as it is: its "
        "shape, size, colour, shading and outline. The background stays the plain flat uniform light grey, with no cast "
        "shadow and no ground. No text, no flag."),
}

# the next level from the level before: (level before, additions). New piers and ships keep the level 1 direction.
GROWS = {
    'army-base-2': ('army-base-1',
        "two more green canvas tents added to the tent rows, and a vehicle park beside the camp: a row of four olive-green "
        "army trucks and two jeeps parked on packed earth inside an extended fence line, with more sandbag walls"),
    'army-base-3': ('army-base-2',
        "the first permanent buildings: two long single-storey barracks with pale concrete walls and olive-green pitched "
        "roofs, and one large motor pool shed with a grey roof and open vehicle bays holding two trucks, built beside the "
        "tents; the fence extended around them"),
    'army-base-4': ('army-base-3',
        "several more barracks of the same kind lined up in a row, a paved parade ground with painted lines beside them, "
        "one fuel depot (four round olive-green fuel tanks with pipes inside a low wall), and one tall wooden-and-steel "
        "watchtower at a corner of the fence; the tents are fewer now, only a few remain at the edge"),
    'army-base-5': ('army-base-4',
        "turn it into a full permanent base: more barracks blocks, a two-storey pale concrete headquarters building with a "
        "flat roof beside the parade ground, two large vehicle sheds holding armoured vehicles (tanks and armoured personnel "
        "carriers) with more parked outside, a training ground of packed sand with a simple obstacle course, a second "
        "watchtower, and a solid concrete perimeter wall with a gatehouse replacing the fence; all the tents are gone"),
    'recruiting-office-2': ('recruiting-office-1',
        "a fenced yard of paved concrete beside the office with a chain-link fence around it, a few soldiers in uniform "
        "standing and walking in the yard, and a small guard post (a sentry booth with a barrier arm) at the yard's gate"),
    'recruiting-office-3': ('recruiting-office-2',
        "a long two-storey barracks building with a pitched roof behind the yard, and a block of about twenty soldiers in "
        "formation, standing in neat rows on a paved square in front of the barracks"),
    'recruiting-office-4': ('recruiting-office-3',
        "a training ground of packed sand on one side with an obstacle course (low walls, wooden hurdles, a climbing frame and "
        "a rope net), a few soldiers running the course, and a row of four parked olive-green army trucks"),
    'recruiting-office-5': ('recruiting-office-4',
        "turn it into a large training base: three more barracks buildings in a row beside the first, a big paved parade "
        "ground with a large formation of soldiers in rows, a small reviewing stand, more parked vehicles (olive-green trucks, "
        "jeeps and two armoured personnel carriers), and a vehicle shed"),
    'fortifications-2': ('fortifications-1',
        "a longer continuation of the same sandbag wall line, and a second small sandbag-and-timber bunker at its other end"),
    'fortifications-3': ('fortifications-2',
        "two low concrete bunkers with firing slits, linked to the sandbag line and to each other by narrow zig-zag trenches "
        "with sandbag and timber walls; along each trench only a thin strip of brown earth, no ground around the position"),
    'fortifications-4': ('fortifications-3',
        "a row of steel anti-tank traps (crossed girder hedgehogs) in front of the line, and one sandbagged gun emplacement "
        "with a field gun pointing forward"),
    'fortifications-5': ('fortifications-4',
        "turn it into a strong fortified line: more concrete bunkers along a longer line, more connecting trenches, and a "
        "long row of concrete anti-tank barriers (dragon's teeth) in front"),
    'v2-local-industry-2': ('v2-local-industry-1',   # Local Industry II (see LOCAL INDUSTRY below)
        "a second, larger processing hall clad in the same grey corrugated steel with the same teal-green doors, built beside the "
        "first shed; a long covered conveyor gantry on steel trestles running from the hopper to the new hall; a row of three more "
        "upright storage tanks of the same kind; one small two-storey office block of pale concrete with a flat roof; and a second "
        "grey flatbed truck of the same kind"),
    'v2-local-industry-3': ('v2-local-industry-2',   # Local Industry III
        "turn it into a big processing plant: a tall, slim steel process tower with external pipework and small platforms, "
        "standing between the halls; a third large hall of the same kind; a group of three tall round steel silos joined to the "
        "halls by an overhead covered conveyor; pipe racks between the tanks; and a short straight rail siding along one edge of "
        "the site with three plain grey covered hopper wagons on it"),
    'hospital-2': ('hospital-1',
        "a larger clinic: an extension wing built onto the side of the building, one white ambulance parked by the entrance, "
        "and a round concrete helipad with a plain painted circle marking beside the clinic"),
    'hospital-3': ('hospital-2',
        "replace the clinic with a two-storey military hospital building of pale concrete in the same place, with the green "
        "cross on its roof (never a red cross), keeping the helipad, and two more white ambulances parked by the entrance"),
    'hospital-4': ('hospital-3',
        "an extra two-storey wing joined to the hospital, and a medical helicopter, painted olive green with a small green cross (never red), "
        "standing on the helipad"),
    'hospital-5': ('hospital-4',
        "turn it into a big military medical centre: two more wings joined around a small courtyard, a second helipad, and a "
        "few more ambulances in a small parking area"),
    'naval-yard-2': ('naval-yard-1',
        "two more long concrete piers of the same kind, continuing the row of piers toward the upper right, each with a ship "
        "docked alongside (one grey frigate and one dark grey submarine); a fourth grey warehouse continuing the warehouse "
        "row; one round white fuel tank beside the command building"),
    'naval-yard-3': ('naval-yard-2',
        "a second dry dock beside the first one, holding a grey warship hull, with one more gantry crane at its inner end; two "
        "more long concrete piers continuing the row of piers, each with a large grey destroyer docked alongside; a second row "
        "of three grey warehouses behind the first row; a second round white fuel tank; the command building one storey taller"),
    'naval-yard-4': ('naval-yard-3',
        "two more long concrete piers continuing the row of piers toward the upper right, parallel to the others, one with a "
        "big grey cruiser docked alongside and one with a dark grey submarine; one more large gantry crane by the dry docks; "
        "two more grey warehouses; a white radar dome on the command building's roof; a third round white fuel tank"),
    'naval-yard-5': ('naval-yard-4',
        "a new, longest concrete pier continuing the row of piers toward the upper right, parallel to the others, with a large "
        "grey aircraft carrier (flat flight deck, small island on its side) docked alongside it, bow to the lower right, and "
        "one more parallel pier with a big grey cruiser; one more dry dock holding a big grey warship hull, with one more "
        "gantry crane; two more grey warehouses; a second white radar dome by the command building; a fourth round white "
        "fuel tank"),
}

# ---- ARMY BASE AS ONE BUILDING, LEVELS 1-5 ('army-hq'; the owner picked variation B on 2026-12-03: "army base use B"). Level 1 is
# ba-army-hq-1.png, a copy of ba-army-single-b.png (SUBJECTS['army-single-b'], STYLES['army-single']); levels 2-5 grow one from the
# other with GROW_TEXT['army-hq'] and GROW_END['army-hq'], which carry the 'army-single' rules (one building, no compound). The old tent
# camp pictures (ba-army-base-*) stay on file.
STYLES['army-hq'] = STYLES['army-single']
GROWS.update({
    'army-hq-2': ('army-hq-1',
        "a single-storey vehicle shed built onto the right-hand end of the main block, continuing its front wall, in the same "
        "weathered dark olive concrete with sand-coloured trim and a flat roof with a low parapet; the shed has two wide open "
        "vehicle bays facing the front, and an olive-green army truck stands inside one of them. An olive-green eight-wheeled "
        "armoured personnel carrier parked beside the existing tank, at the same scale as the tank. The curved sandbag wall in "
        "front of the entrance made longer, continuing along the front of the building in the same stacked khaki sandbags"),
    'army-hq-3': ('army-hq-2',
        "a third storey built on top of the main two-storey block, with the same rows of dark windows, sand-coloured trim and "
        "flat roof with a low parapet, so the main block is clearly taller; the roof flag, the roof hatch housing with its "
        "small dish and the round sandbag ring that were on the old roof now stand on the new, higher roof (the machine-gun "
        "sandbag ring on the ground stays where it is). On that roof, a tall steel lattice radio mast and a bigger "
        "radar dish on a short base. A second olive-green main battle tank, the same kind as the first tank, parked beside the first tank. A "
        "small square guard tower of the same olive concrete, two storeys high with a sandbagged lookout on its top, attached "
        "to the front corner of the low left wing"),
    'army-hq-4': ('army-hq-3',
        "a second long wing: a two-storey barracks block of the same weathered dark olive concrete with sand-coloured trim, "
        "rows of dark windows and a flat roof with a low parapet, joined to the back of the right-hand end of the building and "
        "running back from it, so that seen from above the whole building forms an L shape. On the flat roof of the low left "
        "wing, an olive-green anti-aircraft gun with its twin barrels raised, inside a ring of stacked khaki sandbags. The "
        "armoured vehicles already parked in front (three tanks and the armoured personnel carrier) and the truck stay exactly "
        "where they are; no more vehicles"),
    'army-hq-5': ('army-hq-4',
        "the finished, fortified headquarters: a row of tall grey precast concrete blast-wall segments (T-walls) standing "
        "side by side along the front of the building in place of part of the sandbag wall, with a gap left at the entrance. "
        "A large white radar dome on a short square base on the main roof. A helipad on the flat roof of the barracks wing: "
        "a large plain white painted circle, with no letter inside it and no helicopter. The flag on the roof made bigger: a "
        "larger plain olive flag on a taller pole. The four armoured vehicles already parked in front and the truck stay "
        "exactly where they are; no more vehicles. Still one building: no fence, no lawn, no ground patch"),
})
# ---- ARMY BASE LEVELS 4 AND 5 REDONE (owner 2026-12-04: "keep every vehicle the same size as on level 1, at every level"; level 5:
# "blast walls low and close around the building, not two tall rows in front; no extra wings at the back; a bigger flag"). Edits
# (EDIT_HQ, no shrinking) of the mirrored pictures: army-hq-4b from today's ba-army-hq-4.png (vehicles about 1.35 times bigger: on the
# map they were 0.74 of level 1's), army-hq-5b from army-hq-4b. Saved as ba-army-hq-4b/5b.png, then copied over ba-army-hq-4/5.png
# for the cut-out. Levels 2 and 3 were not redone: on the map their vehicles were already level 1's size (1.03 and 1.04).
EDIT_HQ = ("Edit the attached picture of one realistic military headquarters building with its few props, on a plain light grey "
    "background. Change only this: {}. Keep everything else exactly as it is: the building, its wings, windows, roofs and roof "
    "details, the sandbag walls, the machine-gun sandbag ring, the camera angle, the framing and the scale of the building (do not "
    "zoom in or out), the lighting from the upper left with soft shadows to the lower right, the colours, the realistic rendering "
    "and the plain flat light grey background. One single building, not a compound: no fence, no perimeter wall at a distance, no "
    "lawn, no trees, no paved yard, no ground patch, no road. A plain flag without any emblem is allowed. No text, no letters, no "
    "numbers, no emblems, no logos, no watermark.")
HQ_EDITS = {
    'army-hq-4b': ('army-hq-4', "the armoured vehicles parked in front of the building are too small for the building. Make each "
        "of them about 1.35 times its current length, width and height: the three olive-green main battle tanks and the olive-green "
        "eight-wheeled armoured personnel carrier, so that each tank's hull, without its gun, is about 1.4 times as long as the "
        "entrance canopy is wide. They stay the same models, colours and facing, parked in the same order and in about the same "
        "places in front of the building; move them a little apart or a little forward so that none of them overlaps another "
        "vehicle, the sandbag wall or the building, and every one stays fully inside the frame. The truck inside the garage and "
        "the anti-aircraft gun on the roof stay as they are. The building itself is not made bigger or smaller"),
    # army-hq-4b grew only the two front tanks (about 1.4 times); the middle tank stayed as it was and the carrier grew 1.18 times
    'army-hq-4c': ('army-hq-4b', "the two tanks parked at the very front, nearest the bottom of the picture, are the right size; "
        "the other two vehicles are too small. Make the middle tank (parked between the eight-wheeled armoured personnel carrier "
        "and the sandbag wall, its gun pointing to the left) exactly as big as the two front tanks: about 1.4 times its current "
        "length, width and height. Make the eight-wheeled armoured personnel carrier about 1.2 times its current size, so its "
        "hull is as long as a front tank's hull. Both stay the same models, colours and facing, in about the same places; move "
        "them a little apart so that no vehicle overlaps another vehicle, the sandbag walls, the machine-gun ring or the "
        "building. The two front tanks, the truck in the garage and the anti-aircraft gun on the roof stay exactly as they are. "
        "The building itself is not made bigger or smaller"),
    # army-hq-4c: the middle tank grew 1.16 times (still about 0.83 of the front tanks), the carrier 1.14 times. army-hq-4d (kept as
    # level 4): all three tanks the size of level 1's on the map (0.98-1.04); the middle tank turned and parked at the entrance
    'army-hq-4d': ('army-hq-4c', "the middle tank (parked between the eight-wheeled armoured personnel carrier and the curved "
        "sandbag wall, its gun pointing to the left) is still smaller than the two tanks at the very front. Make it exactly as big "
        "as those two front tanks: about 1.2 times its current length, width and height. To make room, move the middle tank a "
        "little down and to the right, and move the curved sandbag wall in front of it a little toward the bottom of the "
        "picture; no vehicle may overlap another vehicle, the sandbag walls, the machine-gun ring, the entrance canopy or the "
        "building. The two front tanks, the armoured personnel carrier, the truck in the garage and the anti-aircraft gun on "
        "the roof stay exactly as they are. The building itself is not made bigger or smaller"),
    'army-hq-5b': ('army-hq-4d', "make it level 5 of 5, the finished, fortified headquarters, on exactly the same building "
        "footprint: no new wings, blocks or building parts anywhere, at the back or at the sides. Add: (1) low blast walls close "
        "around the building: one single continuous line of low grey precast concrete barrier segments, the same kind as the low "
        "concrete barriers already standing at the building's corners and only a little taller, about as high as the parked tanks, "
        "standing side by side right along the foot of the building's outer walls, close to them, all the way round the building "
        "(both sides and the back; at the front, along the foot of the front walls on both sides of the entrance canopy, behind "
        "the parked vehicles), with an opening at the entrance. Not a row of tall walls, not a row standing out in front of the "
        "building or in front of the vehicles. (2) The small flag on the main roof made much bigger: a large plain olive "
        "flag about three times its current size on a taller pole, clearly visible. (3) A large white radar dome on a short square "
        "base on the main roof. (4) A helipad on the flat roof of the long barracks wing: a large plain white painted circle, "
        "with no letter inside it and no helicopter. The parked vehicles stay exactly where they are and exactly their current "
        "size; no more vehicles"),
}

# ---- the research screen: one shared style for every banner and icon (owner: realistic, same style and lighting for all)
R_STYLE = ("Style: a realistic, cinematic but clean photograph-like render of modern military equipment, like a still from a "
           "high-quality war film or a strategy game's key art: true-to-life materials and scale, crisp detail on the subject, "
           "soft atmospheric haze in the distance. Lighting: warm late-afternoon sun, low in the sky on the left, so every "
           "subject is lit from the left with a gentle golden rim on its left edges and long soft shadows falling to the "
           "right. Palette: muted military colours (olive drab, khaki, sand, slate and steel grey, dusty blue-grey sky), low "
           "saturation, no bright or neon colours. Low clutter: one clear subject, few elements, no debris, no explosions, no "
           "fire, no smoke plumes, no people's faces in close-up. Original designs only: every vehicle, ship, aircraft and "
           "weapon is a fictional, generic modern design made for this game, NOT a copy of any real-world model, so no one "
           "can recognise a real product from its silhouette (for example: not an Abrams, Leopard, T-72 or T-90 tank, not an "
           "F-35, F-22, Su-57 or Rafale jet, not a Nimitz or Ford class carrier, not an Arleigh Burke destroyer, not a "
           "Paladin, PzH 2000 or M777 gun); blend generic features and keep the proportions plausible. Plain unmarked paint: no text, no letters, no numbers, no hull or tail numbers, no logos, "
           "no flags, no national insignia, no roundels, no unit badges, no camouflage brand patterns, no watermark.")
R_BANNER = ("Framing: an ultra-wide cinematic panorama for a long, thin title banner. Only a horizontal strip through the "
            "vertical middle of the picture is shown (about the middle 40 percent of its height; on a wide screen even less), "
            "so: the main subject is LARGE and close to the camera, filling most of the height of that middle band (about a "
            "third of the whole picture's height; the main vehicle, ship or aircraft is the biggest thing), and it sits "
            "ENTIRELY inside that band, centred on the picture's horizontal centre line, with nothing important "
            "in the top 30 percent or the bottom 30 percent of the picture (only plain sky above and plain ground or sea "
            "below). The subject is never small, distant or near the top or bottom edge. It is placed centre-right and "
            "spans about the right half of the width; the left third of the picture is quiet, empty and darker (open "
            "ground or sea in shadow, plain sky) because the banner's title sits there. A darker vignette around all "
            "edges, strongest on the left. Simple, calm sky and simple ground or sea. 21:9 image.")
R_ICON = ("Framing: a square game icon, shown at about 50 pixels inside a diamond-shaped frame. The main unit or piece of "
          "equipment is shown close up and is by far the largest thing in the picture: it fills most of the box (about 80 "
          "percent of the width and most of the height), fully visible and centred, with only its tips or ends allowed "
          "near the edges and nothing important in the corners (the corners are cut away). Camera: a three-quarter front "
          "side view, slightly above, like a close product shot of the vehicle: its front (and its gun or nose) points "
          "toward the right of the picture and we see its front and its left side. The picture is never "
          "mostly background, sky or ground, and never mostly ammunition or small parts: any secondary items are small "
          "and beside the main subject. The background is the subject's own setting, visible only around it, filling the "
          "frame to every edge (no plain or white background, no border, no frame), simple, softly out of focus and a "
          "little darker toward the edges, so the subject's bold silhouette stands out clearly at a tiny size. Square 1:1 "
          "image.")
# the look of each unit, written once and used in its icon and in any banner that shows it, so they agree (an original, generic design)
R_LOOK = {
    'soldier': ("a soldier in a plain olive-khaki combat uniform, a plain tan helmet with goggles on it, a tan plate carrier "
                "vest with pouches and a generic compact assault rifle"),
    'at': ("a soldier in a plain olive-khaki combat uniform, plain tan helmet and tan plate carrier, carrying a generic "
           "shoulder-fired anti-tank missile launcher: a thick olive tube with a boxy sight unit on its left side"),
    'spec': ("a special forces operator in darker ranger-green kit: a bump helmet with a night-vision mount, a face scarf, a "
             "plate carrier with radio and a generic short carbine with a long suppressor"),
    'para': ("a paratrooper in a plain olive-khaki combat uniform, plain tan helmet, parachute harness and a rifle strapped "
             "to the side"),
    'tank': ("a generic modern main battle tank of an original design: a low, wide, angular welded turret with flat add-on armour "
             "blocks on its front and sides, a long smoothbore gun with a plain thermal sleeve, six road wheels a side under "
             "plain side skirts, olive-khaki paint"),
    'ifv': ("a generic tracked infantry fighting vehicle of an original design: a boxy hull with a steep sloped front, a "
            "small low turret with a slim 30 mm autocannon and a twin missile box on its side, a rear ramp door, six road "
            "wheels a side, olive-khaki paint"),
    'art': ("a generic modern tracked self-propelled howitzer of an original design: a long tank-like tracked hull with six "
            "road wheels a side, a large flat-sided boxy armoured turret set toward the rear of the hull, and a very long "
            "155 mm gun barrel with a plain slotted muzzle brake, raised at a low angle and pointing forward over the "
            "front of the hull; olive-khaki paint"),
    'mlrs': ("a generic six-wheeled armoured military truck of an original design with a boxy armoured cab and, on its rear "
             "bed, a big square launcher box of twelve rocket tubes on a turntable; olive-khaki paint"),
    'sam': ("a generic eight-wheeled military truck of an original design carrying four large square missile canisters on a "
            "launcher frame at its rear and a flat rectangular radar panel folded behind the cab; olive-khaki paint"),
    'jam': ("a generic six-wheeled armoured military truck of an original design with a telescopic mast of short flat "
            "antenna panels and a small dish on its roof; olive-khaki paint"),
    'rcn': ("a generic small, lightly armoured four-wheeled scout car of an original design: a low, flat-sided angular armoured body "
            "with a sharply sloped front plate, a small square windscreen of dark armoured panes, four big off-road wheels, a small remote "
            "machine-gun mount on the roof and a slim telescopic sensor mast with a box-shaped sensor head raised at the rear of the roof; "
            "olive-khaki paint"),
    'heli': ("a generic tandem two-seat attack helicopter of an original design: a narrow angular fuselage with two stepped "
             "cockpits, short stub wings with missile racks, a chin gun turret, a four-blade main rotor and a tail rotor; "
             "matte grey-green paint"),
    'transport': ("a generic four-engine military transport plane of an original design: a fat high-wing fuselage, four "
                  "turboprop engines, a raised T-tail and a rear cargo ramp; matte grey"),
    'int': ("a generic single-seat twin-engine interceptor jet of an original design: a long pointed nose, a large delta wing "
            "with small canards near the cockpit, one single tall tail fin; light grey"),
    'jet': ("a generic two-seat multirole strike fighter of an original design: a thick fuselage with side air intakes, "
            "swept wings, two engines and twin vertical tails; grey-green"),
    'asf': ("a generic large air superiority fighter of an original design: a long flat faceted fuselage, broad wings with "
            "rounded tips, rectangular intakes under the cockpit and twin outward-canted tails; dark grey"),
    'drone': ("a generic recon UAV of an original design: a slim pale grey fuselage with a rounded bulbous nose, very long "
              "straight thin wings, an inverted V-tail, a rear pusher propeller and a sensor ball under the nose"),
    'swarm': ("small generic loitering drones of an original design, each a small grey tube-shaped body about a metre long "
              "with X-shaped folding wings and a small rear propeller"),
    'sdrone': ("a generic one-way strike drone of an original design: a grey delta-wing body with a pointed nose, small "
               "upright fins at the wingtips and a rear propeller"),
    'bomb': ("a generic heavy jet bomber of an original design: a long slim fuselage, high swept wings with four jet engines "
             "in single pods under them, a tall swept single tail; light grey"),
    'stealth': ("a generic stealth bomber of an original design: a wide, flat, tailless blended wing with a pointed nose, a "
                "straight swept leading edge and a W-shaped trailing edge, smooth dark grey"),
    'mpa': ("a generic maritime patrol aircraft of an original design: a long low-wing fuselage with four turboprop engines, "
            "a radar bulge under the nose and a long thin boom sticking out of the tail; light grey"),
    'awacs': ("a generic airborne radar plane of an original design: a twin-engine jet airliner-shaped body with a long "
              "flat rectangular radar beam mounted on a short pylon along the top of its fuselage; light grey"),
    'frig': ("a generic modern frigate of an original design: a sleek grey hull with smooth angled stealthy sides, one tall "
             "enclosed pyramid mast, a single gun on the bow and a helicopter deck at the stern"),
    'crui': ("a generic large guided-missile cruiser of an original design: a long grey hull, a big blocky superstructure "
             "with flat radar panels on its sides, two gun turrets forward and rows of flush missile hatches on deck"),
    'carr': ("a generic large aircraft carrier of an original design: a long flat grey flight deck with an angled landing "
             "strip, one compact block-shaped island on the right side with a single mast, a few plain grey jets parked on "
             "deck"),
    'sub': ("a generic attack submarine of an original design: a long dark grey cylindrical hull, a short sail (fin) set "
            "well forward with small dive planes, a cross-shaped tail"),
    # the new ships (docs/NEW-SHIPS-PROPOSAL.md on master, section 6): written to read clearly apart from frig, crui and sub above
    'corv': ("a generic small, short, low coastal corvette of an original design: a short, stocky grey hull with a raked bow and a low "
             "freeboard, one single-barrel gun in a small turret on the bow, a squat square anti-submarine rocket launcher of short tubes "
             "just behind it, one compact boxy superstructure amidships with a short dark pole mast carrying a small flat radar, one short "
             "funnel, and a small open deck at the stern"),
    'dest': ("a generic destroyer of an original design, bigger than a frigate and smaller than a cruiser: a long, slender grey hull with "
             "a high, flared, raked bow, one single gun on the bow, a flush block of square vertical missile hatches in front of the "
             "bridge, two separate angular deckhouses with open deck between them, a tall dark pole mast on the forward one, two square "
             "funnels side by side on the after one, a helicopter hangar and a plain flight deck at the stern"),
    'ssbn': ("a generic ballistic missile submarine of an original design: a very long, slim, dark grey-black cylindrical hull, much "
             "longer than an attack submarine, a tall narrow sail set well forward, and behind it a long, flat missile deck with two "
             "straight rows of eight round missile hatches side by side, a cross-shaped tail and one large propeller"),
    'cm': ("a generic cruise missile of an original design: a slim grey cylindrical body with a rounded nose, two small "
           "straight wings at its middle, four small tail fins and a small air intake under its belly"),
    'bm': ("a generic ballistic missile of an original design: a tall olive-grey cylindrical rocket with a pointed cone nose, "
           "carried on a big eight-wheeled transporter-erector truck"),
    'truck': ("a generic six-wheeled military cargo truck of an original design with a flat-front armoured cab and a "
              "canvas-covered rear bed; olive-khaki paint"),
}
L = R_LOOK
# a banner: <name>: <scene>; the main subject large, inside the middle band (R_BANNER says how)
R_BANNERS = {   # rbs-<category>: one wide scene per research category
    'rbs-inf': ("Infantry Corps: a squad of five infantry soldiers, each " + L['soldier'] + ", advancing in a loose line from "
                "the left toward the right across a dry grass field, seen from the side at a slight three-quarter angle, close "
                "enough that the soldiers are tall in the frame (heads to boots inside the middle band)."),
    'rbs-arm': ("Armoured Forces: two main battle tanks, each " + L['tank'] + ", driving from the left toward the right along "
                "a dusty desert track, close to the camera and large in the frame, seen from the side at a slight three-quarter "
                "front angle, a thin trail of dust behind their tracks; flat sand desert with low mesas far away."),
    'rbs-sup': ("Artillery & Air Defence: in the centre-right a self-propelled howitzer, " + L['art'] + ", and just behind it "
                "on the right a mobile air defence launcher, " + L['sam'] + ", its canisters raised at a steep angle; both close "
                "and large, seen from the side at a slight three-quarter angle, on dry open steppe."),
    'rbs-aas': ("Air Assault: two attack helicopters, each " + L['heli'] + ", flying low and fast from the left toward the "
                "right just above a ridge of dry hills, close to the camera and large in the frame, seen from the side at a slight "
                "three-quarter front angle."),
    'rbs-tac': ("Tactical Air: two fighter jets, " + L['jet'] + ", flying side by side in close formation from the left "
                "toward the right, close to the camera and large in the frame (the nearer jet spans about a third of the width), "
                "seen from the side at a slight angle, above a soft layer of clouds; a calm, evenly lit sky."),
    'rbs-uns': ("Unmanned Systems: one recon UAV, " + L['drone'] + ", flying from the left toward the right, close to the "
                "camera and large in the frame (its long wings span about half the width), seen from slightly below at a "
                "three-quarter front angle; a hazy evening sky over far desert hills."),
    'rbs-str': ("Strategic Air: one heavy bomber, " + L['bomb'] + ", flying from the left toward the right high above the "
                "clouds, close to the camera and large in the frame (its wings span about half the width), seen from the side "
                "and slightly below at a three-quarter front angle."),
    'rbs-nav': ("Navy: an aircraft carrier, " + L['carr'] + ", sailing toward the right at sea, close to the camera and large "
                "in the frame (its hull spans about half the width and its island and deck fill the middle band), seen from "
                "the side at a slight three-quarter front angle, one small frigate far behind it on the left; calm sea."),
    'rbs-msl': ("Strategic Weapons: a ballistic missile on its launch truck, " + L['bm'] + ", the missile raised to a steep "
                "angle, close to the camera and large in the frame, seen from the side at a slight three-quarter angle, at a "
                "desert launch site at dusk; no flame and no smoke."),
    'rbs-cmd': ("Command & Logistics: a convoy of three military cargo trucks, each " + L['truck'] + ", driving from the left "
                "toward the right along a straight dirt road, close to the camera and large in the frame, the lead truck "
                "biggest, seen from the side at a slight three-quarter front angle, a little dust behind; open farmland."),
}
R_FOCUS = {'rbs-inf': 0.385}   # a banner's vertical centre for its strip crop, as a share of the height (0.5 when not listed)

# ---- THE BIG MOMENTS (final polish, round 2): one wide scene each for the war warning and the two end screens, in the start screen's
# war room (send assets/art/menu-background.webp with --ref: it is attached as the room to keep). 21:9 at 2K, sources saved as
# assets/art-src/moment-<name>.webp (q92); --prep-moments crops the middle 3:1 strip and shrinks it to assets/art/moment-<name>.webp
# (M_OUT, at most about 120 KB). The game loads a picture only when its screen opens.
# moment-victory and moment-defeat are in the game; moment-war is not: the war warning is the plain sheet again (owner, 2026-11-30;
# docs/DECISIONS.md UI-8), so it was taken out of assets/ (its cost stays in the log). The Defeat screen came back as round 2 had it (owner,
# 2026-12-02; UI-9), with its picture from git history: no new picture was made.
M_STYLE = ("The attached picture is the room: a dark, modern, fictional military command centre with curved rows of operator desks, "
           "steel gantries and a domed concrete ceiling, lit mostly by teal-cyan monitor light. Draw the SAME room and the same world "
           "(same architecture, materials, desks and screens, same photographic, cinematic look, same film grain and shallow haze), "
           "at the moment described here; do not copy its camera or its people exactly. Style: a realistic, cinematic film still, "
           "anamorphic wide lens, deep shadows, soft volumetric haze, rich but controlled colour.\n\n"
           "Framing: an ultra-wide panorama for a long, thin title banner. Only a horizontal strip through the middle of the picture "
           "will be shown, so keep everything that matters (people, the big wall display, the light sources) inside the middle third of "
           "the height, spread across the whole width, with calm dark room above and below. Keep the upper left a little darker and "
           "calmer than the rest: a title is laid over it. 21:9 image.\n\n"
           "Rules: every person is a generic, anonymous adult seen from behind, from the side or in half shadow, no recognisable face "
           "of any real person. Plain dark fictional uniforms and plain dark work clothes with no insignia, no rank marks, no medals, "
           "no patches, no national colours. Every screen shows only abstract glowing shapes: plain map outlines, rings, dots, bars and "
           "lines. Absolutely no readable text, no letters, no numbers, no words on any screen, wall, desk or paper. No flags, no "
           "emblems, no logos, no trademarks, no watermark, no frame, no border.")
MOMENTS = {   # moment-<name>: what happens in the room
    'moment-war': ("The command room on red alert, seconds after war is declared. Red emergency beacons and red strip lights cut "
                   "through the teal monitor glow, so the room is half deep red and half teal. Officers and operators hurry to their "
                   "stations, some half running, one leaning over a desk and pointing at a screen, with a little motion blur on the "
                   "people who move. On the far wall a very large display shows a dark world map with glowing red warning marks: red "
                   "rings, red triangles and red arcs spreading across it. Tense, urgent, dangerous."),
    'moment-victory': ("The same command room at dawn, the war just won. Warm golden morning light pours in from high openings on "
                       "one side and mixes with the soft teal of the monitors, long warm light shafts in the haze. The staff have "
                       "risen from their desks: they stand in small groups, relieved and tired, two of them shaking hands, one with "
                       "a hand on a colleague's shoulder, a few quietly applauding. The very large wall display is calm: a world map "
                       "in soft, steady teal and gold with no warning marks. Proud, calm, hopeful."),
    'moment-defeat': ("The same command room abandoned after a lost war. Every screen and the very large wall display are dark and "
                      "dead, a few of them cracked. One single dim amber emergency lamp still glows on a wall and throws a weak pool "
                      "of light across empty desks; the rest of the room is cold blue-grey shadow. An overturned office chair lies in "
                      "the aisle, loose papers are scattered over the floor and the desks, a headset hangs from its cable, fine dust "
                      "hangs in the air and catches the light. Nobody is in the room. Silent, cold, final."),
}
M_OUT = (1680, 560)   # the middle 3:1 strip
M_FOCUS = {}          # a picture's vertical centre for its strip crop, as a share of the height (0.5 when not listed)
M_REVIEW = (
    "You are the quality checker for the pictures of a strategy game. Picture 1 is the NEW picture to check: a wide scene shown as a "
    "banner on one of the game's big screens. {refs}\n\nWhat the new picture was asked to show:\n{what}\n\n"
    "Check the new picture against this checklist, each point on its own:\n"
    "1. THE MOMENT: it shows the moment asked for, with the mood asked for, readable at a glance.\n"
    "2. SAME WORLD: it is the same kind of room as the reference (a dark, modern military command centre with operator desks and "
    "monitors) in the same photographic, cinematic look; not a drawing, not a cartoon, not a bright office.\n"
    "3. NO TEXT: no readable text, letters, numbers or words anywhere (screens, walls, desks, papers); abstract shapes are fine.\n"
    "4. NO REAL MARKS: no flags, no national colours, no emblems, logos or trademarks, no real insignia, rank marks, medals or "
    "uniforms of real forces, no recognisable real person.\n"
    "5. FRAMING: a wide panorama; everything that matters sits in the middle third of the height, so a 3:1 strip through the middle "
    "still tells the moment; the upper left is calm and dark enough for a white title.\n"
    "6. CLEAN: no frame, border, watermark, split picture, or badly broken anatomy that catches the eye.\n\n"
    'Answer with JSON only, in this shape: {{"verdict": "PASS" or "FLAG", "reasons": ["short plain reason", "..."]}}. '
    "Use PASS only if all six points are fine (reasons may then be empty). Use FLAG if any point fails or you are unsure, and "
    "name each failed point by its number and a short plain reason (under 20 words each).")

def prep_moments(names):
    """crops a moment picture to the 3:1 strip around its focus and shrinks it to M_OUT, saved as webp in assets/art/ (at most about 120 KB)"""
    from PIL import Image
    for n in names:
        im = Image.open(os.path.join(OUT, f'{n}.webp')).convert('RGB'); w, h = im.size
        sh = round(w * M_OUT[1] / M_OUT[0]); cy = M_FOCUS.get(n, 0.5) * h; y0 = int(max(0, min(h - sh, cy - sh / 2)))
        im = grain(im.crop((0, y0, w, y0 + sh)).resize(M_OUT, Image.LANCZOS), 1.6, n)
        dst = os.path.join(ROOT, 'assets', 'art', f'{n}.webp')
        for q in (80, 76, 72, 68, 64, 60):
            im.save(dst, 'WEBP', quality=q, method=6)
            if os.path.getsize(dst) <= 120 * 1024: break
        print(f'{os.path.relpath(dst, ROOT)}  {im.size[0]}x{im.size[1]}  q{q}  {os.path.getsize(dst) // 1024} KB')
# ---- THE LOBBY PICTURES (docs/SHOP-SUBSCRIPTION-PROPOSAL.md section 5; owner, 2026-12-04 07:07: "yes to the core list (19) and the 12
# menu icons. No badge per length."). Names lb-<slot>; the page's picture table (index.html LOBBY_ART) reads assets/art/lb-<slot>.webp.
# Two kinds: 'scene' (a full picture, saved as webp q92) and 'cut' (a glossy Style 2 object on plain grey, saved as <name>.grey.png plus a
# transparent <name>.png by cutout(), like ICONS). --prep-lobby crops and shrinks them into assets/art/. References (assets/art-src/lb-ref-*):
# the gold icon res-gold-x.g2 (art-gold-g2 8f734dc, its 1K source icon-g2-gold-crossed) and Style 2's money and iron (art-gemini-1203),
# copied here as webp so the prompts can be made again from this branch; the war room is assets/art/menu-background.webp.
# Every gold pack is drawn from the gold icon (not each from the pack before, as the proposal said): one batch instead of six in a row.
LB_ROOM = 'assets/art/menu-background.webp'
LB_G2 = ['assets/art-src/lb-ref-money.webp', 'assets/art-src/lb-ref-iron.webp']
LB_GOLD = ['assets/art-src/lb-ref-gold-x.webp']
LB_RULES = ("Rules: every person is a generic, anonymous adult seen from behind, from the side or in half shadow, no recognisable face of any "
            "real person. Plain dark fictional uniforms with no insignia, no rank marks, no medals, no patches, no national colours. Any "
            "screen or map shows only abstract glowing shapes (outlines, rings, dots, lines). Absolutely no readable text, no letters, no "
            "numbers, no words anywhere. No flags, no emblems, no logos, no trademarks, no watermark, no frame, no border. Vehicles and "
            "aircraft are original generic designs with no markings, not copies of a real model.")
LB_SCENE = ("Style: a realistic, cinematic film still, like the attached picture of the game's command room when one is attached: the same "
            "palette (deep teal-slate shadows, teal-cyan light, small warm gold accents), the same photographic look, film grain and soft "
            "haze. Deep shadows, controlled colour, not a cartoon, not a drawing. " + LB_RULES)
LB_WIDE = ("Framing: an ultra-wide panorama for a long, thin banner. Only a horizontal strip through the middle of the picture will be "
           "shown, so keep everything that matters inside the middle third of the height, spread across the whole width, calm and darker "
           "above and below. Keep the left third a little darker and calmer: a title is laid over it. 21:9 image.")
LB_CUT = ("Match exactly the attached reference icons: the same glossy game-icon render (bold simple shapes, smooth shine and bright "
          "highlights, a light rim along the edges, a thin dark navy outline around the whole shape), the same three-quarter view from "
          "slightly above, the same soft studio light from the upper left. One single object (or the one set asked for), centred, "
          "filling about 80 percent of the frame with a small even margin, nothing cut off. Background: a plain, flat, uniform light "
          "grey (#D9D9D9) with no cast shadow, no shadow plate, no ground. It must read clearly at 40 pixels. No text, no letters, no "
          "numbers, no flags, no national emblems, no logos, no watermark. Square 1:1 image.")
def _lb(kind, aspect, size, refs, text): return {'kind': kind, 'aspect': aspect, 'size': size, 'refs': refs, 'text': text}
LOBBY_PICS = {
    'lb-menu-banner': _lb('scene', '21:9', '2K', [LB_ROOM], "The main menu's banner: a modern battle at dusk seen from a low hill. A column "
        "of generic modern tanks and armoured vehicles crosses an open plain from left to right, raising dust; two attack helicopters fly "
        "low over them; far away, smoke rises from a burning town on the horizon. The sky is deep teal-slate with a band of warm gold light "
        "low on the horizon. Dramatic, wide, readable at a glance."),
    'lb-game-card': _lb('scene', '1:1', '1K', [LB_ROOM], "The current game's card picture: one officer, seen from behind and slightly to "
        "the side, leans over a glowing map table in the dark command room with both hands on its edge; the table shows a dark world map "
        "drawn in teal-cyan lines with a few small warm gold markers. The officer fills the left half of the square, the glowing table the "
        "lower right. Square 1:1 image."),
    'lb-map-world64': _lb('scene', '1:1', '1K', [LB_ROOM], "The map thumbnail of the game's only map, World War III: the whole Earth as a "
        "dark globe floating against near-black teal space, seen a little from above, its continents outlined in thin glowing teal-cyan "
        "lines with a faint grid of meridians and parallels, small warm gold points of light on the land, a soft cyan glow at its rim. "
        "The globe is centred and fills about 85 percent of the square. Square 1:1 image."),
    'lb-deal-gold': _lb('scene', '2:3', '1K', [LB_ROOM], "A deal card picture, tall and narrow: a short stack of gleaming gold bars on a dark "
        "steel table in the command room, lit from above by a warm golden spotlight, with soft gold sparks and glints floating in the "
        "haze around it; the room behind is dark teal and out of focus. The bars sit in the lower middle; the top third of the picture "
        "is calm and dark, for a headline. Portrait 2:3 image."),
    'lb-deal-starter': _lb('scene', '2:3', '1K', [LB_ROOM], "A deal card picture for a new commander's welcome offer, tall and narrow: on "
        "a dark steel table, an open dark-navy leather dispatch case with gold corners, and beside it a small neat stack of gold bars, "
        "both lit by a warm spotlight from above; the command room behind is dark teal and out of focus. The objects sit in the lower "
        "middle; the top third of the picture is calm and dark, for a headline. Portrait 2:3 image."),
    'lb-deal-sub': _lb('scene', '2:3', '1K', [LB_ROOM], "A deal card picture for the War Cabinet membership, tall and narrow: a long, dark "
        "briefing table in a private war-cabinet room, seen from one end, with empty leather chairs on both sides and a glowing teal "
        "world map on the wall at the far end; a warm gold lamp light falls on the table. Nobody is in the room. The top third of the "
        "picture is calm and dark, for a headline. Portrait 2:3 image."),
    'lb-pass-banner': _lb('scene', '21:9', '2K', [LB_ROOM], "The Command Pass banner, the start of a new season: at dawn, a row of generic "
        "modern jet fighters and armoured vehicles stands on a wide airfield apron in long low light, crews walking between them, the "
        "sky going from deep teal to a band of warm rose-gold at the horizon. Hopeful, a beginning."),
    'lb-news-1': _lb('scene', '16:9', '1K', [LB_ROOM], "A news picture for a new update of the game: operators in the dark command room, "
        "seen from behind, look up at a very large wall display that shows a fresh, glowing teal world map with new gold highlights. "
        "Calm, new. Landscape 16:9 image."),
    'lb-news-2': _lb('scene', '16:9', '1K', [LB_ROOM], "A news picture for a polish round: a single generic modern main battle tank on a "
        "wet road at dusk, freshly washed, its hull catching sharp rim light, puddles reflecting teal sky and warm gold street light. "
        "Crisp and clean. Landscape 16:9 image."),
    'lb-news-3': _lb('scene', '16:9', '1K', [LB_ROOM], "A news picture announcing seasons: a column of generic military trucks and "
        "armoured vehicles winds along a mountain road that runs from autumn forest in the foreground into snow higher up, under a "
        "teal evening sky with a warm gold glow on the peaks. Landscape 16:9 image."),
    'lb-shop-header': _lb('scene', '21:9', '2K', [LB_ROOM], "The shop's banner: the SAME command room as the attached picture (same "
        "architecture, desks, screens, light), but at its far end a huge round steel vault door stands open, and inside the vault, "
        "shelves of neatly stacked gold bars glow warm gold under spotlights; their gold light spills out into the teal room. Nobody "
        "is in the picture. Rich, calm, inviting."),
    'lb-sub-badge': _lb('cut', '1:1', '1K', LB_G2, "The War Cabinet membership badge: a heraldic shield in deep navy enamel with a "
        "polished gold rim; on it a gold globe drawn with a few meridian and parallel lines, and two curved gold laurel branches crossing "
        "below the shield, wrapping its lower edges; one small teal gem at the top of the shield."),
    'lb-season-emblem': _lb('cut', '1:1', '1K', LB_G2, "A season emblem: a hexagonal medal of polished silver with a deep crimson enamel "
        "centre, a raised five-pointed silver star in the middle, and a thin ring of small silver laurel leaves around the edge."),
    'lb-ic-profile': _lb('cut', '1:1', '1K', LB_G2, "A menu icon for the player's profile: a modern military officer's peaked cap in dark "
        "olive with a black glossy visor and a plain gold band, with no badge on it."),
    'lb-ic-games': _lb('cut', '1:1', '1K', LB_G2, "A menu icon for the games: two crossed modern military rifles of generic design, dark "
        "steel with olive furniture, crossed in an X."),
    'lb-ic-shop': _lb('cut', '1:1', '1K', LB_G2 + LB_GOLD, "A menu icon for the shop: a small dark steel strongbox with its lid open, full "
        "of glossy gold bars like the attached gold icon."),
    'lb-ic-pass': _lb('cut', '1:1', '1K', LB_G2, "A menu icon for the season pass: a glossy silver five-pointed star medal hanging from a "
        "short crimson ribbon with a thin silver stripe."),
    'lb-ic-more': _lb('cut', '1:1', '1K', LB_G2, "A menu icon for 'more': a dark leather field notebook with a steel clip and a short "
        "olive pencil lying across it."),
    'lb-ic-stats': _lb('cut', '1:1', '1K', LB_G2, "A menu icon for statistics: three upright glossy bars of different heights, teal, "
        "standing on a small dark steel plate, like a 3D bar chart."),
    'lb-ic-ranking': _lb('cut', '1:1', '1K', LB_G2, "A menu icon for the ranking: a glossy gold trophy cup with two handles on a short "
        "dark navy base."),
    'lb-ic-social': _lb('cut', '1:1', '1K', LB_G2, "A menu icon for social: two generic military walkie-talkie radios in olive and black, "
        "standing side by side, their short antennas up."),
    'lb-ic-news': _lb('cut', '1:1', '1K', LB_G2, "A menu icon for the news: a folded newspaper in cream paper with only grey wavy lines and "
        "a grey picture block for print (no letters), seen at a three-quarter angle."),
    'lb-ic-missions': _lb('cut', '1:1', '1K', LB_G2, "A menu icon for missions: a round target of three red and white rings with a dark "
        "steel dart stuck in its centre."),
    'lb-ic-sub': _lb('cut', '1:1', '1K', LB_G2, "A menu icon for the War Cabinet membership: a dark navy leather dispatch case (a "
        "commander's briefcase) with polished gold corners, a gold clasp and a short handle, closed."),
    'lb-ic-looks': _lb('cut', '1:1', '1K', LB_G2, "A menu icon for looks (cosmetics): a small glossy rectangular flag-frame of polished "
        "gold, empty inside with a plain teal enamel field, on a short gold stand (no flag or design on it)."),
}
_PACK = ["one single gold bar lying at a slight angle", "two gold bars, one leaning on the other",
         "a small stack of gold bars: four bars in a 2x2 layer with two more on top, all parallel",
         "a big stack of gold bars: a stepped pyramid of about ten parallel bars in three layers",
         "an open dark olive steel ammunition crate, its lid raised, full of gold bars",
         "two open dark olive steel ammunition crates overflowing with gold bars, a few loose bars lying in front of them"]
for _i, _t in enumerate(_PACK, 1):
    LOBBY_PICS[f'lb-gold-{_i}'] = _lb('cut', '1:1', '1K', LB_GOLD + LB_G2[:1], f"Shop pack {_i} of 6 (the pictures grow with the amount): "
        f"{_t}. The bars look exactly like the bars of the attached gold icon (picture 1): the same glossy gold, shape, shine, rim and "
        "navy outline. The group fills about 80 percent of the frame.")
# ---- THE REDOS of 4 December (owner, 22:51: "questions 1 and 2 yes"): the Games icon (flagged: a flat side view; and its rifles looked
# real), the Command Pass icon (flagged: the stripe too wide, front-on) and news picture 2 (its tank looked real). One try each, in one
# batch with the check. The first versions were renamed <name>.v1.* before the batch, so the new ones take the plain names; news picture
# 2 is an edit of its first version (lb-news-2.v1.webp: the same scene, a made-up tank). The prompts above stay as they were written.
LB_MADE_UP = ("It is an invented, fictional design that must not resemble any real-world model: a viewer who knows the subject should "
              "not be able to name a real model from its shape.")
LOBBY_PICS['lb-ic-games'] = _lb('cut', '1:1', '1K', LB_G2, "A menu icon for the games: two crossed rifles of a made-up design, crossed "
    "in an X. " + LB_MADE_UP + " Each rifle is simple and chunky like a game prop: a smooth, boxy one-piece body like a long rounded "
    "block of dark steel with olive-green side panels; nothing on top of the body (no carry handle, no scope, no sight, no rail); a "
    "plain straight barrel ending in a short square muzzle block; a short straight box magazine under the middle; a plain olive grip; "
    "and a solid olive stock that simply continues the body's straight line to the rear. View: the crossed pair lies tilted back and "
    "is seen in the same three-quarter view from slightly above as the attached icons, so the top surfaces and the thickness of both "
    "rifles show and the pair has real depth; not a flat side profile.")
LOBBY_PICS['lb-ic-pass'] = _lb('cut', '1:1', '1K', LB_G2, "A menu icon for the season pass: a glossy silver five-pointed star medal "
    "hanging from a short crimson ribbon. The ribbon has exactly one thin silver stripe down its middle, a narrow pinstripe about one "
    "tenth of the ribbon's width, not a wide band. View: the medal and its ribbon are seen in the same three-quarter view from slightly "
    "above as the attached icons, turned about 30 degrees to one side, so the star's thickness and bevels and the folded depth of the "
    "ribbon show; not front-on, not flat.")
# ---- ICONS 1210 (owner, 9 December 2026, part 5: "one Gemini art pass, glossy style, so they all match"): the four side buttons of the map
# (home, dispatches, advisor, relations overlay) as painted shield buttons, the air-unit icon of the badge tag and the dug-in shield. All drawn with
# the glossy C14 icons (LB_G2) attached, as 'cut' pictures. The shield buttons' layout (a pointed shield, a painted picture inside) follows what the
# owner showed of another game for LAYOUT only: the look here is the game's own dark steel-teal frame with a cyan rim. docs/ICONS-1210.md.
#   python3 -I tools/prep-icons.py   makes assets/art/sb-*.webp, ic-air-jet(.@2x).webp, ic-dug(.@2x).webp from the cut-outs (no API call)
SB_FRAME = ("A button for the side rail of a strategy game's map: ONE shield-shaped button, seen straight from the front. The shield has a "
    "flat top edge, straight vertical sides and a pointed bottom, like a pentagon, about 52 units wide and 58 units tall, filling the "
    "frame's height with a small margin. A thick, glossy, bevelled frame of dark slate-blue steel runs all round, with a thin bright "
    "cyan-teal glowing line along its inner edge and a light rim on the upper and left edges; inside the frame is a recessed inner "
    "shield-shaped panel holding the painted picture described here, which fills most of the panel. The same soft studio light from "
    "the upper left as the attached icons. ")
SB_TAIL = (" No text, no letters, no numbers, no flags, no emblems, no badge count, no red dot. No outer glow or shadow plate outside the "
    "frame: the frame itself is the outline. Every button of the set is drawn identically in frame, size and light, only the picture "
    "inside differs.")
LOBBY_PICS['lb-sb-home'] = _lb('cut', '1:1', '1K', LB_G2, SB_FRAME + "The painted picture inside: a glossy, painted small house seen from the front, "
    "with a warm cream wall, a dark red-brown pitched roof, a little chimney, one warm lit window and a dark door; it reads as the "
    "'home' sign." + SB_TAIL)
LOBBY_PICS['lb-sb-notes'] = _lb('cut', '1:1', '1K', LB_G2, SB_FRAME + "The painted picture inside: a glossy painted clipboard, a "
    "dark steel board with a bright steel clip at the top holding a cream paper that carries four short lines of plain dark scribble "
    "(not letters, only lines), seen slightly from above, a little tilted; it reads as 'reports and dispatches'." + SB_TAIL)
LOBBY_PICS['lb-sb-advisor'] = _lb('cut', '1:1', '1K', LB_G2, SB_FRAME + "The painted picture inside: a painted head-and-shoulders portrait of a "
    "generic, invented military advisor, a calm grey-haired man of about fifty with a short grey beard stubble, a confident friendly "
    "look straight at the viewer, in a plain dark olive-green peaked service cap with no badge and a plain olive uniform collar with "
    "no insignia, no medals, no patches. A semi-realistic painted game-portrait with soft studio light, shown to the chest, filling "
    "the whole inner panel; not a real person, not a likeness of anyone." + SB_TAIL)
LOBBY_PICS['lb-sb-relations'] = _lb('cut', '1:1', '1K', LB_G2, SB_FRAME + "The painted picture inside: a glossy painted round disc, one "
    "half (the left) bright cream-white and the other half (the right) deep blue-teal, like a half-lit moon or a day-and-night "
    "button, with a soft shine on the lit half; it reads as a 'switch the overlay on and off' sign." + SB_TAIL)
LOBBY_PICS['lb-ic-air'] = _lb('cut', '1:1', '1K', LB_G2, "A small icon of a jet aircraft for the unit-type tag of a map marker, drawn in a "
    "single dark navy blue (#1d2c45) with soft lighter-blue gloss highlights and a few fine light panel lines, so it still reads as a "
    "dark navy silhouette on a white tile. An original, made-up swept-wing fighter jet seen straight from ABOVE (a top-down plan "
    "view), flying diagonally with its nose to the upper right at 45 degrees: a long slim fuselage with a pointed nose, a small "
    "canopy, two broad swept main wings, two smaller tailplanes and two engine nozzles at the back. The aircraft is PERFECTLY SYMMETRICAL about its own long axis (the left wing and tailplane are exact mirror images of the right ones), flat and not banked or tilted, like a flat silhouette plan view of a plane, the whole picture only turned 45 degrees. It must not resemble any real "
    "aircraft. The whole aircraft, wing tips included, fits inside the frame and fills about 85 percent of its diagonal. It must read "
    "as an aeroplane at 16 pixels: bold and simple, a wide wingspan, no clutter, no missiles, no markings, no roundels.")
LOBBY_PICS['lb-ic-dug'] = _lb('cut', '1:1', '1K', LB_G2, "A small icon meaning 'dug in' for the badge of a military force on a map: ONE bold "
    "shield (flat top, curved sides, pointed bottom) in glossy amber-gold, with a dark brown crenellated castle tower (three battlements "
    "on top, a small arched gate) in its upper half, and under it, across the lower half of the shield, a stacked wall of three rows of "
    "tan sandbags with dark seams. A light cream rim along the shield's edge, then a thin dark outline. Chunky and simple: it must be "
    "clearly readable at 14 pixels, with strong contrast between the amber shield, the dark castle and the tan bags. No text, no "
    "letters, no numbers, no emblem, no flag.")
for _n in ('lb-sb-home', 'lb-sb-notes', 'lb-sb-advisor', 'lb-sb-relations', 'lb-ic-air', 'lb-ic-dug'): LOBBY_PICS[_n]['flat'] = True   # (seen from the front or from above, not in the three-quarter view)
LOBBY_PICS['lb-news-2'] = _lb('scene', '16:9', '1K', ['assets/art-src/lb-news-2.v1.webp'], "A news picture for a polish round. The "
    "attached picture is the first version of this picture. Make the SAME scene: the same wet road at dusk, the same camera, framing "
    "and composition, the same street lamps, power poles, trees and distant chimneys, the same puddles and reflections, the same teal "
    "sky, warm gold street light and film look. Change only the tank: replace it with one generic modern main battle tank of a "
    "made-up design, at the same size and place in the frame, facing the same way, freshly washed, its hull catching sharp rim light. "
    + LB_MADE_UP + " The made-up tank: a low hull with a steeply sloped front plate and a raised rear deck; a compact turret centred "
    "on the hull with smooth, slightly rounded sides like a flattened pebble, a low flat roof and only one small round sensor dome on "
    "it (no boxes, racks or guns on the roof); a slim plain gun barrel of medium length with no thick sleeve; plain side skirts made "
    "of three large smooth panels covering the upper half of six road wheels; matte dark green-grey paint, no markings. Landscape "
    "16:9 image.")
LOBBY_PICS['lb-news-2']['rev'] = ("Picture 2 is the first version of this picture: the new one should keep its scene, camera and "
    "look, but its tank must be a clearly different, made-up design that does not look like any real tank.")
# ---- THE 30 RANK INSIGNIA (owner, 2026-12-04: "make all 30 with Gemini ... in our new icon style, clear at phone size"). Names rk-01 ..
# rk-30 (rank 1 Recruit .. 30 Commander-in-Chief), 'cut' lobby pictures: drawn on grey, cut out by cutout() like the lb-ic-* menu icons, and
# --prep-lobby makes assets/art/rk-NN.webp (128 px) and rk-NN@2x.webp (256 px). Each is sent with its code-drawn insignia (rank-insignia.js,
# rendered on the art grey as assets/art-src/rk-ref-NN.png) as the layout guide, so the families and the counts of chevrons, rockers, bars and
# stars stay the same, plus the two Style 2 icons for the look. The page shows them only behind a switch (index.html RANK_ART); the code-drawn
# set stays the default until the owner OKs these.
RK_DESIGN = [
    "Recruit: one single plain horizontal bar of olive-green enamel with rounded ends, nothing on it (no chevron yet)",
    "Private: exactly ONE olive-green enamel chevron pointing up (an upside-down V band)",
    "Private 2nd Class: exactly TWO olive-green enamel chevrons pointing up, stacked one above the other with a small gap",
    "Private 1st Class: exactly THREE olive-green enamel chevrons pointing up, stacked with small gaps",
    "Specialist: a navy-blue enamel heraldic shield (flat top, pointed bottom) with exactly ONE polished gold chevron pointing up in its middle",
    "Specialist 2nd Class: a navy-blue enamel heraldic shield with exactly TWO polished gold chevrons pointing up, stacked",
    "Specialist 1st Class: a navy-blue enamel heraldic shield inside a thick polished gold frame, with exactly THREE gold chevrons pointing up, stacked",
    "Lance Corporal: exactly TWO polished gold chevrons pointing up, stacked one above the other",
    "Corporal: exactly THREE polished gold chevrons pointing up, stacked",
    "Sergeant: exactly THREE polished gold chevrons pointing up, and under them exactly ONE gold rocker (a band curving down like a smile)",
    "Staff Sergeant: exactly THREE polished gold chevrons pointing up, and under them exactly TWO gold rockers (bands curving down like a smile), set clearly apart",
    "Gunnery Sergeant: exactly THREE polished gold chevrons pointing up, a small polished SILVER five-pointed star under them, then exactly TWO gold rockers curving down",
    "Sergeant 1st Class: exactly THREE polished gold chevrons pointing up, and under them exactly THREE gold rockers curving down",
    "Master Sergeant: a crimson-red enamel heraldic shield carrying exactly THREE gold chevrons pointing up and, under them, exactly TWO gold rockers curving down",
    "First Sergeant: a crimson-red enamel heraldic shield carrying exactly THREE gold chevrons pointing up, a big polished SILVER diamond (a rhombus) under them, then TWO gold rockers",
    "Sergeant Major: a crimson-red enamel heraldic shield carrying THREE gold chevrons, a small SILVER star and TWO gold rockers, with a gold laurel wreath of a few fat leaves curving up both sides of the shield",
    "Warrant Officer: a short horizontal tab of teal enamel with rounded corners, with exactly ONE polished gold diamond (a rhombus) in its centre",
    "Chief Warrant Officer: a wider horizontal tab of teal enamel with rounded corners, with exactly TWO polished gold diamonds side by side",
    "Second Lieutenant: exactly ONE upright bar of polished GOLD, a tall rounded rectangle standing vertically",
    "First Lieutenant: exactly ONE upright bar of polished SILVER, a tall rounded rectangle standing vertically",
    "Captain: exactly TWO upright bars of polished SILVER standing side by side, parallel, with a clear gap between them",
    "Major: one polished GOLD leaf pointing up, oak-like with a few rounded notches along each edge, a midrib and a short stem",
    "Lieutenant Colonel: one polished SILVER leaf pointing up, oak-like with a few rounded notches along each edge, a midrib and a short stem",
    "Colonel: a pair of polished SILVER spread wings with a small silver shield between them, and one small gold star on the shield",
    "Brigadier General: a navy-blue enamel shoulder board (a wide rounded rectangle) with exactly ONE big polished gold five-pointed star in the centre",
    "Major General: a navy-blue enamel shoulder board (a wide rounded rectangle) with exactly TWO polished gold five-pointed stars side by side",
    "Lieutenant General: a navy-blue enamel shoulder board (a wide rounded rectangle) with exactly THREE polished gold five-pointed stars in a triangle (one above, two below)",
    "General: a navy-blue enamel shoulder board (a wide rounded rectangle) with exactly FOUR polished gold five-pointed stars in a two-by-two square",
    "General of the Army: a round navy-blue enamel disc with exactly FIVE polished gold five-pointed stars set in a ring",
    "Commander-in-Chief: a round crimson-red enamel medal with one big polished gold five-pointed star on it, inside a gold laurel wreath of fat leaves",
]
for _i, _d in enumerate(RK_DESIGN, 1):
    LOBBY_PICS[f'rk-{_i:02d}'] = _lb('cut', '1:1', '1K', [f'assets/art-src/rk-ref-{_i:02d}.png'] + LB_G2,
        f"A player rank insignia for a strategy game, rank {_i} of 30, {_d}. The first attached picture is a flat diagram of this insignia: copy its "
        "shapes, their number, their order from top to bottom and their colours exactly, but render it as a solid, thick, glossy "
        "enamel-and-metal badge like the other attached icons, tilted slightly so it is seen in three-quarter view from slightly above, "
        "with depth on its edges. Bold, simple, chunky shapes with clear gaps between them, so the count reads at 24 pixels. The insignia "
        "is the only object: no ribbon, no pin, no backing card, no extra decoration beyond what is described.")
# ---- PEACE ICON OPTIONS 1210 (owner, 10 December 17:10, point 5): three candidates for the Diplomacy "peace" icon, in the side buttons' look: the
# same shield frame (SB_FRAME_PE, as the finished side button sent as picture 1), a bold painted picture inside that must read at 24 pixels.
# Owner picks. assets/art-src/lb-pe-<dove|hand|flag>.png; tools/prep-peace.py makes assets/art/peace-opt-*.webp (no API call).
LB_SB_REF = ['assets/art-src/lb-ref-sb.webp'] + LB_G2[:1]
SB_FRAME_PE = ("Picture 1 is a finished button of a set: draw ONE more button of the same set, with exactly the same shield-shaped frame (flat top edge, "
    "straight vertical sides, pointed bottom, about 52 units wide and 58 units tall, thick glossy dark slate-blue steel with a thin glowing "
    "cyan-teal line along its inner edge, a light rim on the upper and left edges, a recessed inner shield-shaped panel), the same size, the same "
    "soft studio light from the upper left, the same flat light grey background. Only the painted picture inside the panel differs. It must read as "
    "PEACE at a glance even at 24 pixels: very bold, very simple, one big shape that fills most of the panel, high contrast against the panel, "
    "no fine detail. ")
SB_TAIL_PE = (" No text, no letters, no numbers, no real flags, no emblems, no red cross, no weapons. No outer glow or shadow plate outside the "
    "frame: the frame itself is the outline.")
LOBBY_PICS['lb-pe-dove'] = _lb('cut', '1:1', '1K', LB_SB_REF, SB_FRAME_PE + "The painted picture inside: a glossy painted white dove in flight, "
    "wings raised and spread, seen from the side, holding a small green olive branch with a few leaves in its beak; soft grey-blue shading on the "
    "white feathers so it keeps its shape. The panel behind it is a calm mid-blue so the white dove stands out strongly." + SB_TAIL_PE)
LOBBY_PICS['lb-pe-hand'] = _lb('cut', '1:1', '1K', LB_SB_REF, SB_FRAME_PE + "The painted picture inside: a glossy painted handshake seen from "
    "the side, two forearms in plain dark olive-green and dark navy sleeves clasping hands in the middle, big simple hands with warm skin tones "
    "(one slightly lighter, one slightly darker), thumbs clearly over the grip; the clasp is the centre and fills the panel. The panel behind it is "
    "a calm mid-blue." + SB_TAIL_PE)
LOBBY_PICS['lb-pe-flag'] = _lb('cut', '1:1', '1K', LB_SB_REF, SB_FRAME_PE + "The painted picture inside: a glossy painted plain white flag of "
    "truce on a slim brown wooden pole, the pole standing slightly slanted, the pure white cloth waving to the right with two soft folds and "
    "light grey-blue shading, no emblem or marking at all on it. The panel behind it is a calm mid-blue so the white cloth stands out strongly." + SB_TAIL_PE)
for _n in ('lb-pe-dove', 'lb-pe-hand', 'lb-pe-flag'): LOBBY_PICS[_n]['flat'] = True
# ---- ICONS 1211 (owner, 11 December 02:02, points 6 and 7): doctrine emblem options and the diplomacy relation icons. Candidates only, nothing wired.
# Emblems: lb-em-<nato|east|china|europe|export>-<a|b|c> (the shield button, its panel in the group's colour). Diplomacy: lb-dp-<rel>-f (framed, as lb-pe-dove)
# and lb-dp-<rel>-b (bold, no frame, for the small list size); the framed peace icon is lb-pe-dove (the owner's pick), lb-dp-peace-b its bold twin.
# tools/prep-icons-1211.py makes the candidates in assets/art-src/cand-icons-1211/ (not assets/art: the build is at its file limit).
_SB_BASE = SB_FRAME_PE.split(" It must read as ")[0].replace("Only the painted picture inside the panel differs.", "Only the picture inside the panel (and the panel's colour) differs.")
SB_TAIL_G = " No text, no letters, no numbers, no real flags, no real emblems or insignia, no stars, no crosses. No outer glow or shadow plate outside the frame: the frame itself is the outline."
EM_COL = {'nato': 'a calm strong blue', 'east': 'a deep crimson', 'china': 'a warm gold-yellow', 'europe': 'a deep teal', 'export': 'a warm sand-tan'}
EM_DESIGN = {
  'nato-a': "two bold white-silver chevrons stacked and pointing up, like a rising double rank mark, filling the panel",
  'nato-b': "one big faceted cut gem, a white-cyan diamond seen from the front with bright facets, filling the panel (quality)",
  'nato-c': "one big upright silver spearhead pointing up, with a bright centre ridge, filling the panel (precision)",
  'east-a': "one big white six-sided shield with a smaller crimson shield inside it, filling the panel",
  'east-b': "a tight three-by-three grid of nine identical small white-silver round shields, big and evenly spaced (massed numbers)",
  'east-c': "a steel tank-trap hedgehog: three thick gunmetal beams crossed in the middle like a star of six points, bold and heavy",
  'china-a': "one big dark-red triangle with a round gold dot in its middle, on the gold panel, filling the panel",
  'china-b': "one big gunmetal cogwheel with eight thick teeth and a round hub hole, filling the panel (production)",
  'china-c': "one big dark steel blacksmith's anvil seen from the side with two bright orange sparks above it (production)",
  'europe-a': "a white open ring (a gap at the top right) crossed by one thick horizontal white bar through its middle, filling the panel",
  'europe-b': "a white hexagonal microchip node: a bold hexagon with a glowing core and three short thick circuit lines running out of its sides (technology)",
  'europe-c': "a white satellite dish seen from the side, tilted, with a short mast and three bold radio arcs coming out of it (technology)",
  'export-a': "a white globe: a bold circle with two curved meridian lines and one equator line, filling the panel",
  'export-b': "one stout round stone watchtower with battlements at the top and a small arched door, white-cream stone (home guard)",
  'export-c': "a bold arched fortress gateway seen from the front, cream stone, with a dark open door and a small flag-less tower on each side (home guard)",
}
for _k, _d in EM_DESIGN.items():
    _g = _k.split('-')[0]
    LOBBY_PICS[f'lb-em-{_k}'] = _lb('cut', '1:1', '1K', LB_SB_REF, _SB_BASE + f" It is a doctrine emblem: very bold, very simple, one big shape that fills most of the panel, high contrast, no fine detail, readable at 24 pixels. The painted picture inside: {_d}. The panel behind it is {EM_COL[_g]}, a rich but not neon colour, so the picture stands out strongly." + SB_TAIL_G)
    LOBBY_PICS[f'lb-em-{_k}']['flat'] = True
DP_REF = ['assets/art-src/lb-pe-dove.png']   # the framed dove the owner picked: picture 1 of every framed relation icon
DP_THING = {
  'war': "a bold glossy fiery orange-red explosion burst with a yellow-white core and sharp pointed rays, like a blast star",
  'truce': "a plain white flag of truce on a slim brown wooden pole, the pole slightly slanted, the pure white cloth waving to the right with two soft folds, no marking on it",
  'peace': "a glossy painted white dove in flight, wings raised and spread, seen from the side, holding a small green olive branch with a few leaves in its beak",
  'nap': "a rolled parchment treaty scroll tied with a red ribbon and sealed with a big round gold wax seal, no writing on it, tilted a little",
  'pass': "a red-and-white striped road barrier boom raised up into the open position beside its post, with a bold green arrow passing under it to the right",
  'ally': "one big open eye in white and light blue with a dark round pupil, with a bold bright cyan signal arc on each side (shared eyes, shared intelligence)",
}
for _r, _t in DP_THING.items():
    if _r != 'peace':
        LOBBY_PICS[f'lb-dp-{_r}-f'] = _lb('cut', '1:1', '1K', DP_REF, "Picture 1 is a finished button of a set, with a painted white dove inside. " + _SB_BASE.replace("Picture 1 is a finished button of a set: draw ONE more button of the same set, with exactly", "Draw ONE more button of the same set, with exactly") + f" It is the icon of a diplomatic relation: very bold, very simple, one big shape that fills most of the panel, high contrast, no fine detail, readable at 24 pixels, painted in exactly the same glossy style, outline weight and shading as the dove. The painted picture inside: {_t}. The panel behind it is a calm mid-blue like the dove's." + SB_TAIL_G)
        LOBBY_PICS[f'lb-dp-{_r}-f']['flat'] = True
DP_BOLD = ("Draw ONLY the painted picture, with NO frame, NO shield, NO panel and NO background shape: just the object itself on the flat grey. It is the bold small-size "
    "version of the picture in the attached button(s): the same painted subject and the same colours and glossy painted style, but simpler, chunkier and heavier: one "
    "chunky silhouette, much thicker dark navy outline (about 4 percent of the picture's width), far fewer details, larger shapes, strong contrast, filling about 85 "
    "percent of the frame. It must still read clearly at 16 pixels on a dark background. ")
for _r, _t in DP_THING.items():
    _f = 'assets/art-src/lb-pe-dove.png' if _r == 'peace' else f'assets/art-src/lb-dp-{_r}-f.png'
    LOBBY_PICS[f'lb-dp-{_r}-b'] = _lb('cut', '1:1', '1K', [_f] + ([] if _r == 'peace' else ['assets/art-src/lb-dp-peace-b.png']),
        ("Picture 1 is a finished button of a set with its painted picture. " + ("" if _r == 'peace' else "Picture 2 is the bold unframed dove of the same set: the new picture must match its weight, outline and style. ")) + DP_BOLD +
        f"The subject: {_t}." + SB_TAIL_G.split(" No outer glow")[0] + " No glow, shadow plate or frame around it: the outline of the object itself is its edge.")
    LOBBY_PICS[f'lb-dp-{_r}-b']['flat'] = True
LB_OUT = {'21:9': (1680, 560), '1:1': (512, 512), '2:3': (480, 720), '16:9': (800, 450)}   # --prep-lobby sizes (a 21:9 picture: its middle 3:1 strip)
LB_REVIEW = (
    "You are the quality checker for the menu and shop pictures of a strategy game. Picture 1 is the NEW picture to check. {refs}\n\n"
    "What the new picture was asked to show:\n{what}\n\n"
    "Check the new picture against this checklist, each point on its own:\n"
    "1. SUBJECT: it shows what was asked for, readable at a glance at a small size.\n"
    "2. STYLE: {style}\n"
    "3. FRAMING: {frame}\n"
    "4. NO TEXT: no readable text, letters, numbers or words anywhere.\n"
    "5. NO REAL MARKS: no flags, national colours, emblems, logos, trademarks, real insignia or recognisable real person; no copy of a "
    "real product line for line.\n"
    "6. CLEAN: no frame, border, watermark, split picture, duplicated object or badly broken anatomy that catches the eye.\n\n"
    'Answer with JSON only, in this shape: {{"verdict": "PASS" or "FLAG", "reasons": ["short plain reason", "..."]}}. '
    "Use PASS only if all six points are fine (reasons may then be empty). Use FLAG if any point fails or you are unsure, and "
    "name each failed point by its number and a short plain reason (under 20 words each).")
def lb_text(name):
    P = LOBBY_PICS[name]
    if P['kind'] == 'cut': return P['text'] + '\n\n' + (LB_CUT.replace('the same three-quarter view from slightly above, ', '') if P.get('flat') else LB_CUT)   # (flat: its own view, front or from above)
    sc = LB_SCENE.replace("like the attached picture of the game's command room when one is attached", 'like the attached first version') if P.get('rev') else LB_SCENE
    assert sc != LB_SCENE or not P.get('rev')
    return P['text'] + '\n\n' + sc + ('\n\n' + LB_WIDE if P['aspect'] == '21:9' else '')
def lb_review_text(name, refs):
    P = LOBBY_PICS[name]; cut = P['kind'] == 'cut'
    if name.startswith('rk-'): return LB_REVIEW.format(refs='Picture 2 is the flat layout diagram it was made from: the shapes, their COUNT (chevrons, rockers, bars, stars, diamonds), order and colours must match it, but the new picture must be a glossy 3D badge, not flat. Pictures 3 and 4 are the style references (glossy game icons): compare the style only.',
        what=f"a player rank insignia, rank {int(name[3:])} of 30, {RK_DESIGN[int(name[3:]) - 1]}; a glossy enamel-and-metal badge in three-quarter view.", style='a glossy game-icon render like pictures 3 and 4: bold simple shapes, shine and highlights, a light rim, a thin dark navy outline, three-quarter view from slightly above, light from the upper left; not a photograph, not a flat drawing. It must also match picture 2 in the number and kind of its parts.',
        frame='one insignia, whole, centred, filling about 80 percent of the frame, on a plain flat light grey background with no shadow plate, ground or other objects; readable at 24 pixels.').replace(
        'emblems, logos, trademarks, real insignia or recognisable real person', 'national emblems, logos or trademarks (the generic rank shapes asked for, chevrons, rockers, bars, leaves, wings, stars and laurels, are fine)')
    rt = P['rev'] if P.get('rev') else ('The other attached picture(s) are the style references it was made from (glossy game icons' + (', the first one the gold icon whose bars it must match' if LB_GOLD[0] in refs and name.startswith('lb-gold') else '') + '): compare the style only.') if cut else \
         ('Picture 2 is the style reference: the game\'s command room. Compare the palette and the look only, not the subject.' if refs else 'There is no reference picture.')
    style = ('a glossy game-icon render like the references: bold simple shapes, shine and highlights, a light rim, a thin dark navy outline, '
             'three-quarter view from slightly above, light from the upper left; not a photograph, not a flat drawing.') if cut else \
            ('a realistic, cinematic film still in a dark teal-slate palette with teal-cyan light and small warm gold accents; not a cartoon, not a drawing.')
    frame = ('one object (or the one set asked for), whole, centred, filling about 80 percent of the frame, on a plain flat light grey background '
             'with no shadow plate, ground or other objects.') if cut else \
            ({'21:9': 'a wide panorama; everything that matters sits in the middle third of the height, so a 3:1 strip through the middle still tells it.',
              '2:3': 'a tall card picture; the subject in the lower middle, the top third calm and dark enough for a white headline.'}.get(P['aspect'],
              'the subject is whole, clear and well placed in the frame.'))
    return LB_REVIEW.format(refs=rt, what=P['text'], style=style, frame=frame)
def prep_lobby(names):
    """lobby pictures into assets/art/: scenes cropped (a 21:9 picture to its middle 3:1 strip) and shrunk to LB_OUT as webp (light grain);
    cut-outs (the transparent <name>.png) trimmed and shrunk to 256 px with alpha (the menu icons 128 px and an @2x of 256 px)"""
    from PIL import Image
    for n in names or list(LOBBY_PICS):
        P = LOBBY_PICS[n]; dst = os.path.join(ROOT, 'assets', 'art', f'{n}.webp')
        if P['kind'] == 'cut':
            src = os.path.join(OUT, f'{n}.png')
            if not os.path.exists(src): print(f'{n}: not made'); continue
            im = Image.open(src).convert('RGBA'); px = 128 if n.startswith(('lb-ic-', 'rk-')) else 256
            im.resize((px, px), Image.LANCZOS).save(dst, 'WEBP', quality=90, method=6)
            if px == 128: im.resize((256, 256), Image.LANCZOS).save(dst[:-5] + '@2x.webp', 'WEBP', quality=90, method=6)
        else:
            src = os.path.join(OUT, f'{n}.webp')
            if not os.path.exists(src): print(f'{n}: not made'); continue
            im = Image.open(src).convert('RGB'); w, h = im.size; ow, oh = LB_OUT[P['aspect']]
            if P['aspect'] == '21:9': sh = round(w * oh / ow); y0 = (h - sh) // 2; im = im.crop((0, y0, w, y0 + sh))
            im = grain(im.resize((ow, oh), Image.LANCZOS), 1.4, n)
            for q in (82, 78, 74, 70, 66):
                im.save(dst, 'WEBP', quality=q, method=6)
                if os.path.getsize(dst) <= 110 * 1024: break
        print(f'{os.path.relpath(dst, ROOT)}  {os.path.getsize(dst) // 1024} KB')
# rbs-inf (owner): the strip starts just above the helmets, so the row crop takes the feet, never the heads
# R_SHARE: one picture for every node of an upgrade type that appears in several unit lines (owner: reuse one icon per type);
# the game maps those nodes to ri-t-<type> (index.html rKey). A generation reuses its unit's unlock picture (no picture of its own)
R_SHARE = {'Firepower': 't-fp', 'Protection': 't-pr', 'Drop Tanks': 't-drop', 'Ceramic Body Armour': 't-armor', 'Naval Gunnery': 't-navgun'}
R_ICONS = {   # ri-<key>: cat-<category> (the category icon), a unit unlock or a unique upgrade (its node id), or a shared type (t-<type>)
    'ri-cat-inf': ("Infantry Corps: a modern infantry soldier in full combat gear (helmet, body armour, rifle held ready), "
                   "advancing in a slight crouch across a dusty field, seen from the front left in three-quarter view, from "
                   "the knees up; the face is in the shadow of the helmet."),
    'ri-u_tank': ("Main Battle Tank: one modern main battle tank seen from the front left in three-quarter view, its long main "
                  "gun pointing slightly to the right, standing on dusty open ground."),
    'ri-art_shell': ("Extended-Range Shells (an upgrade of the Mobile Artillery, a self-propelled howitzer): the artillery gun "
                     "itself is the main subject: " + R_LOOK['art'] + ", seen from the front left in a three-quarter front "
                     "side view (the same angle as a close product shot of a tank), close up and filling most of the box, "
                     "standing on dusty open ground. Beside its front left track stand only three small, slender artillery "
                     "shells with pointed noses, upright, plain olive with one plain brass band, each only about as tall as a "
                     "road wheel, small next to the gun: a small detail, not a subject."),
    # ---- category icons
    'ri-cat-arm': "Armoured Forces: " + L['tank'] + ", seen head-on from a low angle, slightly from its left, its gun pointing just past the viewer, kicking up dust.",
    'ri-cat-sup': "Artillery & Air Defence: " + L['art'] + ", its long barrel raised high at a steep firing angle, seen from a low angle at its front left, on dry steppe.",
    'ri-cat-aas': "Air Assault: " + L['heli'] + ", flying low toward the viewer over dry hills, banking slightly, seen from its front left.",
    'ri-cat-tac': "Tactical Air: " + L['jet'] + ", banking in a turn high in the sky, seen from slightly above its front left, filling the box.",
    'ri-cat-uns': "Unmanned Systems: " + L['drone'] + ", flying toward the viewer, seen head-on from slightly below its front left, the long wings spanning the box.",
    'ri-cat-str': "Strategic Air: " + L['bomb'] + ", flying above the clouds, seen from below its front left, big and close, filling the box.",
    'ri-cat-nav': "Navy: the bow and forward superstructure of " + L['frig'] + ", cutting through grey waves toward the viewer, seen from a low angle at its front left.",
    'ri-cat-msl': "Strategic Weapons: " + L['bm'] + ", the missile raised upright on the truck, seen from its front left at a desert launch site at dusk.",
    'ri-cat-cmd': ("Command & Logistics: a generic six-wheeled armoured command vehicle of an original design with several tall whip "
                   "antennas, a small satellite dish on its roof and a folded awning on its side; olive-khaki paint; seen from its front left on a dirt road."),
    # ---- unit unlocks
    'ri-u_inf': "Motorized Infantry: two soldiers, each " + L['soldier'] + ", jumping down from the back of " + L['truck'] + ", the truck filling most of the box, seen from its rear left corner.",
    'ri-u_at': "Anti-Tank Infantry: " + L['at'] + ", kneeling and aiming the launcher on his shoulder toward the right, seen from his front left, from the knees up.",
    'ri-u_spec': "Special Forces: " + L['spec'] + ", moving in a crouch with the carbine ready through rocky ground at dusk, seen from his front left, from the knees up.",
    'ri-u_para': "Paratroopers: " + L['para'] + ", hanging under a round olive parachute canopy as he comes down, the canopy and the soldier both in the box, seen from his front left; a hazy landscape far below.",
    'ri-u_ifv': "Infantry Fighting Vehicle: " + L['ifv'] + ", standing on dusty ground, seen from its front left.",
    'ri-u_art': ("Mobile Artillery: a battery of three self-propelled howitzers in a row, each " + L['art'] + ", their barrels "
                 "raised, the nearest one firing with a small, short muzzle flash and a small puff at the muzzle (allowed here), "
                 "the nearest gun big in the front, the other two behind it, seen from the front left on dry steppe."),
    'ri-u_mlrs': "Rocket Artillery: " + L['mlrs'] + ", its launcher box raised at a steep angle, seen from its front left on dusty ground.",
    'ri-u_sam': "Mobile SAM: " + L['sam'] + ", its canisters raised upright and the radar panel unfolded, seen from its front left.",
    'ri-u_jam': "Mobile Jammer: " + L['jam'] + ", its antenna mast raised, seen from its front left on a dirt track.",
    'ri-u_rcn': "Recon Vehicle: " + L['rcn'] + ", driving along a dirt track on a low grassy ridge, scouting ahead, seen from its front left.",
    'ri-u_heli': "Attack Helicopter: " + L['heli'] + ", hovering low over dry grass, seen from its front left, close.",
    'ri-u_int': "Interceptor: " + L['int'] + ", climbing steeply in a clear sky, seen from its front left, close.",
    'ri-u_jet': "Strike Fighter: " + L['jet'] + ", flying level above clouds, seen from its front left, close.",
    'ri-u_asf': "Air Superiority Fighter: " + L['asf'] + ", flying level high in the sky, seen from its front left, close.",
    'ri-u_drone': "Recon UAV: " + L['drone'] + ", flying level high over hazy hills, seen from its front left; the long wings may reach the edges.",
    'ri-u_swarm': "Swarm Drones: a pack of about eight " + L['swarm'] + ", flying together in a loose cluster toward the right, the nearest ones big, seen from their front left.",
    'ri-u_sdrone': "Strike Drone: " + L['sdrone'] + ", flying low and fast over a desert, seen from its front left, close.",
    'ri-u_bomb': "Heavy Bomber: " + L['bomb'] + ", flying high above the clouds, seen from its front left, close.",
    'ri-u_stealth': "Stealth Bomber: " + L['stealth'] + ", flying high in an evening sky, seen from slightly above its front left, close.",
    'ri-u_mpa': "Maritime Patrol Aircraft: " + L['mpa'] + ", flying low over a grey sea, seen from its front left, close.",
    'ri-u_awacs': "AWACS: " + L['awacs'] + ", flying high in a clear sky, seen from its front left, close.",
    'ri-u_frig': "Frigate: " + L['frig'] + ", at sea, seen from its front left, close.",
    'ri-u_crui': "Cruiser: " + L['crui'] + ", at sea, seen from its front left, close.",
    'ri-u_carr': "Aircraft Carrier: " + L['carr'] + ", at sea, seen from above its front left, close, the hull filling the box.",
    'ri-u_sub': "Attack Submarine: " + L['sub'] + ", surfaced and moving through calm sea, seen from its front left, close.",
    'ri-msl1': "Cruise Missiles: " + L['cm'] + ", flying low over a calm sea, seen from its front left, close and filling the box; no flame.",
    'ri-msl2': "Ballistic Missiles: " + L['bm'] + ", the missile lying flat on the truck, ready to be raised, seen from the truck's front left.",
    # ---- shared upgrade types (one picture each, used on every node of that type)
    'ri-t-fp': ("Firepower (a weapons upgrade for every unit): the turret and long gun barrel of " + L['tank'] + ", seen close "
                "from its front left, the barrel and its muzzle sharp in front, a small box of guided missiles on the turret side."),
    'ri-t-pr': ("Protection (an armour upgrade for every unit): the front corner of " + L['tank'] + "'s hull and turret, close "
                "up, thick new add-on armour blocks bolted on, one block shown cut open at its edge to reveal layered ceramic and steel plates."),
    'ri-t-drop': ("Drop Tanks: close under the wing of a grey generic fighter jet in flight, two big teardrop-shaped external "
                  "fuel tanks hanging on pylons, seen from below its front left, the tanks and the wing filling the box."),
    'ri-t-armor': "Ceramic Body Armour: " + L['soldier'] + ", from the chest up, his thick tan ceramic-plate vest the main thing, seen from his front left.",
    'ri-t-navgun': "Naval Gunnery: the single gun turret on the bow of " + L['frig'] + ", an angular stealthy turret with a long barrel, close up from its front left.",
    # ---- unique upgrades (Infantry Corps)
    'ri-inf_build': "Rapid Mobilisation: soldiers climbing quickly into the back of " + L['truck'] + ", the truck filling the box, seen from its rear left corner.",
    'ri-inf_terr': "Rough-Ground Drills: " + L['soldier'] + ", climbing a steep rocky forest slope, seen from his front left, from the knees up.",
    'ri-at_warhead': "Tandem Warheads: " + L['at'] + ", aiming the launcher; a missile with a long thin spike nose shows at the front of the tube; seen from his front left, close.",
    'ri-at_eye': "Thermal Sights: " + L['at'] + ", aiming at dusk through a big boxy thermal sight on the launcher, seen from his front left, close.",
    'ri-spec_terr': "Mountain & Arctic Training: " + L['spec'] + " in white-grey snow camouflage, on a snowy mountain ridge, seen from his front left, from the knees up.",
    'ri-spec_eye': "Night Optics: " + L['spec'] + ", four-tube night-vision goggles lowered over his eyes, in the blue light of dusk, seen from his front left, head and shoulders.",
    'ri-spec_airlift': "Air-Transportable: special forces operators sitting by the open rear ramp inside " + L['transport'] + ", seen from inside, the ramp and the sky beyond.",
    # Armoured Forces
    'ri-ifv_gun': "30 mm Autocannon: the turret of " + L['ifv'] + ", close up from its front left, the slim autocannon barrel the main thing.",
    'ri-ifv_spd': "Uprated Powerpack: " + L['ifv'] + ", driving fast toward the viewer over a dusty track, a dust cloud behind, seen from its front left.",
    'ri-ifv_terr': "Amphibious Kit: " + L['ifv'] + ", swimming across a calm brown river with a bow wave, seen from its front left.",
    'ri-tank_armor': "Composite Armour: the turret front of " + L['tank'] + ", close up from its front left, the thick angular armour blocks the main thing.",
    'ri-tank_gun': "Smoothbore Main Gun: " + L['tank'] + ", seen from its front left, close, the long gun barrel crossing the box toward the right.",
    'ri-tank_terr': "Wide Tracks: " + L['tank'] + ", driving through deep mud, seen from a low angle at its front left, its wide tracks prominent.",
    'ri-tank_eng': "Turbine Engines: " + L['tank'] + ", speeding over dry ground with a cloud of dust and a faint heat shimmer over its rear deck, seen from its front left.",
    # Recon Vehicle (docs/RECON-VEHICLE-PROPOSAL.md on master, section 3; Firepower and Protection use t-fp and t-pr; ri-rcn_spd can be left out, the game then shows ri-ifv_spd)
    'ri-rcn_optics': ("Mast-Mounted Sensors: the sensor head on top of the raised telescopic mast of " + L['rcn'] + ", close up from its front left: a "
                      "box-shaped head with two round camera lenses and a small flat dark laser window, the top of the vehicle's roof below it, hazy hills far behind."),
    'ri-rcn_spd': "Uprated Powerpack: " + L['rcn'] + ", driving fast toward the viewer along a dusty dirt road, a dust cloud behind it, seen from its front left.",
    'ri-rcn_camo': ("Signature Reduction: " + L['rcn'] + ", standing still at the edge of a wood under a draped camouflage net with leaves woven into it, "
                    "its front, its wheels and its raised mast still clearly showing, seen from its front left."),
    # Artillery & Air Defence
    'ri-art_radar': ("Counter-Battery Radar: a generic six-wheeled military truck of an original design carrying a big flat "
                     "rectangular radar panel raised upright on its rear; olive-khaki; seen from its front left."),
    'ri-art_guided': "Guided Shells: one long, slim guided artillery shell with four small steering fins near its nose and folding tail fins, in flight high in the sky, seen from the side, filling the box.",
    'ri-mlrs_reload': "Rapid Reload: " + L['mlrs'] + ", a small crane arm lowering a fresh launcher box onto its rear, seen from its front left.",
    'ri-mlrs_rng': "Extended-Range Rockets: " + L['mlrs'] + ", its launcher box raised very steeply toward the sky, seen from a low angle at its front left.",
    'ri-sam_seek': "Improved Seekers: the nose of a surface-to-air missile with a glassy seeker dome, sliding out of its square canister on " + L['sam'] + ", close up.",
    'ri-sam_spd': "Shoot-and-Scoot: " + L['sam'] + ", its launcher lowered, driving fast along a dusty road, seen from its front left.",
    'ri-jam_band': "Wideband Jamming: " + L['jam'] + ", its mast raised high with many antenna panels, seen from a low angle at its front left.",
    # Air Assault
    'ri-heli_rng': "Long-Range Tanks: " + L['heli'] + ", two long external fuel tanks on its stub wings, flying, seen from its front left.",
    'ri-heli_atgm': "Fire-and-Forget Missiles: the stub wing of " + L['heli'] + ", close up, a rack of four anti-tank missiles under it, the cockpit behind.",
    'ri-para_airlift': "Long-Range Airlift: " + L['transport'] + ", flying high above the clouds, seen from its front left, close.",
    # Tactical Air
    'ri-int_msl': "Radar-Guided Missiles: " + L['int'] + ", long slim missiles under its wings, seen close from below its front left.",
    'ri-jet_pgm': "Precision Munitions: " + L['jet'] + ", carrying guided bombs with small tail fins under its wings, seen close from below its front left.",
    'ri-jet_lo': "Stealth Airframes: " + L['jet'] + " reshaped with smooth faceted stealthy surfaces and no weapons under its wings, dark grey, seen from its front left.",
    'ri-asf_radar': "Look-Down Radar: the nose of " + L['asf'] + ", its radome opened on a ground stand to show a flat round radar array, in a hangar, close up from its front left.",
    # Unmanned Systems
    'ri-swarm_rng': "Booster Rockets: one of " + L['swarm'] + ", leaving its launch tube with a small booster rocket under it, a short small flame (allowed here), seen from its front left.",
    'ri-swarm_pack': "Bigger Salvo: a generic six-wheeled truck with a big box launcher of many small square tubes on its rear, raised, seen from its front left.",
    'ri-sdrone_rng': "Satellite Link: " + L['sdrone'] + " with a small dome antenna on its back, flying high, seen from above its front left.",
    'ri-sdrone_hit': "Bunker-Buster Warhead: " + L['sdrone'] + ", diving steeply toward a low grey concrete bunker on the ground below, seen from its front left.",
    # Strategic Air
    'ri-bomb_ecm': "Defensive Jammers: " + L['bomb'] + ", with long jamming pods under its wing tips, seen close from below its front left.",
    'ri-bomb_up': "Strategic Bomber Upgrade: " + L['bomb'] + ", taking fuel from the boom of a grey tanker plane above it (only the boom and the tanker's tail visible), seen from its front left.",
    'ri-stealth_bay': "Enlarged Bomb Bay: " + L['stealth'] + ", seen from below its front left, its long bomb bay doors open.",
    'ri-stealth_rng': "Flying-Wing Tanks: " + L['stealth'] + ", flying over a vast open ocean far from land, seen from above its front left.",
    'ri-mpa_sonar': "Sonobuoy Field: " + L['mpa'] + ", flying low over the sea, a small sonobuoy dropping under a little parachute below it, seen from its front left.",
    'ri-mpa_torp': "Homing Torpedoes: " + L['mpa'] + ", its bomb bay open with a slim torpedo dropping out, low over the sea, seen from below its front left.",
    'ri-awacs_radar': "High-Power Radar: the long radar beam on top of " + L['awacs'] + ", close up from above its front left, the fuselage below.",
    'ri-awacs_link': "Fighter Data Link: " + L['awacs'] + ", with two small grey fighter jets flying close beside it, seen from its front left.",
    # Navy
    'ri-frig_sonar': "Towed Sonar: the stern of " + L['frig'] + ", a thick cable running from it into the white wake, seen from above its rear left.",
    'ri-frig_aa': "Area Air Defence: the foredeck of " + L['frig'] + ", a block of vertical missile launch hatches open, close up from its front left; no flame.",
    'ri-crui_rng': "Long-Range Bombardment: " + L['crui'] + ", its two forward gun turrets trained to the right with barrels raised high, seen from its front left.",
    'ri-carr_deck': "Flight-Deck Crews: on the flight deck of " + L['carr'] + ", a plain grey fighter jet on the catapult with deck crew in muted coloured vests around it, seen from its front left.",
    'ri-carr_spd': "Nuclear Propulsion: " + L['carr'] + ", at high speed with a big white bow wave, seen from a low angle at its front left.",
    'ri-sub_torp': "Heavy Torpedoes: the bow of " + L['sub'] + ", under water, a torpedo tube door open, seen from its front left in blue-green water.",
    'ri-sub_quiet': "Quiet Drive: " + L['sub'] + ", gliding silently deep under water in dim blue-green light, its shrouded propeller at the tail, seen from its front left.",
    # New ships (docs/NEW-SHIPS-PROPOSAL.md on master, section 6): 3 unit unlocks and 5 upgrade icons. Firepower, Protection and Naval Gunnery use
    # t-fp, t-pr and t-navgun; Sonar Dip uses ri-frig_sonar and Quiet Patrol ri-sub_quiet (borrowed, no new picture)
    'ri-u_corv': "Corvette: " + L['corv'] + ", patrolling in coastal waters with a low, hazy rocky coastline far behind it, seen from its front left, close.",
    'ri-u_dest': "Destroyer: " + L['dest'] + ", at sea, seen from its front left, close.",
    'ri-u_ssbn': "Ballistic Missile Submarine: " + L['ssbn'] + ", surfaced and moving through calm sea, all its missile hatches closed, seen from its front left, close.",
    'ri-corv_asw': ("ASW Rockets: the anti-submarine rocket launcher on the foredeck of " + L['corv'] + ", close up from its front left: the squat square "
                    "box of short round tubes on its turntable, raised at an angle and aimed out over the sea, the gun turret just in front of it; no flame, no smoke."),
    'ri-corv_spd': "Fast Hull: " + L['corv'] + ", racing at high speed with a big white bow wave and spray, seen from a low angle at its front left.",
    'ri-dest_asw': ("ASW Torpedoes: a triple torpedo tube mount on the deck side of " + L['dest'] + ", close up from its front left: three short, "
                    "thick tubes side by side, trained out over the side, the rounded nose of a slim grey torpedo showing in the open end of one tube; the grey sea beyond."),
    'ri-dest_amd': ("Area Missile Defence: the bridge and foredeck of " + L['dest'] + ", close up from its front left: big flat square radar panels on the "
                    "sides of the forward deckhouse and the flush block of square vertical missile hatches in front of it, all hatches closed; a calm evening sky; no flame."),
    'ri-ssbn_tubes': ("Extra Missile Tubes: the long missile deck behind the sail of " + L['ssbn'] + ", surfaced, close up from above its front left: "
                      "the two rows of round hatches, two of them open on their hinges showing the round tops of the empty missile tubes inside; no missile, no flame."),
    # Strategic Weapons
    'ri-cm_rng': "Cruise Missile Range: " + L['cm'] + ", flying low over the sea toward a distant coast, seen from its front left; no flame.",
    'ri-cm_spd': "Cruise Missile Speed: " + L['cm'] + ", flying very fast low over a desert with a little motion blur in the ground, seen from its front left; no flame.",
    'ri-bm_rng': "Ballistic Missile Range: a tall olive-grey ballistic missile climbing high above the clouds, a short bright exhaust under it (allowed here), seen from the side.",
    'ri-bm_pow': "Heavier Warhead: the cone-shaped nose section of a ballistic missile, close up on a work stand in a hangar, seen from its front left.",
    'ri-msl3': ("Anti-Missile Shield: a generic missile defence battery of an original design: an eight-wheeled truck with a "
                "big flat square radar panel, and behind it a launcher truck with large canisters raised upright; seen from its front left."),
    'ri-sat1': "Reconnaissance Satellites: a generic satellite of an original design with two wide solar panel wings and a camera pod, in orbit above the Earth, seen from its front left.",
    # Command & Logistics
    'ri-log1': "Motorized Supply: " + L['truck'] + ", loaded with crates, driving along a dirt road, seen from its front left.",
    'ri-log2': ("Combat Engineers: a generic tracked armoured engineer vehicle of an original design with a big dozer blade at "
                "its front and a folded crane arm on top, pushing earth, seen from its front left."),
    'ri-nav3': "Amphibious Doctrine: a generic landing craft with its bow ramp down at a sandy beach, " + L['ifv'] + " rolling down the ramp, seen from the front left.",
    'ri-log3': ("Field Hospitals: a generic military ambulance truck of an original design, plain olive with no markings, "
                "parked beside a large plain olive field tent at dusk, seen from its front left."),
}
R_BANNER_OUT, R_ICON_OUT = (2240, 560), 256

def grain(im, sigma, seed):
    """adds a light, fixed (seeded by the name) monochrome grain of about sigma levels: a dither against colour banding"""
    import numpy as np, zlib
    from PIL import Image
    a = np.asarray(im, dtype=np.float32); rng = np.random.default_rng(zlib.crc32(seed.encode()))
    a = a + rng.normal(0, sigma, a.shape[:2])[..., None]
    return Image.fromarray(np.clip(np.rint(a), 0, 255).astype(np.uint8))

def prep_research(names):
    """crops a research banner to a 4:1 strip around its focus and shrinks it to R_BANNER_OUT; shrinks an icon to
    R_ICON_OUT square; both saved as webp in assets/art/"""
    from PIL import Image
    for n in names:
        src = os.path.join(OUT, f'{n}.webp')
        if not os.path.exists(src): src = src[:-5] + '.png'
        im = Image.open(src).convert('RGB'); w, h = im.size
        if n in R_BANNERS:
            sh = round(w / 4); cy = R_FOCUS.get(n, 0.5) * h; y0 = int(max(0, min(h - sh, cy - sh / 2)))
            im = im.crop((0, y0, w, y0 + sh)).resize(R_BANNER_OUT, Image.LANCZOS); q = 80
        else:
            s0 = min(w, h); im = im.crop(((w - s0) // 2, (h - s0) // 2, (w + s0) // 2, (h + s0) // 2)).resize((R_ICON_OUT, R_ICON_OUT), Image.LANCZOS); q = 84
        im = grain(im, 1.6 if n in R_BANNERS else 1.0, n)   # a light grain so smooth skies do not band in the webp
        dst = os.path.join(ROOT, 'assets', 'art', f'{n}.webp'); im.save(dst, 'WEBP', quality=q, method=6)
        print(f'{os.path.relpath(dst, ROOT)}  {im.size[0]}x{im.size[1]}  {os.path.getsize(dst) // 1024} KB')

EDIT = ("Edit the attached picture. Change only this: {}. Keep everything else exactly as it is: every building, pier, "
        "crane, ship and the dry dock, their shapes, positions, sizes and directions, the camera angle, framing, lighting, "
        "shadows, colours and the plain flat light grey background. Do not add or remove anything.")
EDIT_V2 = ("Edit the attached picture of a building: it is one level of a building that grows from level 1 to level 5. Keep the "
           "same building and everything already in it exactly as it is (same designs, colours, materials, camera angle, lighting, "
           "shadow direction, rendering style and plain flat light grey background); you may scale the whole picture down a little "
           "so the additions fit. Add only this: {}. The result is the same building clearly grown, filling the frame with a small "
           "margin, nothing cut off, no text, no letters, no flags, no markings, no logos.")
GROW = ("The attached picture shows a facility drawn small in the middle of the frame, with empty light grey space around it. "
        "Turn it into the next, clearly larger level of the same base: keep every existing piece exactly where it is and at "
        "exactly its current size, and build the additions in the empty space around it so the larger base fills the frame "
        "with a small margin; every piece stays fully inside the frame, none touching or crossing its edge. Add: {}. New "
        "pieces have the same scale as the existing ones and the same rendering style, camera angle, lighting, shadow "
        "direction, colours and layout direction{}")
GROW_END = {   # per building, after "layout direction"
    'naval-yard': (": every new pier is parallel to the existing piers and joins the same row of piers, its long axis running "
                   "from the upper left to the lower right, and every new ship lies parallel to the existing ships, bow to the "
                   "lower right. The background stays a plain flat uniform light grey. No coastline, no water, no ground slab, "
                   "no text, no flags."),
    'army-base': (": new buildings line up with the existing ones along the same diagonal axes, in the same clean, simplified "
                  "3D game-asset look as the existing pieces. The background stays a plain flat uniform light grey. No ground "
                  "slab, base platform or outline around the whole base, no text, no letters, no flags, no emblems."),
    'recruiting-office': (", with the same realistic level of detail: new buildings line up with the existing ones along the "
                   "same diagonal axes. The background stays a plain flat uniform light grey. No ground slab, base platform "
                   "or outline around the whole base, no text, no letters, no emblems."),
    'army-hq': (": new wings are joined to the existing building along the same diagonal axes, so it stays one compact building "
                "with its few props. One single building, not a compound: no fence, no perimeter wall around it (short sandbag "
                "walls and blast walls at its front are fine), no lawn, no trees, no paved yard, no ground patch, no road. The "
                "background stays a plain flat uniform light grey with only the soft shadows: no ground slab, base platform or "
                "outline around the building. A plain flag without any emblem is allowed. No text, no letters, no numbers, no "
                "emblems, no logos, no watermark."),
}
GROW_TEXT = {   # per building, instead of GROW
    'army-hq': ("The attached picture shows one realistic military headquarters building with its few props, drawn small in the "
                "middle of the frame, with empty light grey space around it. Turn it into the next, clearly larger and more "
                "fortified level of the same building: keep everything already there exactly as it is, where it is and at "
                "exactly its current size, shape and colour (the building, its roof details, the curved sandbag wall, the "
                "machine-gun sandbag ring, the roof flag and the vehicles), and build the additions onto it and in the empty "
                "space close around it, so the larger building fills the frame with a small margin; every piece stays fully "
                "inside the frame, none touching or crossing its edge. Add: {}. New parts have the same scale as the existing "
                "ones and the same realistic rendering, weathered materials, dark olive and sand colours, camera angle and "
                "height, lighting, shadow direction and layout direction{}"),
}
SHRINK = 0.8   # a GROWS picture: the level before is shrunk to this in the middle of the frame, leaving room for the additions

API = 'https://generativelanguage.googleapis.com/v1beta/'
LOG = os.path.join(OUT, 'gen-art-log.jsonl')
# estimate only (third-party listings of the Gemini API prices, Nov 2026): output and thinking tokens $30 per million
# (a 1K picture is about 1,120 tokens, $0.0336), input $0.50 per million; batch jobs half price. The real bill is in Google AI Studio.
OUT_USD, IN_USD, BATCH = 30e-6, 0.5e-6, 0.5

# ---- NEW ART STYLE (v2): every new building subject (names starting "v2-") uses STYLE_V2. The older STYLE / STYLE_REAL /
# STYLE_CLEAN stay only as the record of how the old pictures were made.
# Owner's rule: ONE design per building type. Level 1 is drawn first; every next level (2-5) is then made by EDITING the
# previous level's picture (passed as the reference image), keeping the same building, angle, colours and lighting and only
# adding to it, so each level clearly reads as the same building growing. Levels 2-5 come later, after the owner's OK.
STYLE_V2 = ("Style: a clean, polished 3D strategy-game model render with crisp edges, simplified shapes and clear silhouettes, "
            "readable when shown small. Bright but natural colours, soft even studio lighting from the upper left with a soft "
            "shadow under each object. Slightly realistic materials: real concrete, brushed metal, asphalt and grass with "
            "subtle wear and weathering; not toy-like, not a photograph. Camera: the same fixed angled view from above for "
            "every picture, about 45 degrees down, three-quarter view, at the same scale. Background: a plain, flat, uniform "
            "light grey (#D9D9D9) with only a soft shadow; no base slab, no ground tile, no terrain, no horizon. Cropped tight "
            "and centred so the subject fills about 90 percent of the frame, nothing cut off. Square 1:1 image. Original "
            "generic design. No text, no letters, no numbers, no flags, no emblems, no logos, no watermark.")
V2_SCALE = " One-storey buildings are about the same size across the whole set of pictures."
SUBJECTS['v2-army-base-1'] = (
    "A temporary army field camp, level 1 of 5: two short rows of olive-green canvas military tents, low khaki sandbag walls "
    "around the tents and at the entrance, a light chain-link fence with one gate and a small sandbagged guard post, "
    "packed earth between the tents, and three olive-green army trucks parked beside the tents." + V2_SCALE)
SUBJECTS['v2-airbase-1'] = (
    "A small military airbase, level 1 of 5 (new layout, owner's choice 2026-11-17): one long straight asphalt runway with a "
    "white dashed centre line running horizontally along the very top of the picture, a parallel asphalt taxiway a little "
    "below it, joined to the runway by two short angled connector strips; below the taxiway a compact concrete apron with a "
    "slim control tower at its left end, two grey aircraft hangars with arched roofs of a different shape (one wide and one "
    "narrower, side by side, doors facing the taxiway) and one grey fighter jet parked on the apron. Grass strips beside the "
    "runway. Clean, readable, filling the frame, the jet fully inside the frame. No air-defence launchers, no missiles, "
    "no second runway." + V2_SCALE)
SUBJECTS['v2-naval-yard-1'] = (
    "A small military naval yard, level 1 of 5: three straight parallel concrete piers all pointing toward the bottom right of "
    "the picture, each pier's long axis running from the upper left down to the lower right, with two grey frigates "
    "moored alongside; behind the inner ends of the piers (upper left), two long grey warehouses and one small command "
    "building with a radio mast, and one dockside crane. The pieces stand on the plain grey background, which stands in "
    "for land and sea: no coast, no beach, no water, no waves." + V2_SCALE)
SUBJECTS['v2-missile-silo-1'] = (
    "A missile silo site, level 1 of 5: one round concrete silo with a closed, thick steel blast door cover (two sliding "
    "half-doors) set in a circular concrete pad, a small low concrete control bunker beside it, a short asphalt access "
    "road and a low chain-link fence with a gate around the site. No visible missile." + V2_SCALE)
SUBJECTS['v2-arms-industry-1'] = (
    "A small arms factory, level 1 of 5: one large industrial hall of pale concrete and corrugated metal with a sawtooth "
    "roof, a tall slim chimney, a loading dock with two parked grey trucks, a few stacked cargo crates and a small "
    "office annex." + V2_SCALE)
SUBJECTS['v2-recruiting-office-1'] = (
    "A small military recruiting office, level 1 of 5: one single-storey office building of pale concrete with a flat roof "
    "and a large glass front, a covered entrance, a flagpole without a flag, a short paved path in front with a small "
    "green lawn strip, and one parked olive-green jeep." + V2_SCALE)
SUBJECTS['v2-hospital-1'] = (
    "A small military field hospital, level 1 of 5: one single-storey white building with a flat roof and a large GREEN "
    "cross on a white square on the roof (owner's choice: never a red cross, a red cross on white is a protected emblem, 2026-12-04), "
    "a covered ambulance entrance, one white ambulance with a green stripe parked in front, and a short paved path." + V2_SCALE)
SUBJECTS['v2-fortifications-1'] = (
    "A defensive fortification as a cutaway, level 1 of 5: a rounded chunk of ground lifted out and cut open on its front "
    "faces to show the underground concrete bunker inside (a corridor, a command room with a table and a small ammunition "
    "room, reinforced concrete walls), with a layer of soil and rock below, and on top a green grass surface with a few "
    "trees and a small hatch entrance. The cutaway earth block is the subject itself, floating on the plain grey background, "
    "with only a soft shadow." + V2_SCALE)

SUBJECTS['v2-fortifications-map-1'] = (
    "A surface view of a small defensive position, level 1 of 5, seen from above and lying flat on the plain background (no "
    "floating chunk of ground, no cutaway, no cross-section): a low reinforced-concrete bunker entrance set into a patch of "
    "green grass, surrounded by a ring of khaki sandbags, with a short earth trench running from it. Materials and colours "
    "like the attached cutaway bunker. The grass patch has natural irregular edges and fades into the plain background." + V2_SCALE)

# ---- LOCAL INDUSTRY (owner, 2 December 2026: "one look for every resource. The bubble on top shows which resource it produces ... make one
# building as good as any other building in the game, with Gemini, for all 3 levels"; go of 3 December, batch 3). Proposal D18
# (docs/RESOURCE-PROVINCES.md): a province building that raises a resource province's output, levels I-III. One generic processing works
# that shows no one good (the game draws the resource bubble above it). STYLE_V2 and its camera, like bn-arms-* (the owner's words set
# aside the province rule's plainer look and camera for this building only); the province rule's "no ground of its own" stays.
# Level 1 is drawn with two style anchors attached (LI_REFS, given as --ref); levels 2 and 3 GROW from the level before (GROWS), so
# they share its pieces. Sources assets/art-src/ba-v2-local-industry-<1..3>; the map picture bn-local-<n> (tools/cutout-angled.py)
# and the build-menu card b-local-industry-<n> (tools/prep-local.py) are both made from that one picture, at no cost.
#   python3 -I tools/gen-art.py --batch --review --ref assets/art-src/ba-v2-arms-industry-1.webp --ref assets/art-src/ba-v2-hospital-1.webp v2-local-industry-1
#   python3 -I tools/gen-art.py --batch --review v2-local-industry-2      (then the same for -3)
LI_REFS = ['ba-v2-arms-industry-1.webp', 'ba-v2-hospital-1.webp']   # in assets/art-src/
LI_NOGROUND = (" Every piece stands directly on the plain grey background with only its own soft shadow: no ground pad, no slab, no paved "
               "yard, no patch of earth or grass, no outline around the site.")
SUBJECTS['v2-local-industry-1'] = (
    "A small generic industrial processing works in the countryside, level 1 of 3. It raises the output of a raw-material province "
    "and stands for any kind of good, so it must not show any one resource: no oil derricks, no pumpjacks, no mine headframe, no "
    "ore heaps, no logs, no visible goods or cargo. Pieces: one medium processing shed clad in pale grey corrugated steel with a "
    "low pitched roof and a loading bay with a roller door; a short, inclined, covered conveyor running from the shed's side up "
    "to a squat steel hopper on four legs; two small upright cylindrical storage tanks of pale grey metal beside the shed, joined "
    "by a short pipe; one slim steel exhaust stack; and one plain grey flatbed truck at the loading bay. Neutral colours (grey "
    "cladding, pale concrete, brushed steel) with one muted accent colour: dull teal-green doors and trim. Clean and compact, "
    "a little plainer than a city factory: no crowd of vehicles, no fence, no office tower." + LI_NOGROUND + V2_SCALE)
GROW_END['v2-local-industry'] = (": new pieces line up with the existing ones along the same diagonal axes, in the same clean, polished "
    "3D game-model look and the same neutral colours (grey cladding, pale concrete, brushed steel, the same dull teal-green trim). "
    "Still a generic works that shows no one resource: no oil derricks, no pumpjacks, no headframes, no ore heaps, no visible "
    "goods. Every piece stands on the plain flat uniform light grey background with only its own soft shadow: no ground pad, "
    "slab, paved yard, patch of earth or outline around the site. No text, no letters, no numbers, no flags, no emblems, no logos.")
LI_NAMES = ('v2-local-industry-1', 'v2-local-industry-2', 'v2-local-industry-3')
# THE CITY LOOK (owner 2026-12-10 01:41, Step 2): whole ordinary buildings for every town in the world, one shared set (no regional
# styles; only the HQ keeps its own look), at the same camera and light as the level 1-5 building pictures (attached as the style
# anchors: CITY_REFS), so they read as 3D on the map. A hard 30 styles; 6 first (CITY_FIRST), shown on Ankara, then the other 24.
# Ordinary buildings only: no stadiums, nothing that is already a game building. Cut out with tools/cutout-angled.py like the others.
#   python3 -I tools/gen-art.py --batch --review --ref assets/art-src/ba-ab-hospital-3.png --ref assets/art-src/ba-ab-recruiting-office-2.png v2-city-house ...
CITY_REFS = ['ba-ab-hospital-3.png', 'ba-ab-recruiting-office-2.png']   # in assets/art-src/
REF_INTRO['v2-city'] = ("The attached pictures are this game's building pictures: the STYLE ANCHOR. Match them closely in camera angle "
    "(the same angled view from above, about 45 degrees down, three-quarter corner view), lighting from the upper left with the soft "
    "shadow to the lower right, the realistic but clean 3D game-model render, the materials, the colour palette and the plain light "
    "grey background. Draw only the ONE ordinary civilian building described here, not the attached buildings: no vehicles, no "
    "people, no military things, no medical signs.\n\n")
CITY_ALONE = (" A single ordinary civilian city building standing alone, its whole footprint visible, standing directly on the plain "
              "grey background with only its own soft shadow: no ground pad, no slab, no pavement, no garden, no fence, no trees, no "
              "street, no vehicles, no people. Plain neutral colours that can be tinted later: pale render, light concrete, grey or "
              "terracotta roof; no strong colour, no signs, no lettering, no logos." + V2_SCALE)
SUBJECTS['v2-city-house'] = (
    "A small detached two-storey family house: a simple rectangular plan, a pitched terracotta tiled roof with one short chimney, "
    "pale cream rendered walls, white window frames with a few dark windows on each visible side, a small front door under a "
    "tiny porch roof." + CITY_ALONE)
SUBJECTS['v2-city-apartments'] = (
    "A plain six-storey residential apartment block of a modern city: a long rectangular slab, flat roof with a low parapet and "
    "two small rooftop plant boxes, light beige rendered walls in a regular grid of windows, a column of small recessed balconies "
    "on the long side, a simple glass entrance at the ground floor." + CITY_ALONE)
SUBJECTS['v2-city-office'] = (
    "A modern fifteen-storey office tower of a city centre: a slender square tower, blue-grey glass curtain walls in a fine grid "
    "of pale grey metal mullions, a slightly wider two-storey glass lobby podium at its foot, a flat roof with a small plant room "
    "box and a low parapet. Tall: it stands about four times as high as the house." + CITY_ALONE)
SUBJECTS['v2-city-shops'] = (
    "A short row of three joined two-storey shop buildings of a town high street, each a slightly different height and wall "
    "shade (pale cream, light sand, light grey), flat roofs with low parapets, large ground-floor shop windows with plain "
    "awnings in muted grey-green and dull red, small upper-floor windows." + CITY_ALONE)
SUBJECTS['v2-city-factory'] = (
    "A medium civilian factory building of a town's industrial quarter: a long single hall with a sawtooth roof of north-light "
    "skylights, pale grey corrugated steel cladding over a low brick base, two large roller doors on the long side, one slim "
    "round brick chimney at one end, a small flat-roofed two-storey office block joined to the other end." + CITY_ALONE)
SUBJECTS['v2-city-warehouse'] = (
    "A large plain logistics warehouse: a wide low box with a very shallow pitched roof of pale grey metal sheet with a few "
    "translucent skylight strips, light grey insulated metal wall panels, a row of four loading-dock doors along the long "
    "side under a narrow canopy, one personnel door." + CITY_ALONE)
CITY_FIRST = ('v2-city-house', 'v2-city-apartments', 'v2-city-office', 'v2-city-shops', 'v2-city-factory', 'v2-city-warehouse')
SUBJECTS['v2-city-bungalow'] = (
    "A small detached single-storey bungalow: a low rectangular plan with a gently pitched hipped roof of grey-brown tiles, "
    "pale cream rendered walls, white window frames with a few dark windows on each visible side, a small front door with a "
    "narrow porch roof, one short chimney. It is very low: only about a third as high as the six-storey apartment block." + CITY_ALONE)
SUBJECTS['v2-city-terrace'] = (
    "A short terrace of five joined two-storey town houses in one continuous row: a shared pitched terracotta roof with a "
    "small chimney stack at each party wall, walls in alternating pale cream and light sand render, each house with its own "
    "front door and two dark windows above and below, slightly stepped front walls." + CITY_ALONE)
SUBJECTS['v2-city-semi'] = (
    "A semi-detached pair of two-storey houses sharing one middle wall: one wide pitched terracotta tiled roof with a "
    "chimney on the shared ridge, pale cream rendered walls, white window frames, two small front doors side by side under "
    "small porch roofs, mirrored layout." + CITY_ALONE)
SUBJECTS['v2-city-walkup'] = (
    "A small three-storey walk-up apartment block: a compact rectangular plan with a flat roof and a low parapet, light "
    "beige rendered walls in a regular grid of small windows, a central stair tower with a tall narrow window on the front, "
    "a plain entrance door at the ground floor. About half as high as the six-storey apartment block." + CITY_ALONE)
SUBJECTS['v2-city-villa'] = (
    "A modern flat-roofed two-storey villa: two white-rendered rectangular boxes stacked and offset, a wide flat roof "
    "overhang, large dark glass windows on the ground floor, a cantilevered upper floor with a long ribbon window, light "
    "grey concrete trim, a small terrace with a thin glass balustrade." + CITY_ALONE)
SUBJECTS['v2-city-courtyard'] = (
    "A four-storey courtyard corner block: an L-shaped perimeter block of two long wings meeting at a corner, enclosing an "
    "open inner courtyard that is visible from above, flat roof with a low parapet, light beige rendered walls in a regular "
    "grid of windows, small recessed balconies, a wide arched passage through one wing." + CITY_ALONE)
SUBJECTS['v2-city-slab'] = (
    "A long nine-storey residential slab block: a very long, narrow rectangular slab, flat roof with a low parapet, pale "
    "grey concrete panel walls in a regular grid of windows, a column of small balconies at regular intervals on the long "
    "side, a single-storey glass entrance at the middle. About one and a half times as high as the six-storey apartment "
    "block and much longer." + CITY_ALONE)
SUBJECTS['v2-city-block12'] = (
    "A twelve-storey residential block: a rectangular slab with a flat roof, a low parapet and a small rooftop lift motor "
    "room, light beige and pale grey rendered walls in a regular grid of windows, rows of small balconies on the long side, "
    "a two-storey glass entrance base. About twice as high as the six-storey apartment block." + CITY_ALONE)
SUBJECTS['v2-city-res18'] = (
    "An eighteen-storey residential tower: a square-ish tower with a flat roof, a low parapet and a small rooftop plant "
    "box, pale cream rendered walls in a regular grid of windows, a vertical column of small balconies at each corner, a "
    "two-storey glass entrance base. About three times as high as the six-storey apartment block." + CITY_ALONE)
SUBJECTS['v2-city-res25'] = (
    "A twenty-five-storey residential tower with balconies: a slender rectangular tower, flat roof with a small plant room, "
    "light concrete walls in a regular grid of windows, a continuous stack of projecting balconies with thin glass "
    "balustrades on two sides, a two-storey entrance base. About four times as high as the six-storey apartment block." + CITY_ALONE)
SUBJECTS['v2-city-res35'] = (
    "A slim thirty-five-storey residential tower: a narrow, elegant, almost square tower, flat roof with a small plant "
    "room, pale grey and white walls in a fine grid of windows with slim vertical white fins, a few recessed balconies, a "
    "two-storey glass base. Very tall and slender: about six times as high as the six-storey apartment block." + CITY_ALONE)
SUBJECTS['v2-city-twin'] = (
    "Twin residential towers on a podium: two identical twenty-five-storey slender towers standing side by side on one "
    "shared low two-storey podium, flat roofs with small plant rooms, pale cream and light grey walls in a regular grid of "
    "windows with small balconies, a glass entrance in the podium. Each tower is about four times as high as the six-storey "
    "apartment block." + CITY_ALONE)
SUBJECTS['v2-city-cornershop'] = (
    "A three-storey corner shop with flats above: a building on a street corner with a cut-off, rounded corner, a flat roof "
    "with a low parapet, a ground floor with large shop windows and a plain muted grey-green awning wrapping the corner, "
    "two floors of flats above with pale cream rendered walls and small windows with tiny balconies." + CITY_ALONE)
SUBJECTS['v2-city-supermarket'] = (
    "A large low supermarket: a wide single-storey box with a flat roof and a slightly raised front entrance bay in glass, "
    "light grey and white cladding panels with a pale band along the top, a wide glass entrance, a few rooftop air-handling "
    "units, a side service door and a small loading bay. Very low: lower than a two-storey house but very wide." + CITY_ALONE)
SUBJECTS['v2-city-mall'] = (
    "A big shopping mall of two to three storeys: a very wide, long building with a flat roof, a glass-roofed central "
    "atrium rising slightly above the rest, pale concrete and light grey panel walls with long bands of glass, several wide "
    "glass entrances with flat canopies, rooftop plant units. Wide rather than tall: about as high as the six-storey "
    "apartment block but several times as long." + CITY_ALONE)
SUBJECTS['v2-city-deptstore'] = (
    "A five-storey department store: a solid rectangular building with a flat roof, a low parapet and rooftop plant boxes, "
    "pale stone-coloured cladding with tall plain vertical window bays and few windows on the upper floors, a wide glass "
    "ground floor with a deep flat entrance canopy at the corner. A little lower than the six-storey apartment block but "
    "much broader." + CITY_ALONE)
SUBJECTS['v2-city-carpark'] = (
    "A five-storey multi-storey car park: a plain rectangular concrete structure with open sides, each deck showing its "
    "horizontal concrete floor slabs and slim columns with horizontal safety rails, a ramp tower at one end with a simple "
    "stair core, a flat open roof deck. Light grey concrete. The decks are empty: no cars at all." + CITY_ALONE)
SUBJECTS['v2-city-office4'] = (
    "A small four-storey office block: a compact rectangular building with a flat roof and a low parapet, pale grey stone "
    "panels and bands of blue-grey glass windows, a recessed glass entrance with a small flat canopy, a small rooftop plant "
    "box. A little lower than the six-storey apartment block." + CITY_ALONE)
SUBJECTS['v2-city-office8'] = (
    "An eight-storey office block: a rectangular building with a flat roof, a low parapet and a rooftop plant room, a "
    "regular grid of blue-grey glass and pale grey metal panels, a two-storey glass lobby at the base. About one and a "
    "third times as high as the six-storey apartment block." + CITY_ALONE)
SUBJECTS['v2-city-tower25'] = (
    "A twenty-five-storey stone and glass office tower: a rectangular tower with pale limestone-coloured stone piers "
    "running up the full height between bands of blue-grey glass, a flat roof with a screened plant enclosure, a wide glass "
    "lobby at the base. About four times as high as the six-storey apartment block." + CITY_ALONE)
SUBJECTS['v2-city-tower40'] = (
    "A forty-storey glass skyscraper with setbacks: a tall rectangular tower with a blue-grey glass curtain wall in a fine "
    "grid of pale grey mullions, two stepped setbacks that narrow the upper floors, a flat roof with a screened plant room, "
    "a glass podium at the base. Very tall: about six to seven times as high as the six-storey apartment block." + CITY_ALONE)
SUBJECTS['v2-city-tower55'] = (
    "A fifty-five-storey skyscraper with a crown: a tall slender tower with a glass curtain wall in silver-grey and blue- "
    "grey, slightly tapering upper floors, topped with a plain stepped crown of glass and metal ending in a short mast. "
    "Very tall: about nine times as high as the six-storey apartment block." + CITY_ALONE)
SUBJECTS['v2-city-tower70'] = (
    "A seventy-storey slim tapering supertall tower: a very tall, narrow tower with a smooth pale silver-grey and blue-grey "
    "glass facade that tapers gradually toward the top, ending in a slender pointed spire. The tallest building of the set: "
    "about eleven to twelve times as high as the six-storey apartment block." + CITY_ALONE)
SUBJECTS['v2-city-hotel'] = (
    "A thirty-storey hotel tower: a slim rectangular tower with a flat roof and a rooftop terrace enclosure, a facade of "
    "pale stone panels with a regular grid of windows and a small balcony at each room, a low two-storey glass entrance "
    "podium with a wide flat canopy. About five times as high as the six-storey apartment block." + CITY_ALONE)
SUBJECTS['v2-city-mixed35'] = (
    "A thirty-five-storey mixed-use tower on a wide podium: a slim glass tower rising from a wide three-storey podium that "
    "covers the whole plot, the podium in pale stone with large glass shopfronts and a flat terrace roof, the tower in "
    "blue-grey glass with a flat roof and a plant room. The tower is about six times as high as the six-storey apartment "
    "block." + CITY_ALONE)
SUBJECTS['v2-city-workshops'] = (
    "A cluster of small workshops and sheds: five or six small joined low buildings of different sizes standing close "
    "together, each with a simple pitched or mono-pitch roof of grey metal sheet, walls of pale brick and grey corrugated "
    "cladding, a few roller doors and small windows, one small round brick flue. Low, one storey each." + CITY_ALONE)
SUBJECTS['v2-city-mill'] = (
    "An old four-storey brick mill: a long rectangular building of weathered red-brown brick with regular rows of tall "
    "arched windows, a shallow pitched slate-grey roof with a small skylight row, a slim square stair tower at one end and "
    "a tall round brick chimney beside it. Solid and plain, about as high as the six-storey apartment block, thanks to tall "
    "floors." + CITY_ALONE)
SUBJECTS['v2-city-unit'] = (
    "A small industrial unit: a compact single-storey rectangular shed with a low pitched roof of pale grey metal sheet, "
    "grey insulated cladding over a low concrete base, one roller door and one personnel door on the front, a small flat- "
    "roofed office annex with a few windows. Very plain." + CITY_ALONE)
SUBJECTS['v2-city-school'] = (
    "A three-storey school building: a long rectangular building with a flat roof and a low parapet, pale brick and cream "
    "render walls in regular rows of large windows, a slightly projecting central entrance bay with a glass door and a "
    "small flat canopy. No schoolyard, no playground, no sports pitch, no flagpole." + CITY_ALONE)
SUBJECTS['v2-city-college'] = (
    "A five-storey college building: a broad rectangular block with a flat roof and a low parapet, light stone and pale "
    "grey panel walls with tall regular windows, a projecting glazed central entrance hall rising two storeys, a plain "
    "square clock-free tower stub at one end. A little lower than the six-storey apartment block." + CITY_ALONE)
CITY_REST = ('v2-city-bungalow',
             'v2-city-terrace',
             'v2-city-semi',
             'v2-city-walkup',
             'v2-city-villa',
             'v2-city-courtyard',
             'v2-city-slab',
             'v2-city-block12',
             'v2-city-res18',
             'v2-city-res25',
             'v2-city-res35',
             'v2-city-twin',
             'v2-city-cornershop',
             'v2-city-supermarket',
             'v2-city-mall',
             'v2-city-deptstore',
             'v2-city-carpark',
             'v2-city-office4',
             'v2-city-office8',
             'v2-city-tower25',
             'v2-city-tower40',
             'v2-city-tower55',
             'v2-city-tower70',
             'v2-city-hotel',
             'v2-city-mixed35',
             'v2-city-workshops',
             'v2-city-mill',
             'v2-city-unit',
             'v2-city-school',
             'v2-city-college')

# ---- BUNKER MAP-VIEW OPTIONS (owner 2026-11-18: "flat and cartoonish next to the new buildings"; the green patch breaks the rule "no
# ground patch, only a soft shadow"). OPTIONS ONLY: nothing here replaces assets/art/bn-fort-*. Level 1 of each option is a new picture
# drawn with two anchor buildings attached as style references (BUNKER_REFS); level 5 is an EDIT of that option's level 1 (EDIT_V2).
# Names v2-bunker-<a|b|c>-<level> -> assets/art-src/ba-v2-bunker-<a|b|c>-<level>.png
BUNKER_REFS = ['ba-v2-recruiting-office-1.webp', 'ba-ab-hospital-1.png']   # (the options were drawn with ba-v2-hospital-1.webp, a red-cross picture deleted
# 2026-12-04 with the other red-cross sets at the owner's word; the green-cross Hospital I stands in for it)
BUNKER_NOGROUND = (" The bunker is a solid 3D object standing alone on the plain grey background with only a soft shadow: no green "
                   "grass patch, no ground patch, no base slab, no tile, no dirt pad, no ring of ground around it; any earth or grass "
                   "belongs to the object itself and ends in its own clean silhouette.")
SUBJECTS['v2-bunker-a-1'] = (
    "A low reinforced-concrete command bunker, level 1 of 5, drawn as one compact solid object: weathered pale concrete walls "
    "that slope outward at the base, banked with a neat earth berm up the lower walls and a thin earth-covered flat roof, one "
    "heavy steel blast door in the front face with a small concrete entrance porch, two short concrete ventilation stacks "
    "with mushroom caps on the roof, a short sandbag wall by the door and one small radio antenna mast on the roof."
    + BUNKER_NOGROUND + V2_SCALE)
SUBJECTS['v2-bunker-b-1'] = (
    "A hardened bunker built half sunk into a small grassy hillock, level 1 of 5, drawn as one compact solid object: a rounded "
    "mound of earth and grass with its own irregular rocky sides, the pale concrete front of the bunker emerging from the "
    "mound's lower front with a heavy steel blast door and a slanted concrete visor above it, one concrete ventilation "
    "stack and a small camouflaged observation slit on top. The mound is the object itself and ends in its own rounded "
    "silhouette with a soft contact shadow." + BUNKER_NOGROUND + V2_SCALE)
SUBJECTS['v2-bunker-c-1'] = (
    "A concrete pillbox with a short trench, level 1 of 5, drawn as one compact solid object: one low round reinforced-concrete "
    "pillbox with a domed roof and a wide firing slit, a ring of khaki sandbags round its front, and a short zig-zag trench "
    "cut into the object's own small raised block of earth, which has clean steep sides and a flat top and is the "
    "object's own base. No ground beyond that block." + BUNKER_NOGROUND + V2_SCALE)
# level 5: the change added to level 1 by an edit (EDIT_V2), same bunker clearly grown
BUNKER_EDITS = {
    'v2-bunker-a-5': ('v2-bunker-a-1', "make it level 5, a much larger and heavier version of the same command bunker: the same "
        "sloped, earth-bermed concrete block extended into a long two-wing complex with thicker walls, three heavy blast doors, "
        "six ventilation stacks, a taller lattice radar mast with a small rotating radar dish and a satellite dish on the roof, "
        "two small sandbagged gun positions on the roof, and more sandbag walls at the doors. Still one solid object with no "
        "ground patch, slab or tile, only a soft shadow."),
    'v2-bunker-b-5': ('v2-bunker-b-1', "make it level 5, a much larger hardened complex in the same hillock, which grows wider "
        "with a second and third mound joined to it: three heavy blast doors with concrete visors, several ventilation stacks, "
        "two concrete machine-gun turret cupolas, a radar mast and a small radar dish on top, and sandbag positions at the "
        "doors. The mounds stay part of the object with their own rocky rounded silhouette; no ground patch, slab or tile, "
        "only a soft shadow."),
    'v2-bunker-c-5': ('v2-bunker-c-1', "make it level 5, a much larger version: a ring of four concrete pillboxes (two with "
        "domed roofs and firing slits, two with small gun turrets) linked by deeper zig-zag trenches cut into a larger raised "
        "block of earth with clean steep sides, a central concrete command blockhouse with a short antenna mast, more "
        "sandbags and steel anti-tank hedgehogs on the block's edge. The earth block is the object's own base; no ground "
        "patch beyond it, only a soft shadow."),
}

# levels 2-4 of option C (owner's choice 2026-11-18, version 1 for every level): edits of level 1 (the version WITH the box), so the five
# levels match; the box is removed afterwards in code (docs/bunker-options/c-nobox/deslab3.py, T 125).
BUNKER_EDITS['v2-bunker-c-2'] = ('v2-bunker-c-1', "make it level 2, a little larger: keep the first pillbox and its sandbags and "
    "trench, extend the same raised earth block a little, and add a second, smaller concrete firing position (a low round "
    "concrete emplacement with one firing slit and a few sandbags) joined to the first by a short extra stretch of trench")
BUNKER_EDITS['v2-bunker-c-3'] = ('v2-bunker-c-1', "make it level 3, clearly larger: the same raised earth block extended, with two "
    "concrete pillboxes with domed roofs and firing slits and sandbags round their fronts, joined by a longer zig-zag trench "
    "cut into the block, and a few small sandbag positions along the trench")
BUNKER_EDITS['v2-bunker-c-4'] = ('v2-bunker-c-1', "make it level 4, much larger: the same raised earth block extended further, with "
    "three concrete pillboxes (domed roofs, firing slits, sandbags) joined by a long zig-zag trench with side branches cut "
    "into the block, and a small concrete blockhouse with a flat roof and a short antenna mast, a few steel anti-tank "
    "hedgehogs at the block's edge")

# ---- BUNKER C WITHOUT THE BOX (owner 2026-11-18: "bunker c is the best but i dont like how its on a box ... take that box out").
# OPTIONS ONLY. Edits of option C's pictures (EDIT_V2): the raised square earth block goes, the trench and sandbags become low
# earthworks of the object itself. Names v2-bunker-cn-<1|5> -> assets/art-src/ba-v2-bunker-cn-<1|5>.png
_CN_COMMON = ("nothing new, and the picture is not grown or enlarged; the only change is a removal. Keep the same pillbox(es), "
    "sandbags, zig-zag trench and all other details, the same camera angle, light and scale. Remove the raised square block of "
    "earth completely, with no brown earth sides and no square or diamond-shaped earth top left under it. The trench and the "
    "sandbags now belong to the object itself: low, irregular earthworks hugging {what}, with a natural, uneven, organic outline "
    "(no straight edges, no square corners) that ends in its own clean silhouette, a little grass and bare earth only on those "
    "earthworks, and the trench still cut into them.{extra} The object stands alone on the plain flat light grey background with "
    "only a soft contact shadow: no ground patch, no slab, no tile, no earth pad, no base of any kind")
BUNKER_EDITS['v2-bunker-cn-1'] = ('v2-bunker-c-1', _CN_COMMON.format(what="the round concrete pillbox", extra=""))
BUNKER_EDITS['v2-bunker-cn-5'] = ('v2-bunker-c-5', _CN_COMMON.format(what="the four pillboxes and the central blockhouse, joining "
    "them into one irregular cluster", extra=" Keep the central blockhouse, the antenna and the steel hedgehogs."))

# ---- UNIT LOOKS (owner's decisions 2026-11-18, docs/UNIT-LOOKS-PROMPTS.md): every unit has its own pictures for each of the 5
# doctrine groups (nato, east, china, europe, export), 3 looks each; every look is a NEW generation, not an edit of the one before.
# Names: ul-<unit>-<group>-<look>, saved as assets/art-src/ul-<unit>-<group>-<look>.png. These pictures are for every place that
# shows a unit (research card, army bar details, the map figures), so they are drawn STRAIGHT DOWN, nose up (the map turns each
# figure to its heading, which a tilted view cannot do). STYLE_V2_UNIT is STYLE_V2 with only its camera and framing sentences
# changed; everything else (light, materials, colours, background, no-text rule) is word for word the same.
_CAM_OLD = ("Camera: the same fixed angled view from above for every picture, about 45 degrees down, three-quarter view, "
            "at the same scale. ")
_CAM_NEW = ("Camera: the same fixed view for every picture: exactly straight down from above, a true top-down plan view "
            "with no perspective tilt, the unit's front pointing to the top of the picture, at the same scale. ")
_CROP_OLD = "Cropped tight and centred so the subject fills about 90 percent of the frame, nothing cut off. "
_CROP_NEW = ("Cropped and centred so the unit's full length (nose to tail, including any gun barrel) fills about 90 percent "
             "of the picture's height, nothing cut off. ")
assert _CAM_OLD in STYLE_V2 and _CROP_OLD in STYLE_V2
STYLE_V2_UNIT = STYLE_V2.replace(_CAM_OLD, _CAM_NEW).replace(_CROP_OLD, _CROP_NEW)
# ---- ALL BUILDINGS IN THE ARMY BASE LOOK, STEP 1 (the owner's plan docs/ALL-BUILDINGS-PLAN-OWNER-2026-12-03.md, decision ART-11; owner 2026-12-04:
# "start step 1 now ... Army Base level 1 (B, mirrored) is already picked, and that's all step 1 needs as its style anchor"). Level 1 of every
# building, 19 pictures: ONE chunky building per type, no fence, lawn or ground patch, each told apart by its shape and one or two signature details.
# The style anchor ba-army-hq-1.png (the Army Base level 1, variation B mirrored: light from the top left like the city; copied from branch
# art-army-base-test) is attached to every one. SCALE: every picture is drawn at the anchor's scale (its vehicles as big as the anchor's tank), so
# the map can keep the vehicles one size at every level (owner, Army Base redo 2026-12-04: "keep every vehicle the same size as on level 1, at every
# level"). City buildings and the HQs: STYLES['ab'] (the anchor's own style, STYLES['army-single'] on art-army-base-test, made general). Province
# buildings (province Bunker, Field Hospital, Local Industry, Mercenary Outpost): the province rule (docs/ART-BIBLE.md "Province buildings"),
# STYLE_V2_PROV as on branch merc-build: plainer, the city-block camera (the camera reference ref-city-blocks-cam.png from merc-build, attached first),
# the anchor second for its materials, colours and finish only. Names ab-<building>-1 -> assets/art-src/ba-ab-<building>-1.png; the map
# pictures bn-<key>-1 (tools/cutout-angled.py strips the 'ab-'), which the build menu shows too (the owner's answer of 3 December).
#   python3 -I tools/gen-art.py --batch --review ab-airbase-1 ... (refs per name: AB_REFS; no --ref needed)
AB_ANCHOR = 'ba-army-hq-1.png'                 # in assets/art-src
STYLES['ab'] = STYLE_REAL.replace("No text, no letters, no numbers, no emblems, no logos, no watermark.",
    "One single building with its few props, not a compound: no fence, no wall around it, no lawn, no grass, no trees, no paved yard, no "
    "apron, no ground patch, no road, no base slab. No text, no letters, no numbers, no flags, no emblems, no logos, no watermark.").replace(
    "Cropped tight and centred: the facility fills about 85 percent of the frame and every piece is fully inside it with a small margin, nothing cut off.",
    "Centred, every piece fully inside the frame with a margin, nothing cut off; keep the attached picture's scale even where that leaves more "
    "empty grey around a smaller building.").replace(
    "; paved areas such as yards and parade grounds are separate flat pieces lying on the grey", "")
assert STYLES['ab'] != STYLE_REAL and 'keep the attached' in STYLES['ab'] and 'paved areas' not in STYLES['ab']
AB_INTRO = ("The attached picture is this game's Army Base, level 1: the STYLE ANCHOR for all of its buildings. Match it closely in: its realistic "
    "rendering, weathered materials and textures, muted military colours, lighting (soft daylight from the upper left, shadows falling to the "
    "right and lower right), soft shadows, camera (a three-quarter view from above, about 45 degrees down, looking at the building's front-left "
    "corner, so its walls run diagonally across the frame) and its plain flat light grey background with no ground. SCALE: draw the new "
    "building at exactly the same scale as the Army Base: storeys, doors, windows and soldiers the same size, and every road vehicle the same "
    "size as its tank (a truck, jeep, car or ambulance about as long as the tank's hull, about a fifth of the picture's width). Do NOT copy the "
    "Army Base itself: no olive headquarters block, no tank, no sandbag walls, no roof flag, unless they are asked for below.\n\n")
# the Airbase's jet (owner 2026-12-04: "redo it once with a generic, made-up twin-tail jet that doesn't look like any real plane"; the step 1
# jet looked like a real F-16). Kept made-up by an unusual mix no real fighter has (twin engines and two fins standing straight up, but ONE
# chin intake under the cockpit and no side intakes, a plain trapezoid wing, no canards, no weapons) and by naming the planes it must not be.
AB_JET = ("a generic, made-up twin-tail fighter jet of this game's own design that does not look like any real aircraft, in plain matte "
    "grey with no markings: a broad, flat body with two engines side by side ending in two round exhausts; a short, blunt, rounded nose "
    "with a small cockpit canopy; ONE wide, flat rectangular air intake under the cockpit (a chin intake) and no intakes on the sides; a "
    "plain, straight-edged trapezoid wing with square-cut tips, swept back only a little; TWO small tail fins standing straight up (not "
    "tilted), set far apart at the two rear corners of the body, and two small flat tailplanes; no canards; no missiles, bombs or fuel "
    "tanks under the wings. It must NOT look like an F-16, F-15, F/A-18, F-22, F-35, Su-27, MiG-29, J-20, Rafale or any other real plane")
AB_SUBJECTS = {
    'ab-airbase-1': (
        "Airbase, level 1 of 5, as ONE chunky realistic military aircraft hangar: a large arched hangar of weathered grey corrugated metal on "
        "low concrete side walls, its big front doors wide open, facing the lower left; built onto the hangar's left side, a small flat-roofed "
        "two-storey operations block of pale concrete with a glass-walled control cab on its roof and a short radio mast. One grey fighter jet "
        "parked in front of the open doors, nose toward the lower left, the jet about twice as long as the tank and clearly visible: " + AB_JET + "; "
        "one small olive fuel bowser truck beside it."),
    'ab-arms-industry-1': (
        "Arms Industry, level 1 of 5, as ONE chunky realistic arms factory: a large industrial hall of weathered pale concrete and grey "
        "corrugated metal with a sawtooth roof of north-light windows, and ONE tall round smokestack of dark red brick with a steel band at its "
        "top rising from the hall's back corner, a thin wisp of grey smoke at its top. At the front, a loading dock with a raised roller door, a "
        "few stacked olive-green ammunition crates on pallets beside it, and one olive-green army cargo truck backed up to the dock."),
    'ab-recruiting-office-1': (
        "Recruiting Office, level 1 of 5, as ONE chunky realistic military recruiting office: a compact two-storey office block of pale sand "
        "concrete with dark olive trim and rows of windows, a flat roof with a low parapet, a small air-conditioning unit and a short radio "
        "antenna on the roof. At the front, a wide glass entrance under a concrete canopy with a few steps, a blank dark sign board above the "
        "door with no lettering, a short queue of four young recruits in plain civilian clothes waiting at the door with one soldier in "
        "uniform, and one olive-green army jeep parked beside the entrance."),
    'ab-bunker-1': (
        "Bunker, level 1 of 5, as ONE chunky realistic reinforced-concrete bunker seen from above on the surface (not a cutaway): a low, massive "
        "block of thick weathered grey concrete with sloped walls and rounded edges, two long dark firing slits in its front face, a heavy steel "
        "blast door in a recessed entrance at its front with a short L-shaped wall of khaki sandbags beside it, a thick flat roof with a squat "
        "periscope housing, two mushroom-capped ventilation stacks and a small radio antenna, and a draped olive camouflage net over the back "
        "half of the roof. One olive-green army jeep parked beside it."),
    'ab-missile-silo-1': (
        "Missile Silo, level 1 of 5, as ONE chunky realistic missile silo: a large round silo hatch (a thick circular concrete collar standing a "
        "little above the ground, closed by a heavy round steel blast lid made of two half-doors, with yellow and black hazard stripes round its "
        "rim) joined to the side of a low, heavily armoured concrete control building with a flat roof, a steel door and a small radar dish on "
        "its roof. One olive-green military transporter truck carrying a long covered missile canister, parked beside the hatch. No visible "
        "missile out of its canister."),
    'ab-hospital-1': (
        "Hospital, level 1 of 5, as ONE chunky realistic military hospital: a compact two-storey building of clean white-painted concrete with "
        "pale grey trim, rows of windows and a flat roof with a low parapet; on the roof a large GREEN cross on a white square (the owner's choice: "
        "this plain green cross is the one allowed emblem; never a red cross, which is a protected emblem). At the front, a covered ambulance "
        "entrance under a concrete canopy, and one white military ambulance with a small green cross on its side parked at the entrance. No red "
        "cross anywhere."),
    'ab-naval-yard-1': (
        "Naval Yard, level 1 of 5, as ONE chunky realistic naval dockyard building with its pier: a large shipbuilding shed of grey corrugated "
        "metal on concrete walls with a pitched roof, standing at the UPPER LEFT of the picture, and ONE long, straight, wide concrete pier "
        "running out from the shed's lower-right end toward the LOWER RIGHT of the picture: the pier's long axis runs from the upper left down "
        "to the lower right, its free outer end at the lower right. On the pier, one tall dockside crane of yellow and grey steel. Moored along "
        "the pier's side, one small grey naval patrol boat (a generic, original design with no markings, about twice as long as the tank), its "
        "bow toward the lower right. One olive-green army truck parked by the shed. The plain grey background stands in for both land and sea: "
        "no water, no waves, no coast, no beach."),
    'ab-naval-yard-up-1': (
        "Naval Yard, level 1 of 5, turned (its pier points to the UPPER RIGHT), as ONE chunky realistic naval dockyard building with its pier: a "
        "large shipbuilding shed of grey corrugated metal on concrete walls with a pitched roof, standing at the LOWER LEFT of the picture, and "
        "ONE long, straight, wide concrete pier running out from the shed's upper-right end toward the UPPER RIGHT of the picture: the pier's "
        "long axis runs from the lower left up to the upper right, its free outer end at the upper right. On the pier, one tall dockside crane "
        "of yellow and grey steel. Moored along the pier's side, one small grey naval patrol boat (a generic, original design with no markings, "
        "about twice as long as the tank), its bow toward the upper right. One olive-green army truck parked by the shed. The plain grey "
        "background stands in for both land and sea: no water, no waves, no coast, no beach."),
}
AB_HQ = ("Capital headquarters for {}, as ONE chunky, imposing, realistic government building (the nation's war ministry): {}. Three to four "
    "storeys, wider and grander than the Army Base but at the same scale (its storeys, doors and windows the same size). In front of it, at "
    "the LOWER LEFT of the picture: two short rows of four thin, dark grey metal flagpoles standing straight up on the grey, all the same "
    "height, a little taller than the building's ground floor, with NO flags on them (bare poles: the game adds the flags). One dark olive "
    "military staff car parked at the entrance steps.")
AB_HQ_STYLES = {
    'western': ('western Europe and North America', "a neoclassical building of pale stone with a columned portico at the entrance, a large "
                "central dome and long symmetrical wings with flat roofs"),
    'eastern-europe': ('eastern Europe', "a Stalinist-style building of pale stone: a massive symmetrical stepped block whose tall central tower "
                       "rises in tiers to a slim spire, tall vertical pilasters along the walls and a pillared main entrance"),
    'middle-east': ('the Middle East', "a palace of sand-coloured stone with a large central dome and smaller domes on the wings, rows of pointed "
                    "arches along the facades and a tall arched main entrance"),
    'africa': ('Africa', "a modern building of warm ochre and sand-coloured stone, with a tall row of slim columns across the front under a flat "
               "projecting roof, and clean modern lines"),
    'south-asia': ('South Asia', "a grand building of red sandstone with a large pale stone central dome, small domed pavilions on the corners of "
                   "the wings, and arched colonnades along the front"),
    'east-asia': ('East Asia', "a government hall with layered, gently curved dark grey tiled roofs, stacked in two tiers on the central hall and "
                  "single curved roofs on the wings, red-brown columns along the front and a wide stone staircase at the entrance"),
    'latin-america': ('Latin America', "a colonial-style palace with white and pale yellow walls, a central dome, a portico of columns at the "
                      "entrance, terracotta tile roofs on the wings and arched windows"),
}
for _st, (_reg, _arch) in AB_HQ_STYLES.items(): AB_SUBJECTS[f'ab-hq-{_st}-1'] = AB_HQ.format(_reg, _arch)
# the province rule (docs/ART-BIBLE.md "Province buildings"): STYLE_V2_PROV, word for word as on branch merc-build (the Mercenary Outpost job)

# ---- MERCENARY OUTPOST (owner D2, 2 December 2026: "It needs a Gemini design for the outpost and the units"; proposal approved 3 December,
# docs/MERCENARIES.md 7, Gemini batch d). A countryside-only building, so it follows the PROVINCE rule (docs/ART-BIBLE.md "Province buildings",
# owner 27 November 2026): plainer, no ground of its own, the CITY-BLOCK CAMERA, little detail; level 1 first, levels 2 and 3 are EDITS OF LEVEL 1
# (not of the level before), so they go in one batch. STYLE_V2_PROV is STYLE_V2 with its camera sentence replaced and its detail sentence toned
# down (replace-and-assert, like STYLE_V2_UNIT). The camera reference is a cropped screenshot of the game's own city blocks
# (assets/art-src/ref-city-blocks-cam.png, Munich at close zoom); at most one style anchor is sent, for materials and colours only.
# Names v2-merc-<1|2|3> -> assets/art-src/ba-v2-merc-<n>.png (kept as .webp); the style test v2-merc-ta (camera reference + one anchor) and
# v2-merc-tb (camera reference only). The map picture bn-merc-<n> (tools/cutout-angled.py) and the build-menu card b-mercenary-outpost-<n>
# (a resized copy) are made from the one picture of each level, at no cost.
_DETAIL_OLD = ("Slightly realistic materials: real concrete, brushed metal, asphalt and grass with subtle wear and weathering; not toy-like, "
               "not a photograph. ")
_DETAIL_PROV = ("Plain, simple materials with little detail: earth, sand-filled wire mesh, canvas, timber, sandbags and plain painted steel, a "
                "few large simple shapes that still read when the picture is tiny on a map; no fine clutter, no small props; not toy-like, not a "
                "photograph. ")
_CAM_PROV = ("Camera: the same fixed view for every picture, the camera of the game's map and its city blocks: seen from the south (a little "
             "west of south), looking steeply down from high above (about 65 degrees down, steeper than a usual game view), square to the picture: the fronts of the pieces "
             "face the bottom edge of the picture, so their roofs show most and only a narrow strip of their south walls shows below the "
             "roofs, and tall parts lean slightly toward the upper right. NOT a 45-degree corner view, not a diamond: the walls and roof "
             "edges run level and upright in the picture, at the same scale. ")
assert _DETAIL_OLD in STYLE_V2 and _CAM_OLD in STYLE_V2
STYLE_V2_PROV = STYLE_V2.replace(_DETAIL_OLD, _DETAIL_PROV).replace(_CAM_OLD, _CAM_PROV)
PROV_CAM_REF = 'ref-city-blocks-cam.png'       # in assets/art-src (from branch merc-build: Munich's city blocks at close zoom)
AB_PROV_INTRO = ("The FIRST attached picture is a CAMERA reference only: a screenshot of the game's own map with its city blocks. Copy only its "
    "camera: seen from the south, steeply from above, square to the picture (block fronts face the bottom edge, roofs show most, tall parts "
    "lean a little to the upper right). Do NOT copy anything in it: no green ground, grass, trees, roads, rivers or city blocks. The SECOND "
    "attached picture is this game's Army Base, for its materials, colours, weathering and light only (light from the upper left), and for "
    "its SCALE (a road vehicle about as long as its tank's hull). Do NOT copy its camera angle (it is a 45-degree corner view, which is wrong "
    "here), its building or its pieces. This is a countryside building: plainer, smaller and lower-key than a city building.\n\n")
AB_PROV_TAIL = (" No ground of its own: every piece stands directly on the plain flat light grey background with only its own soft shadow. No pad, "
    "no slab, no patch of earth, sand, gravel or grass, no mound, no apron, no yard, no fence. The building is NOT turned: its front wall runs "
    "exactly parallel to the bottom edge of the picture and its side walls run straight up the picture, not a diamond and not rotated at all."
    + V2_SCALE)
AB_SUBJECTS.update({
    'ab-bunker-prov-1': (
        "A countryside Bunker, level 1 of 5, as ONE plain low dugout: a squat rectangular bunker of dark timber logs and stacked khaki "
        "sandbags with a flat roof of logs covered in sandbags, one dark firing slit in its front face, a narrow entrance at its right side "
        "and a short curved sandbag wall in front of it. No vehicle." + AB_PROV_TAIL),
    'ab-field-hospital-1': (
        "A countryside Field Hospital, level 1 of 3, as ONE plain field hospital tent: a long olive-green canvas ridge tent with a large GREEN "
        "cross on a white square on its roof (the owner's choice: this plain green cross is the one allowed emblem; never a red cross, which is a "
        "protected emblem), its front flap rolled up, a small canvas supply tent joined to its side, and one white military ambulance with a "
        "small green cross on its side parked in front. No red cross anywhere."
        + AB_PROV_TAIL),
    'ab-local-industry-1': (
        "A countryside Local Industry, level 1 of 3, as ONE plain small processing works that stands for any raw material, so it shows no one "
        "resource (no oil derricks, no pumpjacks, no mine headframe, no ore heaps, no logs, no goods): one plain shed of pale grey corrugated "
        "steel with a low pitched roof and a roller door, a short covered conveyor from its side up to a squat steel hopper on four legs, one "
        "small upright storage tank and one slim exhaust stack, and one plain grey flatbed truck at the door." + AB_PROV_TAIL),
    'ab-merc-outpost-1': (
        "A countryside Mercenary Outpost, level 1 of 3, as ONE plain contractors' command post: a two-storey block of stacked prefab steel "
        "shipping containers painted pale sand, with a few doors and small windows and an outside steel stair, one short thin dark antenna on "
        "its roof, a short straight wall of earth-filled grey wire-mesh barrier blocks in front of it, and one plain khaki pickup truck parked "
        "beside it. No flag, no tower, no signs, no markings." + AB_PROV_TAIL),
})
AB_PROV = ('ab-bunker-prov-1', 'ab-field-hospital-1', 'ab-local-industry-1', 'ab-merc-outpost-1')
for _n in AB_SUBJECTS: STYLES[_n.rsplit('-', 1)[0]] = STYLE_V2_PROV if _n in AB_PROV else STYLES['ab']
SUBJECTS.update(AB_SUBJECTS)
AB_REFS = {n: ([PROV_CAM_REF] if n in AB_PROV else []) + [AB_ANCHOR] for n in AB_SUBJECTS}   # the pictures attached to each, in assets/art-src
# ---- THE THREE REDOS OF STEP 1 (owner 2026-12-04, answers 2 and 3: "Airbase: redo it once with a generic, made-up twin-tail jet that doesn't
# look like any real plane"; "no red cross on white anywhere. It's a protected emblem. Redo the Hospital and Field Hospital with a green cross
# instead, same design otherwise"). Each is ONE edit of its step 1 picture (attached), so the building, its design, size and place in the frame
# stay and the cut-out's hand marks still fit; only the change below is made. The step 1 picture is passed as a copy (it is overwritten with
# --force, and the check compares the new picture with that copy):
#   python3 -I tools/gen-art.py --batch --review --force --redo <copy of ba-ab-airbase-1.png> ab-airbase-1 --redo ... ab-hospital-1 ...
AB_EDIT = ("Edit the attached picture of a building. Change only this: {}. Keep everything else exactly as it is: the same building, vehicles "
    "and props with the same designs, shapes, positions, sizes and colours, the same camera angle, framing and scale, the same lighting and "
    "shadows, the same realistic rendering style and the same plain flat light grey background. Do not add, move or remove anything else. "
    "No text, no letters, no numbers, no flags, no logos and no other emblems.")
_GREEN = ("a medium green, like a first-aid sign, instead of red. Nothing red is left on the white square or on the ambulance: no red cross and "
    "no red on white anywhere (a red cross on white is a protected emblem)")
AB_REDOS = {
    'ab-airbase-1': ("replace ONLY the fighter jet parked in front of the hangar with " + AB_JET + ". The new jet stands in the same place, at "
        "the same size, nose toward the lower left, with its own soft shadow falling to the lower right like the rest of the picture"),
    'ab-hospital-1': ("repaint ONLY the crosses. The large cross on the white square on the roof stays the same cross, the same size, in the "
        "same place on the same white square, but GREEN; the small crosses on the white ambulance (on its roof and its side) become the same "
        "small crosses in green. The green is " + _GREEN),
    'ab-field-hospital-1': ("repaint ONLY the crosses. The large cross on the white square on the big tent's roof stays the same cross, the "
        "same size, in the same place on the same white square, but GREEN; the small crosses on the white ambulance (on its roof and its side) "
        "become the same small crosses in green. The green is " + _GREEN),
}
# ---- ROUND 3 (owner 2026-12-04, answers 6, item 4: "Airbase: one more try using our own made-up export fighter from the research cards as the
# model ... If it still looks like a real plane, stop and tell me"). The step 1 redo's jet looked like a real F-15. This try attaches the game's own
# made-up Export air superiority fighter, look 3 (ul-asf-export-3-side.webp: twin engines, two canted fins; the research card's scene of it is
# ul-asf-export-3-scene.webp), as the SECOND picture: the model the new jet copies, in plain grey, parked, no weapons. It is an edit of the
# current Airbase I (picture 1, a copy), so the building, its place in the frame and the cut-out's hand marks stay.
#   python3 -I tools/gen-art.py --batch --review --force --redo <copy of ba-ab-airbase-1.png> ab-airbase-1 ...
AB_REDO_MODEL = {'ab-airbase-1': ['ul-asf-export-3-side.webp']}   # in assets/art-src: attached after the picture being edited
AB_EDIT_MODEL = ("Edit the FIRST attached picture, a building. The SECOND attached picture is a model only: copy the aircraft in it as "
    "described below, and nothing else from it (not its camouflage, its weapons, its angle, its shadow or its background). Change only this: "
    "{}. Keep everything else in the first picture exactly as it is: the same building, vehicles and props with the same designs, shapes, "
    "positions, sizes and colours, the same camera angle, framing and scale, the same lighting and shadows, the same realistic rendering style "
    "and the same plain flat light grey background. Do not add, move or remove anything else. No text, no letters, no numbers, no flags, no "
    "logos and no other emblems.")
AB_REDOS['ab-airbase-1'] = ("replace ONLY the fighter jet parked in front of the hangar with a copy of the jet in the model picture, which is "
    "this game's own made-up export fighter: the same long pointed nose, cockpit canopy, angular air intakes on both sides below the cockpit, "
    "broad swept wings, two tail fins canted outward, tailplanes and two engine exhausts side by side, the same outline seen from above; but "
    "painted plain matte grey with no camouflage and no markings, parked on the ground on its landing gear, canopy closed, with no missiles, "
    "bombs or fuel tanks under the wings. The new jet stands in the same place and at the same size as the old jet, nose toward the lower "
    "left, seen from the first picture's camera, with its own soft shadow falling to the lower right like the rest of the picture. Copy the "
    "model jet, not any real aircraft: it must NOT look like an F-15, F-16, F/A-18, F-22, F-35, Su-27, MiG-29, J-20, Rafale, Eurofighter, "
    "Gripen or any other real plane")

# ---- ALL BUILDINGS STEP 2: LEVELS 2 TO 5 (owner 2026-12-04, answer 10: "Start step 2 now: levels 2 to 5 of every building ... with the vehicle
# sizes kept steady. Use the new Airbase and the green-cross Hospitals as the level 1 base for their levels"). Each city level is ONE edit of the
# level below it (ba-ab-<building>-<n-1>.png), the way the Army Base levels grew: the same building growing, same camera, light from the top left,
# same scale. Each countryside level is ONE edit of its level 1 (the province rule, docs/ART-BIBLE.md), its text naming everything added up to that
# level. SCALE (owner, Army Base levels: "every vehicle the size of level 1's on the map"): the level below is passed shrunk to AB_GROWS' factor in
# the middle of the frame (room for the additions, as GROWS did with SHRINK) and every vehicle is kept at its size there; the map then draws each
# level at the size that puts its vehicles at level 1's (bnF in index.html, from the vehicles measured on the cut-outs). HELD, not made: Airbase
# 2-5 (the owner has not decided on the level 1 jet) and Mercenary Outpost 2-3 (the owner's hold on mercenary pictures). City levels go one batch
# a level (a level needs the one below it); the countryside levels go with level 2.
#   python3 -I tools/gen-art.py --batch --review ab-arms-industry-2 ab-recruiting-office-2 ... (then -3, -4, -5)
AB_GROW = ("The attached picture shows {what}: level {lv0} of 5 of a building in a strategy game, one realistic building with its few props, "
    "drawn {where} on a plain light grey background. Make level {lv} of 5: the SAME building, clearly bigger and stronger. Keep everything "
    "already there exactly as it is, where it is and at exactly its current size, shape and colour (the building, its roof details, its props "
    "and every vehicle), and build the additions onto it and in the empty grey space close around it; every piece stays fully inside the frame "
    "with a margin, none touching or crossing its edge. Do not zoom in or out: the picture keeps exactly its current scale. Add: {add}. SCALE: "
    "new parts have exactly the same scale as the existing ones (storeys, doors, windows and people the same size), and every vehicle, new or "
    "old, is exactly the same size as the {veh} already in the picture; nothing already there is made bigger or smaller. Keep the same "
    "realistic rendering, weathered materials and textures, colours, camera angle and height (the same three-quarter view from above as the "
    "attached picture), the lighting from the upper left with soft shadows falling to the lower right, and the plain flat light grey "
    "background. One single building with its few props, not a compound: no fence, no perimeter wall at a distance, no lawn, no grass, no "
    "trees, no paved yard, no ground patch, no road, no base slab.{extra} No text, no letters, no numbers, no flags, no logos, no emblems{emb}, "
    "no watermark.")
AB_GROW_PROV = ("The attached picture shows {what}: level 1 of {mx} of a COUNTRYSIDE building in a strategy game, plain and low-key, drawn {where} "
    "on a plain light grey background. Make level {lv} of {mx}: the same building, a little bigger and stronger, and still plain and low-key. "
    "Keep everything already there exactly as it is, where it is and at exactly its current size, shape and colour, and build the additions "
    "close around it; every piece stays fully inside the frame with a margin, none touching or crossing its edge. Do not zoom in or out: the "
    "picture keeps exactly its current scale. Add: {add}. SCALE: new parts have exactly the same scale as the existing ones{veh}; nothing "
    "already there is made bigger or smaller. Countryside rule: few large, simple shapes that read when tiny on a map; plain earth, canvas, "
    "timber, logs, sandbags and plain painted steel; no concrete towers, no fences, no helipads, no paved yard, no crowd of vehicles, no fine "
    "clutter. No ground of its own: every piece stands directly on the plain flat light grey background with only its own soft shadow (no pad, "
    "no slab, no patch of earth, sand, gravel or grass, no mound, no apron). Keep the same realistic rendering, materials, colours, camera "
    "angle and height as the attached picture, the lighting from the upper left with soft shadows falling to the lower right, and the plain "
    "flat light grey background.{extra} No text, no letters, no numbers, no flags, no logos, no emblems{emb}, no watermark.")
_AB_CROSS = (" (the one allowed emblem is the plain GREEN cross on a white square, as already in the picture, and a small GREEN cross on an "
    "ambulance: never a red cross, which is a protected emblem; nothing red on white anywhere)")
_AB_SHIP = (" Every ship is a generic, made-up design that does not look like any real ship or ship class, with no markings, no hull numbers "
    "and no flags. The plain grey background stands in for both land and sea: no water, no waves, no coast, no beach.")
# per building: (what it is, the vehicle every vehicle keeps the size of, shrink per level (city: of the level below; countryside: of level 1 for
# levels 2, 3, 4, 5), extra rule, emblem note, {level: additions}). The shrink was set from the level 1 cut-outs (they fill their frames) and the
# map's size limit (no building as big as the HQ's 1.08): a building that starts big (Naval Yard 0.95) hardly grows in size, it fills its corners.
_YARD_ADD = lambda up: {
    2: ("a second long, straight, wide concrete pier exactly parallel to the first, running out from the shed's " + ("upper-right" if up else "right-hand")
        + " end toward the " + ("UPPER" if up else "LOWER") + " RIGHT of the picture, on the " + ("lower-right" if up else "upper-right") + " side of the "
        "first pier with a strip of empty grey between them, a little shorter than the first pier; a second small grey naval patrol boat, the same "
        "design and exactly the same size as the first, moored along the new pier, its bow toward the " + ("upper" if up else "lower") + " right"),
    3: ("a second shipbuilding shed of the same grey corrugated metal on concrete walls with a pitched roof, a little larger than the first, "
        "joined to the first shed's side so the two stand side by side at the inner end of the piers; a second tall dockside crane of yellow and "
        "grey steel standing on the new pier"),
    4: ("a larger grey naval warship moored along the outer side of the second pier, parallel to it, bow toward the " + ("upper" if up else "lower")
        + " right: a generic, made-up modern frigate with a plain angular superstructure, one small gun at the bow and one mast, no markings and "
        "no numbers, about twice as long as the patrol boats; a row of plain grey and olive shipping containers with no lettering stacked two "
        "high beside the sheds"),
    5: ("the finished naval base: a tall, wide gantry crane of yellow steel on two legs standing across the inner end of the first pier; a small "
        "two-storey harbour control building of pale concrete with a glass-walled top floor and a short radio mast, at the inner end of the "
        "piers beside the sheds; a second olive-green army truck, the same model and exactly the same size as the first, parked by the sheds. "
        "The ships and vehicles already there stay exactly where they are and exactly their size")}
AB_LEVELS = {
    'arms-industry': ("an arms factory (Arms Industry)", "olive-green army cargo truck", 0.9, "", "", {
        2: ("a second sawtooth-roofed factory bay of the same weathered pale concrete and grey corrugated metal, with the same north-light roof "
            "windows, joined to the hall's right-hand end so the hall is clearly longer; a second loading dock with a raised roller door in the new "
            "bay's front wall, with a few more stacked olive-green ammunition crates on pallets beside it; a second olive-green army cargo truck, "
            "the same model and exactly the same size as the first, backed up to the new dock"),
        3: ("a tall, boxy assembly hall of grey corrugated metal with a shallow-pitched roof, clearly taller than the sawtooth hall, joined to "
            "the back of the factory (toward the upper right of the picture), with one large sliding door in its side; a second tall round "
            "smokestack of the same dark red brick with a steel band at its top, standing beside the first, with a thin wisp of grey smoke"),
        4: ("a row of three tall round pale grey steel storage tanks, each with a steel ladder up its side, standing close along the left-hand "
            "end of the factory; two newly built olive-green main battle tanks standing side by side in front of the assembly hall's big door, "
            "each tank's hull exactly as long as the cargo truck, guns pointing to the lower left"),
        5: ("the finished, fortified arms works: a third tall round smokestack of the same dark red brick beside the other two, with a wisp of "
            "smoke; a large yellow steel gantry crane on two tall legs standing over the front of the assembly hall, lifting a tank turret on "
            "its hook; a low line of grey precast concrete blast barriers, about as tall as the trucks, close along the front of the factory, "
            "with openings at the loading docks. The vehicles already there stay exactly where they are and exactly their size; no more "
            "vehicles")}),
    'recruiting-office': ("a military recruiting office", "olive-green army jeep", 0.9, "", "", {
        2: ("a single-storey wing of the same pale sand concrete with dark olive trim and a row of windows, joined to the right-hand end of the "
            "block and continuing its front wall, with its own glass door; a covered waiting canopy on thin steel posts along the front of the "
            "new wing; three more young recruits in plain civilian clothes joining the queue; a second olive-green army jeep, the same model "
            "and exactly the same size as the first, parked beside it"),
        3: ("a third storey built on top of the main two-storey block, with the same rows of windows, trim and flat roof with a low parapet "
            "(the air-conditioning unit and the radio antenna now stand on the new roof); a second storey on the right-hand wing, with the same "
            "windows; an olive-green army truck with a canvas-covered back, for taking new recruits to camp, parked along the front, at the same "
            "scale as the jeeps (about one and a half times a jeep's length)"),
        4: ("a long two-storey training block of the same pale sand concrete with dark olive trim and rows of windows, joined to the back of "
            "the right-hand wing and running back from it, so that from above the building forms an L shape; two short rows of recruits in "
            "olive-green uniforms standing at drill beside the training block, each the same size as the people already there"),
        5: ("the main block made one storey taller again: ONE NEW FLOOR built on top of its three storeys, so the main block has FOUR storeys "
            "(four rows of windows one above the other, counted from the ground), clearly taller than the right-hand wing and the training block, "
            "with the same windows and trim and its flat roof with a low parapet now one floor higher (redo, owner 2026-12-04: the first try "
            "stayed at three storeys); a tall glass stair tower on its "
            "front-left corner reaching the new top floor; a wider glass and steel entrance canopy over the doors, in the same place; a slim steel "
            "lattice radio mast on the main roof. The vehicles already there stay exactly where they are and exactly their size; no more "
            "vehicles")}),
    'bunker': ("a reinforced-concrete bunker seen from above on the surface", "olive-green army jeep", 0.95, "", "", {
        2: ("a second, smaller low bunker block of the same thick weathered grey concrete with sloped walls and rounded edges, joined to the "
            "right-hand side of the main block by a short, low covered concrete passage, with one long dark firing slit in its front face and a "
            "draped olive camouflage net over half its roof; the short sandbag wall made longer, along the front of the new block"),
        3: ("on the main block's roof, a squat round armoured gun cupola of dark grey steel with one short thick gun barrel pointing to the "
            "lower left; a row of four steel anti-tank obstacles (each three crossed steel beams) standing in front of the bunker"),
        4: ("a third block: a long, low wing of the same thick grey concrete with three firing slits, joined to the back-left of the main block "
            "so the bunker forms an L shape, with a second round armoured gun cupola on its roof; an olive-green eight-wheeled armoured personnel "
            "carrier parked beside the jeep, at exactly the jeep's scale (about one and a half times the jeep's length)"),
        5: ("the finished fortress bunker: a low row of grey concrete anti-tank pyramids (dragon's teeth) in a line in front of the bunker; a "
            "twin anti-aircraft gun with its barrels raised inside a ring of khaki sandbags on the roof of the second block; a tall thin radio "
            "mast and a small radar dish on the main roof. The vehicles already there stay exactly where they are and exactly their size; no "
            "more vehicles")}),
    'missile-silo': ("a missile silo", "long olive-green missile transporter truck", 0.94, " Any missile is a generic, made-up design with no markings.", "", {
        2: ("a second round silo hatch, exactly the same size and design as the first (a thick circular concrete collar, a heavy round steel lid "
            "of two half-doors, yellow and black hazard stripes round its rim), set on the other side of the control building (to its upper "
            "right), joined to the building by a low concrete passage"),
        3: ("a second storey on the control building in the same olive and sand concrete, with a bigger radar dish and a short lattice antenna "
            "on its new roof; a low, armoured concrete warhead store with a heavy steel blast door, joined to the back of the control building; "
            "a second missile transporter truck carrying a long covered missile canister, the same model and exactly the same size as the "
            "first, parked beside the second hatch"),
        4: ("a third round silo hatch, the same size and design, in a row with the second; a large white radar dome on a short square concrete "
            "base, standing on the control building's roof"),
        5: ("the first silo's lid opened: its two half-doors folded back, showing the pointed grey nose of a large missile standing inside the "
            "silo; a tall steel service gantry tower standing beside that open silo; a low line of grey precast concrete blast barriers, about "
            "as tall as the trucks, close around the control building. The vehicles already there stay exactly where they are and exactly "
            "their size; no more vehicles")}),
    'hospital': ("a military hospital", "white military ambulance", 0.94, "", _AB_CROSS, {
        2: ("a single-storey wing of the same clean white-painted concrete with pale grey trim and a row of windows, joined to the right-hand "
            "end of the main block and continuing its front wall; a second white military ambulance with a small GREEN cross on its side, the "
            "same model and exactly the same size as the first, parked near the entrance"),
        3: ("a third storey on the main block, with the same windows and trim; the large GREEN cross on its white square now on the new, "
            "higher roof (the same cross, the same size); a second storey on the right-hand wing; small air-conditioning units on the roofs"),
        4: ("a long two-storey ward block of the same white concrete with pale grey trim and rows of windows, joined to the back of the "
            "right-hand wing and running back from it, so that from above the hospital forms an L shape; a covered glass walkway along the "
            "front of the right-hand wing"),
        5: ("a helipad on the flat roof of the ward block: a large plain white painted circle with a thin GREEN ring round it, no letter "
            "inside it and no helicopter; a wide glass-fronted entrance hall at the front of the main block, the ambulance canopy kept; a small "
            "boxy white generator house with a short exhaust stack beside the hospital. The vehicles already there stay exactly where they "
            "are and exactly their size; no more vehicles")}),
    'naval-yard': ("a naval dockyard: a shipbuilding shed with its pier, the pier pointing to the LOWER RIGHT", "olive-green army truck and the "
        "grey patrol boat", 0.98, " Every new pier is parallel to the first and its free outer end points to the lower right; every ship lies "
        "parallel to its pier." + _AB_SHIP, "", _YARD_ADD(False)),
    'naval-yard-up': ("a naval dockyard: a shipbuilding shed with its pier, the pier pointing to the UPPER RIGHT", "olive-green army truck and "
        "the grey patrol boat", 0.98, " Every new pier is parallel to the first and its free outer end points to the upper right; every ship "
        "lies parallel to its pier." + _AB_SHIP, "", _YARD_ADD(True)),
}
# Round 3 (owner 2026-12-04, answers 6, item 4): the Airbase levels, from the round 3 Airbase I (made only if its jet passes as made-up). The
# Airbase starts big on the map (0.95, as the Naval Yard), so it shrinks only 0.97 a level and its additions fill the empty corners. The Art
# Bible's "top level adds a swing-wing heavy bomber and flying-wing stealth bombers" is not drawn: at the jet's steady size a heavy bomber is
# about three jets long (no room in the frame, and the map size would pass the HQ's), and a B-1 or B-2 style shape is a real plane's look.
AB_LEVELS['airbase'] = ("an airbase: an arched aircraft hangar with an operations block, a parked fighter jet and a fuel truck",
    "olive fuel bowser truck, and every aircraft exactly the same size as the grey fighter jet", 0.97, " Every aircraft is a copy of the made-up "
    "grey fighter jet already in the picture (this game's own design: the same shape, the same plain matte grey, exactly the same size), parked "
    "on the ground, nose toward the lower left, with no missiles or bombs; no other aircraft design, nothing that looks like a real plane.", "", {
    2: ("a second arched aircraft hangar of the same weathered grey corrugated metal on low concrete side walls, a little smaller than the first, "
        "standing close behind it to its upper right, its front doors closed and facing the lower left like the first; a second grey fighter jet, "
        "a copy of the first, exactly the same design and exactly the same size, parked on the grey to the lower right of the first jet, its "
        "nose toward the lower left"),
    3: ("a tall, slim air traffic control tower of pale concrete with a glass-walled cab on top and a small radar antenna on its roof, standing on "
        "its own close to the left of the operations block; two short round pale grey fuel tanks, each with a steel ladder up its side, standing "
        "close together behind the operations block (toward the upper left)"),
    4: ("a hardened aircraft shelter: a low, wide, rounded arch of thick grey concrete with a heavy grey steel door frame, its open end facing "
        "the lower left, standing close to the right of the second hangar; a third grey fighter jet, a copy of the first, exactly the same design "
        "and exactly the same size, standing in the shelter's open end, its nose toward the lower left"),
    5: ("the finished airbase: a large white radar dome on a short square concrete base, standing behind the hangars (toward the top of the "
        "picture); a slim steel lattice radio mast beside the operations block; a low line of grey precast concrete blast walls, about as tall "
        "as the fuel truck, close along the front of the hangars, with openings in front of the jets. The jets and the vehicle already there "
        "stay exactly where they are and exactly their size; no more jets and no more vehicles")})
AB_LEVELS['naval-yard-up'][5][2] = AB_LEVELS['naval-yard-up'][5][2] + ("; and the EXISTING shipbuilding shed made longer: extended at its far "
    "end, toward the upper left, in the same grey corrugated metal on concrete walls with the same pitched roof, so it stays ONE long shed. Do "
    "NOT add a second shed, warehouse or hall: the building still has exactly one shed (redo, owner 2026-12-04: the first try added a second "
    "warehouse instead of growing the first)")
AB_LEVELS_PROV = {   # countryside: (what, the vehicle sentence, levels, shrink of level 1 by level, emblem note, cumulative additions by level)
    'bunker-prov': ("a plain countryside dugout of timber logs and sandbags", " (it has no vehicle and gets none)", 5,
        {2: 0.93, 3: 0.88, 4: 0.84, 5: 0.8}, "", {
        2: ["a round open gun pit of stacked khaki sandbags, about chest high, with a light machine gun on a tripod inside, beside the dugout"],
        3: ["a short zigzag trench of bare earth lined with plain timber planks, running from the gun pit to the dugout"],
        4: ["the dugout made longer, with a second dark firing slit in its front face, in the same logs and sandbags"],
        5: ["a second, smaller dugout of the same logs and sandbags with one firing slit, at the far end of the trench, and a short row of "
            "crossed timber-log anti-tank obstacles in front"]}),
    'field-hospital': ("a plain countryside field hospital tent", ", and a new vehicle is exactly the same size as the white ambulance", 3,
        {2: 0.9, 3: 0.82}, _AB_CROSS, {
        2: ["a second long olive-green canvas ward tent, the same size and shape as the big tent but with no cross on it, set beside it in a row"],
        3: ["a third olive-green canvas ward tent with no cross in the same row, and a second white military ambulance with a small GREEN cross "
            "on its side, the same model and exactly the same size as the first, parked beside the first"]}),
    'local-industry': ("a plain countryside processing works", ", and a new vehicle is exactly the same size as the grey flatbed truck", 3,
        {2: 0.9, 3: 0.82}, "", {
        2: ["a second, smaller shed of the same pale grey corrugated steel with a low pitched roof and a roller door, joined to the first shed's "
            "side, and a second small upright storage tank beside the first"],
        3: ["a second squat steel hopper on four legs with its own short covered conveyor from the sheds, and a second plain grey flatbed "
            "truck, the same model and exactly the same size as the first, parked at the new shed's door"]}),
}
AB_LEVELS_PROV['merc-outpost'] = ("a plain countryside mercenary outpost of stacked prefab containers", ", and a new vehicle is exactly the "
    "same size as the khaki pickup truck", 3, {2: 0.9, 3: 0.82}, "", {   # (round 3, owner 2026-12-04: "they're buildings, not under the hold")
    2: ["a second, single-storey block of the same stacked pale sand prefab steel shipping containers, with one door and one small window, "
        "joined to the first block's left-hand side, and the short wall of earth-filled grey wire-mesh barrier blocks made longer, along the "
        "front of the new block"],
    3: ["a plain olive-green canvas tent beside the container blocks, a few stacked plain olive supply crates beside the tent, and a second "
        "plain khaki pickup truck, the same model and exactly the same size as the first, parked beside the first"]})
AB_GROWS = {}   # name: (the picture it is an edit of, its shrink, the prompt, the additions for the check)
for _b, (_what, _veh, _s, _extra, _emb, _adds) in AB_LEVELS.items():
    for _lv, _add in _adds.items():
        AB_GROWS[f'ab-{_b}-{_lv}'] = (f'ab-{_b}-{_lv - 1}', _s, AB_GROW.format(what=_what, lv0=_lv - 1, lv=_lv, add=_add, veh=_veh, extra=_extra,
            emb=_emb, where=('in the middle of the frame, a little smaller than before, with empty light grey space around it' if _s < 1 else
            'filling most of the frame')), _add)
for _b, (_what, _veh, _mx, _sh, _emb, _adds) in AB_LEVELS_PROV.items():
    for _lv in range(2, _mx + 1):
        _all = '; '.join(x for l in range(2, _lv + 1) for x in _adds[l])
        AB_GROWS[f'ab-{_b}-{_lv}'] = (f'ab-{_b}-1', _sh[_lv], AB_GROW_PROV.format(what=_what, mx=_mx, lv=_lv, add=_all, veh=_veh, extra='',
            emb=_emb, where='in the middle of the frame, smaller than before, with empty light grey space around it'), _all)
# Round 3: Mercenary Outpost 2-3 made. Airbase 2-5 HELD again: the round 3 Airbase I's jet still looks like a real plane (an F-22, by the check
# and by eye), so, as the owner said ("If it still looks like a real plane, stop and tell me"), its levels are not made. That try is kept as
# assets/art-src/ba-ab-airbase-1.round3.png; ba-ab-airbase-1.png stays the step 1 redo. The Recruiting Office 5 and Naval Yard turned 2 redos
# missed their asks (still 3 storeys; still a second shed), so they are kept beside the approved pictures as ba-ab-<name>.round3.png too.
AB_HELD = ('ab-airbase-2', 'ab-airbase-3', 'ab-airbase-4', 'ab-airbase-5')   # not made (main() refuses them)
assert len(AB_GROWS) == 42 and set(AB_HELD) <= set(AB_GROWS)

def ab_shrunk(src, s):
    """the level below, shrunk to s in the middle of the frame on its own background grey (as shrunk() does with SHRINK), as PNG bytes"""
    from PIL import Image
    im = Image.open(src).convert('RGB'); w, h = im.size
    border = [im.getpixel((x, y)) for x in range(0, w, 8) for y in (0, h - 1)] + [im.getpixel((x, y)) for y in range(0, h, 8) for x in (0, w - 1)]
    bg = tuple(sorted(c[i] for c in border)[len(border) // 2] for i in range(3))
    out = Image.new('RGB', (w, h), bg); sm = im.resize((round(w * s), round(h * s)), Image.LANCZOS)
    out.paste(sm, ((w - sm.width) // 2, (h - sm.height) // 2)); b = io.BytesIO(); out.save(b, 'PNG'); return b.getvalue()
STYLES['v2-merc'] = STYLE_V2_PROV
PROV_ANCHOR = 'ba-v2-army-base-1.webp'        # materials and colours only (tents, canvas, sandbags, earth)
PROV_INTRO = {   # the lead text by the pictures attached
    'cam+anchor': ("The FIRST attached picture is a CAMERA reference only: a screenshot of the game's own map with its city blocks. Copy only "
                   "its camera: seen from the south, steeply from above, square to the picture (block fronts face the bottom edge, roofs show "
                   "most, tall parts lean a little to the upper right). Do NOT copy anything in it: no green ground, grass, trees, roads, "
                   "rivers or city blocks. The SECOND attached picture is a building from the same game, for its materials and colours "
                   "only (canvas, sandbags, earth, olive and khaki): do NOT copy its camera angle (it is a 45-degree corner view, which is "
                   "wrong here), its layout or its pieces.\n\n"),
    'cam': ("The attached picture is a CAMERA reference only: a screenshot of the game's own map with its city blocks. Copy only its "
            "camera: seen from the south, steeply from above, square to the picture (block fronts face the bottom edge, roofs show most, "
            "tall parts lean a little to the upper right). Do NOT copy anything in it: no green ground, grass, trees, roads, rivers or "
            "city blocks.\n\n")}
PROV_NOGROUND = (" No ground of its own: every piece stands directly on the plain flat light grey background with only its own soft shadow; "
                 "inside the walls the same plain light grey shows. No pad, no slab, no patch of earth, sand or gravel, no mound, no apron, "
                 "no paved yard, no soil block under it.")
MERC_L1 = (
    "A small mercenary contractors' outpost in the countryside, level 1 of 3, drawn as a few separate plain game pieces in neutral sand, grey "
    "and khaki: a small square compound outlined by a low wall of earth-filled wire-mesh barrier blocks (square grey wire-mesh baskets filled "
    "with sandy earth, set side by side, about head high); one gap in the front wall (the side nearest the bottom of the picture) is the gate, "
    "closed by one plain yellow lift-barrier pole with a few sandbags beside it. Inside the square: two small prefab steel container offices "
    "painted pale sand, each with one door and one small window, standing side by side; one short thin dark antenna on the roof of one of "
    "them; one plain khaki pickup truck parked inside near the gate. Nothing else: no flag, no tower, no fence, no lights, no signs."
    + PROV_NOGROUND + V2_SCALE)
SUBJECTS['v2-merc-ta'] = MERC_L1   # style test A: the camera reference and one anchor attached
SUBJECTS['v2-merc-tb'] = MERC_L1   # style test B: the camera reference alone
# level 1, made with the refs of the test that won (MERC_REFS). Its first try came out turned about 20 degrees (the check: FLAG, point 4; confirmed by
# eye), so its one redo adds MERC_SQUARE (3 December 2026)
MERC_SQUARE = (" The compound is NOT turned: its front wall runs exactly parallel to the bottom edge of the picture and its two side walls run "
               "straight up the picture, so the walls form an upright square in the picture, not a diamond and not rotated at all.")
SUBJECTS['v2-merc-1'] = MERC_L1 + MERC_SQUARE
# the style test (3 December 2026): with the anchor attached (ta) Gemini drew the anchor's 45-degree corner view (the check: FLAG, point 4); with the
# camera reference alone (tb) the compound was square to the picture, a little too low (the check: FLAG, pitch). Level 1 is made like tb, with the
# camera sentence made steeper (65 degrees).
MERC_REFS = {'v2-merc-ta': 'cam+anchor', 'v2-merc-tb': 'cam', 'v2-merc-1': 'cam'}
MERC_NAMES = ('v2-merc-ta', 'v2-merc-tb', 'v2-merc-1', 'v2-merc-2', 'v2-merc-3')
# levels 2 and 3: EDITS OF LEVEL 1 (the province rule), so level 3 also carries level 2's additions
PROV_EDIT = ("Edit the attached picture of a building: it is level 1 of a countryside building that grows from level 1 to level 3. Keep "
             "the same compound and everything already in it exactly as it is (the same pieces, designs, colours and materials, the same "
             "camera: seen from the south, steeply from above, square to the picture, the same lighting and shadow direction, the same "
             "plain, low-detail rendering style and the same plain flat light grey background); you may scale the whole picture down a "
             "little so the additions fit. Add only this: {}. New pieces have the same scale, camera and plain style as the existing "
             "ones. Still no ground of its own: the plain light grey shows inside the walls and around every piece, with no pad, slab, "
             "earth, sand, gravel or paved yard. The result is the same outpost clearly grown, filling the frame with a small margin, "
             "nothing cut off, no text, no letters, no numbers, no flags, no markings, no logos.")
_MERC_L2_ADD = ("the barrier wall extended outward to the left and toward the back, enclosing about twice the space, in the same earth-filled "
                "wire-mesh blocks; inside the new space: a canvas vehicle shelter (a flat khaki canvas roof on six thin posts, open on all "
                "sides) with a second plain khaki pickup truck under it, a row of three more prefab container barracks in the same pale "
                "sand colour, and a low black rubber fuel bladder (a flat pillow-shaped tank) with a ring of sandbags round it")
PROV_EDITS = {
    'v2-merc-2': ('v2-merc-1', "make it level 2 of 3: " + _MERC_L2_ADD),
    'v2-merc-3': ('v2-merc-1', "make it level 3 of 3, a bigger compound: " + _MERC_L2_ADD + "; and also the wall extended further to the right, "
                  "a workshop tent of khaki canvas with one side rolled up showing a simple rack of small dark grey quadcopter drones, a "
                  "second gate in the right-hand wall with the same plain yellow lift-barrier pole, a small open space left clear inside the "
                  "walls, and two more vehicles (one plain light grey van and one plain khaki four-wheel-drive car)")}

UNIT_ANCHORS = ['ba-v2-army-base-1.webp', 'ba-v2-naval-yard-1.webp']   # style references for a group's first look
# ---- THREE PICTURES PER LOOK (owner's decisions 2026-11-18, second set): every look has
#   side  : the MASTER, a front three-quarter side view from slightly above, on the plain #D9D9D9 background (cut out later for the
#           research tree's diamond); made fresh, with the two anchor buildings attached (looks 2 and 3 also get their group's look-1 side view)
#   scene : made FROM the side view (attached): the same tank in action in its natural setting, filling a 3:2 landscape picture (the card)
#   top   : made FROM the side view (attached): the same tank seen exactly straight down, nose up, STYLE_V2_UNIT framing (map, army bar)
# The family-look and generation text of each look is the approved text; only the camera and framing change per kind.
_CAM_SIDE = ("Camera: the same fixed view for every picture: a front three-quarter side view from slightly above (about 30 degrees "
             "down, the classic strategy-game model angle, the same angle family as the attached buildings), the unit's front turned "
             "toward the lower right of the picture, at the same scale. ")
_CROP_SIDE = ("Cropped and centred so the whole unit (nose to tail, including any gun barrel) fills about 85 percent of the "
              "picture's width, nothing cut off. ")
STYLE_V2_SIDE = STYLE_V2.replace(_CAM_OLD, _CAM_SIDE).replace(_CROP_OLD, _CROP_SIDE)
UNIT_PREFIX_SIDE_NEW = ("The attached pictures are two buildings from the same game. They are style references only: copy their "
                        "rendering style, materials, colours, soft studio light from the upper left, level of detail and finish, and "
                        "their plain flat light grey background. Do NOT copy anything in them: no buildings, tents, trucks, ships or "
                        "ground in the new picture. The buildings are seen at an angle from above, and the new picture uses the same "
                        "angle family, as described below: a front three-quarter side view from slightly above.")
UNIT_PREFIX_SIDE_FAMILY = ("The first two attached pictures are two buildings from the same game. They are style references only: copy "
                           "their rendering style, materials, colours, soft studio light from the upper left, level of detail and "
                           "finish, and their plain flat light grey background; do NOT copy anything in them. The third attached "
                           "picture is generation 1 of this group's {unit}, seen from the same three-quarter side view. Use it only as "
                           "the reference for the camera angle, the size and framing, the lighting, the rendering style, the paint "
                           "colour, the plain grey background and the group's family look. Draw a NEW, clearly different and newer "
                           "model as described below. Do not copy the attached {unit}: its shape is replaced by the new design.")
UNIT_PREFIX_SCENE = ("The attached picture is the master picture of one {unit}: a three-quarter side view on a plain grey background. "
                     "Draw the SAME {unit}, exactly: the same shape, the same turret, gun, tracks and road wheels, the same paint "
                     "colour and every same detail (stowage, armour, sensors, launchers, skirts), seen in action in its natural "
                     "setting as described below. Do not redesign, simplify or add to it. Do not copy the grey background: the new "
                     "picture is a full outdoor scene.")
UNIT_PREFIX_TOP = ("The attached picture is the master picture of one {unit}: a three-quarter side view on a plain grey background. "
                   "Draw the SAME {unit}, exactly: the same shape, the same turret, gun, tracks and road wheels, the same paint "
                   "colour and every same detail (stowage, armour, sensors, launchers, skirts), but now seen exactly straight down "
                   "from above, as described below. Do not redesign, simplify or add to it. Do not copy the attached picture's "
                   "camera angle: draw a true top-down plan view.")
TANK_FRAME_SIDE = ("A single main battle tank, seen from a front three-quarter side view from slightly above (about 30 degrees down), "
                   "its front and gun turned toward the lower right of the picture so that the viewer sees its front and one long "
                   "side, the turret facing the same way as the hull. The whole tank is centred left to right and top to bottom, and "
                   "its full length from the tip of the gun barrel to the rear of the hull spans about 85 percent of the picture's "
                   "width; the entire tank, gun barrel and tracks included, is inside the frame with a margin all round. Only the "
                   "tank: no crew, no other vehicle, no ground, no track marks, only a faint, tight soft shadow right under it.")
TANK_FRAME = ("A single main battle tank, seen exactly straight down from above (a true top-down plan view), its gun and front "
              "pointing to the top of the picture, the turret facing straight ahead. The whole tank is centred left to right and "
              "top to bottom, and its full length from the tip of the gun barrel to the rear of the hull fills about 90 percent "
              "of the picture's height. Only the tank: no crew, no other vehicle, no ground, no track marks, only a faint, tight "
              "soft shadow right under it.")
TANK_SCENE = {   # group: the natural setting of its card scene
    'nato': "a wide dry grassland valley with low rolling hills, a few sparse trees and scrub bushes, and a broad road of pale tan packed dirt",
    'east': "a wide open steppe of pale green and golden grass with a line of birch trees and the edge of a dark pine forest in the distance, on a rutted brown dirt road",
    'china': "green farmland hills with terraced fields and a few tall poplars under a slightly hazy sky, on a rough yellow-brown dirt track",
    'europe': "gentle temperate farmland with hedgerows, fields and a few tall poplar trees, a distant wooded ridge, on a gravel-and-earth farm track",
    'export': "a dry savanna with scattered flat-topped acacia trees, red-brown earth and tufts of dry grass, on a red-brown dirt road"}
def tank_scene(g):
    return ("A single main battle tank driving at moderate speed along a dirt road, kicking up a modest trail of dust behind its tracks. "
            f"The setting: {TANK_SCENE[g]}. Seen from a low front three-quarter angle slightly above ground level, the tank fills "
            "about half the picture's width, in the middle of the frame, the horizon in the upper third, a believable sky with a few "
            "soft clouds, natural daylight with the sun from the upper left. The scene fills the whole picture edge to edge. Only "
            "this one tank: no crew visible, no other vehicle, no people, no buildings, no signs. The tank is described in words as: ")
TANK_TAIL = (" Original generic design made for this game: it must not be a line-for-line copy of any real tank; only the family "
             "look described here. Plain unmarked paint, no text, numbers, flags, stars or markings of any kind.")
STYLE_V2_SCENE = ("Style: the same clean, polished 3D strategy-game render as the attached picture, with crisp edges, simplified shapes "
                  "and clear silhouettes, bright but natural colours and slightly realistic materials with subtle wear, dust and "
                  "weathering; not toy-like, not a photograph. Natural daylight and soft shadows. Landscape 3:2 image: the scene "
                  "fills the whole picture edge to edge, with no grey studio background, no border, no frame, no vignette, no colour "
                  "tint, no filter and no overlay of any kind. Original generic design. No text, no letters, no numbers, no flags, "
                  "no emblems, no logos, no watermark.")
UNIT_GROUPS = ['nato', 'east', 'china', 'europe', 'export']
UNIT_TANK = {   # group: (family look and paint, [generation 1, 2, 3])
    'nato': ("Family look (US/NATO): flat, angular, slab-sided turret built from straight flat armour plates with sharp edges; a "
             "wide, heavy, low-slung hull with a long flat deck and rubber-padded tracks; matte sand-tan paint.",
             ["Generation 1 of 3, the oldest, a Cold War era design: a simple blocky, flat-faced turret with a plain commander's "
              "cupola and a searchlight box beside the gun, a tall plain hull with bare track guards and five large road wheels "
              "per side, a gun with a fume-extractor bulge, a few stowage boxes on the rear deck.",
              "Generation 2 of 3, a clearly newer and heavier design: a wide, low, wedge-shaped turret of flat angular armour "
              "plates with a flat sloped front, a long rectangular ammunition bustle at the rear of the turret, full side armour "
              "skirts over the tracks, a roof-mounted thermal sight box, a gun with a thermal sleeve, a broad exhaust grille "
              "across the rear deck.",
              "Generation 3 of 3, the newest, a near-future design: an ultra-flat angular turret covered in sharp faceted "
              "add-on armour panels, a remote weapon station on the roof, four small flat active-protection sensor panels at the "
              "turret corners, slim sensor masts, an auxiliary power box at the rear of the hull, full-length side skirts, a "
              "longer gun."]),
    'east': ("Family look (Eastern): a low, rounded, dome-like turret set slightly forward on a low, compact, short hull; "
             "reactive-armour bricks (rows of small square blocks) that cover more of the tank in every generation; smoke-grenade "
             "launcher tubes along the turret sides; a log and fuel drums on the rear deck; dark olive-green paint.",
             ["Generation 1 of 3, the oldest: a small, low, smooth dome turret, a low hull with six small road wheels per side "
              "and thin track guards, a smoothbore gun with a bore-evacuator bulge, an infrared searchlight beside the gun, a "
              "first small set of reactive bricks on the hull front only.",
              "Generation 2 of 3, a clearly newer design: a larger, low, rounded turret with rows of reactive bricks across its "
              "whole front and sides and across the hull front, thick rubber-and-metal side skirts, a missile-capable gun, "
              "smoke launcher tubes on the turret sides, a remote machine gun on the roof.",
              "Generation 3 of 3, the newest: a very low, wide, rounded turret fully covered in reactive bricks, a panoramic "
              "sight dome and a remote machine-gun station on the roof, active-protection launcher tubes around the turret, "
              "bricks and slat armour over the whole hull, armoured fuel tanks at the rear."]),
    'china': ("Family look (China, its own lines): a broad, low turret shaped like a flat arrowhead, with a long sloped front and "
              "a large rectangular ammunition bustle box at the rear; a clean, smooth, boxy hull with a long, sharply sloped "
              "front plate and seven small, evenly spaced road wheels; a pair of laser-warning sensors on the turret front; "
              "plain mid-green paint.",
              ["Generation 1 of 3, the oldest: a modest rounded-arrowhead turret with a long, thin smoothbore gun, a simple hull "
               "with plain track guards, a snorkel tube and a spare fuel drum on the rear deck, no add-on armour.",
               "Generation 2 of 3, a clearly newer design: a bigger, angular arrowhead turret with a wedge of applied composite "
               "armour on its front, a large boxy rear bustle, side skirts made of rows of small plates, a gun with a thermal "
               "sleeve, a laser-warning pair and a roof machine gun.",
               "Generation 3 of 3, the newest: a very clean, low, smooth-faceted turret with flat integrated sensor panels, a "
               "remote weapon station on the roof, active-protection domes at the turret corners, a longer gun, a hull front "
               "of smooth sloped composite armour, full side skirts."]),
    'europe': ("Family look (Europe): a long, sleek, low and smoothly sloped design: a long hull with seven road wheels, a turret "
               "of sloping, rounded-faceted shapes with a large rear bustle that holds an automatic loader, a long slender gun, "
               "a small raised pod for the commander's panoramic sight, a clean low silhouette; dark grey-green paint.",
               ["Generation 1 of 3, the oldest: a light, fast, compact design: a narrow hull, a small egg-shaped rounded cast "
                "turret, a long slender gun with a muzzle brake, a plain commander's cupola, almost no add-on armour, bare track "
                "guards.",
                "Generation 2 of 3, a clearly newer design: a bigger, smoothly sloped wedge turret with a long rounded rear "
                "bustle, side skirts, a gun with a thermal sleeve, a raised panoramic sight pod, a hull with a sharply sloped "
                "front.",
                "Generation 3 of 3, the newest: a tall, wide, unmanned turret of smooth faceted panels, a small second weapon "
                "mounted beside the main gun, a slim sensor mast, modular armour blocks, active-protection sensors, a long "
                "gun, a low sleek hull with full skirts."]),
    'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical look, a round "
               "or flat-topped turret on a boxy hull, bolt-on kits and add-on parts that look like they were fitted by the "
               "buyer, faded ochre-sand paint with a few patches of darker touch-up paint.",
               ["Generation 1 of 3, the oldest, a post-war pattern: a round dome turret with a simple long gun, a small tall "
                "hull with four large road wheels per side, an unditching beam across the rear deck, an open-top searchlight, a "
                "machine gun on the turret roof.",
                "Generation 2 of 3, a clearly newer, widely exported 1970s-80s pattern: a flat-topped rounded turret on a longer "
                "hull, a rangefinder box on the turret, bolt-on side skirts, a smoke-launcher pack, a few add-on armour plates "
                "on the turret front, a snorkel tube.",
                "Generation 3 of 3, the newest, a modern export-grade design: a modular angular turret with bolt-on composite "
                "armour packages, a remote machine-gun station, a thermal sight box, an auxiliary power pack at the rear, "
                "side skirts, a clean but practical look made to be sold to many armies."]),
}
UNIT_KINDS = ('side', 'scene', 'top')
UNIT_LOOKS = {}   # name: {unit, kind, group, look, subject, refs (names in assets/art-src), prefix, style, aspect, fresh (a side view made without a look-1 reference)}
for _g in UNIT_GROUPS:
    for _n in (1, 2, 3):
        _desc = UNIT_TANK[_g][0] + ' ' + UNIT_TANK[_g][1][_n - 1] + TANK_TAIL
        _side = f'ul-tank-{_g}-{_n}-side'
        UNIT_LOOKS[_side] = {
            'unit': 'main battle tank', 'kind': 'side', 'group': _g, 'look': _n, 'fresh': _n == 1, 'aspect': '1:1',
            'prefix': UNIT_PREFIX_SIDE_NEW if _n == 1 else UNIT_PREFIX_SIDE_FAMILY.format(unit='main battle tank'),
            'subject': TANK_FRAME_SIDE + ' ' + _desc, 'style': STYLE_V2_SIDE,
            'refs': UNIT_ANCHORS if _n == 1 else UNIT_ANCHORS + [f'ul-tank-{_g}-1-side']}
        UNIT_LOOKS[f'ul-tank-{_g}-{_n}-scene'] = {
            'unit': 'main battle tank', 'kind': 'scene', 'group': _g, 'look': _n, 'fresh': False, 'aspect': '3:2',
            'prefix': UNIT_PREFIX_SCENE.format(unit='main battle tank'),
            'subject': tank_scene(_g) + _desc, 'style': STYLE_V2_SCENE, 'refs': [_side]}
        UNIT_LOOKS[f'ul-tank-{_g}-{_n}-top'] = {
            'unit': 'main battle tank', 'kind': 'top', 'group': _g, 'look': _n, 'fresh': False, 'aspect': '1:1',
            'prefix': UNIT_PREFIX_TOP.format(unit='main battle tank'),
            'subject': TANK_FRAME + ' ' + _desc, 'style': STYLE_V2_UNIT, 'refs': [_side]}

# ---- THE OTHER UNITS (owner's decisions 2026-11-18, third set: "make the rest, with the Gemini check on every picture"). One entry per unit in UD
# (see unit_def below); the pictures are built from the same pieces as the tank's: a side view (the master), a card scene and a top-down made from it.
# What the tank sets taught, now in every prompt: the top-down keeps exactly the same layout of hatches, turrets, sensors, stowage and weapons as the
# side view, on the same side, not mirrored, nothing added or dropped; light from the upper left in every kind; the top-down has no shadow on the grey
# (the map draws its own); the card scenes stay photo-real (the owner liked them).
UL_CLS = {
    'gnd': dict(
        detail="the same hull, turret or weapon mount, gun or launcher, wheels or tracks, the same paint colour and every same detail (stowage, armour, skirts, sensors, antennas, hatches)",
        side=("A single {u}, seen from a front three-quarter side view from slightly above (about 30 degrees down), its front turned toward the lower right of the "
              "picture so that the viewer sees its front and one long side. The whole vehicle is centred left to right and top to bottom, and its full length "
              "(any gun barrel or boom included) spans about 85 percent of the picture's width; the entire vehicle, wheels or tracks included, is inside the frame "
              "with a margin all round. Only the {u}: no crew, no other vehicle, no ground, no track marks, only a faint, tight soft shadow right under it."),
        top=("A single {u}, seen exactly straight down from above (a true top-down plan view), its front pointing to the top of the picture. The whole vehicle is "
             "centred left to right and top to bottom, and its full length (any gun barrel or boom included) fills about 90 percent of the picture's height. Only "
             "the {u}: no crew, no other vehicle, no ground, no track marks, no shadow on the background."),
        crop="Cropped and centred so the unit's full length (nose to tail, including any gun barrel) fills about 90 percent of the picture's height, nothing cut off. ",
        scene_frame=("Seen from a low front three-quarter angle slightly above ground level, the vehicle fills about half the picture's width, in the middle of the "
                     "frame, the horizon in the upper third, a believable sky with a few soft clouds, natural daylight with the sun from the upper left. The scene "
                     "fills the whole picture edge to edge. Only this one vehicle: no crew visible, no other vehicle, no people, no buildings, no signs."),
        scene_look="the one vehicle is whole and in action, clearly visible and not cut off, about half the picture's width, in a landscape-shaped picture",
        match_parts="hull, turret or weapon mount, gun or launcher, wheels or tracks (their number), skirts, sensors, antennas, stowage and other details"),
    'air': dict(
        detail="the same fuselage, wings, tails, engines, canopy, weapons, sensors and every same detail, the same paint colour",
        side=("A single {u}, seen from a front three-quarter side view from slightly above (about 30 degrees down), shown in level flight attitude as a studio model "
              "(landing gear up, no stand), its nose turned toward the lower right of the picture so that the viewer sees its nose and one long side. The whole "
              "aircraft is centred left to right and top to bottom, and its full length or its full wingspan, whichever is larger, spans about 85 percent of the "
              "picture's width; the entire aircraft, wingtips and tail included, is inside the frame with a margin all round. Only the {u}: no pilot visible, no other "
              "aircraft, no ground, no clouds, no contrail, only a faint, tight soft shadow below it."),
        top=("A single {u}, seen exactly straight down from above (a true top-down plan view), its nose pointing to the top of the picture, wings spread out to both "
             "sides. The whole aircraft is centred left to right and top to bottom, and the larger of its length (nose to tail) and its wingspan (wingtip to wingtip) "
             "fills about 90 percent of the picture. Only the {u}: no pilot visible, no other aircraft, no ground, no clouds, no shadow on the background."),
        crop="Cropped and centred so the unit's full length or full wingspan, whichever is larger, fills about 90 percent of the picture, nothing cut off. ",
        scene_frame=("Seen from a low three-quarter angle slightly below and beside it, banking gently, the aircraft fills about 60 percent of the picture's width, in the "
                     "middle of the frame, natural daylight with the sun from the upper left. The scene fills the whole picture edge to edge. Only this one aircraft: "
                     "no pilot visible, no other aircraft, no people, no buildings, no signs, no markings."),
        scene_look="the one aircraft is whole and in flight, clearly visible and not cut off, about 60 percent of the picture's width, in a landscape-shaped picture",
        match_parts="fuselage, wings (their shape and sweep), tails, engines and intakes, canopy, weapons, sensors, antennas and other details"),
    'heli': dict(
        detail="the same fuselage, rotor(s), tail, wings or stub wings, landing gear, canopy, weapons, sensors and every same detail, the same paint colour",
        side=("A single {u}, seen from a front three-quarter side view from slightly above (about 30 degrees down), shown as a studio model standing on its landing gear, "
              "the rotor blades still and drawn sharp (not blurred), its nose turned toward the lower right of the picture so that the viewer sees its nose and one long "
              "side. The whole helicopter is centred left to right and top to bottom, and its full length including the rotor disc spans about 85 percent of the picture's "
              "width; everything, rotor tips and tail included, is inside the frame with a margin all round. Only the {u}: no pilot visible, no other aircraft, no ground, "
              "only a faint, tight soft shadow under it."),
        top=("A single {u}, seen exactly straight down from above (a true top-down plan view), its nose pointing to the top of the picture, the rotor blades still and drawn "
             "sharp (not blurred). The whole helicopter is centred left to right and top to bottom, and the larger of its length (nose to tail, rotor included) and its "
             "rotor span fills about 90 percent of the picture. Only the {u}: no pilot visible, no other aircraft, no ground, no shadow on the background."),
        crop="Cropped and centred so the unit's full length or full rotor span, whichever is larger, fills about 90 percent of the picture, nothing cut off. ",
        scene_frame=("Seen from a low front three-quarter angle, slightly above the ground, the helicopter fills about 55 percent of the picture's width, in the middle of the "
                     "frame, its rotor turning with a natural light motion blur on the blades only, natural daylight with the sun from the upper left. The scene fills the whole "
                     "picture edge to edge. Only this one helicopter: no pilot visible, no other aircraft, no people, no buildings, no signs, no markings."),
        scene_look="the one helicopter is whole and in flight, clearly visible and not cut off, about 55 percent of the picture's width, in a landscape-shaped picture",
        match_parts="fuselage, rotor(s), tail, wings or stub wings, landing gear, canopy, weapons, sensors and other details"),
    'ship': dict(
        detail="the same hull, superstructure, masts, radars, guns, missile launchers, helicopter deck or flight deck and every same detail, the same paint colour",
        side=("A single {u}, seen from a front three-quarter side view from slightly above (about 30 degrees down), its bow turned toward the lower right of the picture so "
              "that the viewer sees its bow and one long side, drawn as a studio model sitting on the plain grey background with its whole hull down to the waterline "
              "visible: no water, no waves, no wake. The whole ship is centred left to right and top to bottom, and its full length spans about 85 percent of the picture's "
              "width; everything, masts and bow included, is inside the frame with a margin all round. Only the {u}: no crew visible, no other ship, no aircraft, no ground, "
              "only a faint, tight soft shadow under the hull."),
        top=("A single {u}, seen exactly straight down from above (a true top-down plan view), its bow pointing to the top of the picture, the whole hull down to the waterline "
             "visible: no water, no waves, no wake. The whole ship is centred left to right and top to bottom, and its full length fills about 90 percent of the picture's "
             "height. Only the {u}: no crew visible, no other ship, no aircraft, no shadow on the background."),
        crop="Cropped and centred so the unit's full length (bow to stern) fills about 90 percent of the picture's height, nothing cut off. ",
        scene_frame=("Seen from a low front three-quarter angle just above the water, the ship fills about 70 percent of the picture's width, in the middle of the frame, the "
                     "horizon in the upper third, a believable sky, natural daylight with the sun from the upper left. The scene fills the whole picture edge to edge. Only "
                     "this one ship: no crew visible, no other ship, no aircraft, no land close by, no signs, no markings."),
        scene_look="the one ship is whole and under way at sea, clearly visible and not cut off, about 70 percent of the picture's width, in a landscape-shaped picture",
        match_parts="hull, superstructure, masts, radars, guns, launchers, flight deck or helicopter deck and other details"),
    'sub': dict(
        detail="the same hull, sail (conning tower), tail fins, propulsion, deck details and every same detail, the same paint colour",
        side=("A single {u}, seen from a front three-quarter side view from slightly above (about 30 degrees down), its bow turned toward the lower right of the picture so "
              "that the viewer sees its bow and one long side, drawn as a studio model sitting on the plain grey background with its whole hull visible: no water, no waves, "
              "no wake. The whole submarine is centred left to right and top to bottom, and its full length spans about 85 percent of the picture's width; everything is "
              "inside the frame with a margin all round. Only the {u}: no crew visible, no other ship, no ground, only a faint, tight soft shadow under it."),
        top=("A single {u}, seen exactly straight down from above (a true top-down plan view), its bow pointing to the top of the picture, the whole hull visible: no water, no "
             "waves, no wake. The whole submarine is centred left to right and top to bottom, and its full length fills about 90 percent of the picture's height. Only the "
             "{u}: no crew visible, no other ship, no shadow on the background."),
        crop="Cropped and centred so the unit's full length (bow to stern) fills about 90 percent of the picture's height, nothing cut off. ",
        scene_frame=("Seen from a low front three-quarter angle just above the water, the submarine runs on the surface and fills about 70 percent of the picture's width, in "
                     "the middle of the frame, the horizon in the upper third, a believable sky, natural daylight with the sun from the upper left. The scene fills the whole "
                     "picture edge to edge. Only this one submarine: no crew visible, no other ship, no aircraft, no land close by, no signs, no markings."),
        scene_look="the one submarine is whole and running on the surface at sea, clearly visible and not cut off, about 70 percent of the picture's width, in a landscape-shaped picture",
        match_parts="hull, sail (conning tower), tail fins, deck details and other details"),
    'man': dict(
        detail="the same soldier: the same helmet, uniform, camouflage, body armour, pack, rifle or weapon, equipment and every same detail",
        side=("A single {u}, seen from a front three-quarter side view from slightly above (about 30 degrees down), standing in a ready pose with the weapon held ready, "
              "turned toward the lower right of the picture so that the viewer sees the front and one side. The whole soldier, from the boots to the top of the helmet and "
              "the weapon, is centred left to right and top to bottom and fills about 85 percent of the picture's height; the entire figure is inside the frame with a "
              "margin all round. Only this one {u}: no other person, no vehicle, no ground, only a faint, tight soft shadow under the boots."),
        top=("A single {u}, seen exactly straight down from above (a true top-down plan view), facing the top of the picture, the weapon held ready in front. The whole "
             "soldier (head, shoulders, arms, pack and weapon) is centred left to right and top to bottom and fills about 85 percent of the picture's height. Only this one "
             "{u}: no other person, no vehicle, no ground, no shadow on the background."),
        crop="Cropped and centred so the unit fills about 85 percent of the picture's height, nothing cut off. ",
        scene_frame=("Seen from a low front three-quarter angle at about eye height, the soldier fills about half the picture's height and stands in the middle of the frame, "
                     "the horizon in the upper third, a believable sky with a few soft clouds, natural daylight with the sun from the upper left. The scene fills the whole "
                     "picture edge to edge. Only this one soldier: no other person, no vehicle, no buildings, no signs, no markings."),
        scene_look="the one soldier is whole and in action, clearly visible and not cut off, about half the picture's height, in a landscape-shaped picture",
        match_parts="helmet, uniform and camouflage pattern, body armour, pack, rifle or weapon, equipment and other details"),
}
UL_PAINT = {
    'gnd': {'nato': "matte sand-tan", 'east': "dark olive-green", 'china': "plain mid-green", 'europe': "dark grey-green",
            'export': "faded ochre-sand with a few patches of darker touch-up paint"},
    'air': {'nato': "pale ghost-grey", 'east': "pale grey with a darker grey-green upper surface", 'china': "pale blue-grey", 'europe': "medium blue-grey",
            'export': "sand and olive-green camouflage"},
    'heli': {'nato': "matte olive-drab grey", 'east': "dark green with darker green blotches", 'china': "plain dark grey-green", 'europe': "dark green-grey",
             'export': "faded olive-green and tan"},
    'ship': {'nato': "haze grey", 'east': "mid grey with a darker grey deck", 'china': "light blue-grey", 'europe': "medium blue-grey",
             'export': "pale grey with a few rust-streaked patches"},
    'sub': {'nato': "matte black", 'east': "dark grey-black", 'china': "dark blue-black", 'europe': "dark slate grey", 'export': "dull dark grey-green"},
    'man': {'nato': "a tan-and-brown multi-terrain camouflage", 'east': "olive-green and brown blotch camouflage", 'china': "green-and-brown digital camouflage",
            'europe': "a grey-green and brown splinter camouflage", 'export': "a faded khaki and olive desert camouflage"}}
UL_LAND = TANK_SCENE   # the settings of the ground units' card scenes (they include a dirt road)
UL_SEA = {
    'nato': "open blue ocean under a clear sky with a few high clouds, a long gentle swell",
    'east': "a cold grey-green northern sea under a low, overcast sky, a long swell and a distant misty horizon",
    'china': "a hazy blue-green coastal sea with a faint distant coastline of low hills on the horizon under a pale, slightly hazy sky",
    'europe': "a deep blue-green Atlantic sea with white-capped waves and tall cumulus clouds in a bright sky",
    'export': "a calm turquoise tropical sea with a low distant island on the horizon and a few small white clouds in a hot clear sky"}
UL_SKY = {
    'nato': "a deep clear blue sky above a sunlit sea of white cloud far below",
    'east': "a pale blue sky with high thin cirrus streaks above a far-below patchwork of golden steppe and dark pine forest",
    'china': "a hazy pale-blue sky with soft white clouds above distant green mountains far below",
    'europe': "a bright sky with scattered cumulus clouds above distant green fields and a river far below",
    'export': "a hot clear blue sky with a few small clouds above distant dry brown hills and a red-brown plain far below"}
UL_LOW = {
    'nato': "low over a dry grassland valley with rolling hills and scattered scrub bushes",
    'east': "low over an open golden steppe with a line of birch trees and a dark pine forest on the horizon",
    'china': "low over a hazy blue-green sea close to a rocky green coastline",
    'europe': "low over gentle farmland with hedgerows, fields and a wooded ridge in the distance",
    'export': "low over a dry savanna with scattered flat-topped acacia trees and red-brown earth"}
UL_SETTING = {'gnd': UL_LAND, 'air': UL_SKY, 'heli': UL_LOW, 'ship': UL_SEA, 'sub': UL_SEA, 'man': UL_LAND}
UL_UNIT_TAIL = (" Original generic design made for this game: it must not be a line-for-line copy of any real {kind}; only the family look described here. Plain "
                "unmarked paint, no text, numbers, flags, stars, roundels or markings of any kind.")
UL_PREFIX_SCENE = ("The attached picture is the master picture of one {unit}: a three-quarter side view on a plain grey background. Draw the SAME {unit}, exactly: {detail}, "
                   "seen in action in its natural setting as described below. Do not redesign, simplify or add to it. Do not copy the grey background: the new picture "
                   "is a full outdoor scene.")
UL_PREFIX_TOP = ("The attached picture is the master picture of one {unit}: a three-quarter side view on a plain grey background. Draw the SAME {unit}, exactly: {detail}, "
                 "but now seen exactly straight down from above, as described below. Keep exactly the same layout of hatches, turrets, sensors, antennas, stowage, "
                 "weapons and every other part as the attached side view, on the same side of the unit: the long side that faces the viewer in the side view (the unit's "
                 "right side, the one nearest the camera) is the right side of the top-down picture. Do not mirror it, do not rearrange it, do not add or drop any part. "
                 "Light from the upper left. Do not redesign or simplify it. Do not copy the attached picture's camera angle: draw a true top-down plan view.")
STYLE_UL_TOP = STYLE_V2_UNIT.replace("with a soft shadow under each object", "with no cast shadow on the background").replace("with only a soft shadow;", "with no shadow at all;")
STYLE_UL_SCENE = STYLE_V2_SCENE   # photo-real scenes: kept (owner)
assert "no cast shadow" in STYLE_UL_TOP and "no shadow at all" in STYLE_UL_TOP
UD = {}   # key -> dict(label, cls, kind (the word for "real {kind}"), groups {g: (family, [g1, g2, g3])}, action, paint, setting, note, gens)

def unit_def(key, label, cls, kind, action, groups, paint=None, setting=None, frame_note='', gens=None, scene_frame=None, rule='', side_frame=None, side_style=None, only=None,
             looks=None, top_frame=None):
    """label: the unit's name in the prompts; action: what it does in its card scene (a phrase after "A single {label}"); groups: {group: (family look, [3 generations])};
    paint/setting: per-group overrides; frame_note: an extra sentence for the side and top frames; gens: the 'Generation n of 3' lead-ins [oldest, newer, newest];
    scene_frame: replaces the class's card-scene frame (e.g. to allow one prop); rule: an extra sentence after the tail of every description (the units made before it have none);
    side_frame / side_style: replace the class's side-view frame (with {u}) and the side-view style (e.g. no shadow at all for an aircraft in flight);
    only: a unique unit (docs/DOCTRINES.md section 4): that one group and one look only (groups {only: (family, [the one look])}), named ul-<key>-<only>-1-<kind>;
    looks: the look numbers to build in every group (default 1, 2, 3; (1,) = look 1 only, the groups' lists then hold only that look); top_frame: replaces the class's top-down frame"""
    UD[key] = dict(label=label, cls=cls, kind=kind, action=action, groups=groups, paint=paint or UL_PAINT[cls], setting=setting or UL_SETTING[cls], note=frame_note,
                   scene_frame=scene_frame or UL_CLS[cls]['scene_frame'], rule=rule, side=side_frame or UL_CLS[cls]['side'], side_style=side_style or STYLE_V2_SIDE,
                   gens=gens or ["Generation 1 of 3, the oldest, ", "Generation 2 of 3, a clearly newer design: ", "Generation 3 of 3, the newest, a near-future design: "], only=only,
                   looks=(1,) if only else tuple(looks or (1, 2, 3)), top=top_frame or UL_CLS[cls]['top'])
    d, C = UD[key], UL_CLS[cls]; u = label
    for g in ([only] if only else UNIT_GROUPS):
        fam, gl = groups[g]
        for n in d['looks']:
            desc = f"{fam} Paint: {d['paint'][g]}. {d['gens'][n - 1]}{gl[n - 1]}" + UL_UNIT_TAIL.format(kind=kind) + (' ' + rule if rule else '')
            nm = f'ul-{key}-{g}-{n}'
            UNIT_LOOKS[nm + '-side'] = {
                'unit': u, 'unit_key': key, 'cls': cls, 'kind': 'side', 'group': g, 'look': n, 'fresh': n == 1, 'aspect': '1:1',
                'prefix': UNIT_PREFIX_SIDE_NEW if n == 1 else UNIT_PREFIX_SIDE_FAMILY.format(unit=u),
                'subject': d['side'].format(u=u) + (' ' + frame_note if frame_note else '') + ' ' + desc, 'style': d['side_style'],
                'refs': UNIT_ANCHORS if n == 1 else UNIT_ANCHORS + [f'ul-{key}-{g}-1-side']}
            UNIT_LOOKS[nm + '-scene'] = {
                'unit': u, 'unit_key': key, 'cls': cls, 'kind': 'scene', 'group': g, 'look': n, 'fresh': False, 'aspect': '3:2',
                'prefix': UL_PREFIX_SCENE.format(unit=u, detail=C['detail']),
                'subject': f"A single {u} {action}. The setting: {d['setting'][g]}. {d['scene_frame']} The {u} is described in words as: {desc}",
                'style': STYLE_UL_SCENE, 'refs': [nm + '-side']}
            UNIT_LOOKS[nm + '-top'] = {
                'unit': u, 'unit_key': key, 'cls': cls, 'kind': 'top', 'group': g, 'look': n, 'fresh': False, 'aspect': '1:1',
                'prefix': UL_PREFIX_TOP.format(unit=u, detail=C['detail']),
                'subject': d['top'].format(u=u) + (' ' + frame_note if frame_note else '') + ' ' + desc,
                'style': STYLE_UL_TOP.replace(_CROP_NEW, C['crop']), 'refs': [nm + '-side']}


# ---- Infantry Fighting Vehicle (key ifv)
unit_def('ifv', 'infantry fighting vehicle', 'gnd', 'armoured vehicle',
    "driving at moderate speed along a dirt road, kicking up a modest trail of dust behind its tracks", {
    'nato': ("Family look (US/NATO): a tall, boxy, slab-sided tracked hull of flat armour plates, a flat angular two-man turret in the middle of the hull carrying an autocannon and an armoured missile-launcher box on its side, a wide rear troop ramp, heavy bolt-on armour.",
             ["a Cold War era design: a simple boxy hull with a small flat-sided turret, a short autocannon, a twin missile tube pod on the turret side, six road wheels per side with bare track guards, small round firing ports along the hull side, a few stowage boxes on the rear deck.",
              "a larger, heavier hull with spaced armour plates and full side skirts, a bigger angular turret with a long stabilised autocannon and an armoured missile box, a roof-mounted thermal sight box, a commander's hatch with a remote machine gun, seven road wheels per side.",
              "a low, wide, angular hull with an unmanned turret carrying a large-calibre autocannon, smooth faceted add-on armour, four flat active-protection sensor panels at the corners, a slim sensor mast, a remote weapon station on the roof, full-length side skirts."]),
    'east': ("Family look (Eastern): a low, compact, sloped tracked hull with a small rounded turret set well forward, smoke-grenade launcher tubes along the turret sides, reactive-armour bricks (rows of small square blocks) that cover more of the vehicle in every generation, a log and fuel drums on the rear deck.",
             ["a low, boxy hull with a tiny one-man turret carrying a short smoothbore gun and a missile rail above it, six small road wheels per side, thin track guards, a few small roof hatches, a first small set of reactive bricks on the hull front only.",
              "a larger, taller rounded turret carrying a short gun, a coaxial autocannon and a missile rail, rows of reactive bricks across the turret front and the hull front, thick side skirts, a remote machine gun on the roof, seven road wheels per side.",
              "a very low, wide hull with an unmanned rounded turret in the centre, slat armour and reactive bricks over most of the hull, active-protection launcher tubes around the turret, a panoramic sight dome, armoured fuel tanks at the rear."]),
    'china': ("Family look (China, its own lines): a clean, smooth, boxy tracked hull with a long, sharply sloped front plate and small, evenly spaced road wheels, a modest rounded-arrowhead turret with a thin autocannon and a missile launcher on top, a pair of laser-warning sensors on the turret front.",
              ["a modest, low rounded turret with a short gun and a single missile rail, a simple hull with plain track guards and six small road wheels per side, a snorkel tube and a spare fuel drum on the rear deck, no add-on armour.",
               "a bigger, angular turret with an autocannon and a twin missile launcher box on its side, a wedge of applied armour on the turret front, side skirts made of rows of small plates, a roof machine gun, seven small road wheels per side.",
               "a clean, low turret of smooth facets with flat integrated sensor panels, an unmanned remote weapon station, active-protection domes at the turret corners, a hull front of smooth sloped composite armour, full side skirts, a longer autocannon."]),
    'europe': ("Family look (Europe): a long, sleek, low and smoothly sloped tracked hull, a turret of sloping, rounded-faceted shapes with a slender autocannon, a small raised pod for the commander's panoramic sight, a clean low silhouette.",
               ["a light, fast, compact design: a narrow hull with five road wheels per side, a small egg-shaped rounded turret with a thin autocannon, a plain commander's cupola, almost no add-on armour, bare track guards, a rear ramp.",
                "a bigger, smoothly sloped turret with a stabilised autocannon and a missile launcher box on one side, side skirts, a raised panoramic sight pod, a hull with a sharply sloped front, six road wheels per side.",
                "a tall, wide, unmanned turret of smooth faceted panels with a large autocannon and a small second weapon beside it, a slim sensor mast, modular armour blocks, active-protection sensors, full side skirts, a low sleek hull."]),
    'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical look, a small round or flat-topped turret on a boxy tracked hull, bolt-on kits and add-on parts that look like they were fitted by the buyer.",
               ["a post-war pattern: a small round one-man turret with a short gun, a low boxy hull with six road wheels per side, an unditching beam across the rear deck, an open-top searchlight, a machine gun on the roof.",
                "a widely exported 1970s-80s pattern: a larger two-man turret with an autocannon, a missile rail and a rangefinder box, bolt-on side skirts, a smoke-launcher pack, a few add-on armour plates on the turret front, a snorkel tube.",
                "a modern export-grade design: a modular angular turret with an autocannon, bolt-on composite armour packages, a remote machine-gun station, a thermal sight box, an auxiliary power pack at the rear, side skirts, a clean but practical look made to be sold to many armies."])})

# ---- Mobile Artillery (key art)
unit_def('art', 'self-propelled howitzer', 'gnd', 'self-propelled gun',
    "standing in a firing position beside a dirt road, its gun raised at a high angle, a puff of smoke and dust at the muzzle brake",
    {'nato': ("Family look (US/NATO): a tall, heavy, boxy, slab-sided armoured turret of flat plates on a wide tracked hull, a long barrel with a large muzzle brake, a hinged rear spade.",
              ["a Cold War era design: a simple boxy turret with a medium-length barrel, a large perforated muzzle brake and a fume extractor, a machine-gun ring on the turret roof, seven road wheels per side with bare track guards, stowage boxes on the rear.",
               "a clearly newer, heavier design: a larger, wider angular turret with a long barrel, a rear bustle that holds ammunition, side skirts, a remote machine gun on the roof, a rear ammunition-loading door, a folded rear spade.",
               "a near-future design: a low, angular, unmanned turret with a very long barrel with a thermal sleeve, an automatic loader bustle, flat faceted armour panels, flat sensor panels, an auxiliary power unit at the rear, full-length side skirts."]),
     'east': ("Family look (Eastern): a low, wide, rounded turret on a low tracked hull, a long barrel with a muzzle brake and a bulge-shaped fume extractor, a log and fuel drums on the rear deck, reactive-armour bricks that cover more in every generation.",
              ["a small, low, round turret with a medium barrel and a muzzle brake, a low hull with six small road wheels per side, bare track guards, a rear spade, stacks of shell boxes and a log on the rear deck.",
               "a larger, low rounded turret with a long barrel, a muzzle brake and a fume extractor, a thick turret front with rows of reactive bricks, side skirts, a remote machine gun on the roof, a rear spade, extra fuel drums.",
               "a fully automated, very low, unmanned rounded turret with a long barrel and a thick armoured mantlet, reactive bricks along the hull front, slat armour, a sensor dome on the roof, a hinged rear spade."]),
     'china': ("Family look (China, its own lines): a broad, flat arrowhead-shaped turret on a smooth boxy tracked hull with a sharply sloped front plate and seven small road wheels, a long barrel with a double-baffle muzzle brake, a pair of laser-warning sensors.",
               ["a modest arrowhead turret with a medium barrel and a muzzle brake, a plain hull with bare track guards, a rear spade, a spare fuel drum on the rear deck, no add-on armour.",
                "a bigger angular turret with a long barrel, a boxy rear bustle, side skirts made of rows of small plates, a roof machine gun, a folded rear spade.",
                "a low, smooth-faceted automated turret with a very long barrel, flat integrated sensor panels, a remote weapon station, an automatic loader bustle, full side skirts."]),
     'europe': ("Family look (Europe): a sleek, smoothly sloped turret on a long, low tracked hull, a long slender barrel with a muzzle brake, a clean low silhouette, a hinged rear spade.",
                ["a light, compact design: a small rounded turret, a medium slender barrel with a muzzle brake, a narrow hull with six road wheels per side, bare track guards, a small stowage rack at the rear.",
                 "a large, smoothly sloped turret with a very long slender barrel, a long rounded rear bustle, side skirts, a raised thermal sight pod, seven road wheels per side.",
                 "an unmanned turret of smooth faceted panels with a very long barrel, a slim sensor mast, a small remote machine gun, modular armour blocks, a low sleek hull with full skirts."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical look, a round or boxy turret on a boxy tracked hull, bolt-on kits and add-on parts that look fitted by the buyer.",
                ["a post-war pattern: a small round turret with a short barrel and a big muzzle brake, a low boxy hull with four large road wheels per side, an unditching beam across the rear deck, an open-top searchlight, a machine gun on the roof.",
                 "a widely exported 1970s-80s pattern: a larger boxy turret with a long barrel and a muzzle brake, bolt-on side skirts, a smoke-launcher pack, a rear spade, a few add-on armour plates on the turret front.",
                 "a modern export-grade design: a modular angular turret with a long barrel, a remote machine-gun station, a thermal sight box, bolt-on armour packages, an auxiliary power pack at the rear, side skirts, a practical look made to be sold to many armies."])})

# ---- Mobile SAM (key sam)
unit_def('sam', 'mobile surface-to-air missile launcher vehicle', 'gnd', 'missile vehicle',
    "parked beside a dirt road with its launcher raised, the missile canisters pointing up at the sky and its radar antenna turning",
    {'nato': ("Family look (US/NATO): a wide, heavy tracked carrier of flat armour plates, flat-sided angular box canisters on a pivoting launcher platform, a flat angular radar housing, matte finish.",
              ["a Cold War era design: a boxy tracked carrier with a pivoting rack of three box canisters, a small boxy radar antenna on a short mast beside the cab, bare track guards, a few stowage boxes.",
               "a clearly newer, heavier design: a tracked carrier with a rack of four armoured canisters on a pivoting platform and a flat phased-array radar panel at the back of the platform, a roof sensor box, side skirts.",
               "a near-future design: an angular, faceted launcher housing with eight canisters in two flat rows, radar panels built into its sides, a slim sensor mast, a low hull with full skirts."]),
     'east': ("Family look (Eastern): a big eight-wheeled heavy truck chassis with a boxy cab, tall cylindrical missile canisters on a tilting rack, a round dish or flat panel radar on a raised mast, outrigger jacks at the corners.",
              ["a Cold War era design: four tall missile tubes on a tilting rail launcher on the truck bed, a round dish radar on a short mast behind the cab, outrigger jacks, a plain boxy cab.",
               "a clearly newer design: four large cylindrical canisters in a tilted rack, a flat phased-array radar panel on a folding mast behind the cab, a larger cab with a sloped front, outrigger jacks, a small antenna on the roof.",
               "a near-future design: two rows of four canisters in a long sloped launch rack, an angular faceted cab, flat radar panels on a mast and on the cab sides, slim antennas, a clean low-signature look."]),
     'china': ("Family look (China, its own lines): a six-wheeled heavy truck chassis with a sharply angular, boxy cab, a broad flat launcher box with sloped panels, a flat rectangular phased-array radar, outrigger jacks.",
               ["a modest design: a launcher box with four rectangular missile canisters on a tilting rail, a small round radar dish on a short mast, outrigger jacks, a plain boxy cab.",
                "a clearly newer design: a larger launcher with six large canisters in two rows, a flat phased-array radar panel on a raised mast behind the cab, a sloped angular cab, outrigger jacks.",
                "a near-future design: a smooth faceted launcher box with eight canisters under flat covers, flat radar panels built into its sides, slim antennas, a smooth low cab, full side panels."]),
     'europe': ("Family look (Europe): a sleek, wheeled eight-by-eight chassis with a low, smoothly sloped cab, a compact launcher with round-topped canisters, a slim raised radar on a mast, a clean low silhouette.",
                ["a light, compact design: a small wheeled carrier with two box canisters on a swivelling mount, a small round radar dish on top of the cab, a plain cab, short outrigger jacks.",
                 "a clearly newer design: a larger wheeled carrier with a vertical launcher of four tall canisters, a rotating flat radar panel on a mast, a sloped cab, outrigger jacks.",
                 "a near-future design: a long carrier with a vertical launcher block of eight canisters, a smooth faceted radar mast with flat panels, a low sleek cab, a small sensor pod on the roof."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical look, an older box-frame launcher on a plain truck or trailer chassis, bolt-on kits that look fitted by the buyer.",
                ["a post-war pattern: a rail launcher with two big missiles on a plain truck bed, a small dish radar on a short mast, a plain boxy cab, outrigger jacks, spare wheels on the side.",
                 "a widely exported 1970s-80s pattern: a rack of four boxy canisters on a tilting launcher, a round dish radar on a mast, bolt-on side boxes, a smoke-launcher pack on the cab, a plain truck cab.",
                 "a modern export-grade design: a modular launcher with six canisters, a flat panel radar on a short mast, a new sloped cab with bolt-on armour, an auxiliary power pack at the rear, a practical look made to be sold to many armies."])})

# ---- Rocket Artillery (key mlrs)
unit_def('mlrs', 'multiple rocket launcher vehicle', 'gnd', 'rocket launcher vehicle',
    "standing in a firing position beside a dirt road, rockets leaving its launcher in a bright plume of smoke and fire, dust blown from the ground",
    {'nato': ("Family look (US/NATO): a tracked carrier of flat armour plates with a large boxy armoured cab at the front and a rear launcher box holding a block of rockets in square pods, matte finish.",
              ["a Cold War era design: a tracked carrier with a small flat cab, a rear launcher box with six rocket tubes in two rows of three, bare track guards, six road wheels per side, stowage boxes on the sides.",
               "a clearly newer, heavier design: a bigger angular cab with a flat armoured windscreen shield, a launcher box with two enclosed square rocket pods, a roof sight box, side skirts, seven road wheels per side.",
               "a near-future design: a low, angular, stealthy cab with flat panels, an automated launcher with two enclosed pods of more rockets under flat faceted covers, flat sensor panels, full skirts."]),
     'east': ("Family look (Eastern): a big heavy wheeled truck chassis with a boxy cab with armoured shutters, a rear launcher frame with a block of long open tubes, outrigger jacks at the rear, a spare wheel under the frame.",
              ["a Cold War era design: a six-wheeled truck with a launcher frame of forty short tubes in four rows, a plain cab, rear outrigger jacks, a spare wheel, a stowage box on the side.",
               "a clearly newer design: an eight-wheeled truck with a launcher frame of twelve large tubes in three rows, an armoured cab with shutters, rear outrigger jacks, a roof machine gun.",
               "a near-future design: an eight-wheeled truck with an automated launcher of sixteen tubes in an enclosed, faceted frame, an angular low-signature cab, a small sensor on the roof, outrigger jacks."]),
     'china': ("Family look (China, its own lines): a wheeled heavy truck chassis with a sharply angular, boxy cab, a broad rear launcher with a large rectangular block of tubes in a sloped box, outrigger jacks, smooth panels.",
               ["a modest design: a six-wheeled truck with a launcher block of twenty small tubes in two rows, a plain boxy cab, outrigger jacks at the rear.",
                "a clearly newer design: an eight-wheeled truck with two large enclosed square pods of tubes, a sloped angular cab with armoured shutters, a laser-warning pair on the roof, outrigger jacks.",
                "a near-future design: an eight-wheeled truck with a smooth faceted launcher with two enclosed pods, a low angular cab with flat panels, a sensor dome on the roof, full side panels."]),
     'europe': ("Family look (Europe): a sleek tracked carrier with a low, smoothly sloped armoured cab, a rear launcher pod block of rounded-square pods, a clean low silhouette.",
                ["a light, compact design: a narrow tracked carrier with a small cab and a rear launcher box of twelve tubes in two rows, bare track guards, six road wheels per side.",
                 "a clearly newer design: a larger carrier with a smoothly sloped cab and two enclosed rounded-square pods on a rear launcher, side skirts, a roof sight pod.",
                 "a near-future design: a long, low carrier with a faceted cab and an automated launcher with two enclosed pods, a slim sensor mast, modular armour blocks, full skirts."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical look, a plain truck chassis with a bolt-on launcher frame, additional boxes and kits that look fitted by the buyer.",
                ["a post-war pattern: a six-wheeled truck with a launcher frame of sixteen short tubes in four rows, a plain open-top cab with a canvas roof, rear outrigger jacks, a spare wheel.",
                 "a widely exported 1970s-80s pattern: a six-wheeled truck with a launcher frame of forty tubes in four rows, an armoured cab with shutters, bolt-on side boxes, rear outrigger jacks.",
                 "a modern export-grade design: an eight-wheeled truck with a modular launcher of two enclosed pods, a new sloped cab with bolt-on armour, an auxiliary power pack, a practical look made to be sold to many armies."])})

# ---- Motorized Infantry (key inf; the Paratroopers share it)
unit_def('inf', 'motorized infantry rifleman', 'man', 'soldier',
    "walking along a dirt road with his rifle held ready, a light trail of dust at his boots",
    {'nato': ("Family look (US/NATO): a stocky, heavily equipped rifleman in a rounded combat helmet and a tactical plate-carrier vest covered in pouches, knee pads, a big pack, a rifle with a short barrel and a sling.",
              ["Cold War era kit: a rounded steel-style helmet with a cloth cover, a simple webbing harness with ammunition pouches and two canteens, a plain long rifle with a straight stock, a canvas backpack, plain boots.",
               "new modular kit: a visored helmet with a night-vision mount, a plate-carrier vest with modular pouches, a compact rifle with a sight and a short barrel, knee and elbow pads, a modern pack.",
               "light powered exoskeleton frames strapped to the legs and back, a sealed helmet with a built-in display visor, a smooth faceted armour vest, a compact rifle with an integrated sight, a small power pack on the back."]),
     'east': ("Family look (Eastern): a lean rifleman in a rounded helmet with a cloth cover, a chest rig of flat ammunition pouches, a long coat-like smock, a rifle with a curved magazine, a rolled blanket across the shoulder.",
              ["Cold War era kit: a rounded steel helmet with a cloth cover, a leather-look belt harness with ammunition pouches, a long rifle with a curved magazine and a folding stock, a small canvas pack, tall boots.",
               "new modular kit: a helmet with a clear visor and a rail mount, a chest rig with modular pouches, body armour plates, a compact rifle with a sight and a suppressor, knee pads, a modern pack.",
               "light powered exoskeleton frames on the legs and back, a sealed helmet with a built-in display visor, a smooth faceted armour vest, a compact rifle with an integrated sight, a small power pack on the back."]),
     'china': ("Family look (China, its own lines): a slim, upright rifleman in a clean tidy uniform, a rounded helmet with a net cover, a neat chest rig with squared pouches, a rifle with a short barrel, a compact backpack.",
               ["Cold War era kit: a plain rounded helmet, a simple canvas belt with squared pouches, a long rifle with a curved magazine, a small green canvas bag, soft canvas boots.",
                "new modular kit: a helmet with a visor and a camera mount, a neat chest rig with squared pouches, light body armour, a compact rifle with a sight, knee pads, a compact pack.",
                "light powered exoskeleton frames on the legs and back, a sealed helmet with a built-in display visor, a smooth faceted armour vest, a compact rifle with an integrated sight, a small power pack on the back."]),
     'europe': ("Family look (Europe): a practical, slim rifleman with a rounded modern helmet, a plate-carrier vest with tidy pouches, a compact rifle held close, ear protection, a medium pack.",
                ["Cold War era kit: a rounded steel-style helmet, a simple webbing harness with ammunition pouches, a plain rifle with a plastic-look stock and a bipod, a canvas pack, boots with gaiters.",
                 "new modular kit: a helmet with a visor and ear defenders, a plate-carrier vest with tidy modular pouches, a compact rifle with a sight, knee and elbow pads, a medium pack.",
                 "light powered exoskeleton frames on the legs and back, a sealed helmet with a built-in display visor, a smooth faceted armour vest, a compact rifle with an integrated sight, a small power pack on the back."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, practical rifleman with mixed, worn kit, a rounded helmet, a simple vest, an older rifle, a scarf at the neck, a faded canvas pack.",
                ["post-war kit: a rounded steel helmet with a cloth cover, a canvas belt with pouches, a plain long rifle with a wooden-look stock, a faded canvas pack, worn boots.",
                 "widely exported 1980s kit: a helmet with a net cover, a chest rig of flat pouches, a rifle with a curved magazine and a folding stock, a water bottle and a bigger pack, a scarf.",
                 "modern export kit: a helmet with a rail and a visor, a plate-carrier vest with bolt-on pouches, a compact rifle with a sight, knee pads, a practical, mixed look made to be sold to many armies."])},
    gens=["Generation 1 of 3, the oldest, ", "Generation 2 of 3, a clearly newer kit: ", "Generation 3 of 3, the newest, a near-future kit: "])

# ---- Frigate (key frig)
unit_def('frig', 'frigate (a small warship)', 'ship', 'warship',
    "steaming at moderate speed, a white bow wave at its stem and a long white wake behind it",
    {'nato': ("Family look (US/NATO): a clean, flat-sided hull with a sharply raked bow, a boxy angular superstructure with flat plates, a single main gun forward, a helicopter deck at the stern.",
              ["a Cold War era design: a long, low hull with a tall boxy superstructure, a single gun turret on the bow, a tall lattice mast with a rotating radar dish, a box missile launcher on the deck behind the gun, one tall funnel, a small helicopter pad at the stern.",
               "a clearly newer design: a more angular hull with a flush deck, a smooth boxy superstructure with flat panel radars, a vertical launch block forward, a medium gun on the bow, a hangar with a helicopter deck at the stern, a funnel faired into the superstructure.",
               "a near-future design: a stealthy angular hull, a smooth faceted superstructure with an integrated mast, a vertical launch block, a small gun in a faceted turret, a large helicopter hangar, no funnel, small unmanned boats on the stern."]),
     'east': ("Family look (Eastern): a robust hull with a high flared bow, a tall, heavily armed superstructure with many launchers and guns packed on deck, a tall mast, a big helicopter deck at the stern.",
              ["a Cold War era design: a long hull with a high bow, a tall block superstructure with two funnels, two twin gun turrets, a rocket launcher on the foredeck, a mast with a round radar, a helicopter pad at the stern.",
               "a clearly newer design: a smooth angular hull with a long forecastle, an armoured box superstructure with a mast, vertical launch cells at the bow, a single gun on the bow, a hangar with a deck at the stern, fewer exposed fittings.",
               "a near-future design: a stealthy angular hull, a tall integrated mast tower with flat radar panels, vertical launch cells, a small faceted gun turret, a large hangar, no funnel."]),
     'china': ("Family look (China, its own lines): a long, low hull with a sharply raked clipper bow, a sleek, angular superstructure with neat rounded edges and flat radar panels, a large hangar and a flat helicopter deck.",
               ["a modest design: a long hull with a tall boxy superstructure, a twin gun turret forward and another aft, a tall mast with a round radar, two small funnels, a helicopter pad.",
                "a clearly newer design: a smooth hull with a clean angular superstructure, flat phased-array radar panels, a vertical launch block forward, a single gun, a large hangar with a deck at the stern, a funnel faired in.",
                "a near-future design: a stealth hull with a smooth faceted superstructure, a tall integrated mast with flat panels, vertical launch cells, a faceted gun turret, a large hangar, no funnel."]),
     'europe': ("Family look (Europe): a sleek, graceful hull with a clean rounded superstructure of sloping sides, a single tall integrated mast, a rounded gun turret, a large helicopter hangar at the stern.",
                ["a Cold War era design: a long, narrow hull with a tall superstructure, a single rounded gun turret on the bow, a tall mast with a radar dish, one funnel, a small helicopter pad at the stern.",
                 "a clearly newer design: a smooth hull with a sloped superstructure with flat radar panels, a vertical launch block, a rounded gun on the bow, a hangar with a deck at the stern, a funnel faired in.",
                 "a near-future design: a stealth hull with a smooth superstructure with an integrated mast, a vertical launch block, a small faceted gun, a large hangar and mission bay at the stern, no funnel."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical look, a simpler superstructure with bolt-on launchers and guns that look fitted by the buyer.",
                ["a post-war pattern: a long, low hull with a plain superstructure, two gun turrets, a small mast with a radar dish, one funnel, a depth-charge rack at the stern.",
                 "a widely exported 1970s-80s pattern: a hull with a taller superstructure, a medium gun on the bow, a box missile launcher, a radar mast, a small helicopter pad, bolt-on boxes.",
                 "a modern export-grade design: a clean modular hull with a plain angular superstructure, a vertical launch block, a medium gun, a hangar with a helicopter deck, a practical look made to be sold to many navies."])},
    gens=["Generation 1 of 3, the oldest, ", "Generation 2 of 3, a clearly newer design with a new hull and a clean, angular superstructure: ", "Generation 3 of 3, the newest, a stealth hull with an integrated mast: "])

# ---- Cruiser (key crui)
unit_def('crui', 'cruiser (a large warship)', 'ship', 'warship',
    "steaming at moderate speed, a white bow wave at its stem and a long white wake behind it",
    {'nato': ("Family look (US/NATO): a big, long, flat-sided hull with a high bow, a massive boxy angular superstructure of flat plates, two main guns, many missile cells, a helicopter deck at the stern.",
              ["a Cold War era design: a long hull with a tall boxy superstructure, a gun turret on the bow and another aft, a double-arm missile launcher forward, two tall funnels, a tall lattice mast with a big rotating radar, a helicopter pad.",
               "a clearly newer, larger design: a long angular hull, a broad superstructure with flat radar panels on all four sides, vertical launch blocks forward and aft, a gun on the bow, two small funnels, a helicopter deck and hangars.",
               "a near-future design: a big angular wave-piercing hull, a large smooth faceted deckhouse with integrated flat radar panels and mast, two large gun turrets in faceted housings, vertical launch cells along both sides, no funnels."]),
     'east': ("Family look (Eastern): a large, heavily armed hull with a high flared bow, a tall superstructure crowded with launchers, guns and radars, a tall mast and a big helicopter deck.",
              ["a Cold War era design: a long hull with a high bow, a tall block superstructure with two funnels, two twin gun turrets, missile launcher tubes along the deck sides, a tall mast with several radars, a helicopter pad.",
               "a clearly newer, larger design: a huge hull with a long forecastle, a tall superstructure with a mast, big missile launch tubes in rows along the deck, a gun on the bow, two small funnels, a helicopter hangar.",
               "a near-future design: a stealthy angular hull, a tall integrated mast tower with flat radar panels, vertical launch cells packed along the deck, a faceted gun turret, a large hangar, no funnels."]),
     'china': ("Family look (China, its own lines): a long, sleek, large hull with a raked clipper bow, a smooth angular superstructure with neat edges and flat radar panels, a large hangar and helicopter deck.",
               ["a modest design: a long hull with a tall boxy superstructure, twin gun turrets forward and aft, missile launcher boxes on the deck, a tall mast with a round radar, two funnels, a helicopter pad.",
                "a clearly newer, larger design: a smooth hull with a large angular superstructure with flat radar panels, vertical launch blocks forward and aft, a single gun on the bow, a hangar and a helicopter deck, a funnel faired in.",
                "a near-future design: a big stealth hull with a large smooth faceted superstructure, flat radar faces built into it, vertical launch cells forward and aft, a faceted gun turret, a large hangar, no funnels."]),
     'europe': ("Family look (Europe): a sleek, graceful, large hull with clean sloped sides, a rounded superstructure, a single tall integrated mast with a big radar, a rounded gun turret, a large hangar.",
                ["a Cold War era design: a long hull with a tall superstructure, a twin missile launcher forward, a rounded gun turret, two funnels, a lattice mast with a big radar dish, a helicopter pad.",
                 "a clearly newer, larger design: a smooth hull with a sloped superstructure and flat panel radars, vertical launch blocks forward, a rounded gun on the bow, a funnel faired in, a hangar and helicopter deck.",
                 "a near-future design: a stealth hull with a smooth sloped superstructure and a large integrated mast with flat radar panels, vertical launch cells, a small faceted gun, a large hangar, no funnel."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical look, a large hull with a simpler superstructure and bolt-on launchers and guns that look fitted by the buyer.",
                ["a post-war pattern: a long hull with a plain tall superstructure, two twin gun turrets, torpedo tubes amidships, two funnels, a small mast with a radar dish.",
                 "a widely exported 1970s-80s pattern: a hull with a taller superstructure, a twin gun on the bow, box missile launchers, a radar mast, a helicopter pad, bolt-on boxes.",
                 "a modern export-grade design: a large modular hull with a plain angular superstructure, vertical launch blocks, a medium gun, a hangar with a helicopter deck, a practical look made to be sold to many navies."])},
    gens=["Generation 1 of 3, the oldest, ", "Generation 2 of 3, a clearly newer, larger design with an angular hull: ", "Generation 3 of 3, the newest, a stealth hull with flat radar faces built into the superstructure: "])

# ---- Attack Submarine (key sub)
unit_def('sub', 'attack submarine', 'sub', 'submarine',
    "running on the surface at moderate speed, a white bow wave at its bow and a churned white wake behind it, the sail rising from the middle of the hull",
    {'nato': ("Family look (US/NATO): a big, smooth, black teardrop hull with a rounded bow, a tall rectangular sail with flat plane fins on its sides, a cruciform tail with a single large propeller.",
              ["a Cold War era design: a rounded cigar-shaped hull, a medium sail with diving planes on its sides, a cruciform tail, a flat deck casing with small hatches.",
               "a clearly newer design: a larger hull with an X-shaped tail, a taller sail with a flat top, a bow dome, a smooth rubber-coated look, a flush deck.",
               "a near-future design: a longer, smoother hull with a streamlined faired sail, an X-shaped tail, a shrouded pump-jet at the stern, a flush deck with a small mast fairing."]),
     'east': ("Family look (Eastern): a thick, blunt, very rounded hull with a large rounded sail and a long deck casing, a tall fin on the back of the sail, a cruciform tail, a heavy built look.",
              ["a Cold War era design: a stubby rounded hull with a tall blocky sail with the diving planes on the sail, a long raised deck casing along the back, a cruciform tail.",
               "a clearly newer design: a longer, thicker hull with an X-shaped tail, a bigger rounded sail with a tall fin, a rounded bow, a smooth coated look, a flush deck.",
               "a near-future design: a long, smooth hull with a streamlined sail, an X-shaped tail, a shrouded pump-jet, a few small hatches in the deck, a flush look."]),
     'china': ("Family look (China, its own lines): a long, slender, smooth hull with a pointed rounded bow, a low rounded sail, a clean uncluttered deck, a cruciform tail.",
               ["a modest design: a slim cigar-shaped hull with a small low sail, diving planes on the bow, a cruciform tail, a flat deck casing with a few hatches.",
                "a clearly newer design: a longer hull with an X-shaped tail, a streamlined sail with rounded top, a smooth coated look, a small bow dome.",
                "a near-future design: a longer, smoother hull with a faired sail, an X-shaped tail, a shrouded pump-jet, a flush deck with no visible hatches."]),
     'europe': ("Family look (Europe): a sleek, rounded hull with a small streamlined sail, an X-shaped or cruciform tail, a clean flush deck, a polished modern look.",
                ["a Cold War era design: a short, rounded hull with a small sail with planes, a cruciform tail, a simple flat deck casing.",
                 "a clearly newer design: a longer hull with an X-shaped tail, a streamlined sail, a flush deck, a smooth coated look, a bow dome.",
                 "a near-future design: a long, smooth hull with a small faired sail, an X-shaped tail, a shrouded pump-jet, a flush deck with a small mast fairing."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical look, an older teardrop hull, a simple sail, visible deck hatches and bolt-on fittings.",
                ["a post-war pattern: a slim cigar hull with a tall plain sail, diving planes on the sail, a raised deck casing, a cruciform tail, small hatches and a deck gun mount without a gun.",
                 "a widely exported 1980s pattern: a rounder hull with a medium sail, a cruciform tail, flush deck hatches, a bow dome, a plain finish.",
                 "a modern export-grade design: a modular hull with an X-shaped tail, a faired sail, a flush deck, a practical look made to be sold to many navies."])},
    gens=["Generation 1 of 3, the oldest, ", "Generation 2 of 3, a clearly newer design with a new hull and an X-shaped tail: ", "Generation 3 of 3, the newest, a longer, smoother hull with a pump-jet: "])

# ---- Aircraft Carrier (key carr)
unit_def('carr', 'aircraft carrier', 'ship', 'warship',
    "steaming at moderate speed, a big white bow wave and a long white wake behind it, a few small parked aircraft on the flight deck",
    {'nato': ("Family look (US/NATO): a huge, flat-topped hull with a long angled flight deck, a small tower-like island on the right side of the deck, big elevators at the edges, a clean flat deck with parked aircraft in neat rows.",
              ["a Cold War era design: a large flat-top hull with an angled flight deck, a tall blocky island with a big radar antenna and a funnel on the right side, deck-edge elevators, parked aircraft in rows.",
               "a clearly newer, larger design: a bigger hull with a long angled flight deck, a new smaller island set farther back, a clean deck with deck-edge elevators, catapults at the bow, parked aircraft in rows.",
               "a near-future design: a smooth hull with a small integrated island set far back on the deck, a long clean angled flight deck, flat electromagnetic catapult tracks, small unmanned drones parked on the deck."]),
     'east': ("Family look (Eastern): a heavy, thick hull with a ski-jump ramp at the bow, a tall island on the right side crowded with radars, large launcher tubes under the angled deck edge, parked aircraft near the island.",
              ["a Cold War era design: a hull with a ski-jump ramp at the bow, a short angled deck, a tall boxy island with a huge radar array and two funnels, missile launcher tubes on the forward deck, parked aircraft.",
               "a clearly newer, larger design: a longer hull with a ski-jump bow, a long angled deck, a new compact island with flat panel radars, deck-edge elevators, rows of parked aircraft.",
               "a near-future design: a smooth hull with a small streamlined island, a long clean angled flight deck, catapult tracks, small unmanned drones parked on the deck, no funnel."]),
     'china': ("Family look (China, its own lines): a long, clean hull with a rising ski-jump ramp at the bow, a modest island on the right side with flat radar panels, an angled deck, neat rows of parked aircraft.",
               ["a modest design: a hull with a ski-jump ramp, a short angled deck, a boxy island with a round radar and a funnel, parked aircraft in a row.",
                "a clearly newer design: a larger hull with a long angled flight deck, a new compact island with flat phased-array radar panels, deck-edge elevators, catapult tracks, parked aircraft in rows.",
                "a near-future design: a smooth hull with a small integrated island, a long clean angled flight deck with flat catapult tracks, small unmanned drones parked on the deck."]),
     'europe': ("Family look (Europe): a sleek, rounded, graceful flat-top hull, a compact island with a single tall mast on the right side, an angled deck, a clean deck with a few parked aircraft.",
                ["a Cold War era design: a smaller flat-top hull with an angled deck, a tall boxy island with a radar dish and a funnel, one elevator, a few parked aircraft.",
                 "a clearly newer design: a bigger hull with a long angled flight deck, a compact island with flat radar panels, two elevators, catapults at the bow, parked aircraft in rows.",
                 "a near-future design: a smooth hull with a two-part island with an integrated mast, a long clean angled flight deck, a ski-jump-free flat bow, small unmanned drones parked on the deck."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical look, a smaller flat-top hull with a simple island and a modest deck with a few parked aircraft.",
                ["a post-war pattern: a small, simple flat-top hull with a straight flight deck, a plain boxy island on the right side, one elevator, a few parked aircraft.",
                 "a widely exported 1970s-80s pattern: a mid-sized hull with a short angled deck, a ski-jump bow, a taller island with a radar mast and a funnel, a few parked aircraft.",
                 "a modern export-grade design: a modular hull with an angled deck, a compact island with flat radar panels, two elevators, a few parked aircraft, a practical look made to be sold to many navies."])},
    frame_note="The ship is a full-size aircraft carrier: the flight deck, its angled landing runway markings left blank (no painted lines or numbers) and the island are all visible.",
    gens=["Generation 1 of 3, the oldest, ", "Generation 2 of 3, a clearly newer design with a new island and an angled deck: ", "Generation 3 of 3, the newest, a small integrated island and drones on deck: "])

# ---- Strike Fighter (key jet)
unit_def('jet', 'strike fighter (a combat jet for ground attack)', 'air', 'combat aircraft',
    "flying fast in a gentle bank with a faint vapour trail at its wingtips, bombs and missiles carried on its wing pylons where the design carries them",
    {'nato': ("Family look (US/NATO): a sleek, compact fighter with a blended wing and body, intakes under or beside the body, a bubble canopy, tall or canted tail fins, weapons on wing pylons.",
              ["a Cold War era design: a compact single-engine jet with a bubble canopy, a chin intake under the nose, one tall tail fin, swept wings with six underwing pylons carrying bombs and a fuel tank, a plain round exhaust.",
               "a new airframe with an internal weapons bay: a larger twin-engine jet with two engines side by side and square intakes on the sides, twin canted tail fins, a wide wing with long leading-edge extensions, closed weapon-bay doors on the belly, a sensor pod on the nose.",
               "a tailless, faceted strike aircraft: a smooth sharply faceted airframe with no tail fins, no external weapons, a single engine with a faceted exhaust, small internal bays, a sensor blister under the nose."]),
     'east': ("Family look (Eastern): a big, rugged, wide-bodied jet with two widely spaced engines, a long nose, square intakes, twin tall tail fins and many weapon pylons.",
              ["a Cold War era design: a stubby, rugged attack jet with a drooped nose, a single engine, one tall tail fin, swept wings with six pylons carrying rocket pods and bombs, a plain cockpit bubble.",
               "a new airframe with an internal weapons bay: a large twin-engine strike jet with a wide, flat-fronted cockpit, a long tail stinger, twin tall tail fins, large square intakes, closed weapon-bay doors under the fuselage, wing pylons with missiles.",
               "a tailless, faceted strike aircraft: a wide, smoothly faceted airframe with no tail fins, two widely spaced engines with faceted exhausts, internal bays, a smooth nose."]),
     'china': ("Family look (China, its own lines): a clean, sharply swept design with a long pointed nose, big rectangular side intakes, canted twin tail fins, neat flush weapon pylons.",
               ["a modest design: a simple single-engine attack jet with a pointed nose, a nose intake with a centre cone, swept wings, one tail fin, four underwing pylons.",
                "a new airframe with an internal weapons bay: a larger twin-engine jet with big rectangular intakes on the sides, canted twin tails, a clean wide body, closed weapon-bay doors on the belly, a sensor pod, wing pylons.",
                "a tailless, faceted strike aircraft: a smooth sharply faceted airframe with a diamond-shaped intake, no tail fins, internal bays, a single engine with a serrated exhaust, a sensor blister under the nose."]),
     'europe': ("Family look (Europe): a sleek delta-wing or swept design with small canard foreplanes, a compact graceful body, a single or twin engines, an elegant clean finish.",
                ["a Cold War era design: a compact single-engine strike jet with a pointed nose, small stubby straight wings, one tail fin, a long thin body, two wingtip fuel tanks and a few pylons.",
                 "a new airframe with an internal weapons bay: a twin-engine delta-wing jet with small canard foreplanes, a long clean body, closed weapon-bay doors on the belly, a single tail fin, a few wing pylons.",
                 "a tailless, faceted strike aircraft: a smooth, faceted airframe with no tail fins, two small internal bays, a single engine, a clean sensor blister under the nose."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical look, older jet shapes with bolt-on kits and add-on parts that look fitted by the buyer.",
                ["a post-war pattern: a plain single-engine jet with swept wings that can fold, a nose intake, one tall tail fin, four pylons with bombs and a drop tank, a plain bubble cockpit.",
                 "a new airframe with a larger wing: a twin-engine jet with a sloped cockpit, twin tail fins, canard foreplanes, six wing pylons with missiles, a refuelling probe, a clean practical look.",
                 "a modern export-grade design: a single-engine faceted jet with side intakes, a small internal bay, a modular nose with a radar, tail fins, a practical look made to be sold to many air forces."])},
    gens=["Generation 1 of 3, the oldest, ", "Generation 2 of 3, a clearly newer design: ", "Generation 3 of 3, the newest, "])

# ---- Interceptor (key int)
unit_def('int', 'interceptor (a fast high-altitude fighter)', 'air', 'combat aircraft',
    "climbing fast in a steep bank, a faint vapour trail at its wingtips, long-range air-to-air missiles under its wings where the design carries them",
    {'nato': ("Family look (US/NATO): a big, powerful, long-bodied fighter with two large engines, big square or wedge intakes on the sides of the body, a bubble canopy, twin tall tail fins and long-range missiles carried under the body.",
              ["a Cold War era design: a heavy twin-engine jet with a long nose with a big radar, a bubble canopy, two side intakes with sharp edges, swept wings with downturned tips, one or two tail fins, four missiles under the fuselage.",
               "a new, larger twin-engine airframe: a long body with a swing-out wing, a large radar nose, twin tall tail fins, wedge intakes, long-range missiles under the belly, a clean finish.",
               "a tailless, faceted near-future fighter: a smooth faceted wide body with no tail fins, internal bays, two engines with faceted exhausts, a diamond-shaped intake."]),
     'east': ("Family look (Eastern): a big, rugged, high-flying jet with two widely spaced engines, huge square intakes, twin tall tail fins, a long nose and heavy long-range missiles under the body.",
              ["a Cold War era design: a stout twin-engine jet with a swept wing, large square side intakes, a single tall tail fin, a long nose, a bubble canopy, two long missiles under the body.",
               "a new, larger twin-engine airframe: a big wide jet with two widely spaced engines, huge rectangular intakes, twin canted tail fins, a long radome nose, four large missiles on the belly, a long tail boom.",
               "a tailless, faceted near-future fighter: a smooth faceted wide body, no tail fins, two widely spaced engines with faceted exhausts, internal bays, a smooth nose."]),
     'china': ("Family look (China, its own lines): a slim, clean, high-flying jet with a long pointed nose, a delta or swept wing, rectangular side intakes, canted twin tails and neat flush pylons.",
               ["a Cold War era design: a slim single-engine jet with a small delta wing, a nose intake with a centre cone, a single tall tail fin, two small missiles under the wings, a bubble canopy.",
                "a new, larger airframe: a big delta wing with small canard foreplanes, a long clean body, a single engine with a big ventral intake, a single tail fin, six pylons with long missiles.",
                "a tailless, faceted near-future fighter: a smooth faceted body with a diamond-shaped intake, no tail fins, internal bays, a single engine with a faceted exhaust."]),
     'europe': ("Family look (Europe): a sleek, narrow, high-flying jet with a delta wing, small canard foreplanes, a compact graceful body and a clean finish.",
                ["a Cold War era design: a very slim jet with tiny, thin straight wings, a long needle-like body, a single tail fin, two small missiles on the wingtips, a plain round exhaust.",
                 "a new, larger airframe: a compact delta-wing jet with canard foreplanes, a single engine, a sleek body, a bubble canopy, a single tall tail fin, four long missiles under the body.",
                 "a tailless, faceted near-future fighter: a smooth faceted delta-shaped body with no tail fins, internal bays, a single engine with a faceted exhaust."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical look, older jet shapes with bolt-on kits that look fitted by the buyer.",
                ["a post-war pattern: a small delta-wing jet with a nose intake with a centre cone, a single tall tail fin, two small missiles under the wings, a plain bubble canopy.",
                 "a widely exported 1980s pattern: a twin-engine jet with swept wings, two tail fins, intakes under the wings, a rear-facing sensor on the tail, four missiles under the body.",
                 "a modern export-grade design: a single-engine faceted jet with side intakes, a small internal bay, a modular radar nose, a practical look made to be sold to many air forces."])},
    gens=["Generation 1 of 3, the oldest, ", "Generation 2 of 3, a clearly newer design: ", "Generation 3 of 3, the newest, "])

# ---- Air Superiority Fighter (key asf)
unit_def('asf', 'air superiority fighter (a stealthy twin-engine fighter)', 'air', 'combat aircraft',
    "flying fast in a banking turn, a faint vapour trail at its wingtips, weapons carried inside its body so that its lines are clean",
    {'nato': ("Family look (US/NATO): a large, agile, twin-engine fighter with big wedge intakes beside the cockpit, twin tall tail fins, a wide flat body, a bubble canopy.",
              ["a Cold War era design: a big twin-engine jet with a high wing, large squared intakes with a moving ramp, twin tall tail fins, a bubble canopy, four long missiles under the body and a cannon at the wing root.",
               "a new airframe with canted tails: a sharp, stealthy twin-engine fighter with canted twin tail fins, faceted edges, flat engine exhausts, closed internal weapon bays, a wide flat body.",
               "a tailless, wide-body near-future fighter: a smooth, wide faceted body with no tail fins, internal bays, two engines with faceted exhausts, a smooth diamond-shaped nose."]),
     'east': ("Family look (Eastern): a big, powerful twin-engine fighter with two widely spaced engines, a long tail boom between them, twin tall tail fins, a long nose and large wing extensions.",
              ["a Cold War era design: a large twin-engine jet with two widely spaced engines, twin tall tail fins, a long nose with a pointed radome, a bubble canopy, six long missiles under the wings and body.",
               "a new airframe with canted tails: a big, agile twin-engine jet with canted twin tail fins, a large thrust-vectoring-looking nozzle pair, a long tail boom, a wide body, closed weapon bays and a few wing missiles.",
               "a tailless, wide-body near-future fighter: a wide, smooth, faceted body with no tail fins, two widely spaced engines with faceted exhausts, internal bays, a smooth nose."]),
     'china': ("Family look (China, its own lines): a long, sharp, clean twin-engine fighter with a long pointed nose, big rectangular side intakes, canted twin tail fins and a delta wing with canard foreplanes.",
               ["a Cold War era design: a large twin-engine jet with a swept wing, rectangular side intakes, twin tall tail fins, a bubble canopy, four missiles under the wings.",
                "a new airframe with canted tails: a sleek stealthy twin-engine fighter with canard foreplanes, a long faceted body, canted twin tail fins, flat exhausts, closed internal weapon bays.",
                "a tailless, wide-body near-future fighter: a wide faceted body with no tail fins, a smooth diamond-shaped nose, two engines with faceted exhausts, internal bays."]),
     'europe': ("Family look (Europe): a sleek, agile twin-engine fighter with a delta wing, small canard foreplanes, a chin intake under the nose, a single tall tail fin, a clean polished finish.",
                ["a Cold War era design: a large twin-engine jet with swept wings, two plain tail fins, big side intakes, a bubble canopy, four missiles under the body.",
                 "a new airframe: a twin-engine delta-wing fighter with canard foreplanes, a chin intake, a single tall tail fin, a clean sleek body, weapons under the wings and body.",
                 "a tailless, wide-body near-future fighter: a smooth faceted delta-shaped body with no tail fins, internal bays, two engines with faceted exhausts, a smooth nose."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical look, older jet shapes with bolt-on kits that look fitted by the buyer.",
                ["a post-war pattern: a swing-wing jet with a nose intake, a single tall tail fin, two small missiles under the wings, a plain bubble canopy.",
                 "a widely exported 1980s pattern: a large twin-engine jet with two widely spaced engines, twin tail fins, a long nose, six missiles under the wings and body, a plain finish.",
                 "a modern export-grade design: a twin-engine jet with canard foreplanes, canted tail fins, a modular radar nose, bolt-on pylons, a practical look made to be sold to many air forces."])},
    gens=["Generation 1 of 3, the oldest, ", "Generation 2 of 3, a clearly newer design: ", "Generation 3 of 3, the newest, "])

# ---- Attack Helicopter (key heli)
unit_def('heli', 'attack helicopter', 'heli', 'helicopter',
    "flying fast and low, nose slightly down, its rotor turning, rocket pods and missiles on its stub wings where the design carries them, a faint dust haze under it",
    {'nato': ("Family look (US/NATO): a slim, narrow-bodied attack helicopter with two seats in tandem, a tall nose sensor turret, short stub wings carrying rocket pods and missiles, a four-bladed main rotor and a tail rotor.",
              ["a Cold War era design: a slim, narrow, low helicopter with two seats in tandem under separate bubble canopies, a two-bladed main rotor, a chin turret gun, short stub wings with rocket pods and missile tubes, a tall tail with a small tail rotor.",
               "a new, angular airframe with weapons carried inside: a sleek angular body with faceted panels, a four-bladed main rotor, a nose sensor turret, small stub wings, closed internal weapon bays on the belly, a tall tail fin.",
               "a compound helicopter with a pusher propeller and a faceted stealthy body: a smooth faceted body, a twin rotor mast with coaxial blades, a pusher propeller at the tail, small stub wings, closed internal bays."]),
     'east': ("Family look (Eastern): a big, rugged, armoured helicopter with a heavy body, stub wings with many weapon pylons, a five-bladed main rotor, a thick armoured cockpit with flat glass panels.",
              ["a Cold War era design: a big, heavy helicopter with a hump-backed body, two bulged cockpit canopies side by side in tandem, a five-bladed main rotor, big stub wings with rocket pods and missile rails, a chin gun, wheels retracted.",
               "a new, angular airframe with weapons carried inside: a coaxial twin-rotor body (two rotors one above the other) with a short wide fuselage, side-by-side seats, wing pylons with a few missiles, a nose sensor turret.",
               "a compound helicopter with a pusher propeller and a faceted stealthy body: a smooth faceted body, a coaxial main rotor, a pusher propeller at the tail, small stub wings, closed internal bays."]),
     'china': ("Family look (China, its own lines): a slim, clean, narrow helicopter with a sharply angular nose, a four-bladed main rotor, tandem cockpits under flat glass, short stub wings and neat missile rails.",
               ["a modest design: a small slim helicopter with a plain rounded body, a two-bladed main rotor, a chin turret, short stub wings with rocket pods and missile rails.",
                "a new, angular airframe with weapons carried inside: a narrow faceted body with flat armoured panels, a five-bladed main rotor, a nose sensor turret, stub wings with a few missiles, a tall fin.",
                "a compound helicopter with a pusher propeller and a faceted stealthy body: a smooth faceted body, a coaxial main rotor, a pusher propeller at the tail, small stub wings, closed internal bays."]),
     'europe': ("Family look (Europe): a sleek, graceful, narrow-bodied helicopter with tandem cockpits under rounded canopies, a four-bladed main rotor, a mast-mounted sight, a clean low silhouette.",
                ["a Cold War era design: a light, slim helicopter with tandem cockpits under bubble canopies, a two-bladed main rotor, a chin turret gun, short stub wings with missile tubes and rocket pods.",
                 "a new, angular airframe with weapons carried inside: a sleek faceted body with a four-bladed main rotor, a mast-mounted sight, a nose sensor turret, stub wings with missiles, a tall fin.",
                 "a compound helicopter with a pusher propeller and a faceted stealthy body: a smooth faceted body, a coaxial main rotor, a pusher propeller at the tail, small stub wings, closed internal bays."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical look, older helicopter shapes with bolt-on kits that look fitted by the buyer.",
                ["a post-war pattern: a bulky helicopter with a bulged cockpit, a five-bladed main rotor, wheels, short stub wings with rocket pods and missile rails, a plain tail rotor.",
                 "a widely exported 1980s pattern: a bigger helicopter with a bubble canopy for two seats in tandem, a five-bladed rotor, a chin gun turret, larger stub wings with missile rails and pods, bolt-on armour plates.",
                 "a modern export-grade design: an angular helicopter with a modular nose with a sensor ball, a four-bladed rotor, stub wings with missiles, a practical look made to be sold to many armies."])},
    gens=["Generation 1 of 3, the oldest, ", "Generation 2 of 3, a clearly newer design: ", "Generation 3 of 3, the newest, "])

# ---- Recon UAV (key drone; its looks follow the generations: look 1 = UAV I-III, unarmed; look 2 = UAV IV, the first armed one; look 3 = UAV V)
unit_def('drone', 'reconnaissance drone (a medium unmanned aircraft)', 'air', 'drone',
    "flying slowly and steadily in a gentle turn, its camera turret under the nose looking down at the ground far below",
    {'nato': ("Family look (US/NATO): a slim unmanned aircraft with a bulbous nose, a pusher propeller at the tail, long thin straight wings and an inverted-V tail, a camera turret under the nose.",
              ["unarmed: a small, slim propeller drone with long thin straight wings, a rounded nose with a camera dome, a pusher propeller, an inverted-V tail, no weapons of any kind under the wings.",
               "armed, the first one: a larger propeller drone with long thin wings, a bulbous nose, a camera turret under the nose, a pusher propeller, an inverted-V tail and two small missiles on pylons under each wing.",
               "a jet-powered flying-wing drone with internal weapons: a smooth, faceted, tailless flying wing with a dorsal air intake, a flat exhaust, closed internal bays, no external weapons, a camera blister under the nose."]),
     'east': ("Family look (Eastern): a twin-boom unmanned aircraft with a stubby body, a pusher propeller between the booms, a high straight wing and a camera ball under the nose.",
              ["unarmed: a small twin-boom drone with a stubby rounded body, a high straight wing, a pusher propeller, a camera dome under the nose, no weapons of any kind.",
               "armed, the first one: a larger twin-boom drone with a long straight wing, a pusher propeller, a camera ball under the nose and two missiles on pylons under each wing.",
               "a jet-powered flying-wing drone with internal weapons: a smooth, faceted, tailless flying wing with a dorsal air intake, a flat exhaust, closed internal bays, no external weapons."]),
     'china': ("Family look (China, its own lines): a slim, clean unmanned aircraft with high straight wings, a V-tail or twin tails, a pusher propeller, a neat camera turret under a rounded nose.",
               ["unarmed: a small, slim propeller drone with long high straight wings, a V-tail, a rounded nose with a camera dome, no weapons of any kind.",
                "armed, the first one: a larger propeller drone with long straight wings, a V-tail, a pusher propeller, a camera turret under the nose and two missiles on pylons under each wing.",
                "a jet-powered flying-wing drone with internal weapons: a smooth, faceted, tailless flying wing with a dorsal air intake, a flat exhaust, closed internal bays, no external weapons."]),
     'europe': ("Family look (Europe): a sleek, clean unmanned aircraft with a smooth rounded body, small swept wings and tail fins, an elegant polished look, a camera pod under the body.",
                ["unarmed: a slim, torpedo-shaped, jet-powered drone with small stubby straight wings, a small tail with fins, a camera pod under the body, no weapons of any kind.",
                 "armed, the first one: a larger propeller drone with long thin wings, a bulbous nose, a camera turret under the nose, a pusher propeller, an inverted-V tail and two missiles on pylons under each wing.",
                 "a jet-powered flying-wing drone with internal weapons: a smooth, faceted, tailless diamond-shaped flying wing with a dorsal air intake, a flat exhaust, closed internal bays, no external weapons."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical look, a simple unmanned aircraft with bolt-on kits that look fitted by the buyer.",
                ["unarmed: a small, simple propeller drone with a plain boxy body, straight wings, twin tail booms, a camera dome under the nose, no weapons of any kind.",
                 "armed, the first one: a mid-sized twin-boom drone with a pusher propeller, straight wings, a camera ball under the nose and two small missiles on pylons under each wing.",
                 "a jet-powered flying-wing drone with internal weapons: a modular, faceted, tailless flying wing with a dorsal air intake, closed internal bays, no external weapons, a practical look."])},
    gens=["Look 1 of 3 (generations I to III), the oldest, ", "Look 2 of 3 (generation IV), a clearly newer design: ", "Look 3 of 3 (generation V), the newest, "])

# ---- Strike Drone (key sdrone)
unit_def('sdrone', 'strike drone (an armed unmanned aircraft)', 'air', 'drone',
    "flying fast in a gentle bank, the weapons it carries clearly visible under its wings or body",
    {'nato': ("Family look (US/NATO): a lean, smooth unmanned aircraft with a swept wing, a V-tail or no tail, a dorsal engine intake, clean lines, weapons on pylons or in internal bays.",
              ["a medium propeller-driven strike drone: a slim body with long straight wings, a V-tail, a pusher propeller, a camera ball under the nose, four small missiles on pylons under the wings.",
               "a larger jet-powered drone: a smooth, flattened body with small swept wings, a V-tail, a dorsal jet intake, a flat exhaust, weapon pylons under the wings and an internal bay.",
               "a tailless, stealthy combat drone: a smooth, sharply faceted flying wing with no tail, a diamond-shaped intake, closed internal weapon bays, no external weapons."]),
     'east': ("Family look (Eastern): a rugged, simple unmanned aircraft, a thin body with a delta or straight wing, cheap and mass-produced in look, weapons on pylons or in an internal bay.",
              ["a cheap delta-winged propeller drone: a long, thin body, a small swept delta wing, a pusher propeller at the tail, a small warhead nose, no tail, a rugged simple look.",
               "a larger jet-powered drone: a thicker body with swept wings, twin tail fins, a dorsal jet intake, a flat exhaust, a few weapon pylons under the wings.",
               "a tailless, stealthy combat drone: a smooth, wide, faceted flying wing with no tail, a dorsal intake, closed internal bays, a smooth nose."]),
     'china': ("Family look (China, its own lines): a clean, slim unmanned aircraft with long straight or swept wings, a V-tail or no tail, neat flush pylons, a smooth faceted look in the newest.",
               ["a medium propeller-driven strike drone: a slim body with long straight wings, a V-tail, a pusher propeller, a camera ball under the nose, four small missiles on pylons under the wings.",
                "a larger jet-powered drone: a smooth body with swept wings, a V-tail, a dorsal jet intake, a flat exhaust, weapon pylons under the wings and a small internal bay.",
                "a tailless, stealthy combat drone: a smooth, sharply faceted flying wing with no tail, a diamond-shaped intake, closed internal weapon bays, no external weapons."]),
     'europe': ("Family look (Europe): a sleek, elegant unmanned aircraft with a clean smooth body, a delta or swept wing, a refined polished look, weapons on pylons or in internal bays.",
                ["a medium propeller-driven strike drone: a slim body with long straight wings, a V-tail, a pusher propeller, a camera ball under the nose, four small missiles on pylons under the wings.",
                 "a larger jet-powered drone: a smooth tailless body with a sharp delta wing, a dorsal intake, a flat exhaust, closed internal weapon bays and two wing pylons.",
                 "a tailless, stealthy combat drone: a smooth, wide, sharply faceted flying wing with a saw-tooth trailing edge, no tail, a diamond-shaped intake, closed internal bays."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical look, a simple unmanned aircraft with bolt-on kits that look fitted by the buyer.",
                ["a cheap delta-winged propeller drone: a long, thin body, a small delta wing, a pusher propeller at the tail, a small warhead nose, no tail, a rugged simple look.",
                 "a mid-sized twin-boom drone with a pusher propeller, straight wings, a camera ball under the nose, four weapon pylons, bolt-on boxes, a practical look.",
                 "a modern export-grade stealthy combat drone: a modular, faceted flying wing with a dorsal intake, closed internal bays, a practical look made to be sold to many air forces."])},
    gens=["Generation 1 of 3, the oldest, ", "Generation 2 of 3, a clearly newer design: ", "Generation 3 of 3, the newest, "])

# ---- Swarm Drones (key swarm; one drone of the swarm is drawn)
unit_def('swarm', 'small swarm drone (one drone of a swarm)', 'air', 'drone',
    "flying fast and low in a gentle bank, its small size obvious against the wide landscape far below it, no other drone in view",
    {'nato': ("Family look (US/NATO): a small, clean, smooth, light drone with a rounded body, tiny wings and a quiet, sensor-packed look.",
              ["a small quadrotor-style drone: a flat central body with four short arms and four small rotors, a camera ball under the body, a neat light look.",
               "a sleek fixed-wing drone: a slim torpedo body with small swept wings, a small pusher propeller, a small camera dome under the nose.",
               "a small ducted-fan drone with a faceted body: a compact, sharply faceted body with two small ducted fans and short stubby fins, a flat sensor panel under the nose."]),
     'east': ("Family look (Eastern): a small, rugged, cheap-looking drone with a simple body, a pusher propeller or plain rotors, a small warhead nose, cross-shaped wings.",
              ["a small quadrotor-style drone: a flat boxy central body with four short arms and four small rotors, a small warhead on the underside, a rugged look.",
               "a sleek fixed-wing drone: a slim body with small X-shaped wings and X-shaped tails, a pusher propeller, a small warhead nose.",
               "a small ducted-fan drone with a faceted body: a compact angular body with two small ducted fans, short stubby fins, a small warhead nose."]),
     'china': ("Family look (China, its own lines): a small, tidy, smooth drone with a clean rounded body, neat wings, a pale finish.",
               ["a small quadrotor-style drone: a flat rounded central body with four neat arms and four small rotors, a small camera ball under the body.",
                "a sleek fixed-wing drone: a slim body with small swept delta wings, a pusher propeller, a rounded camera nose.",
                "a small ducted-fan drone with a faceted body: a compact, smooth, sharply faceted body with two ducted fans, short stubby fins, a flat sensor panel under the nose."]),
     'europe': ("Family look (Europe): a small, elegant, polished drone with a smooth body, thin wings and a compact camera pod, a refined clean look.",
                ["a small quadrotor-style drone: a smooth slim central body with four thin arms and four small rotors, a camera pod under the body.",
                 "a sleek fixed-wing drone: a slim body with long thin straight wings, a small pusher propeller, a rounded nose with a small camera.",
                 "a small ducted-fan drone with a faceted body: a compact, sharply faceted body with two ducted fans, short stubby fins, a small sensor dome under the nose."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical look, a small cheap drone with bolt-on parts and simple wiring.",
                ["a small quadrotor-style drone: a plain boxy central body with four short arms and four small rotors, a taped-on camera, a simple rugged look.",
                 "a sleek fixed-wing drone: a slim plain body with small straight wings, a small pusher propeller, a small warhead nose, a rugged practical look.",
                 "a small ducted-fan drone with a faceted body: a compact, modular, faceted body with two ducted fans, short stubby fins, a practical look made to be sold to many armies."])},
    gens=["Generation 1 of 3, the oldest, ", "Generation 2 of 3, a clearly newer design: ", "Generation 3 of 3, the newest, "])

# ---- Anti-Tank Infantry (key at; the picture is the missile carrier, as docs/RESEARCH.md 14.5 says)
unit_def('at', 'anti-tank missile carrier', 'gnd', 'missile vehicle',
    "stopped beside a dirt road with its missile launcher raised and aimed along the road, a faint puff of dust under it",
    {'nato': ("Family look (US/NATO): a compact armoured carrier of flat plates with a tall, flat-sided box launcher on a mast or a turret, wide tyres or short tracks, flat angular armour, matte finish.",
              ["a Cold War era design: a small, light four-wheeled utility vehicle with open sides, a tripod-mounted two-tube missile launcher on the rear bed, a roll bar, a spare wheel and a few stowage boxes.",
               "a new armoured vehicle with an enclosed box launcher holding more missiles: a six-wheeled armoured carrier with a flat angular body, a rotating box launcher with four missile tubes on top, a roof sensor, side armour plates.",
               "a low, angular, stealthy launcher vehicle with more tubes: a low faceted armoured body on six wheels, a flat box launcher with eight tubes under flat covers, flat sensor panels, a remote machine gun."]),
     'east': ("Family look (Eastern): a low, compact, rounded armoured carrier with a small launcher arm on the roof, small wheels or short tracks, reactive bricks on the front, a log and fuel drums on the rear.",
              ["a Cold War era design: a small, low amphibious-looking four-wheeled vehicle with a rail launcher for a single wire-guided missile raised over the cab, a canvas roof, a few stowage boxes.",
               "a new armoured vehicle with an enclosed box launcher holding more missiles: a six-wheeled armoured carrier with a rounded turret with a box launcher with four missile tubes, reactive bricks on the front, side skirts.",
               "a low, angular, stealthy launcher vehicle with more tubes: a low faceted armoured body on six wheels, a flat box launcher with eight tubes, slat armour and bricks on the hull, a remote machine gun."]),
     'china': ("Family look (China, its own lines): a clean, boxy armoured carrier with sloped plates, a neat rectangular box launcher, evenly spaced small wheels or short tracks.",
               ["a modest design: a small four-wheeled light vehicle with an open back, a single tubular missile launcher on a pedestal over the cab, a plain boxy body.",
                "a new armoured vehicle with an enclosed box launcher holding more missiles: a six-wheeled armoured carrier with a sloped body, a rotating rectangular box launcher with four missile tubes, a laser-warning pair on the roof.",
                "a low, angular, stealthy launcher vehicle with more tubes: a low faceted armoured body on six wheels with smooth sloped panels, a flat box launcher with eight tubes, flat sensor panels."]),
     'europe': ("Family look (Europe): a sleek, low, smoothly sloped armoured carrier with a neat rounded launcher pod, a small mast sensor, wheels or tracks of a clean modern look.",
                ["a Cold War era design: a light four-wheeled utility vehicle with an open back, a swivel-mounted missile launcher with two tubes behind the cab, a simple roll bar.",
                 "a new armoured vehicle with an enclosed box launcher holding more missiles: a six-wheeled sloped armoured carrier, a rounded box launcher with four missile tubes, a mast sensor, side skirts.",
                 "a low, angular, stealthy launcher vehicle with more tubes: a low faceted armoured body on six wheels, a flat box launcher with eight tubes, a slim sensor mast, modular armour blocks."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical look, a pickup-like or older armoured carrier with a bolt-on launcher that looks fitted by the buyer.",
                ["a post-war pattern: a plain open four-wheeled jeep-like vehicle with a rail launcher for two wire-guided missiles on the back, a canvas roof, spare wheel.",
                 "a new armoured vehicle with an enclosed box launcher holding more missiles: a six-wheeled armoured carrier with a bolt-on box launcher with four missile tubes, bolt-on armour plates, a roof machine gun.",
                 "a modern export-grade design: a modular six-wheeled carrier with a flat box launcher with six tubes, a thermal sight box, bolt-on armour, a practical look made to be sold to many armies."])},
    gens=["Generation 1 of 3, the oldest, ", "Generation 2 of 3, a clearly newer design: ", "Generation 3 of 3, the newest, "])

# ---- Special Forces (key spec)
unit_def('spec', 'special forces operator', 'man', 'soldier',
    "moving low and quietly along the edge of a dirt road with his weapon held ready, not looking at the viewer",
    {'nato': ("Family look (US/NATO): a lean, well-equipped operator in a ballistic helmet with night-vision mounts, a plate-carrier vest with many pouches, a suppressed carbine, a radio on the shoulder, gloves and knee pads.",
              ["Cold War era kit: a soft boonie hat, a plain lightweight vest with a few pouches, a short carbine with a long suppressor, a radio handset, camouflage face paint, light boots.",
               "dark digital camouflage with integrated radios and optics: a ballistic helmet with night-vision goggles and a headset, a dark vest with modular pouches, a suppressed carbine with a sight, a radio on the chest.",
               "sealed helmets and adaptive-camouflage suits: a sealed smooth helmet with a built-in display visor, an adaptive-camouflage suit with a patchwork finish, a slim armoured vest, a compact weapon with an integrated sight."]),
     'east': ("Family look (Eastern): a lean operator in a rounded helmet with a face wrap, a chest rig with flat pouches, a suppressed rifle with a short barrel, a small pack and knee pads.",
              ["Cold War era kit: a soft cap with a face scarf, a plain belt harness with pouches, a rifle with a folding stock and a suppressor, a small pack, soft boots.",
               "dark digital camouflage with integrated radios and optics: a helmet with a headset and goggles, a dark chest rig with modular pouches, a compact suppressed rifle with a sight, a radio on the chest.",
               "sealed helmets and adaptive-camouflage suits: a sealed smooth helmet with a built-in display visor, an adaptive-camouflage suit, a slim armoured vest, a compact weapon with an integrated sight."]),
     'china': ("Family look (China, its own lines): a slim, tidy operator in a rounded helmet with a face cover, a neat chest rig with squared pouches, a compact rifle, a slim pack.",
               ["Cold War era kit: a soft cap, a plain canvas belt with squared pouches, a short rifle with a folding stock and a suppressor, a small bag, soft boots.",
                "dark digital camouflage with integrated radios and optics: a helmet with a headset and goggles, a neat dark chest rig, a compact rifle with a sight and a suppressor, a radio on the chest.",
                "sealed helmets and adaptive-camouflage suits: a sealed smooth helmet with a built-in display visor, an adaptive-camouflage suit, a slim armoured vest, a compact weapon with an integrated sight."]),
     'europe': ("Family look (Europe): a lean, practical operator in a rounded modern helmet with ear defenders, a plate-carrier vest with tidy pouches, a compact rifle, a medium pack.",
                ["Cold War era kit: a soft beret-like cap, a plain lightweight vest with a few pouches, a compact submachine gun with a suppressor, a radio handset, soft boots.",
                 "dark digital camouflage with integrated radios and optics: a helmet with a headset, ear defenders and goggles, a dark vest with tidy modular pouches, a compact rifle with a sight and a suppressor.",
                 "sealed helmets and adaptive-camouflage suits: a sealed smooth helmet with a built-in display visor, an adaptive-camouflage suit, a slim armoured vest, a compact weapon with an integrated sight."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, practical operator with mixed, worn kit, a scarf at the neck, a simple vest, an older rifle, a faded pack.",
                ["post-war kit: a soft hat with a scarf, a canvas belt with pouches, an older rifle with a wooden-look stock, a faded canvas pack, worn boots.",
                 "dark camouflage with radios and optics: a helmet with a headset, a chest rig with flat pouches, a rifle with a curved magazine and a sight, a radio on the chest, a scarf.",
                 "modern export kit: a helmet with a rail and a visor, a plate-carrier vest with bolt-on pouches, a compact weapon with a sight, knee pads, a practical, mixed look made to be sold to many armies."])},
    gens=["Generation 1 of 3, the oldest, ", "Generation 2 of 3, a clearly newer kit: ", "Generation 3 of 3, the newest, a near-future kit: "])

# ---- Mobile Jammer (key jam)
unit_def('jam', 'mobile jammer vehicle (an electronic-warfare vehicle)', 'gnd', 'electronic-warfare vehicle',
    "parked beside a dirt road with its antennas raised and angled up at the sky, a faint shimmer in the air above them",
    {'nato': ("Family look (US/NATO): a heavy, boxy, slab-sided armoured truck or tracked carrier with a flat-sided equipment shelter, tall slim antenna masts and flat antenna panels, matte finish.",
              ["a Cold War era design: a boxy tracked carrier with a flat equipment box, four tall whip antennas on the roof, a small dish on a short mast, stowage boxes.",
               "a new vehicle with a large dish array: a heavy six-wheeled truck with a large boxy shelter, a big rotating dish array on top, two tall folding masts, outrigger jacks.",
               "flat conformal antenna panels on an angular hull: a low angular armoured carrier with flat panels along the sides and roof, a slim retractable mast, no visible dishes, full skirts."]),
     'east': ("Family look (Eastern): a big eight-wheeled heavy truck with a tall boxy shelter, many tall antennas and a round or folding dish array, outrigger jacks, spare wheels.",
              ["a Cold War era design: a six-wheeled truck with a tall boxy shelter, three tall folding antenna masts, a small round dish, outrigger jacks.",
               "a new vehicle with a large dish array: an eight-wheeled truck with a large shelter, a large array of dishes on a raised arm, a tall mast, outrigger jacks, a roof machine gun.",
               "flat conformal antenna panels on an angular hull: a low, angular armoured eight-wheeled body with flat panels along the sides and roof, a slim mast, a clean low-signature look."]),
     'china': ("Family look (China, its own lines): a clean, boxy wheeled truck with a sloped angular shelter, neat rectangular antenna panels and a folding dish, outrigger jacks.",
               ["a modest design: a six-wheeled truck with a small boxy shelter, two tall whip antennas, a small dish on a mast, outrigger jacks.",
                "a new vehicle with a large dish array: an eight-wheeled truck with a large sloped shelter, a large array of rectangular antenna panels and dishes on a raised arm.",
                "flat conformal antenna panels on an angular hull: a low, angular wheeled body with flat panels built into its sides and roof, a slim mast, a smooth clean look."]),
     'europe': ("Family look (Europe): a sleek, low, smoothly sloped wheeled or tracked carrier with a rounded shelter, a slim telescopic mast and neat flat antennas, a clean polished look.",
                ["a Cold War era design: a light four-wheeled utility truck with a small boxy shelter, three whip antennas, a small dish on a short mast.",
                 "a new vehicle with a large dish array: a six-wheeled sloped carrier with a rounded shelter, a large dish array on a raised arm, a telescopic mast, outrigger jacks.",
                 "flat conformal antenna panels on an angular hull: a low faceted wheeled carrier with flat panels along the sides and roof, a slim telescopic mast, full skirts."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical look, a plain truck with a bolt-on equipment box and mixed antennas that look fitted by the buyer.",
                ["a post-war pattern: a plain six-wheeled truck with a canvas-covered box, two whip antennas, a small dish on a pole, spare wheels.",
                 "a widely exported 1980s pattern: a six-wheeled truck with a tall boxy shelter, a round dish on an arm, three tall folding masts, outrigger jacks.",
                 "a modern export-grade design: a modular eight-wheeled truck with a boxy shelter, flat antenna panels, a slim mast, bolt-on armour, a practical look made to be sold to many armies."])},
    gens=["Generation 1 of 3, the oldest, ", "Generation 2 of 3, a clearly newer design: ", "Generation 3 of 3, the newest, "])

# ---- Paratroopers (key para)
unit_def('para', 'paratrooper (an airborne infantry soldier)', 'man', 'soldier',
    "just landed in an open field after a parachute drop, a collapsed parachute canopy spread on the grass behind him, moving forward with his weapon held ready, not looking at the viewer",
    {'nato': ("Family look (US/NATO): an airborne soldier in a rounded paratrooper helmet with a chinstrap, a webbing harness with a strapped-on reserve parachute pack on the chest, a large rucksack, a folding-stock carbine, jump boots.",
              ["Cold War era kit: a rounded steel-look helmet with a cover net, a canvas webbing harness with a small square reserve pack on the chest, a bedroll on the back, a carbine with a folding stock, high laced boots.",
               "modern kit: a lightweight round helmet with a headset and goggles, a harness with pouches and a reserve pack on the chest, a rucksack, a short rifle with a sight, knee pads.",
               "near-future kit: a sleek light helmet with a built-in visor and radio, a slim harness with modular pouches, a flat low-profile pack, a compact rifle with an integrated sight, light armoured knee guards."]),
     'east': ("Family look (Eastern): an airborne soldier in a rounded helmet with a chinstrap, a chest rig, a short rucksack with side pouches, a folding-stock rifle, a strapped-on reserve parachute pack on the chest, tall boots.",
              ["Cold War era kit: a rounded helmet with a cover net, a canvas harness with a small square reserve pack, a small round rucksack, a rifle with a folding stock, tall laced boots.",
               "modern kit: a rounded helmet with a headset, a harness with flat pouches and a reserve pack, a medium rucksack, a short rifle with a sight, knee pads.",
               "near-future kit: a sleek light helmet with a built-in visor, a slim harness with modular pouches, a flat low pack, a compact rifle with an integrated sight, light knee guards."]),
     'china': ("Family look (China, its own lines): a tidy airborne soldier in a rounded helmet with a chinstrap, a neat harness with squared pouches and a reserve pack on the chest, a slim rucksack, a short rifle, soft boots.",
               ["Cold War era kit: a soft rounded helmet with a net, a canvas harness with a small square reserve pack, a small rucksack, a short rifle with a folding stock, canvas boots.",
                "modern kit: a rounded helmet with a headset, a neat harness with squared pouches and a reserve pack, a slim rucksack, a compact rifle with a sight, knee pads.",
                "near-future kit: a sleek light helmet with a built-in visor, a slim harness with modular pouches, a flat low pack, a compact rifle with an integrated sight, light knee guards."]),
     'europe': ("Family look (Europe): a lean airborne soldier in a rounded modern helmet with a chinstrap, a harness with tidy pouches and a reserve parachute pack on the chest, a medium rucksack, a compact rifle.",
                ["Cold War era kit: a rounded helmet with a cover net, a canvas harness with a small reserve pack, a bedroll and small rucksack, a short rifle with a folding stock, laced boots.",
                 "modern kit: a light round helmet with a headset and goggles, a harness with tidy pouches and a reserve pack, a medium rucksack, a compact rifle with a sight.",
                 "near-future kit: a sleek light helmet with a built-in visor, a slim harness with modular pouches, a flat low pack, a compact rifle with an integrated sight, light knee guards."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain airborne soldier with mixed, worn kit, an old rounded helmet with a chinstrap, a canvas harness with a reserve pack on the chest, a faded rucksack, an older rifle.",
                ["post-war kit: an old rounded helmet with a net, a canvas harness with a square reserve pack, a faded canvas rucksack, a rifle with a wooden-look stock, worn boots.",
                 "modern kit: a rounded helmet with a headset, a harness with flat pouches and a reserve pack, a rucksack, a rifle with a curved magazine and a sight, a scarf.",
                 "modern export kit: a light helmet with a rail and a visor, a harness with bolt-on pouches and a reserve pack, a compact weapon with a sight, knee pads, a practical, mixed look made to be sold to many armies."])},
    gens=["Generation 1 of 3, the oldest, ", "Generation 2 of 3, a clearly newer kit: ", "Generation 3 of 3, the newest, "])

# ---- Heavy Bomber (key bomb)
unit_def('bomb', 'heavy bomber (a large long-range strategic bomber)', 'air', 'bomber',
    "cruising high and level with its bomb bay doors closed, a faint vapour trail behind its engines",
    {'nato': ("Family look (US/NATO): a huge, long-winged bomber with a long slim fuselage, many engines in pods or blended into the wing roots, a tall tail fin, a glazed nose, a clean grey finish.",
              ["a Cold War era design: a huge high-winged bomber with long straight wings, eight engines in four paired pods under the wings, a tall tail fin, a long slim fuselage, a tail gun turret.",
               "a swing-wing design: a long, lean bomber with swept-back wings blended into the body, four engines in two blended pairs at the rear, a small tail fin, a long pointed nose.",
               "a modernised near-future design: a huge long-winged bomber with eight sleek faired engine pods, a tall tail fin, a smooth glass-free nose, clean smooth skin, an internal weapons bay."]),
     'east': ("Family look (Eastern): a big, heavy, swept-wing bomber with a long fuselage, two large engines blended into the rear body, a tall tail fin, a long pointed nose with a refuelling probe.",
              ["a Cold War era design: a swept-wing twin-engine bomber with its engines buried in the wing roots, a tall tail fin, a glazed nose, a tail gun turret, a long fuselage.",
               "a swing-wing design: a big supersonic-looking bomber with variable-sweep wings, two huge engines in the rear body with large side intakes, a tall tail fin, a long pointed nose.",
               "a modernised near-future design: a huge swing-wing bomber with a smooth blended body, four large engines under the rear wings, a white-and-grey smooth finish, an internal weapons bay."]),
     'china': ("Family look (China, its own lines): a medium-large swept-wing bomber with two engines at the wing roots, a tall tail fin, a rounded glazed nose, a clean tidy finish.",
               ["a Cold War era design: a straight-winged twin-engine bomber with engines in nacelles under the wings, a rounded glazed nose, a single tall tail fin, a tail turret.",
                "a modernised swept-wing design: a bomber with two large engines blended into the wing roots with side intakes, a tall tail fin, a refuelling probe, pylons under the wings.",
                "a near-future design: a swept-wing bomber with a smooth faired body, large engines with faired intakes, a refuelling probe, a smooth glass-free nose, an internal bay and wing pylons."]),
     'europe': ("Family look (Europe): a large, smooth, long-winged bomber with a rounded body, engines in pods or blended into the wings, a single tall tail fin, a polished finish.",
                ["a Cold War era design: a huge high-winged bomber with long straight wings, eight engines in four paired pods, a tall tail fin, a long slim fuselage.",
                 "a swing-wing design: a long, lean bomber with swept-back wings blended into the body, four engines at the rear, a small tail fin, a long pointed nose.",
                 "a modernised near-future design: a huge long-winged bomber with eight sleek faired engine pods, a tall tail fin, clean smooth skin, an internal weapons bay."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical swept-wing bomber, an older shape with bolt-on kits that look fitted by the buyer.",
                ["a post-war pattern: a twin-engine swept-wing bomber with engines at the wing roots, a glazed nose, a single tail fin, a tail gun turret, a plain finish.",
                 "a widely exported 1980s pattern: a swing-wing bomber with two huge rear engines, large side intakes, a single tall tail fin, a long nose, a plain finish.",
                 "a modern export-grade design: a swept-wing twin-engine bomber with new faired engines, a refuelling probe, pylons under the wings, a smooth nose, a practical look made to be sold to many air forces."])},
    gens=["Generation 1 of 3, the oldest, ", "Generation 2 of 3, a clearly newer design: ", "Generation 3 of 3, the newest, "])

# ---- Maritime Patrol Aircraft (key mpa)
unit_def('mpa', 'maritime patrol aircraft (a large aircraft that searches the sea)', 'air', 'patrol aircraft',
    "flying low over the sea with its radar searching, a small sonar buoy falling from its belly toward the waves",
    {'nato': ("Family look (US/NATO): a medium four-engine propeller or twin-jet patrol aircraft with a long round fuselage, a long rear tail boom with a magnetic detector sting, a belly radome and weapons under the wings.",
              ["a Cold War era design: a four-engine turboprop aircraft with a long round fuselage, a long tail boom sting, a chin radome, a weapons bay and pylons under the wings, a tall tail fin.",
               "a modern twin-jet design: a medium twin-jet airliner-based aircraft with swept wings, a belly radome, a weapons bay, pylons under the wings, a small raised wingtip.",
               "a near-future design: a large unmanned long-wing patrol aircraft with a bulbous nose radome, very long thin wings, a V-shaped tail, no cockpit windows, a single engine at the rear."]),
     'east': ("Family look (Eastern): a big rugged patrol aircraft with a long fuselage, a large belly radome, a tail sting, a weapons bay, many antennas and a tall tail fin.",
              ["a Cold War era design: a big gull-winged flying boat with two engines on top of the wings, a tall tail fin, a rounded hull, a nose gun position, sea-going and rugged.",
               "a heavy design: a four-engine turboprop with large contra-rotating propellers, a long fuselage, a tail sting, a belly radome, a weapons bay, a tall tail fin.",
               "a modern design: a four-engine turboprop patrol aircraft with new faired nacelles, a large belly radome, a tail sting, a smooth fuselage, a weapons bay."]),
     'china': ("Family look (China, its own lines): a tidy medium patrol aircraft with a long fuselage, turboprop engines, a belly radome, a tail boom sting and a clean finish.",
               ["a Cold War era design: a large flying boat with four propeller engines on a high wing, a rounded hull, a tall tail fin, a gun position in the nose.",
                "a modern design: a four-engine turboprop patrol aircraft with a chin radome, a tail sting, a belly radome, a weapons bay, a tall tail fin.",
                "a near-future design: a large twin-turboprop patrol aircraft with a chin radome, a long tail sting, a smooth faired fuselage, a weapons bay, a clean finish."]),
     'europe': ("Family look (Europe): a sleek medium twin-engine patrol aircraft with a rounded fuselage, a belly radome, a tail sting, weapons pylons and a clean polished finish.",
                ["a Cold War era design: a twin-engine turboprop patrol aircraft with a long rounded fuselage, a belly radome, a tail fin, pylons under the wings, a bubble observation window.",
                 "a modern design: a twin-engine turboprop patrol aircraft with large propellers, a long fuselage, a chin radome, a tail sting, pylons under the wings.",
                 "a near-future design: a twin-jet patrol aircraft with swept wings, a belly radome, a weapons bay, pylons under the wings, a small raised wingtip."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical patrol aircraft, a transport-aircraft shape with bolt-on radar and sensors that look fitted by the buyer.",
                ["a post-war pattern: a twin-engine flying boat with engines on a high wing, a rounded hull, a nose gun position, a plain finish.",
                 "a widely exported 1980s pattern: a four-engine turboprop with a long fuselage, a belly radome, a tail sting, pylons under the wings, a plain finish.",
                 "a modern export-grade design: a twin-turboprop transport aircraft converted to patrol work, a belly radome, a chin sensor ball, a bolt-on weapons pylon, a practical look made to be sold to many air forces."])},
    gens=["Generation 1 of 3, the oldest, ", "Generation 2 of 3, a clearly newer design: ", "Generation 3 of 3, the newest, "])


# ---- Marines (key mar): amphibious infantry that lands on any coast. Owner (defaults): the amphibious kit clearly visible (life vest or
# flotation, waterproof bags, wet-weather gear), a small boat in the card scene; every new prompt carries the look-alike rule.
UL_BEACH = {
    'nato': "a wide beach of pale tan sand with low grassy dunes and scrub bushes behind it, gentle white surf rolling in from a blue ocean under a clear sky with a few high clouds",
    'east': "a cold grey pebble beach on a northern sea under a pale, cloudy northern sky, grey-green surf, a line of birch trees and the dark edge of a pine forest behind the shore",
    'china': "a hazy beach of yellow sand with green hills and terraced slopes behind it, small waves on a blue-green coastal sea under a pale, slightly hazy sky",
    'europe': "a sandy Atlantic beach with white-capped waves, grassy dunes and a distant wooded headland, tall cumulus clouds in a bright sky",
    'export': "a tropical beach of pale sand with a few leaning palm trees, turquoise surf and a hot clear blue sky with a few small white clouds"}
unit_def('mar', 'marine (an amphibious infantry soldier)', 'man', 'soldier, uniform or kit',
    "wading ashore through the shallow surf onto the beach with his weapon held ready, sea water splashing around his legs, a small empty inflatable landing boat pulled up on the wet sand behind him, not looking at the viewer",
    {'nato': ("Family look (US/NATO): a stocky, heavily equipped marine rifleman built for landings from the sea: a rounded combat helmet, an inflatable life vest worn over a vest of pouches, a waterproof roll-top bag strapped to a big pack, a hooded wet-weather jacket, a rifle, sturdy boots.",
              ["Cold War era kit: a rounded steel-look helmet with a cloth cover, a bulky olive inflatable life vest over a webbing harness with ammunition pouches and two canteens, a rubberised waterproof bag lashed to a canvas pack, a hooded rain poncho rolled on top of the pack, a plain long rifle, high laced boots.",
               "modern kit: a visored helmet with a night-vision mount, a slim inflatable life-vest collar on the shoulders of a plate-carrier vest with modular pouches, a roll-top waterproof dry bag on a modern pack, a hooded waterproof jacket, a compact rifle with a sight, knee pads.",
               "near-future kit: a sealed helmet with a built-in display visor, a smooth faceted armour vest with a built-in self-inflating flotation collar, a sealed waterproof pack, a hooded water-shedding suit, light powered exoskeleton frames on the legs, a compact rifle with an integrated sight."]),
     'east': ("Family look (Eastern): a lean, tough marine in a rounded helmet and a dark smock, a chest rig of flat pouches, a dark inflatable life vest, a rubberised waterproof bag on a small pack with a rain cape rolled on top, a rifle with a curved magazine, tall rubber-soled boots.",
              ["Cold War era kit: a rounded steel helmet, a dark canvas smock, a bulky inflatable life vest over a leather-look belt harness with ammunition pouches, a rubberised waterproof bag on a small canvas pack, a rain cape rolled on top, a rifle with a curved magazine and a folding stock, tall boots.",
               "modern kit: a helmet with a rail mount and goggles, a chest rig with modular pouches over body-armour plates, a slim inflatable life-vest collar, a roll-top waterproof bag on a medium pack, a hooded waterproof jacket, a compact rifle with a sight and a suppressor, knee pads.",
               "near-future kit: a sealed helmet with a built-in display visor, a smooth faceted armour vest with a self-inflating flotation collar, a sealed waterproof pack, a dark water-shedding suit, a compact rifle with an integrated sight, light knee guards."]),
     'china': ("Family look (China, its own lines): a slim, upright marine in a clean tidy uniform, a rounded helmet with a net cover, a neat chest rig with squared pouches, a compact life vest, a squared waterproof bag on a compact backpack, a light rain jacket, a short-barrelled rifle.",
               ["Cold War era kit: a plain rounded helmet, a simple canvas belt with squared pouches, a bulky canvas-covered flotation vest, a rubberised bag on a small green canvas pack, a rain cape, a long rifle with a curved magazine, canvas boots.",
                "modern kit: a helmet with a visor and a camera mount, a neat chest rig with squared pouches, a slim inflatable life-vest collar, a squared waterproof dry bag on a compact pack, a hooded waterproof jacket, a compact rifle with a sight, knee pads.",
                "near-future kit: a sealed helmet with a built-in display visor, a smooth faceted armour vest with a self-inflating flotation collar, a neat sealed waterproof pack, a slim water-shedding suit with squared panels, light powered exoskeleton frames on the legs, a compact rifle with an integrated sight."]),
     'europe': ("Family look (Europe): a practical, slim commando-style marine in a rounded modern helmet, a plate-carrier vest with tidy pouches and a slim life vest, a waterproof bag on a medium pack, a hooded windproof smock, a compact rifle held close, ear protection.",
                ["Cold War era kit: a rounded steel-style helmet with a net, a hooded windproof smock, a bulky inflatable life vest over a webbing harness, a rubberised waterproof bag lashed to a canvas pack, a plain rifle with a plastic-look stock, boots with gaiters.",
                 "modern kit: a helmet with a visor and ear defenders, a plate-carrier vest with tidy modular pouches and a slim inflatable life-vest collar, a roll-top dry bag on a medium pack, a hooded waterproof smock, a compact rifle with a sight, knee and elbow pads.",
                 "near-future kit: a sealed helmet with a built-in display visor, a smooth faceted armour vest with a self-inflating flotation collar, a sealed waterproof pack, a hooded water-shedding smock, a compact rifle with an integrated sight, light knee guards."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, practical marine with mixed, worn kit, a rounded helmet, an old-pattern life vest, a simple vest, a rubberised waterproof bag, a rain poncho, an older rifle, a faded canvas pack.",
                ["post-war kit: a rounded steel helmet with a cloth cover, a bulky padded life vest, a canvas belt with pouches, a rubberised waterproof bag on a faded canvas pack, a rolled rain poncho, a plain long rifle with a wooden-look stock, worn boots.",
                 "widely exported 1980s kit: a helmet with a net cover, a chest rig of flat pouches, an inflatable life vest, a waterproof bag on a bigger pack, a hooded rain jacket, a rifle with a curved magazine and a folding stock, a scarf.",
                 "modern export kit: a helmet with a rail and a visor, a plate-carrier vest with bolt-on pouches and a slim inflatable life-vest collar, a roll-top dry bag on a practical pack, a hooded waterproof jacket, a compact rifle with a sight, knee pads, a practical, mixed look made to be sold to many armies."])},
    paint={'nato': "a green, brown and tan coastal camouflage", 'east': "a dark green and black blotch camouflage",
           'china': "a blue-grey and sea-green digital camouflage", 'europe': "a grey-green and sand splinter camouflage",
           'export': "a faded olive and sand-khaki camouflage"},
    setting=UL_BEACH,
    frame_note="His amphibious kit is clearly visible in this view: the life vest or flotation collar, the waterproof bag on the pack and the wet-weather gear.",
    scene_frame=UL_CLS['man']['scene_frame'].replace("Only this one soldier: no other person, no vehicle, no buildings,",
        "Only this one soldier and his one small empty boat: no other person, no other boat, no ship, no vehicle, no buildings,"),
    rule="Look-alike rule: the checker must not be able to name a real model from it; no real uniform, camouflage pattern, insignia, badge or flag is copied.",
    gens=["Generation 1 of 3, the oldest, ", "Generation 2 of 3, a clearly newer, ", "Generation 3 of 3, the newest, "])
assert "his one small empty boat" in UD['mar']['scene_frame']


# ---- AWACS (key awacs): an airborne early-warning radar plane. What batch A taught (28 November 2026): the earlier patrol aircraft came out
# looking like real airliners, so every look describes its own airframe (nose, wing, engine count and place, propeller blades, tail, and the
# radar dome's shape and mounting) and every description ends with the look-alike rule; an aircraft in flight has no shadow at all in its side
# view (the side views' long cast shadows were kept by the cut-out as a slab); the card scene is seen from slightly above so the dome shows.
STYLE_UL_SIDE_FLIGHT = STYLE_V2_SIDE.replace("with a soft shadow under each object", "with no cast shadow on the background").replace("with only a soft shadow;", "with no shadow at all;")
assert STYLE_UL_SIDE_FLIGHT.count("no cast shadow on the background") == 1 and STYLE_UL_SIDE_FLIGHT.count("no shadow at all") == 1 and "soft shadow" not in STYLE_UL_SIDE_FLIGHT
_AIR_SIDE_SHADOW = "only a faint, tight soft shadow below it."
assert UL_CLS['air']['side'].count(_AIR_SIDE_SHADOW) == 1
_AIR_SCENE_CAM = "Seen from a low three-quarter angle slightly below and beside it, banking gently,"
assert UL_CLS['air']['scene_frame'].count(_AIR_SCENE_CAM) == 1
unit_def('awacs', 'airborne early-warning aircraft (a large radar plane)', 'air', 'radar aircraft',
    "flying high on its slow, wide patrol orbit, watching the sky with the big radar dome on its back",
    {'nato': ("Family look (US/NATO): a long, slim, sleek radar plane with crisp straight-edged shapes, a clean grey finish and a large radar dome carried high on its back.",
              ["a Cold War era design: a long, slim fuselage with a short rounded nose and a stepped cockpit, a long, straight, low wing set far back on the body, four turboprop engines in slim nacelles that reach well behind the wing, each propeller with four blades, a single very tall, straight-edged tail fin with a square top and the tailplane at its base, and a large round rotating saucer-shaped radar dome on one thick, swept-back blade pylon above the middle of the fuselage.",
               "a modern twin-jet design: a long fuselage with a blunt, deep, rounded nose, a moderately swept low wing with blended, upturned wingtips, two large jet engines mounted on short pylons ABOVE the wings (over the wing, not under it), a T-tail (the tailplane on top of the fin), and a large, flattened oval rotating radar dome on two slim forward-raked struts above the rear fuselage.",
               "a near-future, unmanned design: a wide, flat, smoothly blended body and long swept wings in one piece with no separate fuselage and no cockpit windows, two jet engines buried in the upper rear body with flat, shielded exhausts, two small outward-canted tail fins, flat radar panels set flush into the leading edges of the wings, and a low, wide disc-shaped radar dome fused into the top of the body."]),
     'east': ("Family look (Eastern): a big, rugged, heavy high-winged radar plane with a deep, wide fuselage, many engines, a tall tail and a huge radar dome on its back.",
              ["a Cold War era design: a deep, boxy fuselage with a glazed, stepped navigator's nose, a long, straight high wing, six turboprop engines (three on each wing), each propeller with four blades, a single tall swept fin with the tailplane set halfway up it (a cross-shaped tail), and a huge round rotating radar dome on two thick vertical struts above the FRONT half of the fuselage, ahead of the wing.",
               "a heavy three-jet design: a wide, deep fuselage with a thick rounded radar chin under the cockpit, a swept, drooping high wing with one jet engine in a pod under each wing and a third jet engine set into the root of the tail fin, a tall swept fin with the tailplane at its base and a small bullet fairing on the fin tip, and a big round rotating radar dome on four short, thick, splayed struts above the wing.",
               "a near-future four-jet design: a slender fuselage with a smooth, glass-free radar nose, a long, thin, sharply swept high wing, four slim jet engines in two side-by-side pairs on pylons under the wing, a V-tail, and a fixed, non-rotating radar dome shaped like a long, flattened teardrop with flat radar faces on its sides, fused into a raised spine along the top of the fuselage."]),
     'china': ("Family look (China, its own lines): a tidy, medium-large radar plane with a clean, smooth finish, a rounded nose, neat engine nacelles and a neatly faired radar dome on top.",
               ["a Cold War era design: a short, tubby fuselage with a rounded glazed nose, a straight low wing, two large turboprop engines, each propeller with five blades, a single broad, rounded tail fin, and a medium round rotating radar dome on a tripod of three short struts above the wing.",
                "a modern four-jet design: a long, smooth fuselage with a short rounded nose, a moderately swept mid-mounted wing, four jet engines carried in pairs in two wide double nacelles under the wings, twin outward-canted tail fins, and a fixed, non-rotating radar dome shaped like a wide, flattened lens with a pale rim, sitting on one tall, narrow, streamlined pedestal above the rear fuselage.",
                "a near-future twin-jet design with a joined wing: a forward-swept upper wing and a backward-swept lower wing that meet at their tips (a diamond shape seen from above), the radar arrays built into the joined wings, a smooth glass-free nose, two jet engines on short pylons on each side of the rear fuselage, a single short tail fin, and a small round fixed radar dome on top of the fin."]),
     'europe': ("Family look (Europe): a smooth, elegant, medium radar plane with a rounded body, neatly faired engines, a polished finish and a carefully faired radar dome.",
                ["a Cold War era design: a slim fuselage with a long, pointed, glazed nose, a long, gently tapered shoulder wing, four slim turboprop engines, each propeller with three blades, the tailplane set low on the rear body, and a large round rotating radar dome mounted on TOP of a tall, thick tail fin, like a mushroom cap on its stalk.",
                 "a modern twin-jet design: a slim fuselage with a long, smooth, slightly drooping tapered nose, a slender, slightly forward-swept shoulder wing, two jet engines in pods on short pylons under the wing, a gracefully curved swept fin with a long dorsal fillet and the tailplane set high on the rear body, and a long, slim, rounded radar dome shaped like a canoe laid along the top of the fuselage from behind the cockpit to the wing, faired smoothly into it with no struts.",
                 "a near-future, unmanned long-endurance design: a slim pod-like fuselage with a smooth, glass-free bulbous nose, a very long, thin, straight high wing with drooped tips, two jet engines in pods above the rear of the fuselage, twin tail booms joined by a high tailplane, and a fixed, non-rotating flat diamond-shaped radar dome on a short pylon above the wing."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical radar plane, a transport-aircraft shape with a bolt-on radar dome that looks fitted by the buyer, extra antennas and patched panels.",
                ["a post-war pattern: a deep, boxy fuselage with a rounded glazed nose and a raised flight deck, a straight high wing, two big round radial piston engines, each propeller with three blades, a single tall fin with a big dorsal fillet, and a round rotating radar dome on a squat, open lattice frame of thin struts above the wing, a plain finish.",
                 "a widely exported 1980s pattern: a deep, boxy fuselage with a stubby rounded nose and a chin radar bump, a low, straight, thick wing with an upward bend outboard of the engines (a gull wing), four turboprop engines, each propeller with four blades, two oval fins at the tips of a high tailplane (a twin-fin tail), bolt-on antenna fins along the belly, and a big round rotating radar dome on a boxy, bolted-on pedestal of flat plates above the wing.",
                 "a modern export-grade design: a slim fuselage with a rounded nose, a moderately swept low wing, two jet engines in pods on pylons under the wing, a plain T-tail, a fixed, non-rotating radar dome shaped like a short, thick disc with a flat top, on a pair of short, wide, swept fins above the wing, and two small bolt-on side-looking radar fairings on the forward fuselage, a practical look made to be sold to many air forces."])},
    frame_note=("Its radar dome (its shape, size, mounting and place along the body) is clearly visible on its back; the dome, the number and place of the engines, "
                "the number of blades on each propeller and the shape of the nose, wings and tail are exactly as described and the same in every view."),
    side_frame=UL_CLS['air']['side'].replace(_AIR_SIDE_SHADOW, "no shadow at all: it is in flight, so no cast shadow and no contact shadow on the background, only the plain grey all round it."),
    side_style=STYLE_UL_SIDE_FLIGHT,
    scene_frame=UL_CLS['air']['scene_frame'].replace(_AIR_SCENE_CAM, "Seen from a three-quarter angle slightly above and beside it, so that the radar dome on its back is clearly visible, banking gently,"),
    rule=("Look-alike rule: it must not look like any real aircraft type (no Boeing/Airbus/Ilyushin/Tupolev/Shaanxi/Embraer/Saab airliner or AEW type, and no other real airliner, "
          "transport or radar plane); the checker must not be able to name a real model from it; its nose, wings, engines, tail and radar dome are this game's own design, exactly as described here."),
    gens=["Generation 1 of 3, the oldest, ", "Generation 2 of 3, a clearly newer design: ", "Generation 3 of 3, the newest, "])
assert "no shadow at all" in UD['awacs']['side'] and "slightly above and beside it" in UD['awacs']['scene_frame']


# ---- Stealth Bomber (key stealth). What batch B taught (28 November 2026): even with a shape per look, the older AWACS look-1 airframes drifted
# onto one real-looking transport body (wrong high/low wing), several side views faced the lower left (one was seen from behind), and two
# cut-outs lost pale tail tips. Real flying-wing bombers are iconic, so each of the 15 looks has its own planform that is not a plain flying
# wing with a saw-tooth trailing edge, with the number and place of its intakes, exhausts and fins; the side frame says the facing twice;
# no shadow at all in flight (as the AWACS); a dark paint all over (no pale tips next to the light grey background); look 1 = early faceted
# stealth, look 2 = modern smooth blended, look 3 = near-future (unmanned, smart skin). No real type is named outside the look-alike rule.
_AIR_SIDE_FACING = "its nose turned toward the lower right of the picture so that the viewer sees its nose and one long side."
assert UL_CLS['air']['side'].count(_AIR_SIDE_FACING) == 1
unit_def('stealth', 'stealth bomber (a large long-range bomber shaped to hide from radar)', 'air', 'bomber',
    "flying high and fast toward a distant target, its weapon bay doors closed, no vapour trail",
    {'nato': ("Family look (US/NATO): a large, wide, low and flat stealth bomber with crisp straight edges set at only a few repeated angles, twin outward-canted fins, engines buried inside the body, nothing hung outside, a smooth matte finish.",
              ["an early stealth design built entirely of flat, angular facets like a cut gem: a cranked-kite planform (a long, sharply pointed nose; each leading edge swept steeply back, then bending halfway out to a shallower sweep out to a small square-cut tip; a straight trailing edge cut across from tip to tip with no notches), two flat tail fins canted sharply outward at the two rear corners of the body, two wedge-shaped intakes on top of the body, one on each side just behind a small faceted cockpit with flat dark panes, and two wide, flat slot exhausts on top of the rear edge between the fins.",
               "a modern smooth, blended stealth design: a blended-delta planform (one large triangle with a smooth, rounded nose and rounded wingtips, the body flowing into the wing with no seam, a straight trailing edge cut across with no notches), two small fins canted outward at about 45 degrees on the rear of the body, two curved intakes set into the top of the body, one on each side of a smooth, slim cockpit canopy with dark glass, and two exhausts sunk in shallow, flat troughs on top of the rear edge.",
               "a near-future, unmanned design with a smart adaptive skin: a boomerang planform (both edges of each wing swept back at the same angle, so the whole aircraft seen from above is a wide, thin chevron with a rounded point at the front and the same chevron cut out of the rear, no notches), no cockpit and no windows, two small fins canted sharply outward at the two wingtips, one wide, flush intake on top just behind the front point, and one wide, flat exhaust on top at the inner point of the rear edge, its skin smooth and seamless with very faint hexagonal panel lines."]),
     'east': ("Family look (Eastern): a big, heavy, long stealth bomber with a thick, deep body blended into its wing, a long pointed nose, large intakes, thick angular edges and a rugged finish.",
              ["an early stealth design built of large flat facets: a diamond lifting-body planform (seen from above the whole aircraft is one long, flat diamond, widest at its middle, where two short, pointed, faceted wingtips stick out), two small flat canard foreplanes on the sides of the long faceted nose, a faceted cockpit with flat dark panes, one tall, flat, swept-back fin standing upright on the centreline at the rear point, two big square intakes low on each side of the body below the cockpit, and two square exhausts side by side on top, just ahead of the rear point.",
               "a modern smooth, blended stealth design: an arrow-wing planform (a long, thick, smoothly blended fuselage with a long pointed nose, and an arrowhead wing set on its rear half: the leading edges swept sharply back, the trailing edges swept back too, ending in pointed tips), a large V-tail of two tall fins leaning outward at the very rear, two big curved intakes under the wing roots, one on each side of the body, two round exhausts sunk in a shielded trough on top between the two tail fins, and a smooth cockpit canopy with dark glass.",
               "a near-future, unmanned design with a smart adaptive skin: a broad manta-ray planform (one smooth, rounded curve across the whole front from wingtip to wingtip, the wings tapering to pointed, swept-back tips, the rear edge one wide, shallow inward curve with no notches), no fins at all, no cockpit and no windows, a smooth hump in the middle of the top, two large flush intakes on top at the front of the hump, and two wide, flat exhausts on top of the rear edge, its skin smooth and seamless."]),
     'china': ("Family look (China, its own lines): a tidy, smoothly rounded stealth bomber with neat, gently curved edges, no tail fins, a raised spine along the middle of the top, a rounded nose and a clean, smooth finish.",
               ["an early stealth design built of flat facets with softened edges: a lambda-wing planform (the leading edges swept sharply back in one straight line; each trailing edge runs straight out from the body and then bends back toward the pointed wingtip, so each wing has a kink halfway out), no fins at all, a faceted cockpit with flat dark panes, one single intake on top of the body right behind the cockpit, and one short, pointed tail stinger sticking straight back from the middle of the rear edge, with one flat exhaust slot on top of its root.",
                "a modern smooth, blended stealth design: a wide double-delta planform (a long, steeply swept inner part forming the nose and body, and a less steeply swept outer wing with rounded tips, a straight trailing edge across with no notches), no fins at all, small flaps along the rear edge, a smooth cockpit canopy with dark glass, two narrow slit intakes tucked under the leading edge, one on each side of the nose, and one wide, flat exhaust in the middle of the rear edge, under the end of the raised spine.",
                "a near-future, unmanned design with a smart adaptive skin: a gull planform (each wing first swept back from the body, then its outer third swept FORWARD again to a rounded tip, so the aircraft seen from above looks like a gliding gull with a pointed head), no fins at all, no cockpit and no windows, two small flush intakes on top just behind the nose, one on each side of the spine, and two flat exhausts on top of the rear edge at the end of the spine, its skin smooth and seamless."]),
     'europe': ("Family look (Europe): a slender, elegant stealth bomber with long, smooth, flowing curves, a slim pointed nose, carefully faired intakes and a polished, smooth finish.",
                ["an early stealth design built of flat facets: a faceted delta planform (a pure straight-edged triangle wing with sharp pointed tips and a straight trailing edge cut across with no notches, a long faceted nose), two flat fins standing straight UP (upright, not canted) at the inner trailing edge, a faceted cockpit with flat dark panes, one wide, flat chin intake under the nose, and one wide, flat exhaust slot between the two fins.",
                 "a modern smooth, blended stealth design: an ogee-delta planform (seen from above the leading edge is one smooth S-shaped curve from the long slim nose out to the wingtips, like a paper dart with curved edges, and a straight trailing edge across with no notches), a single, gracefully curved, swept fin on the centreline at the rear, a slim, smooth cockpit canopy with dark glass, two intakes faired into the top of the body behind the cockpit, one on each side, and two round exhausts with flat shields on top of the rear edge, one on each side of the fin.",
                 "a near-future, unmanned design with a smart adaptive skin: a tailless canard planform (a small swept foreplane on each side of the slim nose, and a large, gently swept main wing set far back with rounded tips, a smooth body between them), no fins at all, no cockpit and no windows, one S-shaped intake on top of the body between the foreplanes, and two small rectangular exhausts on top of the rear edge, its skin smooth and seamless."]),
     'export': ("Family look (Export, a mix of widely exported designs): a plain, rugged, practical stealth bomber, simpler shapes with bolt-on panels, visible access hatches and a plain finish that looks fitted by the buyer.",
                ["an early export stealth pattern built of flat facets: a faceted fuselage-and-wing planform (a long, flat, faceted body with a wide chine around a flat, shovel-shaped nose, and a separate, moderately swept trapezoid wing set at the middle of the body with square-cut tips), a faceted tail with a flat tailplane on each side and one flat, swept fin on top, a faceted cockpit with flat dark panes, two box-shaped intakes on top of the body behind the cockpit, and two square exhausts at the rear end of the body above the tailplanes.",
                 "a modern smooth, blended export design: a cropped-delta planform (a smoothly blended body and a triangle wing with its tips cut off square, a straight trailing edge across with no notches), two small tail surfaces tilted up in a wide, shallow V on short stubs at the rear of the body and no upright fin, a smooth cockpit canopy with dark glass, two intakes on the sides of the body with bolted-on edge frames, and two round exhausts with bolted-on shield plates at the rear of the body.",
                 "a near-future export-grade, unmanned design: a modular planform (a slim central body pod with a rounded nose, and a separate swept wing with straight edges and square-cut tips bolted across its middle), no cockpit and no windows, two small fins canted outward on top of the rear of the pod, one intake on top of the pod above the wing, one round, shielded exhaust at the rear end of the pod, two bolt-on sensor blisters on the sides of the nose, a practical look made to be sold to many air forces."])},
    paint={'nato': "a smooth dark charcoal grey all over", 'east': "a dark slate grey with a faint blue tint all over", 'china': "a dark blue-grey all over",
           'europe': "a dark gunmetal grey all over", 'export': "a dark olive-grey all over with a few slightly darker touch-up panels"},
    frame_note=("Its planform (the outline of the whole aircraft seen from above: the nose, the leading and trailing edges and the wingtips), the number and place of its "
                "intakes, exhausts and fins, and its cockpit or the lack of one are exactly as described and the same in every view. The whole aircraft, the thin wingtips "
                "and fin tips included, is in the same dark paint: no pale, white or light grey tips or edges."),
    side_frame=UL_CLS['air']['side'].replace(_AIR_SIDE_SHADOW, "no shadow at all: it is in flight, so no cast shadow and no contact shadow on the background, only the plain grey all round it.").replace(
        _AIR_SIDE_FACING, _AIR_SIDE_FACING + " FACING: the nose points to the LOWER RIGHT corner of the picture and the tail to the upper left; it must not face left and must not be seen from behind."),
    side_style=STYLE_UL_SIDE_FLIGHT,
    scene_frame=UL_CLS['air']['scene_frame'].replace(_AIR_SCENE_CAM, "Seen from a three-quarter angle slightly above and beside it, so that its outline seen from above (the shape of its wing) is clearly visible, banking gently,"),
    rule=("Look-alike rule: original generic design; the checker must not be able to name a real model. It must not look like any real aircraft type (no Northrop Grumman, "
          "Lockheed Martin, Boeing, Rockwell, Tupolev, Sukhoi, Xi'an, Shenyang, Dassault or BAE Systems bomber, stealth jet or stealth drone; not a plain flying wing with a "
          "saw-tooth trailing edge; not a black faceted arrowhead attack jet); its planform, intakes, exhausts, fins and cockpit are this game's own design, exactly as described here."),
    gens=["Generation 1 of 3, the oldest, ", "Generation 2 of 3, a clearly newer design: ", "Generation 3 of 3, the newest, "])
assert "no shadow at all" in UD['stealth']['side'] and "LOWER RIGHT" in UD['stealth']['side'] and "outline seen from above" in UD['stealth']['scene_frame']


# ---- THE FIVE UNIQUE UNITS (docs/DOCTRINES.md section 4): one unit per group, built by that group only, ONE look each (no generations),
# 3 pictures each (side, card scene, top-down) = 15 pictures; names ul-<key>-<group>-1-<kind> (the look number is always 1, so the picture
# lookup and --match work as for every other unit). Keys: gunship (US/NATO), thermo (Eastern), asbm (China; drawn as its launcher truck,
# owner default), aipsub (Europe), technical (Export). What batches A-C taught (28 November 2026): real rifles, helmets, transports and
# attack jets came through even with the look-alike rule, so each unit's OWN distinctive shapes are written out in detail and the rule names
# makers, not types; the facing is said twice in the side frame (front to the LOWER RIGHT, never left, never from behind); no shadow at all
# for the aircraft in flight, and only a small, tight contact shadow for the vehicles and the submarine (a long cast shadow became a slab in
# the cut-out); thin tips (antennas, barrels, propeller blades, wingtips) in dark or mid tones so the cut-out keeps them; the gunship is a
# big propeller transport with side guns (not a fighter); no text, numbers, flags or emblems anywhere. Every rule carries the owner's default.
STYLE_UL_SIDE_CONTACT = STYLE_V2_SIDE.replace("with a soft shadow under each object", "with only a small, tight contact shadow right under each object (no long cast shadow)").replace(
    "with only a soft shadow;", "with only a small, tight contact shadow right under the unit, no long cast shadow;")
assert STYLE_UL_SIDE_CONTACT.count("tight contact shadow") == 2 and "soft shadow" not in STYLE_UL_SIDE_CONTACT
_GND_SIDE_SHADOW = "only a faint, tight soft shadow right under it."
_GND_SIDE_FACING = "its front turned toward the lower right of the picture so that the viewer sees its front and one long side."
_SUB_SIDE_SHADOW = "only a faint, tight soft shadow under it."
_SUB_SIDE_FACING = "one long side, drawn as"
assert UL_CLS['gnd']['side'].count(_GND_SIDE_SHADOW) == 1 and UL_CLS['gnd']['side'].count(_GND_SIDE_FACING) == 1
assert UL_CLS['sub']['side'].count(_SUB_SIDE_SHADOW) == 1 and UL_CLS['sub']['side'].count(_SUB_SIDE_FACING) == 1
_CONTACT = "only a small, tight contact shadow right under it where it would touch the ground: no long cast shadow stretching across the background."
_FACING_GND = (" FACING: its front points to the LOWER RIGHT corner of the picture and its rear to the upper left; it must not face left and must not be seen from behind.")
UNIQUE_GND_SIDE = UL_CLS['gnd']['side'].replace(_GND_SIDE_SHADOW, _CONTACT).replace(_GND_SIDE_FACING, _GND_SIDE_FACING + _FACING_GND)
UNIQUE_SUB_SIDE = UL_CLS['sub']['side'].replace(_SUB_SIDE_SHADOW, _CONTACT.replace("where it would touch the ground", "along the bottom of the hull")).replace(
    _SUB_SIDE_FACING, "one long side (FACING: the bow points to the LOWER RIGHT corner of the picture and the stern to the upper left; it must not face left and must not be seen from behind), drawn as")
UNIQUE_AIR_SIDE = UL_CLS['air']['side'].replace(_AIR_SIDE_SHADOW, "no shadow at all: it is in flight, so no cast shadow and no contact shadow on the background, only the plain grey all round it.").replace(
    _AIR_SIDE_FACING, _AIR_SIDE_FACING + " FACING: the nose points to the LOWER RIGHT corner of the picture and the tail to the upper left; it must not face left and must not be seen from behind.")
UNIQUE_GEN = ["One look only (a unique unit with a single design for all levels): "]
_OWNER = "Look-alike rule: original generic design; the checker must not be able to name a real model. "

# ---- Gunship (key gunship, US/NATO only; parent Strike Fighter)
unit_def('gunship', 'gunship (a big, slow propeller transport aircraft armed with side-firing guns)', 'air', 'aircraft',
    "circling slowly in a wide right-hand turn high above the ground, its right wing dipped toward the ground, the guns on its right side pointing down and out at the ground far below, a small muzzle flash at the end of the big gun",
    {'nato': ("Family look (US/NATO): a big, slow, heavy, propeller-driven transport aircraft turned into a flying gun platform, with crisp straight-edged shapes, a smooth matte finish and its guns firing out of one side of the fuselage.",
              ["a modern design: a long, deep, slab-sided fuselage with flat, upright sides and a flat belly; a blunt, angular, wedge-shaped nose with a wide band of six flat, dark cockpit panes and a big round sensor ball turret under the chin; a long, straight, untapered high wing on top of the fuselage just ahead of its middle, with square-cut tips; four turboprop engines in long, angular, box-shaped nacelles under the wing, two on each side, each with a five-bladed propeller with straight, square-tipped blades; the landing gear folded into two long, flat-sided blister fairings low on the fuselage sides under the wing; a rear fuselage that sweeps up into a tall, straight-edged, swept tail fin with the tailplane set HALFWAY up the fin (a cross-shaped tail) and a closed loading ramp under it; on its RIGHT side only (the long side that faces the viewer in the side view), three guns pointing straight out sideways at right angles to the fuselage: one large, thick howitzer barrel with a box-shaped muzzle brake through a big square port just behind the wing, and two slimmer cannon barrels through round ports ahead of the wing, below the rear of the cockpit; a second, smaller sensor ball turret on the right side just behind the cockpit; a row of small flare dispensers at the rear of each gear blister."])},
    paint={'nato': "a matte dark charcoal grey all over, the propeller blades, wingtips, fin tip and gun barrels in the same dark grey"},
    setting={'nato': "a clear blue sky with a few soft clouds, high above dry grassland hills with scattered scrub, a winding dirt road and a few small fields far below"},
    frame_note=("Its three side-firing guns (one big barrel and two slimmer ones, sticking straight out sideways from the RIGHT side of the fuselage, the side that faces the viewer "
                "in the side view and the right-hand side of the top-down) are clearly visible; the four engines, the five blades on each propeller, the nose, the straight high wing, "
                "the cross-shaped tail and the guns are exactly as described and the same in every view. The whole aircraft, the thin wingtips, propeller blades, fin tip and gun "
                "barrels included, is in the same dark paint: no pale, white or light grey tips or edges."),
    side_frame=UNIQUE_AIR_SIDE, side_style=STYLE_UL_SIDE_FLIGHT,
    scene_frame=UL_CLS['air']['scene_frame'].replace(_AIR_SCENE_CAM, "Seen from a three-quarter angle slightly below and beside it, on its right side (the side of its guns), so that the three guns sticking out of its right side are clearly visible, banking gently to the right,"),
    rule=(_OWNER + "It must not look like any real aircraft type (no Lockheed Martin, Boeing, Airbus, Leonardo, Alenia, Antonov, Ilyushin, Shaanxi, Kawasaki, Embraer or Fairchild "
          "transport, tanker or gunship); it is a big, slow propeller transport with side-firing guns, not a fighter, attack jet or bomber; its fuselage, nose, wing, engines, "
          "propellers, cross-shaped tail and guns are this game's own design, exactly as described here."),
    gens=UNIQUE_GEN, only='nato')

# ---- Thermobaric Launcher (key thermo, Eastern only; parent Rocket Artillery)
unit_def('thermo', 'thermobaric rocket launcher (a heavy multi-tube rocket launcher on a tracked armoured hull)', 'gnd', 'rocket launcher vehicle',
    "standing in a firing position beside the dirt road, its launcher pods raised toward the distant hills, one rocket leaving a tube in a bright flash with a short plume of smoke, dust blown up from the ground around it",
    {'east': ("Family look (Eastern): a heavy, low, rugged tracked armoured vehicle with thick sloped armour, rubber-and-steel side skirts, a log and fuel drums at the rear, and a big rocket launcher on its back.",
              ["a modern design: a long, low tracked armoured hull with seven small, evenly spaced road wheels per side behind full-length rubber-and-steel side skirts with a wavy lower edge; a wide, flat hull front with a sharply sloped upper plate; a raised, boxy armoured crew cab across the front third of the hull with flat, sloped sides and front, three small square vision blocks in its front face, a square laser rangefinder box on its roof and two short, thick, dark antenna stubs; on the rear two thirds of the hull, a low round turntable carrying TWO separate rectangular launcher pods side by side on one hinged cradle with a gap between them, each pod a flat-sided armoured box holding three rows of four round tubes (24 tubes in all), the open tube mouths facing FORWARD over the crew cab, the pods raised at a low angle of about 20 degrees on two thick hydraulic rams; a rack with two fuel drums and a log across the rear of the hull."])},
    paint={'east': "dark olive-green all over, the tube mouths, tracks and antenna stubs dark grey"},
    frame_note=("Its two launcher pods side by side (24 tube mouths in all, facing forward), its raised crew cab and its seven road wheels per side are exactly as described and the same "
                "in every view. The antenna stubs and the tube mouths are dark: no pale or white tips or edges."),
    side_frame=UNIQUE_GND_SIDE, side_style=STYLE_UL_SIDE_CONTACT,
    rule=(_OWNER + "It must not look like any real vehicle (no Uralvagonzavod, Omsktransmash, Motovilikha, Splav, NORINCO, Roketsan, Hanwha, Lockheed Martin or Rheinmetall rocket "
          "launcher or tank hull; not one single big rectangular launcher box on a tank chassis); its hull, road wheels, crew cab and two launcher pods are this game's own design, "
          "exactly as described here."),
    gens=UNIQUE_GEN, only='east')

# ---- Anti-Ship Ballistic Missile (key asbm, China only; parent Strategic Weapons): drawn as its launcher truck (owner default)
unit_def('asbm', 'anti-ship ballistic missile launcher truck (a heavy multi-axle truck carrying one big missile in a canister)', 'gnd', 'missile launcher truck',
    "standing in a firing position on the clifftop track, its four stabiliser jacks pressed down on the ground and its big missile canister raised up at a steep angle on its erector frame, pointing at the sky over the sea, ready to fire",
    {'china': ("Family look (China, its own lines): a long, tidy, smoothly finished heavy missile truck with clean, flat-sided panels, neat closed equipment boxes and one big missile canister on its back.",
               ["a modern design: a long, heavy wheeled truck with SIX axles and twelve big off-road tyres, set in two groups of three (one group under the front half, one under the rear half, with a gap between them); one single wide, armoured, forward-control cab across the full width at the very front, its front an angular, sloped wedge with a wide, short windscreen of four flat dark panes, two doors on each side and a flat roof with one short, thick, dark antenna stub; behind the cab, a low, flat-topped engine box with louvred grilles on its sides; then a long flat bed carrying ONE big, long, smooth, round missile canister, as long as the bed, with flat, ribbed end caps at both ends and three raised reinforcing rings along it, held in a slim erector frame hinged at the rear of the bed (when travelling, the canister lies flat along the bed); four fold-down stabiliser jacks (two behind the cab, two at the very rear); neat closed equipment boxes along both sides of the bed below the canister."])},
    paint={'china': "plain mid-green all over, the canister in the same green, the tyres dark grey"},
    setting={'china': "hazy green coastal hills above a blue-green sea, the edge of a low cliff and a faint distant coastline of low hills on the horizon under a pale, slightly hazy sky, on a rough yellow-brown dirt track along the clifftop"},
    frame_note=("In this view the canister lies flat along the truck in its travel position. Its six axles in two groups of three, its one wide cab and its one big missile canister "
                "are exactly as described and the same in every view. The antenna stub and the tyres are dark: no pale or white tips or edges."),
    side_frame=UNIQUE_GND_SIDE, side_style=STYLE_UL_SIDE_CONTACT,
    rule=(_OWNER + "It must not look like any real vehicle (no Wanshan, Taian, Sanjiang, MZKT, MAZ, KAMAZ, Tatra, Oshkosh or MAN missile truck or heavy truck chassis; not two small "
          "separate cabs on either side of the engine); its cab, axles, bed and missile canister are this game's own design, exactly as described here."),
    gens=UNIQUE_GEN, only='china')

# ---- Air-Independent Submarine (key aipsub, Europe only; parent Attack Submarine)
unit_def('aipsub', 'air-independent submarine (a quiet, non-nuclear submarine)', 'sub', 'submarine',
    "running quietly on the surface at low speed, with only a small white bow wave and a short, gentle wake behind it, the low sail rising from the hull",
    {'europe': ("Family look (Europe): a slim, smooth, elegant, medium-sized conventional submarine with long flowing lines, a smooth rubber-tiled finish and a carefully faired sail.",
                ["a modern air-independent design: a slim, medium-length hull with a long, parallel middle body and a blunt, rounded, almost hemispherical bow with a slight chin under it; a narrow, flat deck casing along the top from the bow to behind the sail; a LOW, LONG, wedge-shaped sail set a little ahead of the middle, its front edge raked back in one straight slope and its flat top sloping down at the back into the deck (not a tall upright rectangle), its masts lowered so only their stubby tops show; a pair of small hydroplanes low on the hull sides near the bow; two long, low, flat fairings on the hull sides beside and behind the sail (the air-independent power section); a long, gently tapered stern ending in an X-shaped tail of four short fins with square tips; a single large propeller with seven curved blades, no shroud; a smooth rubber-tiled skin."])},
    paint={'europe': "dark slate grey all over"},
    frame_note=("Its low, long, wedge-shaped sail, its blunt rounded bow, its side fairings and its X-shaped tail of four fins are exactly as described and the same in every view; "
                "the masts are lowered. No hull number, no flag, no national markings."),
    side_frame=UNIQUE_SUB_SIDE, side_style=STYLE_UL_SIDE_CONTACT,
    rule=(_OWNER + "It must not look like any real submarine (no TKMS, HDW, Naval Group, Saab Kockums, Navantia, Fincantieri, Mitsubishi, Kawasaki, Hanwha Ocean or Admiralty "
          "Shipyards submarine); its hull, bow, sail, planes, tail and propeller are this game's own design, exactly as described here, with no hull number, no flag and no national markings."),
    gens=UNIQUE_GEN, only='europe')

# ---- Technical (key technical, Export only; parent Motorized Infantry)
unit_def('technical', 'technical (a civilian pickup truck armed with a machine gun)', 'gnd', 'pickup truck or machine gun',
    "driving fast along the dirt road, bouncing over the ruts with a long trail of dust behind it, its machine gun pointing forward over the cab",
    {'export': ("Family look (Export, a mix of widely exported designs): a plain, rugged, practical civilian pickup truck turned into a fighting vehicle by its buyer, with welded-on parts, worn, mud-streaked paint and a machine gun in the back.",
                ["a modern design: a mid-size, two-door, single-cab pickup truck: a boxy, flat-sided cab with upright square side windows, thick dark window frames and a flat roof; a short, flat, square bonnet; a plain flat grille of five simple horizontal dark bars with no badge and no logo, two round headlights in square dark surrounds at its outer corners; a thick, plain, dark steel tube bull bar across the front; square wheel arches with flat black flares; four chunky off-road tyres on plain dark steel wheels; a long open cargo bed with low flat sides; a dark steel tube roll bar across the bed just behind the cab; in the middle of the bed, a sturdy post mount with a heavy machine gun of its own design: a long, thick, round barrel with a short slotted cylindrical muzzle, a squared receiver box with a flat ammunition box on its left side and two spade grips at its rear, the barrel pointing forward over the cab roof, behind a small, flat, square-cornered gun shield; a spare wheel, two jerrycans and a rolled tarpaulin in the bed; a few dark steel plates welded onto the doors."])},
    paint={'export': "faded ochre-sand with a few patches of darker touch-up paint and streaks of dried mud, the gun, roll bar, bull bar and wheels dark grey steel"},
    frame_note=("Its machine gun on the post mount in the open cargo bed (barrel pointing forward over the cab roof), its roll bar, its plain badge-free grille and its bull bar are "
                "exactly as described and the same in every view. The gun barrel, the roll bar and the bull bar are dark steel: no pale or chrome parts, no pale tips."),
    side_frame=UNIQUE_GND_SIDE, side_style=STYLE_UL_SIDE_CONTACT,
    rule=(_OWNER + "It must not look like any real pickup truck or gun (no Toyota, Nissan, Ford, Mitsubishi, Isuzu, Land Rover, Chevrolet, Mahindra or Tata grille, badge, headlights "
          "or cab shape; no Browning, FN Herstal or Kalashnikov machine gun); its cab, grille, bed, wheels and gun are this game's own design, exactly as described here."),
    gens=UNIQUE_GEN, only='export')
UNIQUES = {'gunship': 'nato', 'thermo': 'east', 'asbm': 'china', 'aipsub': 'europe', 'technical': 'export'}
assert all(UD[k]['only'] == g and len([n for n in UNIT_LOOKS if UNIT_LOOKS[n].get('unit_key') == k]) == 3 for k, g in UNIQUES.items())

# ---- MERCENARY (CONTRACT) UNITS (owner D2, approved 3 December 2026; docs/MERCENARIES.md 7, DECISIONS UNI-18): ONE look each for EVERY nation
# (an exception to the 5 groups x 3 looks), drawn by the unique-unit path: one group, one look, 3 pictures. Their group is 'merc' (not a nation
# group), so the files are ul-<key>-merc-1-<side|scene|top> and the page shows them for every nation (index.html ulG). Contractors in mixed
# kit, no insignia; every vehicle is this game's own design (the Guards' 4x4 is closed and boxy, never an open pickup, and the Drone Team
# rides in a van, so neither looks like the Export Technical). Batches: 1 = the 4 side views, 2 = the 8 card scenes and top-downs.
MERC_G = 'merc'
MERC_KEYS = ('mrif', 'mgrd', 'mmad', 'mdrn')
_MERC_SET = "dry rocky scrubland with low brown hills, sparse thorn bushes and tufts of pale grass, on a dusty tan dirt road"
_MERC_FAM = ("Family look (contractors, the same for every nation): private military contractors in mixed, unmatched kit (tan, sand, grey and "
             "olive pieces worn together), no uniform pattern, no insignia, no badges, no patches, no flags.")
_MERC_VEH = ("Family look (contractors, the same for every nation): plain, practical civilian-based vehicles bought by a private military "
             "company, in plain unmarked paint with a little dust, no insignia, no company logo, no number plates with characters.")
_MERC_MAKERS = ("no Toyota, Nissan, Ford, Land Rover, Mercedes-Benz, Volkswagen, Renault, Peugeot, Iveco, Mitsubishi, AM General, Oshkosh, INKAS, "
                "Streit, Paramount, Otokar or Nurol vehicle; ")
_MERC_PPL = ("Each person is a generic figure seen at game-model size: no close-up face, no recognisable person, no text on clothing.")
MERC_SQUAD_SIDE = ("A squad of three {u}, standing together in a loose group in a ready pose with their rifles held ready, seen from a front three-quarter "
                   "side view from slightly above (about 30 degrees down), all turned toward the lower right of the picture so that the viewer sees their "
                   "fronts and one side. FACING: they face the LOWER RIGHT corner of the picture; not seen from behind. The whole group, from the boots to "
                   "the tops of the heads and the rifles, is centred left to right and top to bottom and fills about 85 percent of the picture's height; "
                   "all three are entirely inside the frame with a margin all round. Only these three: no fourth person, no vehicle, no ground, " + _CONTACT)
MERC_SQUAD_TOP = ("A squad of three {u}, seen exactly straight down from above (a true top-down plan view), standing close together in a small triangle "
                  "(one in front, two behind), all facing the top of the picture, rifles held ready in front. The whole group (heads, shoulders, arms, "
                  "packs and rifles) is centred left to right and top to bottom and fills about 85 percent of the picture's height. Only these three: no "
                  "fourth person, no vehicle, no ground, no shadow on the background.")
MERC_SQUAD_SCENE = ("Seen from a low front three-quarter angle at about eye height, the three men fill about half the picture's height and walk in the "
                    "middle of the frame, the horizon in the upper third, a believable sky with a few soft clouds, natural daylight with the sun from "
                    "the upper left. The scene fills the whole picture edge to edge. Only these three men: no other person, no vehicle, no buildings, "
                    "no signs, no markings. No close-up faces.")
_GND_SCENE = UL_CLS['gnd']['scene_frame']
_GND_SCENE_ONLY = "Only this one vehicle: no crew visible, no other vehicle, no people, no buildings, no signs."
assert _GND_SCENE.count(_GND_SCENE_ONLY) == 1
_GND_ONLY = "Only the {u}: no crew, no other vehicle, no ground, no track marks,"
assert UNIQUE_GND_SIDE.count(_GND_ONLY) == 1 and UL_CLS['gnd']['top'].count("Only the {u}: no crew, no other vehicle, no ground, no track marks, no shadow on the background.") == 1
MERC_TEAM_SIDE = UNIQUE_GND_SIDE.replace(_GND_ONLY, "Only the {u} and its two-person team standing beside its right side (the side facing the viewer), one of them holding the "
                                         "shoulder-fired launcher: no third person, no other vehicle, no ground, no track marks,")
MERC_TEAM_TOP = UL_CLS['gnd']['top'].replace("Only the {u}: no crew, no other vehicle, no ground, no track marks, no shadow on the background.",
                                             "The two-person team stands beside the vehicle's right side (the right-hand side of the picture), as in the side view. Only the {u} and "
                                             "its team: no third person, no other vehicle, no ground, no track marks, no shadow on the background.")
MERC_TEAM_SCENE = _GND_SCENE.replace(_GND_SCENE_ONLY, "Only this one vehicle and its two-person team beside it, one holding the shoulder-fired launcher aimed up at the sky: "
                                     "no other people, no other vehicle, no buildings, no signs. No close-up faces.")
MERC_GUARD_SCENE = _GND_SCENE.replace(_GND_SCENE_ONLY, "Only this one vehicle and two armed guards in mixed tan and grey contractor kit standing beside it (the owner's "
                                      "design: the patrol vehicle with two guards beside it): no other people, no other vehicle, no buildings, no signs. No close-up faces.")
_MERC_TAIL_RULE = _OWNER + "It is one design for every nation in the game, a contractor's unit, not any army's."

unit_def('mrif', 'contract riflemen (armed private military contractors)', 'man', 'soldier or rifle',
    "on patrol, walking along the dirt road in a loose file with their rifles held ready, a light trail of dust at their boots",
    {MERC_G: (_MERC_FAM, ["three contractors in mixed tan and grey kit: tan or grey plate carriers with a few pouches over plain long-sleeved shirts (one tan, one "
                          "grey, one olive), plain tan and grey trousers, light ballistic helmets in tan and grey (one wears a plain dark cap instead with ear "
                          "protectors), sunglasses, short beards, knee pads, small assault packs, compact carbines of this game's own design with a short "
                          "barrel, a sight and a sling, dark gloves. Each man looks a little different, as hired men do."])},
    paint={MERC_G: "mixed tan, sand, grey and olive kit, dark grey rifles"}, setting={MERC_G: _MERC_SET},
    frame_note="The three men, their mixed tan and grey kit and their rifles are exactly as described and the same in every view. " + _MERC_PPL,
    side_frame=MERC_SQUAD_SIDE, top_frame=MERC_SQUAD_TOP, scene_frame=MERC_SQUAD_SCENE, side_style=STYLE_UL_SIDE_CONTACT,
    rule=_MERC_TAIL_RULE + " The rifles are not real models (no Colt, FN Herstal, Heckler & Koch, SIG Sauer or Kalashnikov rifle); no unit patches, flags or insignia.",
    gens=UNIQUE_GEN, only=MERC_G)

unit_def('mgrd', 'contract guards patrol vehicle (a closed, boxy armoured four-wheeled patrol car)', 'gnd', 'armoured car or SUV',
    "driving slowly along the dirt road on patrol, a light trail of dust behind it",
    {MERC_G: (_MERC_VEH, ["a closed, boxy armoured 4x4 patrol vehicle: a tall, slab-sided body with a flat roof and flat, upright armoured sides (fully "
                          "enclosed, NOT an open pickup and no open cargo bed), a short square bonnet with a plain flat grille of dark bars and a thick dark "
                          "steel bull bar, small thick dark armoured windows (a short wide windscreen in two panes and two small square side windows on each "
                          "side), four doors with heavy square hinges, four big off-road tyres on dark steel wheels under square wheel arches, a spare wheel "
                          "on the rear door, and on the middle of the roof a small round roof turret with a short dark machine gun and a low armoured shield. "
                          "Two short dark antennas at the rear corners of the roof."])},
    paint={MERC_G: "plain matte sand-grey all over with a little dust, the wheels, grille, bull bar, gun and antennas dark grey"}, setting={MERC_G: _MERC_SET},
    frame_note=("Its closed boxy armoured body (no open bed), its small roof turret with the short machine gun, its four big wheels and its bull bar are exactly as "
                "described and the same in every view. The gun, antennas and tyres are dark: no pale or white tips or edges."),
    side_frame=UNIQUE_GND_SIDE, side_style=STYLE_UL_SIDE_CONTACT, scene_frame=MERC_GUARD_SCENE,
    rule=_MERC_TAIL_RULE + " It must not look like any real vehicle (" + _MERC_MAKERS + "not a pickup truck); its body, windows, wheels and turret are this game's own design.",
    gens=UNIQUE_GEN, only=MERC_G)

unit_def('mmad', 'contract air defence team (a light 4x4 with a two-person team and a shoulder-fired anti-air missile launcher)', 'gnd', 'vehicle or missile launcher',
    "parked at the side of the dirt road, the team beside it tracking a target in the sky",
    {MERC_G: (_MERC_VEH, ["a light, open-topped 4x4 utility vehicle: a short, low, boxy body with a flat bonnet, a fold-down windscreen frame, a dark roll bar "
                          "over the two front seats, four chunky off-road tyres, a few ammunition boxes and a long launcher case in the back. Beside its right "
                          "side, a two-person team of contractors in mixed tan and grey kit (plate carriers, light helmets): one stands with a long, slim, "
                          "dark olive shoulder-fired anti-air missile launcher tube of this game's own design on his right shoulder (a plain tube with a "
                          "small boxy sight and a grip unit under it), aimed up at a steep angle; the second kneels beside him with binoculars."])},
    paint={MERC_G: "the vehicle plain matte sand-tan with a little dust, its roll bar, tyres and boxes dark grey; the launcher dark olive; the team in mixed tan and grey kit"},
    setting={MERC_G: _MERC_SET},
    frame_note=("The open 4x4, the two-person team beside its right side and the long shoulder-fired launcher are exactly as described and the same in every view. "
                "The launcher, roll bar and tyres are dark: no pale or white tips or edges. " + _MERC_PPL),
    side_frame=MERC_TEAM_SIDE, top_frame=MERC_TEAM_TOP, side_style=STYLE_UL_SIDE_CONTACT, scene_frame=MERC_TEAM_SCENE,
    rule=_MERC_TAIL_RULE + " The vehicle must not look like any real one (" + _MERC_MAKERS + "not a pickup truck); the launcher is not a real model (no Raytheon, "
         "MBDA, Thales, KBM or Saab launcher).",
    gens=UNIQUE_GEN, only=MERC_G)

unit_def('mdrn', 'contract drone team van (a small van that launches small attack quadcopter drones)', 'gnd', 'van or drone',
    "parked at the side of the dirt road with its rear doors open, one small quadcopter drone just lifting off from the launch rail on its roof",
    {MERC_G: (_MERC_VEH, ["a small, boxy panel van (a van, NOT a pickup truck): a short sloping bonnet, a plain dark grille, a tall flat-sided closed cargo "
                          "body with no side windows behind the cab, two rear doors standing open, four plain wheels. On the roof: a flat roof rack carrying "
                          "a short, straight launch rail pointing forward and four small dark grey quadcopter drones (each a small square body with four arms "
                          "and four little rotors) sitting in a neat row. Through the open rear doors: a hard-shell ground-control case standing open on a "
                          "fold-out table, its two small dark screens facing the doors, and a short folding antenna mast beside it."])},
    paint={MERC_G: "plain matte light grey with a little dust, the drones, rack, rail, tyres and antenna dark grey"}, setting={MERC_G: _MERC_SET},
    frame_note=("The boxy van (no open bed), the launch rail and the four small quadcopters on its roof rack, and the open control case seen through the open rear "
                "doors are exactly as described and the same in every view. The drones, rail, antenna and tyres are dark: no pale or white tips or edges."),
    side_frame=UNIQUE_GND_SIDE, side_style=STYLE_UL_SIDE_CONTACT,
    rule=_MERC_TAIL_RULE + " It must not look like any real van or drone (" + _MERC_MAKERS + "no Ford Transit, Mercedes Sprinter or Fiat Ducato shape; no DJI, "
         "Parrot, Skydio or Autel drone); the van, rack, rail and drones are this game's own design.",
    gens=UNIQUE_GEN, only=MERC_G)
assert all(UD[k]['only'] == MERC_G and len([n for n in UNIT_LOOKS if UNIT_LOOKS[n].get('unit_key') == k]) == 3 for k in MERC_KEYS)
# the Riflemen are a squad of three: their card scene and top-down name them so (the shared frames say "one" and "A single")
for _v in ('scene', 'top'):
    _L = UNIT_LOOKS[f'ul-mrif-{MERC_G}-1-{_v}']; _u = UD['mrif']['label']
    for _f, _a, _b in (('prefix', f'master picture of one {_u}', f'master picture of a squad of three {_u}'), ('prefix', 'the same soldier:', 'the same three men:'),
                       ('subject', f'A single {_u} ', f'A squad of three {_u} ')):
        if _a in _L[_f]: _L[_f] = _L[_f].replace(_a, _b)
    assert 'one ' + _u not in _L['prefix'] and 'A single ' + _u not in _L['subject']
# the redos of 3 December 2026 (each flagged by its check AND by the look checker, --match): the batch's Riflemen top-down had one man facing the bottom
# of the picture, the Air Defence top-down had its launcher case lying out past the tailgate; each redo is one single picture with one plain sentence more
UNIT_LOOKS['ul-mrif-merc-1-top']['subject'] += (" All three men face the top of the picture: each man's head, shoulders and rifle point toward the top edge; "
    "none of them faces the bottom or the side of the picture.")
UNIT_LOOKS['ul-mmad-merc-1-top']['subject'] += (" The ammunition boxes and the long launcher case lie inside the cargo bed, as in the side view: nothing sticks out "
    "past the back of the vehicle.")
# the checks' wording for the contract units: people are part of the Riflemen, the Air Defence team and the Guards' card scene
MERC_PEOPLE = {'mrif': 'the three contractors of the squad', 'mmad': 'the two-person team beside the vehicle', 'mgrd': 'in the card scene only, the two guards beside the vehicle'}


# ---- Recon Vehicle (key rcn; docs/RECON-VEHICLE-PROPOSAL.md on master, section 4, the owner's default rule "original generic design; the checker must not be
# able to name a real model"). An original, lightly armoured wheeled 4x4 scout car with a telescopic sensor mast and a light machine gun: look 1 a
# Cold War open-roof scout car (a short optics post and a gun on a post), look 2 armoured with a remote weapon station and the mast, look 3 a
# near-future low-signature hybrid with a drone launch tube. What batches A-D taught (28 November 2026) is in every prompt: each of the 15 looks
# writes out its OWN shapes (nose and front plate angle, windows, doors, where the engine sits, the four wheels and their arches, the mast and its
# head, the gun of its own design, where the drone tube sits) and the rule names makers, not types; the side frame says the facing twice; only a
# small, tight contact shadow; the thin parts (mast, antennas, gun barrel) and the tyres are dark; no text, numbers, flags or emblems. The Export
# car is a closed-walled armoured utility car, clearly not the Jammer's six-wheeled truck and not the rebels' open pickup.
_RCN_ROOF = ("Its four big wheels on two axles (no other wheels), its hull and nose shape, its windows and doors, its mast or optics post and its gun are exactly "
             "as described and the same in every view; the mast stands raised to the same height in every view, and the whole vehicle, the raised mast and its "
             "head included, is inside the frame. The mast, the antennas, the gun barrel and the tyres are dark: no pale or white tips or edges.")
unit_def('rcn', 'recon vehicle (a small, lightly armoured four-wheeled scout car)', 'gnd', 'armoured car or scout car',
    "driving at moderate speed along the dirt road, scouting ahead, a modest trail of dust behind its wheels",
    {'nato': ("Family look (US/NATO): a small, lightly armoured four-wheeled scout car built from flat, slab-sided armour plates with sharp straight edges and "
              "square corners, upright flat sides, a flat roof line, four big off-road wheels on two axles, a raised sensor or optics mast at the rear and a light "
              "machine gun on top.",
              ["a tall, narrow, open-topped armoured box on four big wheels: a short, flat engine bonnet at the front with a flat armoured radiator grille of six "
               "horizontal slots and two small round headlights in square dark wire cages on the front corners; behind it a flat, upright armoured windscreen plate "
               "with two small rectangular vision slits; an open crew compartment with NO roof, its flat upright side walls the full height of the body, a square "
               "side door with one small vision slit in each side; the front wheels right under the bonnet and the rear wheels near the back, under flat-topped, "
               "square-cut mudguards; a flat, upright rear plate carrying the spare wheel; a light machine gun of its own design on a pivot post in the middle of "
               "the open compartment, its thin dark barrel with a short slotted muzzle pointing forward over the windscreen, behind a small flat square gun "
               "shield; a short, upright, dark optics post at the rear of the compartment: a thin pole about as tall as the body with a small square periscope box "
               "on top; one tall, thin, dark whip antenna at the rear; jerrycans in racks and a rolled canvas sheet on the rear deck.",
               "a closed armoured scout car with a tall, square-cut body of flat upright plates and a flat roof: a short, flat, nearly level bonnet ending in a blunt "
               "square nose with a flat armoured grille of vertical slots and a straight steel bumper; a small upright windscreen of two nearly square flat dark "
               "armoured panes in thick dark frames; two square side doors in each side, each with one small square window and flat outside hinges; four big wheels "
               "under square-cut, flat-topped wheel arches, the front axle under the bonnet and the rear axle close to the back; a remote weapon station of its own "
               "design in the middle of the roof: a low, flat-sided square box on a small turntable carrying a light machine gun with a thin dark barrel and a "
               "square sight box beside it; at the rear of the roof a telescopic sensor mast, raised to about the height of the body again, made of three square "
               "dark tubes, each thinner than the one below, carrying a flat rectangular sensor head with two square windows facing forward; a cluster of four "
               "smoke-grenade tubes on each front corner of the roof; stowage baskets on the rear roof and a flat rear door with the spare wheel.",
               "a lower, wider scout car built of large flat faceted panels set at shallow angles, every edge straight and sharp: a long, low, flat bonnet sloping "
               "gently down to a sharp horizontal front edge; a narrow windscreen strip of three flat dark panes set at a steep slant; flat side skirts that hide "
               "the upper half of each of the four big wheels; no grille and no exhaust pipes (a quiet hybrid-electric drive), only two flat dark vents on the "
               "bonnet; a small, flat-sided remote weapon station on the front of the roof with a slim light machine gun; a slim telescopic sensor mast in the "
               "middle of the roof, raised, of two thin dark square tubes, carrying a narrow flat wedge-shaped sensor head; behind the mast, ONE square-section "
               "drone launch tube lying along the centre of the rear roof, its front end raised about 20 degrees, closed by a flat dark cover; a dull, matte, "
               "radar-absorbing finish on every panel."]),
     'east': ("Family look (Eastern): a small, low, lightly armoured four-wheeled amphibious scout car with a low boat-shaped hull (a pointed, upswept prow like a "
              "small boat's bow, hull sides that slope inward toward the top, a rounded chine along each side), a small round turret or round gun ring on the "
              "roof, and four big wheels on two axles in deep rounded arches cut into the hull.",
              ["a low, open-topped amphibious scout car: the boat hull's pointed, upswept prow rising ahead of the front wheels; the engine at the FRONT under a "
               "flat, sloped deck with a grille of small square holes; two small square hinged armoured vision flaps in the plate in front of the driver, folded "
               "up; an open crew compartment with NO roof in the middle of the hull, ringed by a low armoured rim; at the rear of that compartment a small round, "
               "open-topped gun ring (a short armoured cylinder) carrying a light machine gun of its own design with a thin dark barrel and a round drum magazine, "
               "behind a curved shield; four big wheels in deep rounded arches, the front pair set well back from the prow and the rear pair close to the squared-off "
               "stern; a flat stern with one round water-jet outlet and a small hinged rudder blade; a short, upright, dark optics post beside the gun ring: a thin "
               "pole with a small round periscope head; one tall, thin, dark whip antenna; a towing cable coiled on the hull side, a spade and an axe clipped beside it.",
               "a closed armoured amphibious scout car: the boat hull's pointed, upswept prow; a steep upper front plate with a wide, low band of three small square "
               "dark armoured windows; the small round turret set well FORWARD on the roof, right behind the windows: an unmanned turret shaped like a low "
               "flattened dome (a remote weapon station) with a short light machine gun and a small square sight on its front, a row of four smoke-grenade tubes on "
               "each of its sides; flat, inward-sloping upper hull sides with one small round-cornered door in each side between the wheels; four big wheels in deep "
               "rounded arches and no other wheels (no small wheels under the belly); the engine at the rear under a flat deck with a grille of narrow slots; at the "
               "rear of the roof a telescopic sensor mast of three dark round tubes, raised to about the height of the hull again, carrying a round drum-shaped "
               "sensor head with one big round lens; a log and a fuel drum strapped across the rear deck.",
               "a very low, smooth, near-future amphibious scout car: the boat hull with rounded edges and a long, gently upswept prow, its sides covered by smooth "
               "curved composite panels that reach down over the upper half of the four big wheels; a narrow band of two small dark slit windows high in the front "
               "slope; no grille and no exhaust (a quiet hybrid-electric drive), only a low flat vent at the stern; a small round unmanned turret shaped like a low "
               "flattened dome with a slim light machine gun, in the middle of the roof; behind it a slim telescopic sensor mast of two thin dark round tubes, "
               "raised, carrying a small ball-shaped sensor head; ONE round drone launch tube standing upright at the rear of the roof, on the centre line, its top "
               "closed by a dark round cap; two small round water-jet outlets at the stern."]),
     'china': ("Family look (China, its own lines): a small, clean, tidy, boxy lightly armoured four-wheeled scout car with smooth flat panels and neat flush "
               "hatches, a long, sharply sloped front plate that runs in one flat face from the front bumper up toward the roof, upright flat sides, and four big "
               "wheels on two axles in square-cut arches.",
               ["a boxy, open-topped scout car: the long, flat, sharply sloped front plate running from the front bumper up to the open top, with a flat grille of "
                "small square holes at its lower end and one wide rectangular hinged vision flap (folded up) at its top; flat upright side walls with a straight top "
                "edge and one square door in each side; NO roof over the open crew compartment; four big wheels in square-cut arches with flat-topped mudguards; a "
                "light machine gun of its own design on a pivot post at the front of the compartment, with a thin dark barrel and a flat rectangular box magazine on "
                "top, behind a small square shield; a short, upright, dark optics post at the rear: a thin pole with a small square periscope head; one tall, thin, "
                "dark whip antenna; a spare wheel lying flat on the rear deck and two jerrycans in a rack on the rear plate.",
                "a closed armoured scout car with a clean, smooth, boxy body: the long, sharply sloped front plate running in one flat face from the bumper all the way "
                "up to the roof (no separate bonnet and no step), with a wide, shallow windscreen band of three flat dark panes set flush into the slope; flat upright "
                "sides with two flush square doors in each side, each with one small square window; a flat roof with neat flush hatches; four big wheels in square-cut "
                "arches; a compact remote weapon station of its own design in the middle of the roof: a neat square box on a turntable with a light machine gun with "
                "a thin dark barrel and a square sight box with two round lenses; at the rear of the roof a slim telescopic sensor mast of three dark square tubes, "
                "raised, carrying a box-shaped sensor head with three round lenses in a row; a pair of small flat laser-warning sensors on the front corners of the "
                "roof; a flat rear door with a stowage box.",
                "a near-future, low-signature hybrid scout car with a clean, smooth, faceted boxy body: an even longer, sharper sloped front plate meeting the roof in "
                "a crisp edge, with a narrow windscreen strip of two flat dark panes in the slope; smooth flat side panels that hang down over the upper half of the "
                "four big wheels; no grille and no exhaust (a quiet hybrid-electric drive); a small, low, faceted remote weapon station with a slim light machine gun "
                "on the front of the roof; a slim telescopic sensor mast of two thin dark square tubes in the middle of the roof, raised, carrying a flat square "
                "sensor head; ONE long, square-section drone launch tube lying flat along the centre of the rear roof, its rear end closed by a dark square cover."]),
     'europe': ("Family look (Europe): a very low, long, sleek, lightly armoured four-wheeled scout car with smoothly rounded and gently faceted shapes, a roof "
                "only a little higher than the tops of the wheels, the four big wheels set at the very corners of the body with very short overhangs, and a small "
                "panoramic sight (a round periscope head) on the roof.",
                ["a very low, open-topped scout car: a long, low, smoothly rounded bonnet sloping down to a rounded nose, with two small round headlights set into "
                 "it; a low, raked, curved windscreen of two narrow dark armoured panes; a low open crew compartment with NO roof, its sides no higher than the tops "
                 "of the wheel arches, rounded body edges all round; the four big wheels at the very corners of the body under smoothly rounded arches; a light "
                 "machine gun of its own design on a curved rail around the open compartment, with a thin dark barrel in a slim perforated cooling jacket; the "
                 "panoramic sight on a short, dark optics post in front of the gun: a round periscope head with one dark window; one tall, thin, dark whip antenna at the "
                 "rear; a spare wheel set flat into the rear deck and a canvas-covered stowage box at the back.",
                 "a very low, sleek, closed armoured scout car with smoothly faceted, gently rounded plates: a long, low, gently sloped bonnet ending in a rounded, "
                 "wedge-like nose; a low, sharply raked windscreen of three narrow dark armoured panes that wraps around to the sides; a long, low roof; one long, "
                 "low side door with a narrow window in each side; the four big wheels at the very corners under smoothly rounded arches; on the front of the roof "
                 "the panoramic sight: a round, rotating periscope head with a dark window on a short post; in the middle of the roof a small, low remote weapon "
                 "station of its own design with a slim light machine gun; at the rear of the roof a telescopic sensor mast of three slim dark round tubes, raised, "
                 "carrying an oval sensor head shaped like a flattened egg with two round lenses; a row of three smoke-grenade tubes on each front corner.",
                 "a near-future, very low, sleek hybrid scout car of smooth, softly faceted composite panels: a long, low nose that rises in one smooth curve to the "
                 "roof; a thin wraparound windscreen strip of dark glass; smooth side panels that cover the upper half of the four big wheels at the corners; no "
                 "grille and no exhaust (a quiet hybrid-electric drive); the panoramic sight as a low round dome with a dark glass top on the front of the roof; a "
                 "small, low remote weapon station with a slim light machine gun behind it; a slim telescopic sensor mast of two thin dark round tubes, raised, "
                 "carrying a small flat disc-shaped sensor head; ONE short round drone launch tube built into the rear of the roof on the centre line, angled up "
                 "toward the rear at about 45 degrees, its end closed by a dark round cap."]),
     'export': ("Family look (Export, a mix of widely exported designs): a rugged, practical armoured utility four-wheeler on a heavy commercial-style truck "
                "chassis, tall and square, with flat steel plates bolted on over its body (rows of round bolt heads along every plate edge); its armoured walls "
                "run all the way to the rear, with no open cargo bed (it is not a pickup truck and not a six-wheeled truck); four big wheels on two axles.",
                ["an open-topped armoured utility car: a long, tall, flat bonnet covered by bolted-on steel plates, with a square armoured radiator guard of vertical "
                 "slots at the front and a thick steel bumper; a flat, upright armoured windscreen plate with two small square vision slits; behind it an open crew "
                 "compartment with NO roof, enclosed on all four sides by tall flat bolted steel plates with small square firing ports, the plates running all the "
                 "way to the rear; four big wheels on plain round steel rims under flat steel mudguards; a light machine gun of its own design on a tall pivot post "
                 "in the middle of the compartment, its thin dark barrel pointing forward, behind a flat square shield with bolts; a short, dark optics post at the "
                 "rear: a thin pole with a small square periscope head; two thin dark whip antennas; a spare wheel on the rear plate, jerrycans and canvas bags tied on.",
                 "a closed armoured utility scout car: a tall, square, rugged steel body with a short, flat, upright-fronted bonnet, a square radiator guard of "
                 "vertical slots and a heavy push bar; a small upright windscreen of two square dark armoured panes in bolted steel frames; flat upright sides "
                 "covered by extra square steel plates bolted on in rows, with one square door with a small square window in each side; a closed, boxy rear body as "
                 "tall as the cab with a square rear door; four big wheels under square, slightly flared mudguards; a simple remote weapon station of its own design "
                 "on the roof: a squared cradle on a turntable carrying a light machine gun with a thin dark barrel and a square ammunition box; at the rear of the "
                 "roof a telescopic sensor mast of three dark square tubes, raised, carrying a simple box-shaped sensor head with one round lens; jerrycans in side "
                 "racks and a spare wheel on a roof rack.",
                 "a near-future, modular export scout car with a hybrid drive: a tall, square, rugged armoured body of large flat modular armour panels bolted onto a "
                 "frame; a flat-fronted bonnet with no grille, only two square dark vents (a quiet hybrid-electric drive); a narrow windscreen of two small square "
                 "dark panes; a closed, boxy rear body as tall as the cab; bolt-on flat armour plates over the upper half of the four big wheels; a compact remote "
                 "weapon station with a slim light machine gun in the middle of the roof; a slim telescopic sensor mast of two dark square tubes at the rear of the "
                 "roof, raised, carrying a flat rectangular sensor head; ONE square-section drone launch tube bolted onto a rack across the very rear of the roof, "
                 "angled up toward the rear at about 30 degrees, its end closed by a dark square cover; a roof rack with stowage."])},
    paint={g: UL_PAINT['gnd'][g] + ", the mast, the antennas, the gun barrel and the tyres dark grey" for g in UNIT_GROUPS},
    frame_note=_RCN_ROOF, side_frame=UNIQUE_GND_SIDE, side_style=STYLE_UL_SIDE_CONTACT,
    rule=(_OWNER + "It must not look like any real armoured car, scout car or utility vehicle (no Krauss-Maffei Wegmann, Rheinmetall, Panhard, Arquus, Renault, "
          "Iveco, Mowag, General Dynamics, AM General, Oshkosh, Textron, Cadillac Gage, Alvis, Daimler, GAZ, Arzamas, NORINCO, Dongfeng, Otokar, Nurol, FNSS, "
          "Engesa, Denel, Paramount, Streit, Land Rover or Toyota scout car, armoured car or patrol vehicle); it is not an open pickup truck and not a six- or "
          "eight-wheeled vehicle, and it has no small extra wheels under its belly; its hull, nose, windows, doors, wheels, mast and gun are this game's own "
          "design, exactly as described here."),
    gens=["Generation 1 of 3, the oldest, a Cold War era open-roof scout car: ", "Generation 2 of 3, a clearly newer, modern armoured scout car with a remote "
          "weapon station and a telescopic sensor mast: ", "Generation 3 of 3, the newest, a near-future low-signature hybrid-electric scout car with a drone "
          "launch tube: "])
assert len([n for n in UNIT_LOOKS if UNIT_LOOKS[n].get('unit_key') == 'rcn']) == 45 and "LOWER RIGHT" in UD['rcn']['side'] and "contact shadow" in UD['rcn']['side']


# ---- THE NEW SHIPS, LOOK 1 ONLY (docs/NEW-SHIPS-PROPOSAL.md on master, section 6; owner 28 November 2026: "the new ships look 1 only (about $2.7,
# not the $7 full sets)"): Corvette (corv), Destroyer (dest), Ballistic Missile Submarine (ssbn); 5 groups x look 1 x side / card scene / top-down =
# 15 pictures a ship, named ul-<key>-<group>-1-<kind> (looks 2 and 3 can be added later: unit_def(..., looks=(1,)) builds look 1 only). Each look is
# written to read clearly apart from the same group's look 1 of the Frigate, Cruiser and Attack Submarine sets (all lattice masts and long hulls,
# the subs with a sail amidships): the Corvette short, low and stocky (about 6.5-7.5 times as long as wide), one gun, a squat anti-submarine
# launcher, one compact superstructure, a short mast and a small landing spot or none; the Destroyer long and slender (about 9 times), between
# the two in size, with its own mast and deckhouse layout per group; the missile submarine very long (about 11-13.5 times), its sail well forward
# and two rows of missile hatches behind it (the count written in every look). What batches A-D and the recon set taught (28 November 2026) is in
# every prompt: each look's OWN shapes written out in order from bow to stern (hull length to beam, bow, blocks and their order, mast type,
# funnel, gun and launcher places; the hatch count for the submarine), the rule names makers, not types; the facing said twice (bow to the LOWER
# RIGHT); side views on plain grey with only a small, tight contact shadow and, for the surface ships, the hull ending at a thin dark waterline
# stripe with no sea slab; top-downs with no shadow of any kind; masts, antennas and gun barrels dark; no hull numbers, flags, text or emblems.
_SHIP_SIDE_SHADOW = "only a faint, tight soft shadow under the hull."
_SHIP_SIDE_FACING = "one long side, drawn as"
_SHIP_SIDE_HULL = "with its whole hull down to the waterline visible: no water, no waves, no wake."
assert all(UL_CLS['ship']['side'].count(t) == 1 for t in (_SHIP_SIDE_SHADOW, _SHIP_SIDE_FACING, _SHIP_SIDE_HULL))
_FACING_BOW = ("(FACING: the bow points to the LOWER RIGHT corner of the picture and the stern to the upper left; it must not face left and must "
               "not be seen from behind)")
SHIP_SIDE = UL_CLS['ship']['side'].replace(_SHIP_SIDE_FACING, "one long side " + _FACING_BOW + ", drawn as").replace(
    _SHIP_SIDE_HULL, "with its whole hull down to the waterline visible, the hull ending at the waterline in a clean, straight edge marked by a thin dark "
    "waterline stripe: no water, no waves, no wake, no sea slab, no base plate under it.").replace(
    _SHIP_SIDE_SHADOW, _CONTACT.replace("where it would touch the ground", "along the waterline"))
_NO_SHADOW_TOP = "no shadow on the background."
assert UL_CLS['ship']['top'].count(_NO_SHADOW_TOP) == 1 and UL_CLS['sub']['top'].count(_NO_SHADOW_TOP) == 1
_TOP_CLEAN = "no shadow on the background: no cast shadow, no contact shadow and no dark halo on the grey around the hull."
SHIP_TOP, SUB_TOP = (UL_CLS[c]['top'].replace(_NO_SHADOW_TOP, _TOP_CLEAN) for c in ('ship', 'sub'))
_NO_MARKS = "No hull number, no name, no flag, no letters, no deck markings and no national markings anywhere."
_SHIP_DARK = ("The masts, antennas, gun barrels and launcher tubes are dark grey: no pale or white tips or edges. Any helicopter deck is plain darker "
              "grey with no painted circles, letters, numbers or lines. " + _NO_MARKS)
_SHIP_MAKERS = ("Bath Iron Works, Ingalls, Litton, Huntington Ingalls, Lockheed Martin, Austal, General Dynamics, BAE Systems, Vickers, Vosper Thornycroft, "
                "Yarrow, Swan Hunter, Cammell Laird, Naval Group, DCN, Fincantieri, Navantia, Bazan, TKMS, Blohm+Voss, Damen, Kockums, Saab, Severnaya Verf, "
                "Yantar, Zelenodolsk, Almaz, Jiangnan, Hudong-Zhonghua, Huangpu, Dalian, Mitsubishi, IHI, Hyundai Heavy Industries, Daewoo, Korea Tacoma, "
                "Mazagon, Garden Reach, Goa Shipyard or Israel Shipyards")
_SHIP_PAINT = {g: UL_PAINT['ship'][g] + ", the masts, antennas, gun barrels and launcher tubes dark grey" for g in UNIT_GROUPS}

# ---- Corvette (key corv; look 1 only)
unit_def('corv', 'corvette (a small, short, low coastal warship)', 'ship', 'warship',
    "patrolling at speed in coastal waters, a white bow wave at its stem and a short white wake behind it",
    {'nato': ("Family look (US/NATO): a small, short, low coastal warship built of flat, slab-sided plates with crisp straight edges and square corners, "
              "one compact boxy superstructure, one gun on the bow and an anti-submarine launcher.",
              ["a short, stocky hull about seven times as long as it is wide, low in the water, with a straight, sharply raked stem and a flush deck "
               "that runs level from bow to stern. From bow to stern, in this order: ONE single-barrel gun in a small, flat-sided, box-shaped turret on "
               "the foredeck; ONE anti-submarine rocket launcher right behind it, a squat square box of three rows of four short round tubes on a low "
               "turntable, aimed forward; ONE single compact, boxy superstructure amidships, two decks high and about a third of the ship's length, with "
               "flat upright sides and a flat front with a row of five square bridge windows; on its flat roof ONE short, dark, single round pole mast "
               "with one crossbar and a small flat rectangular radar on its top (no lattice mast, no enclosed tower); ONE short, wide, flat-sided funnel "
               "with a flat top sloping down toward the stern, joined to the back of the superstructure; on the open after deck, two small box-shaped "
               "missile launchers angled out to the sides, one on each side; a short, flat, open quarterdeck at the stern with a low rail; NO "
               "helicopter deck and no hangar."]),
     'east': ("Family look (Eastern): a small, short, robust coastal warship with a high, strongly flared bow, a raised forecastle that steps down "
              "to a low after deck, many weapons packed onto its small deck and a stubby, enclosed mast.",
              ["a short, deep hull about six and a half times as long as it is wide, with a high, strongly flared, gently curved bow and a raised "
               "forecastle that ends in one straight step down, just behind the superstructure, to a low open after deck. From bow to stern, in this "
               "order: ONE single-barrel gun in a small rounded turret on the forecastle; TWO anti-submarine rocket launchers side by side right behind "
               "it, each a low square box of two rows of five short round tubes, aimed forward; ONE tall, narrow superstructure block with a rounded "
               "front of small square windows and open bridge wings; on its roof ONE short, thick, dark, enclosed mast shaped like a tapering round "
               "cone, with a small flat rotating radar on a platform at its top; NO funnel (small exhaust grilles in the sides of the superstructure "
               "instead); on the low after deck, two twin torpedo tube mounts, one on each side, angled outward; a depth-charge rail at the very stern; "
               "NO other gun; NO helicopter deck and no hangar."]),
     'china': ("Family look (China, its own lines): a small, sleek coastal warship with a sharply raked clipper bow, a long, low forecastle, a "
               "neat, angular superstructure with crisp edges, and a small helicopter landing spot at the stern.",
               ["a short, slim hull about seven and a half times as long as it is wide, with a sharply raked clipper bow whose stem curves forward at "
                "the top and a flush deck that rises gently toward the bow. From bow to stern, in this order: ONE single-barrel gun in a small, low, "
                "rounded turret on the long forecastle; ONE anti-submarine rocket launcher, a low square box of two rows of six short round tubes on "
                "a turntable, just in front of the bridge; ONE long, low, angular superstructure from the bridge to the middle of the ship, its front "
                "slanted back, with a band of rectangular bridge windows; on it ONE short, dark tripod mast (three thin legs meeting at a small "
                "platform) carrying a flat rectangular radar; TWO small square funnels side by side (one on the left, one on the right, not one behind "
                "the other) right behind the mast; two box-shaped missile launchers side by side behind the funnels, pointing out to the sides; a "
                "small, flat, square helicopter landing spot at the stern with NO hangar."]),
     'europe': ("Family look (Europe): a small, sleek, graceful coastal warship with smoothly rounded superstructure edges and sloping sides, one "
                "rounded gun turret and one tidy, closed mast.",
                ["a short, narrow hull about seven times as long as it is wide, with a gently raked, slightly flared bow and a smooth sheer line that "
                 "sweeps down from the bow to a low, rounded stern. From bow to stern, in this order: ONE single-barrel gun in a smooth, rounded, "
                 "dome-shaped turret on the foredeck; ONE anti-submarine launcher right behind it, a single flat rectangular box holding one row of "
                 "four short round tubes side by side, on a turntable, aimed forward; ONE smooth, low superstructure with rounded corners and sloping "
                 "sides from behind the launcher to the middle of the ship, its bridge front gently curved with a wide wraparound band of dark windows; "
                 "on it ONE short, slim, dark, closed mast shaped like a tall, narrow, smooth-sided pyramid, with a small round radome on its top; ONE "
                 "low, rounded, streamlined funnel just behind the mast, flowing smoothly back into the superstructure; on the after deck, two small "
                 "box-shaped missile launchers side by side, angled out; NO helicopter deck and no hangar."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical small coastal warship with a "
                "simple superstructure and bolt-on weapons that look fitted by the buyer.",
                ["a short, plain hull about six and a half times as long as it is wide, with a straight, plain raked stem, a straight, level sheer "
                 "line and a row of small round portholes along the hull side. From bow to stern, in this order: ONE single-barrel gun, a plain one behind a "
                 "flat-sided, open-backed gun shield, on the foredeck; ONE anti-submarine launcher bolted to the deck in front of the bridge, a plain "
                 "open frame holding six short round tubes in two rows of three; ONE plain, square, two-deck superstructure of flat plates with rows "
                 "of round portholes and a square bridge with square windows; on its roof ONE short, squat, dark four-legged lattice mast, barely as "
                 "tall as the superstructure, with a small flat radar on top; ONE plain, round, upright funnel just behind it with a slightly darker "
                 "grey cap; open bridge wings with no guns on them; two plain bolt-on deck lockers and a depth-charge rack at the stern; "
                 "NO helicopter deck and no hangar."])},
    paint=_SHIP_PAINT,
    setting={g: UL_SEA[g] + ('' if g in ('china', 'export') else ", a low, hazy coastline far away on the horizon") for g in UNIT_GROUPS},
    frame_note=("Its short, low hull (its length to width exactly as described), its bow, its ONE gun, its anti-submarine launcher, its superstructure, "
                "mast and funnel in the order described, and its stern (with a small landing spot or none, exactly as described) are the same in "
                "every view. It is a small coastal warship: clearly shorter, lower and simpler than a frigate. " + _SHIP_DARK),
    side_frame=SHIP_SIDE, side_style=STYLE_UL_SIDE_CONTACT, top_frame=SHIP_TOP, looks=(1,),
    rule=(_OWNER + "It must not look like any real warship (no " + _SHIP_MAKERS + " corvette, patrol ship or frigate); it is not a fast attack boat and "
          "not a frigate; its hull, bow, superstructure, mast, funnel, gun and launcher are this game's own design, exactly as described here, with "
          "no hull number, no flag and no national markings."),
    gens=["Generation 1 of 3, the oldest, a standard Cold War era coastal corvette: ", "Generation 2 of 3, a clearly newer design: ",
          "Generation 3 of 3, the newest, a near-future stealth corvette: "])

# ---- Destroyer (key dest; look 1 only)
unit_def('dest', 'destroyer (a medium warship, bigger than a frigate and smaller than a cruiser)', 'ship', 'warship',
    "steaming at moderate speed, a white bow wave at its stem and a long white wake behind it",
    {'nato': ("Family look (US/NATO): a long, sleek, flat-sided warship with a sharply raked, flared bow, crisp angular deckhouses built of flat "
              "plates, one gun forward, missile launchers forward and amidships, and a helicopter hangar and deck at the stern.",
              ["a long, slender hull about nine times as long as it is wide, with a high, sharply raked, flared bow and a flush deck from bow to "
               "stern. From bow to stern, in this order: ONE single-barrel gun in a flat-sided, angular turret on the foredeck; ONE low, flat, square "
               "block of vertical missile hatches (four rows of four square hatches, flush with the deck) in front of the bridge; the superstructure in "
               "TWO separate tall, flat-sided blocks with a stretch of open deck between them: the FORWARD block carries the bridge (a wide band of "
               "square windows across its flat front) and on its roof ONE tall, dark, single round pole mast, raked slightly back, with two crossbars "
               "and a flat rectangular radar at its top; on the open deck between the blocks, two quadruple box missile launchers angled out to the "
               "sides; the AFTER block carries TWO square, flat-topped funnels side by side across the ship (one on the left and one on the right, not "
               "one behind the other) with a second, shorter dark pole mast between them, and ends in a square helicopter hangar; a flat helicopter "
               "deck at the stern."]),
     'east': ("Family look (Eastern): a long, heavily armed warship with a high, flared bow, a tall, crowded superstructure of launchers, guns and "
              "radars, and an enclosed tower mast.",
              ["a long hull about eight and a half times as long as it is wide, with a high, strongly flared bow and a long raised forecastle that "
               "steps down to a lower after deck at the hangar. From bow to stern, in this order: ONE twin-barrel gun in a broad, round-fronted turret "
               "on the forecastle; ONE raised deckhouse behind it with eight round missile hatches on its flat top in two rows of four; ONE tall, "
               "stepped bridge block with a rounded front of small square windows; on top of it ONE thick, dark, enclosed tower mast shaped like a "
               "tapering four-sided pyramid with flat sides, carrying a big flat rectangular radar antenna; TWO short, round, raked funnels one "
               "behind the other in the middle of the ship, with two small round dome radars on short pedestals between them; ONE triple torpedo "
               "tube mount on each deck side between the funnels; ONE big, boxy helicopter hangar behind the second funnel; a short, low flight deck "
               "at the stern behind the hangar; NO gun at the stern."]),
     'china': ("Family look (China, its own lines): a long, sleek warship with a sharply raked clipper bow, a long forecastle, a smooth angular "
               "superstructure with neat edges, and a large hangar and helicopter deck.",
               ["a long, slim hull about nine and a half times as long as it is wide, with a sharply raked clipper bow whose stem curves forward at "
                "the top and a flush deck that rises gently toward the bow. From bow to stern, in this order: ONE single-barrel gun in a rounded "
                "turret on the long forecastle; ONE anti-submarine rocket launcher, a low square box of two rows of six short tubes, in front of the "
                "bridge; ONE long, angular superstructure that steps up in three levels from the bridge to a tall central tower, its bridge front "
                "slanted back with a band of rectangular windows; on the tower ONE tall, slim, dark tripod mast (three thin legs) with a flat "
                "rectangular radar and a round dish radar on two platforms; between the mast and the funnel, two pairs of box-shaped missile "
                "launchers, each pair side by side and pointing out to the sides; ONE wide, low funnel with sloping flat sides, set well aft; ONE "
                "hangar joined to the back of the funnel; a flat helicopter deck at the stern."]),
     'europe': ("Family look (Europe): a long, sleek, graceful warship with clean, sloped hull sides, a smoothly rounded superstructure, one tall "
                "closed mast and a rounded gun turret.",
                ["a long, narrow hull about nine times as long as it is wide, with a gently raked, flared bow and a smooth sheer line that sweeps "
                 "down from a high bow to a lower stern. From bow to stern, in this order: ONE single-barrel gun in a smooth, rounded, dome-shaped "
                 "turret on the foredeck; ONE eight-cell box missile launcher (a squat square box of two rows of four square cells) on a raised, "
                 "rounded platform in front of the bridge; ONE long, smooth superstructure with rounded corners and sloping sides from the bridge to "
                 "the hangar, its bridge front gently curved with a wraparound band of dark windows; on it, just behind the bridge, ONE tall, slim, "
                 "dark, closed mast shaped like a smooth tapering cone, with a flat rotating radar on its top; TWO slim, rounded, streamlined "
                 "funnels one behind the other in the middle of the ship, each raked back; two small six-barrel close-in gun mounts on the hangar "
                 "roof, one on each side; ONE rounded hangar; a flat helicopter deck at the stern."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical warship with a simple "
                "superstructure and bolt-on launchers and guns that look fitted by the buyer.",
                ["a long, plain hull about nine times as long as it is wide, with a straight, plain raked stem, a gently curved sheer and a row of "
                 "small round portholes along the hull side. From bow to stern, in this order: ONE single-barrel gun in a plain, flat-sided, "
                 "box-shaped turret on the foredeck; ONE raised platform in front of the bridge with four bolted-on box missile launchers, two on each "
                 "side, angled out; ONE plain, square, three-deck bridge block of flat plates with square windows and open bridge wings; on it ONE "
                 "plain, dark, four-legged lattice mast of medium height with a flat radar on top; ONE big, plain, upright oval funnel with a darker "
                 "grey cap in the middle of the ship; ONE triple torpedo tube mount on each deck side beside the funnel; ONE plain square deckhouse aft "
                 "with a second short dark pole mast; ONE plain single-barrel gun in a box-shaped turret on the after deck, facing backward; a small "
                 "flat helicopter pad at the very stern with NO hangar."])},
    paint=_SHIP_PAINT,
    frame_note=("Its long, slender hull (its length to width exactly as described), its bow, its guns, its missile launchers, its deckhouses, masts "
                "and funnels in the order described, and its hangar and helicopter deck are the same in every view. It is a medium warship: clearly "
                "bigger and more heavily equipped than a frigate and smaller and simpler than a cruiser. " + _SHIP_DARK),
    side_frame=SHIP_SIDE, side_style=STYLE_UL_SIDE_CONTACT, top_frame=SHIP_TOP, looks=(1,),
    rule=(_OWNER + "It must not look like any real warship (no " + _SHIP_MAKERS + " destroyer, frigate or cruiser); it is not a cruiser and not a "
          "frigate; its hull, bow, deckhouses, masts, funnels, guns and launchers are this game's own design, exactly as described here, with no hull "
          "number, no flag and no national markings."),
    gens=["Generation 1 of 3, the oldest, a standard Cold War era destroyer: ", "Generation 2 of 3, a clearly newer, guided-missile destroyer: ",
          "Generation 3 of 3, the newest, a near-future stealth destroyer: "])

# ---- Ballistic Missile Submarine (key ssbn; look 1 only)
unit_def('ssbn', 'ballistic missile submarine (a long submarine with a row of missile hatches behind the sail)', 'sub', 'submarine',
    "running on the surface at moderate speed, a white bow wave at its bow and a long, churned white wake behind it, the sail rising near the front "
    "of the hull and the long missile deck behind it just above the water, all its missile hatches closed",
    {'nato': ("Family look (US/NATO): a very long, smooth, black submarine with a round bow, a long, straight, parallel-sided middle body, a tall "
              "sail set well forward and a long, flat missile deck behind it.",
              ["a very long, round-section hull about thirteen times as long as it is wide, with a smooth, blunt, rounded bow and a long, gently "
               "tapering stern; ONE tall, narrow sail with flat, upright sides, a rounded front edge and a straight back edge, set about a quarter of "
               "the way back from the bow, with NO planes on the sail; TWO small, square-tipped hydroplanes low on the hull sides close to the bow; "
               "behind the sail, a long, flat, level missile deck, only slightly raised above the round hull and blending smoothly into it at both "
               "ends, carrying SIXTEEN round, flush missile hatches in two straight rows of eight side by side, all closed; a few small flush access "
               "hatches near the stern; a cruciform tail of four short, swept fins with square tips and no end plates; ONE large propeller with "
               "seven curved blades, no shroud."]),
     'east': ("Family look (Eastern): a very long, thick, heavy-built submarine with a blunt, very rounded bow, a big rounded sail set well "
              "forward and a long, low, flat-topped missile casing behind it.",
              ["a very long, thick hull about twelve times as long as it is wide, with a blunt, almost round bow and a short, steeply tapering "
               "stern; ONE big, long, low sail with smoothly rounded front and back ends and a flat top, set about a quarter of the way back from the "
               "bow, with ONE pair of short planes on its sides near its front; behind the sail, a long, low, flat-topped missile casing with "
               "straight, upright sides, only about a quarter as high as the hull (NOT a tall hump), running two thirds of the way to the stern and "
               "sloping down into the hull at its rear end, carrying TWELVE square missile hatch covers in two straight rows of six side by side, all "
               "closed; a row of small round flood holes along the lower hull side; a cruciform tail of four tall, square-edged fins, the lower fin "
               "as tall as the upper one; ONE large propeller with five broad blades, no shroud."]),
     'china': ("Family look (China, its own lines): a very long, slender, smooth submarine with a pointed rounded bow, a low, streamlined sail "
               "set well forward and a clean missile deck behind it.",
               ["a very long, slender hull about thirteen and a half times as long as it is wide, with a pointed, rounded bow and a long, finely "
                "tapered stern; ONE low, long, streamlined sail with a rounded front edge that slopes back and a rounded top, set about a quarter of "
                "the way back from the bow, with ONE pair of short planes on its sides and a smooth fillet where it meets the hull; behind the sail, "
                "a long missile deck flush with the top of the hull (no raised casing, no hump), carrying TEN round missile hatches in two straight "
                "rows of five side by side, all closed, the rows ending well ahead of the tail; a cruciform tail of four short fins with rounded "
                "tips; ONE propeller with seven curved blades, no shroud."]),
     'europe': ("Family look (Europe): a very long, sleek, rounded submarine with a smooth, polished, rubber-tiled finish, a small, streamlined "
                "sail set well forward and a clean, flush missile deck behind it.",
                ["a very long, smooth, round hull about twelve and a half times as long as it is wide, with a smoothly rounded bow and a long, "
                 "smoothly tapered stern; ONE short, smooth sail shaped like a teardrop seen from above, with a rounded front and a back edge that "
                 "slopes down into the hull, set about a quarter of the way back from the bow, with NO planes on the sail; TWO small hydroplanes HIGH "
                 "on the hull sides just ahead of the sail; behind the sail, a long missile deck flush with the smooth hull, carrying FOURTEEN round "
                 "missile hatches in two straight rows of seven side by side, all closed; an X-shaped tail of four short fins with square tips, set "
                 "diagonally (not up-down and left-right); ONE large propeller with seven curved blades, no shroud."]),
     'export': ("Family look (Export, a mix of widely exported older-pattern designs): a plain, rugged, practical submarine, a simpler hull with "
                "visible deck hatches and bolt-on fittings.",
                ["a long, plain hull about eleven times as long as it is wide (the shortest of the missile submarines, but still much longer than "
                 "an attack submarine), with a plain rounded bow and a short, tapered stern; ONE tall, plain, upright sail with flat sides, a square "
                 "front and a flat top, set about a quarter of the way back from the bow, with ONE pair of plain square planes on its sides; behind "
                 "the sail, a raised, flat-topped missile casing with straight sides and rows of small bolted access panels, sloping down into the "
                 "hull at both ends, carrying EIGHT large round missile hatches in two straight rows of four side by side, all closed; a flat deck "
                 "casing with a few small square hatches ahead of the sail; a cruciform tail of four plain fins with square tips; ONE five-bladed "
                 "propeller, no shroud."])},
    paint={g: UL_PAINT['sub'][g] + ", the missile hatches the same colour as the deck" for g in UNIT_GROUPS},
    frame_note=("Its very long hull (its length to width exactly as described, much longer and slimmer than an attack submarine), its sail set well "
                "forward, its missile hatches (exactly the number written here, in two straight rows side by side on the deck behind the sail, all "
                "closed), its planes, its tail and its propeller are exactly as described and the same in every view; the masts are lowered. The "
                "fin tips, planes and propeller blades are dark like the hull: no pale or white tips or edges. " + _NO_MARKS),
    side_frame=UNIQUE_SUB_SIDE, side_style=STYLE_UL_SIDE_CONTACT, top_frame=SUB_TOP, looks=(1,),
    rule=(_OWNER + "It must not look like any real submarine (no Electric Boat, General Dynamics, Newport News, Huntington Ingalls, Vickers, BAE Systems, "
          "Naval Group, DCN, Sevmash, Rubin, Malakhit, Bohai, Huludao, Mazagon, Kockums or TKMS submarine); it is not an attack submarine: its sail "
          "is set well forward and a long row of missile hatches lies behind it; it has no tall hump behind the sail and not two hulls side by side; "
          "its hull, bow, sail, planes, hatches, tail and propeller are this game's own design, exactly as described here, with no hull number, no "
          "flag and no national markings."),
    gens=["Generation 1 of 3, the oldest, a standard Cold War era ballistic missile submarine: ", "Generation 2 of 3, a clearly newer design: ",
          "Generation 3 of 3, the newest, a near-future design: "])
NEW_SHIPS = ('corv', 'dest', 'ssbn')
assert all(UD[k]['looks'] == (1,) and len([n for n in UNIT_LOOKS if UNIT_LOOKS[n].get('unit_key') == k]) == 15 for k in NEW_SHIPS)
assert all("LOWER RIGHT" in UD[k]['side'] and "contact shadow" in UD[k]['side'] and "no dark halo" in UD[k]['top'] for k in NEW_SHIPS)
assert "thin dark waterline stripe" in SHIP_SIDE and "no sea slab" in SHIP_SIDE and "soft shadow" not in SHIP_SIDE


# ---- END OF THE UNIT DEFINITIONS (new units are added above this line)

PRINT_ONLY = False   # --print / --dry-run: prompts are built without needing the earlier pictures, and nothing is sent
REVIEW = False       # --review: the Gemini check after each picture
REF_USED = {}        # name: the reference picture files its request attached (for the check)

# ---- TRIPO CONCEPTS (Step 1c, 2026-12-09; owner's rule 12:32: "Every new unit gets a Gemini concept picture first, in its doctrine's style.
# I OK it. Then Tripo makes the 3D model from it."). Two options each, Europe look 1, the unit-art side view on plain grey, for the owner to pick:
#   tc-inf-europe-a / -b: the Europe rifleman again, same kit, posed so the rifle is held AWAY from the body (owner answer 2: "Remake the soldier
#     from a picture with the rifle held away from his body"), so Tripo's rig cannot bend the rifle with the arm. a: low ready; b: A-pose, rifle in one hand.
#   tc-apc-europe-a / -b: the infantry transport (owner: "the 3 soldiers ride in it while moving, get out when stopped or fighting, and the vehicle
#     stays parked behind them"): a: four-wheeled, b: six-wheeled armoured personnel carrier.
_TC_SOL_PREFIX = ("The first two attached pictures are two buildings from the same game. They are style references only: copy their rendering style, "
    "materials, colours, soft studio light from the upper left, level of detail and finish, and their plain flat light grey background; do NOT copy "
    "anything in them. The third attached picture is this game's Europe motorized infantry rifleman. Draw the SAME soldier: the same helmet, uniform, "
    "grey-green and brown splinter camouflage, webbing, pouches, canteens, pack, boots and the same rifle with its bipod, at the same size, camera angle, "
    "lighting and plain grey background. Change ONLY his pose, as described below.")
_TC_SOL_FRAME = ("A single motorized infantry rifleman, seen from a front three-quarter side view from slightly above (about 30 degrees down), turned toward the "
    "lower right of the picture so that the viewer sees his front and one side. The whole soldier, from the boots to the top of the helmet and the whole rifle, "
    "is centred and fills about 85 percent of the picture's height, inside the frame with a margin all round. Only this one soldier: no other person, no "
    "vehicle, no ground, only a faint, tight soft shadow under the boots. ")
_TC_SOL_TAIL = (" The rifle is one clean, straight, rigid piece and is clearly separate from his body: plain background is visible between the rifle and his "
    "chest, belly and legs along its whole length; it touches him only where his hands grip it. No rifle sling crosses his body. His arms do not touch his "
    "torso: a little plain background shows between each upper arm and his sides. Plain unmarked kit, no text, numbers, flags or badges of any kind.")
_TC_APC_PREFIX = ("The first two attached pictures are two buildings from the same game. They are style references only: copy their rendering style, "
    "materials, colours, soft studio light from the upper left, level of detail and finish, and their plain flat light grey background; do NOT copy "
    "anything in them. The third attached picture is this game's Europe main battle tank, generation 1. Use it only as the reference for the camera "
    "angle, the size in the frame, the lighting, the rendering style, the dark grey-green paint and the Europe family look (sleek, low, smoothly sloped "
    "shapes, a clean silhouette). Do NOT copy the tank: draw the new vehicle described below.")
_TC_APC_FRAME = UL_CLS['gnd']['side'].format(u='armoured personnel carrier') + " "
_TC_APC_TAIL = (" It carries a squad of infantry inside, so it has a rear door and roof hatches, all shut; no people are visible. Paint: dark grey-green, "
    "plain and even. Generation 1 of 3, the oldest, a Cold War era design of the same age and finish as the attached tank. Original generic design made "
    "for this game: it must not be a line-for-line copy of any real armoured vehicle; only the family look described here. Plain unmarked paint, no text, "
    "numbers, flags, stars, roundels or markings of any kind. One rigid vehicle: no open doors, no loose parts, no antenna wires sticking far out.")
for _k, _pose in (('a', "His pose: he stands upright, feet a little apart, holding the rifle in both hands at the low ready, the rifle angled forward and down in "
                        "front of his hips, both arms reaching forward and away from his body so the rifle is held well out in front of him, about a forearm's "
                        "length from his belly and thighs, its muzzle pointing to the ground ahead of his feet."),
                  ('b', "His pose: he stands upright in a relaxed A-pose, feet about shoulder-width apart, both arms hanging out and down at about 35 degrees from "
                        "his body. His right hand holds the rifle by its grip, the rifle level and pointing forward, held out to the side clear of his right leg; "
                        "his left hand is open and empty, held away from his thigh.")):
    UNIT_LOOKS[f'tc-inf-europe-{_k}'] = {'unit': 'motorized infantry rifleman', 'unit_key': 'inf', 'cls': 'man', 'kind': 'side', 'group': 'europe', 'look': 1,
        'fresh': False, 'aspect': '1:1', 'prefix': _TC_SOL_PREFIX, 'subject': _TC_SOL_FRAME + _pose + _TC_SOL_TAIL, 'style': STYLE_V2_SIDE,
        'refs': UNIT_ANCHORS + ['ul-inf-europe-1-side']}
for _k, _body in (('a', "The vehicle: a compact four-wheeled armoured personnel carrier, a sleek, smoothly sloped armoured body with a long sloping nose plate and "
                        "angled sides, two big off-road wheels per side under neat wheel arches, a small round cupola with a short machine gun on the roof, a few "
                        "vision blocks, a spare wheel on the rear, a low and clean silhouette."),
                  ('b', "The vehicle: a six-wheeled armoured personnel carrier, a long, low, smoothly sloped hull with a sharp wedge-shaped nose, three large evenly "
                        "spaced off-road wheels per side, a small one-man rounded roof turret with a short machine gun set just behind the driver, stowage boxes "
                        "along the upper sides, a large rear door, a low and clean silhouette.")):
    UNIT_LOOKS[f'tc-apc-europe-{_k}'] = {'unit': 'armoured personnel carrier', 'unit_key': 'apc', 'cls': 'gnd', 'kind': 'side', 'group': 'europe', 'look': 1,
        'fresh': False, 'aspect': '1:1', 'prefix': _TC_APC_PREFIX, 'subject': _TC_APC_FRAME + _body + _TC_APC_TAIL, 'style': STYLE_V2_SIDE,
        'refs': UNIT_ANCHORS + ['ul-tank-europe-1-side']}

# (first try, 2026-12-09 21:00: with the old rifleman attached, Gemini kept his pose (a: a copy; b: the rifle still across his chest). The retry,
# made only after the owner's OK: the same kit described in words, NO soldier picture attached (only the two style buildings), so the pose is new)
_TC_SOL_PREFIX2 = ("The attached pictures are two buildings from the same game. They are style references only: copy their rendering style, materials, "
    "colours, soft studio light from the upper left, level of detail and finish, and their plain flat light grey background. Do NOT copy anything in them: "
    "no buildings, vehicles or ground in the new picture.")
_TC_SOL_KIT = (" The soldier (Europe, generation 1, Cold War era kit): a practical, slim rifleman in a rounded steel-style helmet, a uniform in a grey-green "
    "and brown splinter camouflage, a simple webbing harness with ammunition pouches and two canteens, a canvas pack on his back, boots with gaiters, and a "
    "plain rifle with a dark plastic-look stock and a folded bipod under the barrel.")
for _k, _pose in (('c', "His pose: he stands upright facing the lower right, feet a little apart. He holds the rifle in both hands, level and pointing straight "
                        "ahead, with both arms stretched forward so the rifle is held out at arm's length in front of his belly, well away from his body: "
                        "a wide gap of plain background shows between the rifle and his chest, belly and legs. Elbows slightly away from his sides."),
                  ('d', "His pose: a neutral A-pose for a 3D model: he stands upright facing the lower right, feet about shoulder-width apart, both arms "
                        "straight and held out from his body at about 40 degrees, palms toward his legs. His right hand grips the rifle by its pistol grip, "
                        "the rifle level and pointing forward, held out to the side so it is clear of his right leg and hip; his left hand is empty and open.")):
    UNIT_LOOKS[f'tc-inf-europe-{_k}'] = {'unit': 'motorized infantry rifleman', 'unit_key': 'inf', 'cls': 'man', 'kind': 'side', 'group': 'europe', 'look': 1,
        'fresh': True, 'aspect': '1:1', 'prefix': _TC_SOL_PREFIX2, 'subject': _TC_SOL_FRAME + _TC_SOL_KIT + ' ' + _pose + _TC_SOL_TAIL, 'style': STYLE_V2_SIDE,
        'refs': list(UNIT_ANCHORS)}

# ---- ROSTER CONCEPTS (Step 1c, owner 2026-12-09 22:25: "You may make the roster's concept pictures (about $1) and show me the sheets";
# "Transport: B, the 6-wheel one"; "Every doctrine keeps its own tank shape ... If a doctrine has no tank picture of its own, make a Gemini concept
# first"). One picture each, look 1 (generation 1), the unit-art side view on plain grey, each doctrine's own tank-1 side view attached as its style,
# paint and family reference:
#   tc-apc-<doctrine>-b: the six-wheeled troop carrier (Europe's is tc-apc-europe-b, picked), in the other four doctrines' family looks
#   tc-maa-<doctrine>:   the Mobile Anti-Air Gun (no approved picture yet), all five doctrines
_TC_DOC_PREFIX = ("The first two attached pictures are two buildings from the same game. They are style references only: copy their rendering style, "
    "materials, colours, soft studio light from the upper left, level of detail and finish, and their plain flat light grey background; do NOT copy "
    "anything in them. The third attached picture is this game's {doc} main battle tank, generation 1. Use it only as the reference for the camera angle, "
    "the size in the frame, the lighting, the rendering style, the paint colour and the {doc} family look. Do NOT copy the tank: draw the new vehicle "
    "described below.")
_TC_DOC_NAME = {'nato': 'US/NATO', 'east': 'Eastern', 'china': 'Chinese', 'europe': 'European', 'export': 'Export'}
_TC_GEN1 = (" Generation 1 of 3, the oldest, a Cold War era design of the same age and finish as the attached tank. Original generic design made for this "
    "game: it must not be a line-for-line copy of any real {kind}; only the family look described here. Plain unmarked paint, no text, numbers, flags, "
    "stars, roundels or markings of any kind. One rigid vehicle: no open doors, no loose parts, no crew visible.")
_TC_APC_B = {
    'nato': "The vehicle: a six-wheeled armoured personnel carrier in the US/NATO family look: a tall, boxy, slab-sided hull of flat armour plates with sharp edges, a flat sloped nose plate, three large evenly spaced off-road wheels per side, a small remote machine-gun mount on the roof, bolt-on stowage boxes, a large rear ramp door. Paint: matte sand-tan.",
    'east': "The vehicle: a six-wheeled armoured personnel carrier in the Eastern family look: a long, low, boat-shaped hull with sharply sloped sides and a pointed nose, three large evenly spaced off-road wheels per side, a small conical one-man turret with a short machine gun, smoke-grenade tubes, two small side doors between the wheels and a rear door. Paint: dark olive-green.",
    'china': "The vehicle: a six-wheeled armoured personnel carrier in the Chinese family look: a clean, smooth, boxy hull with a long sharply sloped front plate, three large evenly spaced off-road wheels per side, a small low rounded turret with a short machine gun set behind the driver, tidy flush hatches, a large rear door. Paint: plain mid-green.",
    'export': "The vehicle: a six-wheeled armoured personnel carrier in the Export family look (a widely exported older-pattern design): a practical boxy hull with a sloped nose, bolt-on extra armour plates and stowage racks, three large evenly spaced off-road wheels per side, an open-topped machine-gun mount with a small shield on the roof, a large rear door. Paint: faded ochre-sand with a few patches of darker touch-up paint."}
_TC_MAA = {
    'nato': "The vehicle: a mobile anti-aircraft gun in the US/NATO family look: a wide tracked hull of flat armour plates, a tall, boxy, slab-sided turret carrying two rapid-fire cannons, one on each side of the turret, and a flat rectangular search radar on a short mast on the turret roof. Paint: matte sand-tan.",
    'east': "The vehicle: a mobile anti-aircraft gun in the Eastern family look: a low, compact tracked hull, a wide flat turret carrying four short rapid-fire cannons side by side at the front, and a round dish radar folded on a frame at the rear of the turret. Paint: dark olive-green.",
    'china': "The vehicle: a mobile anti-aircraft gun in the Chinese family look: a clean, smooth tracked hull with a long sloped front plate, a rounded angular turret carrying two rapid-fire cannons side by side, and a flat-panel search radar on a short mast on the turret roof. Paint: plain mid-green.",
    'europe': "The vehicle: a mobile anti-aircraft gun in the European family look: a long, low, smoothly sloped tracked hull, a sleek rounded turret carrying two long rapid-fire cannons, one on each side of the turret, and a rounded search radar dish on a short mast behind them. Paint: dark grey-green.",
    'export': "The vehicle: a mobile anti-aircraft gun in the Export family look (a widely exported older-pattern design): a six-wheeled military truck with an armoured cab, and on its open cargo bed a turntable mount carrying two rapid-fire cannons behind a small gun shield, ammunition boxes beside it. Paint: faded ochre-sand with a few patches of darker touch-up paint."}
for _g, _body in _TC_APC_B.items():
    UNIT_LOOKS[f'tc-apc-{_g}-b'] = {'unit': 'armoured personnel carrier', 'unit_key': 'apc', 'cls': 'gnd', 'kind': 'side', 'group': _g, 'look': 1, 'fresh': False,
        'aspect': '1:1', 'prefix': _TC_DOC_PREFIX.format(doc=_TC_DOC_NAME[_g]), 'subject': UL_CLS['gnd']['side'].format(u='armoured personnel carrier') + ' ' + _body
        + ' It carries a squad of infantry inside; its doors and hatches are shut.' + _TC_GEN1.format(kind='armoured vehicle'), 'style': STYLE_V2_SIDE,
        'refs': UNIT_ANCHORS + [f'ul-tank-{_g}-1-side']}
for _g, _body in _TC_MAA.items():
    UNIT_LOOKS[f'tc-maa-{_g}'] = {'unit': 'mobile anti-aircraft gun', 'unit_key': 'maa', 'cls': 'gnd', 'kind': 'side', 'group': _g, 'look': 1, 'fresh': False,
        'aspect': '1:1', 'prefix': _TC_DOC_PREFIX.format(doc=_TC_DOC_NAME[_g]), 'subject': UL_CLS['gnd']['side'].format(u='mobile anti-aircraft gun') + ' ' + _body
        + _TC_GEN1.format(kind='anti-aircraft vehicle'), 'style': STYLE_V2_SIDE, 'refs': UNIT_ANCHORS + [f'ul-tank-{_g}-1-side']}

# (redos, owner 2026-12-09 23:45: "China's transport: make it clearly different from East's, not the same vehicle in another green"; "NATO's transport:
# no open rear door"; "NATO's and Europe's Mobile Anti-Air Guns: they read as tanks. Make them clearly anti-air guns.")
_TC_APC_B2 = {
    'china': "The vehicle: a six-wheeled armoured personnel carrier in the Chinese family look, clearly NOT a low boat-shaped carrier: a tall, slab-sided body with a high flat roof that runs straight back to a vertical rear, a short, steep wedge nose with three small square vision windows for the driver and commander set high at the front, the first pair of wheels well forward and the other two pairs close together at the rear with a clear gap in between, NO turret: a small flat-topped remote machine-gun station on the rear of the roof, flush square side hatches, a big square rear door. Paint: plain mid-green.",
    'nato': "The vehicle: a six-wheeled armoured personnel carrier in the US/NATO family look: a tall, boxy, slab-sided hull of flat armour plates with sharp edges, a flat sloped nose plate, three large evenly spaced off-road wheels per side, a small remote machine-gun mount on the roof, bolt-on stowage boxes, a rear ramp door that is FULLY CLOSED, flush with the rear of the hull. Paint: matte sand-tan."}
_TC_MAA2_FRAME = (" It must read at once as an ANTI-AIRCRAFT gun, never as a tank: there is NO long main gun. The guns are short, thick automatic cannons "
    "with ammunition feed boxes, mounted HIGH on the outside of the turret and raised to point up at the sky at about 35 degrees. The vehicle's front "
    "faces the lower right of the picture.")
_TC_MAA2 = {
    'nato': "The vehicle: a mobile anti-aircraft gun in the US/NATO family look: a wide tracked hull of flat armour plates, a tall, boxy, slab-sided turret like an armoured box, with one short, thick rapid-fire cannon on the outside of each side of the turret (two in all), both raised toward the sky, a large flat rectangular search radar standing upright on a mast on the turret roof, and a small round tracking radar on the turret front between the cannons. Paint: matte sand-tan.",
    'europe': "The vehicle: a mobile anti-aircraft gun in the European family look: a long, low, smoothly sloped tracked hull, a tall rounded turret with one short, thick rapid-fire cannon on the outside of each side of the turret (two in all), both raised toward the sky, a large dish search radar on a mast at the back of the turret roof, and a small round tracking radar on the turret front between the cannons. Paint: dark grey-green."}
for _g, _body in _TC_APC_B2.items():
    UNIT_LOOKS[f'tc-apc-{_g}-b2'] = {**UNIT_LOOKS[f'tc-apc-{_g}-b'], 'subject': UL_CLS['gnd']['side'].format(u='armoured personnel carrier') + ' ' + _body
        + ' It carries a squad of infantry inside; every door, ramp and hatch is shut.' + _TC_GEN1.format(kind='armoured vehicle')}
for _g, _body in _TC_MAA2.items():
    UNIT_LOOKS[f'tc-maa-{_g}-2'] = {**UNIT_LOOKS[f'tc-maa-{_g}'], 'subject': UL_CLS['gnd']['side'].format(u='mobile anti-aircraft gun') + ' ' + _body + _TC_MAA2_FRAME
        + _TC_GEN1.format(kind='anti-aircraft vehicle')}

# ---- THE FOUR SOLDIERS' POSE PICTURES (Step 1c, owner 2026-12-10 05:55: "The 4 soldier pose pictures (about $0.40, 2 options each, weapon held
# clear of the body like soldier C): yes. Show me."). Made like soldier C: the kit in words, taken from each soldier's own picture (Special Forces,
# Paratroopers and Marines from the Europe look 1 pictures on unit-art-3; Contract Riflemen from ul-mrif-merc-1 on master), NO soldier picture
# attached (an attached soldier's pose gets copied), only the two style buildings. One figure each (the model is recoloured per doctrine).
#   tc-<k>-a: the weapon held level at arm's length in front of him (soldier C's pose, the one the owner picked)
#   tc-<k>-b: the low ready, arms forward, the weapon angled down well out in front of his hips
_TC_SOLX_FRAME = ("A single {u}, seen from a front three-quarter side view from slightly above (about 30 degrees down), turned toward the lower right of the "
    "picture so that the viewer sees his front and one side. The whole soldier, from the boots to the top of his head and the whole weapon, is centred and "
    "fills about 85 percent of the picture's height, inside the frame with a margin all round. Only this one soldier: no other person, no vehicle, no "
    "ground, only a faint, tight soft shadow under the boots. ")
_TC_SOLX_KIT = {
    'spec': ('special forces soldier', "The soldier (Europe special forces, generation 1, Cold War era kit): a lean, fit commando in a dark, almost black "
             "beret, a camouflage smock and trousers in a grey-green and brown splinter pattern, a chest rig with several magazine pouches, a compact "
             "backpack with a short radio antenna, boots, and a compact carbine with a long, thick suppressor on its barrel."),
    'para': ('paratrooper', "The soldier (Europe paratrooper, generation 1, Cold War era kit): a rounded steel-style helmet covered with a camouflage "
             "net, a uniform in a grey-green and brown splinter camouflage, parachute harness straps over his chest and shoulders, a webbing belt with "
             "ammunition pouches, a pack with a rolled bedroll strapped on top, jump boots, and a compact carbine with a folding metal stock."),
    'mar': ('marine', "The soldier (Europe marine, generation 1, Cold War era kit): a rounded steel-style helmet covered with a camouflage net, a "
            "hooded smock and trousers in a grey-green and brown splinter camouflage, a padded olive load-bearing vest with pouches on the chest, a "
            "large rucksack on his back, boots with gaiters, and a plain rifle with a dark stock."),
    'mrif': ('armed private military contractor', "The soldier (a contract rifleman, a modern private military contractor, the same for every "
             "nation): a light tan ballistic helmet with ear protectors, sunglasses, a short beard, a tan plate carrier with a few pouches over a plain "
             "grey long-sleeved shirt, plain tan trousers with knee pads, a small assault pack, and a compact modern carbine of this game's own design "
             "with a short optic sight on top.")}
_TC_SOLX_POSE = {
    'a': "His pose: he stands upright facing the lower right, feet a little apart. He holds the weapon in both hands, level and pointing straight ahead, "
         "with both arms stretched forward so the weapon is held out at arm's length in front of his belly, well away from his body: a wide gap of plain "
         "background shows between the weapon and his chest, belly and legs. Elbows slightly away from his sides.",
    'b': "His pose: he stands upright facing the lower right, feet a little apart, holding the weapon in both hands at the low ready: both arms reach "
         "forward and away from his body, the weapon angled forward and down well out in front of his hips, about a forearm's length from his belly "
         "and thighs, its muzzle pointing at the ground ahead of his feet. Elbows slightly away from his sides."}
_TC_SOLX_TAIL = (" The weapon is one clean, straight, rigid piece and is clearly separate from his body: plain background is visible between the weapon "
    "and his chest, belly and legs along its whole length; it touches him only where his hands grip it. No sling crosses his body. His arms do not touch "
    "his torso: a little plain background shows between each upper arm and his sides. Plain unmarked kit, no text, numbers, flags or badges of any kind.")
for _s, (_u, _kit) in _TC_SOLX_KIT.items():
    for _k, _pose in _TC_SOLX_POSE.items():
        UNIT_LOOKS[f'tc-{_s}-{_k}'] = {'unit': _u, 'unit_key': 'inf', 'cls': 'man', 'kind': 'side', 'group': 'merc' if _s == 'mrif' else 'europe', 'look': 1,
            'fresh': True, 'aspect': '1:1', 'prefix': _TC_SOL_PREFIX2, 'subject': _TC_SOLX_FRAME.format(u=_u) + _kit + ' ' + _pose + _TC_SOLX_TAIL,
            'style': STYLE_V2_SIDE, 'refs': list(UNIT_ANCHORS)}

# ---- STEP 1c REDOS (owner 2026-12-10 16:48, part B3-B5). Each is a new picture beside the old one (the old pictures are kept: the owner picks old
# or new for each). The old picture is attached LAST, as the reference for the camera, size in the frame, light, paint and finish; the text says
# what changes. B3: "make new versions of all 39 red ones, with designs of our own, as you suggested under each row"; "The Europe AWACS: its radar
# dome floats out over the right wing. Put the dome on top of the body, centred, just behind the wings."; "Any picture with a drawn black outline:
# a new version in the same design, without the outline." B2: "Special Forces B and Paratroopers B have the drawn outlines. Redo those two in the
# same pose without the outlines." B5: "ROCKET ARTILLERY AND MOBILE SAM LOOK TOO ALIKE ... Option 1: change the SAMs (a radar dish and long round
# missiles pointing up, so they read as air defence). The rocket artillery stays. Option 2: change the rocket artillery instead. The SAMs stay."
#   rd-<type>-<doctrine>: a redo of a sheet picture (a new design, or the same design without outlines)
#   tc-<soldier>-b2: soldier pose B without the outlines
#   opt1-sam-<doctrine>, opt2-mlrs-<doctrine>: the two options of B5
_RD_PREFIX = ("The first two attached pictures are two buildings from the same game. They are style references only: copy their rendering style, "
    "materials, soft studio light from the upper left, level of detail and finish; do NOT copy anything in them. The LAST attached picture is this "
    "game's current picture of the {doc} {unit}, generation 1. Draw a NEW picture of the same unit that keeps the last picture's camera angle and "
    "direction, its size and place in the frame, its lighting, its rendering style, its paint colour and finish and its plain flat light grey "
    "background exactly. {what}")
_RD_NEW = ("Change the design as follows, and keep everything not named here: {change} The new design is this game's own: it must not look like "
    "{real}, nor closely like any other real {kind}; it keeps only the {doc} family look.")
_RD_SAME = "Change nothing in the design: {change}"
_RD_TAIL = (" No drawn outlines: no black or dark lines drawn around the shapes or their details; every edge comes only from the light and "
    "shading, as in the style references. Plain unmarked paint, no text, numbers, flags, stars, roundels or markings of any kind. Only this one "
    "unit, whole, nothing cut off.")
_RD_DOC = {'nato': 'US/NATO', 'east': 'Eastern', 'china': 'Chinese', 'europe': 'European', 'export': 'Export'}
_RD_ONLYCAB = "Keep the box body, the antennas, the chassis and the wheels exactly as they are; change only the truck's cab: "
_RD_RIFLE = ("Keep the soldier, his face, uniform, camouflage, kit, pose and hands exactly as they are; change only the weapon in his hands to a "
    "rifle of this game's own design: ")
RD = {   # name: (the old picture's UNIT_LOOKS name, the old file in assets/art-src, 'new' or 'same', the change, the real one it must not look like, the kind)
    'rd-apc-east': ('tc-apc-east-b', 'tc-apc-east-b.webp', 'new', "a hull of our own: flat, near-vertical slab sides, a short square nose with a flat, upright front plate and a small sloped glacis below it, a flat roof, three evenly spaced pairs of wheels, and a small turret with a short machine gun set off-centre toward the left rear of the roof. Still a six-wheeled armoured personnel carrier, every door and hatch shut.", 'a BTR armoured personnel carrier', 'armoured vehicle'),
    'rd-jam-nato': ('ul-jam-nato-1-side', 'ul-jam-nato-1-side.webp', 'new', "replace the tracked hull with a tracked hull of our own: longer and lower than now, with a sharply angled wedge front plate rising to a raised, stepped rear cabin that carries the jamming equipment, five road wheels per side with side skirts over their tops. Keep the antenna masts and the equipment boxes on the roof.", 'an M113 armoured personnel carrier', 'armoured vehicle'),
    'rd-jam-east': ('ul-jam-east-1-side', 'ul-jam-east-1-side.webp', 'new', _RD_ONLYCAB + "a flat-fronted forward-control cab of our own, sitting over the front wheels with no bonnet, a two-piece flat windscreen, a plain flat grille panel and square headlights set in the bumper.", 'a ZIL or Ural military truck', 'military truck'),
    'rd-jam-china': ('ul-jam-china-1-side', 'ul-jam-china-1-side.webp', 'new', _RD_ONLYCAB + "a smooth, angular cab of our own with a short sloped bonnet, a wide one-piece windscreen that wraps round the corners and a narrow horizontal grille band between slim headlights.", 'an Ural military truck', 'military truck'),
    'rd-jam-europe': ('ul-jam-europe-1-side', 'ul-jam-europe-1-side.webp', 'new', _RD_ONLYCAB + "a short-bonnet cab of our own: a low, gently sloped bonnet, a square cab with large side windows and a grille of horizontal slats between rectangular headlights.", 'an M35 military truck', 'military truck'),
    'rd-jam-export': ('ul-jam-export-1-side', 'ul-jam-export-1-side.webp', 'new', _RD_ONLYCAB + "a boxy cab of our own with a flat, square bonnet, a mesh grille guard over a plain grille, round headlights on the front wings and a small roof rack.", 'an Ural military truck', 'military truck'),
    'rd-bomb-nato': ('ul-bomb-nato-1-side', 'ul-bomb-nato-1-side.webp', 'new', "a big bomber of our own: a long, slim body, a swept wing set low on the body with four jet engines buried in the wing roots (two on each side, their intakes in the wing's front edge, no engine pods), a T-tail, and a solid pointed nose.", 'a B-52 bomber', 'bomber'),
    'rd-bomb-east': ('ul-bomb-east-1-side', 'ul-bomb-east-1-side.webp', 'new', "a big bomber of our own: a long, slim body, a long swept wing with no engines on it, two big jet engines mounted on the sides of the rear body under a tall T-tail, and a pointed nose with a small window for the bomb aimer.", 'a Tu-16 bomber', 'bomber'),
    'rd-bomb-china': ('ul-bomb-china-1-side', 'ul-bomb-china-1-side.webp', 'new', "a bomber of our own: a mid-set wing with a gentle sweep, two jet engines buried in the wing roots with long intakes in the wing's front edge, a single tall swept fin, and a solid pointed nose with a dark radar fairing under it.", 'an Il-28 or H-5 bomber', 'bomber'),
    'rd-bomb-europe': ('ul-bomb-europe-1-side', 'ul-bomb-europe-1-side.webp', 'new', "a slender delta-wing bomber of our own: a large delta wing, four jet engines side by side in one flat box under the middle of the wing, a tall swept fin and a long, sharply pointed nose.", 'a B-52 bomber', 'bomber'),
    'rd-bomb-export': ('ul-bomb-export-1-side', 'ul-bomb-export-1-side.webp', 'new', "a mid-size jet bomber of our own: a gently swept wing set on top of the body, two jet engines in pods on short pylons under that wing, a cross-shaped tail with the tailplane halfway up the fin, and a rounded solid nose with a small chin window.", 'an Il-28 bomber', 'bomber'),
    'rd-mpa-nato': ('ul-mpa-nato-1-side', 'ul-mpa-nato-1-side.webp', 'new', "a patrol plane of our own: a high wing on top of the body with two turboprop engines, a long, slim body with a bulged observation window on each side near the tail, a T-tail and a thin boom sticking out behind the tail.", 'a P-3 Orion patrol aircraft', 'patrol aircraft'),
    'rd-mpa-europe': ('ul-mpa-europe-1-side', 'ul-mpa-europe-1-side.webp', 'new', "a patrol plane of our own: a high wing with two turboprop engines, a deep, rounded body with a large radar bulge under the nose, and a twin-fin tail (an H-shaped tail with a fin at each end of the tailplane).", 'a P-3 Orion patrol aircraft', 'patrol aircraft'),
    'rd-mpa-east': ('ul-mpa-east-1-side', 'ul-mpa-east-1-side.webp', 'new', "a flying boat of our own: a deep, boat-shaped hull, a straight high wing on a short pylon above the hull carrying two turboprop engines, small floats under the wing tips, and a single tall fin with the tailplane at its top.", 'a PBM Mariner flying boat', 'flying boat'),
    'rd-mpa-china': ('ul-mpa-china-1-side', 'ul-mpa-china-1-side.webp', 'new', "a flying boat of our own: a long, slim hull, a slightly swept high wing with two jet engines in pods mounted ON TOP of the wing, clear of the spray, small wing-tip floats and a T-tail.", 'an SH-5 flying boat', 'flying boat'),
    'rd-mpa-export': ('ul-mpa-export-1-side', 'ul-mpa-export-1-side.webp', 'new', "an older-pattern amphibian of our own: a short, stubby boat hull with a stepped bottom, a wing carried on struts above the hull with two piston engines, small floats under the wing and a twin-fin tail.", 'a Short Sunderland flying boat', 'flying boat'),
    'rd-awacs-nato': ('ul-awacs-nato-1-side', 'ul-awacs-nato-1-side.webp', 'new', "a body of our own under the dome: a long, slim body with a low swept wing, two jet engines in pods under the wing and a T-tail. The round radar dome stands on two struts on top of the body, centred, just behind the wings.", 'an An-12 or C-130 transport', 'transport aircraft'),
    'rd-awacs-east': ('ul-awacs-east-1-side', 'ul-awacs-east-1-side.webp', 'new', "a body of our own under the dome: a high wing with two large turboprop engines, a raised flight deck, and a rear body that sweeps up into a single fin with the tailplane low on the body. The round radar dome stands on struts on top of the body, centred, just behind the wings.", 'an An-12 transport', 'transport aircraft'),
    'rd-awacs-china': ('ul-awacs-china-1-side', 'ul-awacs-china-1-side.webp', 'new', "a body of our own under the dome: a high wing with two jet engines in pods mounted on top of the wing next to the body, a short, broad nose and a T-tail. The round radar dome stands on struts on top of the body, centred, just behind the wings.", 'a C-130 transport', 'transport aircraft'),
    'rd-awacs-europe': ('ul-awacs-europe-1-side', 'ul-awacs-europe-1-side.webp', 'new', "a body of our own under the dome: a sleek mid-set wing with two turboprop engines, a slender pointed nose and a tall swept fin. The round radar dome sits ON TOP OF THE BODY, CENTRED over the body's middle line, just behind the wings, on two short struts; no part of the dome sticks out over either wing.", 'a C-130 transport', 'transport aircraft'),
    'rd-stealth-nato': ('ul-stealth-nato-1-side', 'ul-stealth-nato-1-side.webp', 'new', "a broad bomber wing of our own: a wide, smooth, blended wing-body, the outer wings swept back more steeply than the inner part, a short straight rear edge with two small V-shaped tail fins, the engine intakes set flush on top of the wing. No fighter canopy: the crew windows are two small flat panels set into the top of the body.", 'an F-117 or a B-2', 'stealth aircraft'),
    'rd-stealth-europe': ('ul-stealth-europe-1-side', 'ul-stealth-europe-1-side.webp', 'new', "a broad bomber wing of our own: a wide delta-shaped flying wing with a raised, smooth spine for the engines and a straight rear edge, no tail fins. No fighter canopy: the crew windows are two small flat panels set into the top of the spine. It must read as a big bomber, never as a fighter.", 'an F-117', 'stealth aircraft'),
    'rd-stealth-export': ('ul-stealth-export-1-side', 'ul-stealth-export-1-side.webp', 'new', "a broad bomber wing of our own: a wide, smooth, chunky flying wing with a gently curved front edge, a straight rear edge and two small fins leaning outward at the rear. No fighter canopy: the crew windows are two small flat panels set into the top of the body. It must read as a big bomber, never as a fighter.", 'an F-117', 'stealth aircraft'),
}
_RD_MAA_END = (" Keep the vehicle's hull, tracks or wheels and paint; replace the turret and radar with ones of our own. It must read at once as an "
    "anti-aircraft gun, never as a tank: no long main gun; short, thick automatic cannons raised to point up at the sky at about 35 degrees.")
for _g, _old, _real, _change in [
    ('nato', 'tc-maa-nato-2', 'a Gepard anti-aircraft tank', "a low, wide, angular turret of our own with a single central cradle carrying two short, thick cannons side by side close together on top of the turret, and a square, flat-panel search radar folded flat on a short arm at the turret rear."),
    ('east', 'tc-maa-east', 'a ZSU-57-2 or Shilka anti-aircraft vehicle', "a tall, narrow, box-shaped turret of our own set well back on the hull, with two short, thick cannons stacked one above the other on its right side, and a small upright oval radar on a mast on its left."),
    ('china', 'tc-maa-china', 'a Type 80 or Type 95 anti-aircraft vehicle', "a rounded, faceted turret of our own with one central cradle carrying two cannons side by side, a cylindrical drum-shaped search radar standing on top of the turret, and a small round tracking radar under the cannons."),
    ('europe', 'tc-maa-europe-2', 'an AMX-13 DCA anti-aircraft tank', "a sleek, low turret of our own shaped like a wedge, with one short, thick cannon in a pod on each side, both raised, and a wide, slim curved radar bar standing upright on a mast behind them."),
    ('export', 'tc-maa-export', 'a ZU-23-2 anti-aircraft gun on a truck', "replace the gun on the truck bed with a gun mount of our own: a round, armoured, open-topped tub with a single, short, thick twin-barrel cannon raised toward the sky above it, a sloped front shield and ammunition drums at its sides. Keep the truck and its armoured cab.")]:
    RD[f'rd-maa-{_g}'] = (_old, _old + '.webp', 'new', _change + _RD_MAA_END, _real, 'anti-aircraft vehicle')
_RD_RIFLES = {   # soldiers' card pictures: a rifle of the game's own design, per doctrine family
    'nato': "a compact carbine with a smooth, boxy one-piece body that runs from the stock to the front grip, a short straight magazine just in front of the trigger guard, a flat top with a small square sight, and a short barrel ending in a plain cylindrical muzzle cap.",
    'east': "a rifle with a long, slab-sided steel body, a wooden front grip, a short straight magazine set well forward of the pistol grip, a skeleton metal stock and a short slotted muzzle.",
    'china': "a short, compact rifle with its magazine behind the pistol grip (a bullpup), a smooth angular body, a carry rail on top and a short barrel with a plain muzzle.",
    'export': "a sturdy, older-pattern rifle with a full wooden stock and front grip, a steel body with a short box magazine under it and a plain barrel with a small front sight."}
for _t, _gs, _real in [('spec', {'nato': 'an M4 carbine', 'east': 'an AK rifle', 'china': 'an AK rifle', 'export': 'an AK rifle'}, None),
                       ('para', {'nato': 'an AK rifle', 'east': 'an AK rifle', 'export': 'an M1 carbine'}, None),
                       ('mar', {'nato': 'an M16 rifle', 'east': 'an AK rifle', 'china': 'an AK rifle', 'export': 'an M1 Garand rifle'}, None)]:
    for _g, _rr in _gs.items():
        RD[f'rd-{_t}-{_g}'] = (f'ul-{_t}-{_g}-1-side', f'ul-{_t}-{_g}-1-side.webp', 'new', _RD_RIFLE + _RD_RIFLES[_g], _rr, 'rifle')
RD['rd-spec-europe'] = ('ul-spec-europe-1-side', 'ul-spec-europe-1-side.webp', 'same', "the same soldier, uniform, kit, weapon and pose exactly; only redraw it without the dark outline lines drawn around the uniform, pouches and weapon.", None, None)
for _s in ('spec', 'para', 'mar'):
    RD[f'tc-{_s}-b2'] = (f'tc-{_s}-b', f'tc-{_s}-b.webp', 'same', "the same soldier, uniform, kit, weapon and pose exactly (the low ready, the weapon angled forward and down, out in front of his hips); only redraw it without the dark outline lines drawn around his body, uniform, pouches and weapon.", None, None)
# B5, option 1: the SAMs change (the rocket artillery stays): long round missiles raised steeply on rails, and a radar dish
_O1 = ("Keep the vehicle (its hull or chassis, cab, wheels or tracks and paint) exactly as it is; replace only the missile launcher on its back. "
       "The new launcher: {n} long, slim, ROUND missiles, each a white-grey cylinder with a pointed nose and four small fins at the tail, lying "
       "openly on launch rails (no boxes, no closed containers), all raised steeply to point up at the sky at about 60 degrees, side by side on "
       "a turntable. Beside them, a clearly visible round radar dish on a short mast. At a glance it must read as an air-defence missile vehicle.")
for _g, _n in [('nato', 'four'), ('east', 'three'), ('china', 'four'), ('europe', 'two'), ('export', 'two')]:
    RD[f'opt1-sam-{_g}'] = (f'ul-sam-{_g}-1-side', f'ul-sam-{_g}-1-side.webp', 'same', _O1.format(n=_n), None, None)
# B5, option 2: the rocket artillery changes (the SAMs stay): the launcher lies low and flat, pointing forward over the cab, an open frame of many thin tubes
_O2 = ("Keep the vehicle (its hull or chassis, cab, wheels or tracks and paint) exactly as it is; replace only the rocket launcher on its back. "
       "The new launcher: a long, low, open frame holding {n} thin, bare rocket tubes in tight rows (you can see each tube's round open end), "
       "lying LOW and almost FLAT along the vehicle's back and pointing straight forward over the cab, raised only a little (about 10 degrees). "
       "No closed boxes or containers, no radar. At a glance it must read as rocket artillery lying low along the vehicle, never as a raised "
       "missile launcher.")
for _g, _n in [('nato', 'twenty-four'), ('east', 'forty'), ('china', 'thirty'), ('europe', 'thirty-six'), ('export', 'twenty')]:
    RD[f'opt2-mlrs-{_g}'] = (f'ul-mlrs-{_g}-1-side', f'ul-mlrs-{_g}-1-side.webp', 'same', _O2.format(n=_n), None, None)
for _n, (_base, _old, _how, _change, _real, _kind) in RD.items():
    _b = UNIT_LOOKS[_base]; _g = _b['group']; _doc = _RD_DOC.get(_g, 'contract')
    _what = (_RD_NEW.format(change=_change, real=_real, kind=_kind, doc=_doc) if _how == 'new' else _RD_SAME.format(change=_change)) + _RD_TAIL
    UNIT_LOOKS[_n] = {**_b, 'fresh': False, 'prefix': _RD_PREFIX.format(doc=_doc, unit=_b['unit'], what=_what), 'subject': '',
                      'refs': list(UNIT_ANCHORS) + [_old]}


# ---- STEP 1c REDOS, second try (2026-12-10). Checked by eye: with the old picture attached as the reference, several "new designs" came back
# nearly the old ones, the outline fixes came back with their outlines, and the East and Export rifles stayed close to real ones (their own
# descriptions were too close). So:
#   rd2-<type>-<doctrine> (a new design): drawn fresh from its text, the old picture NOT attached (only the style references, as the first pictures were made)
#   rd2-<soldier>-<doctrine> (a rifle): an edit with ONLY the old picture attached, and a rifle described to look nothing like a real one
#   tc-<soldier>-b3, rd2-spec-europe, rd2-spec-china (no outlines): drawn fresh from the original text, nothing attached but the style references
_RD2_NOLINE = (" Rendered as a clean 3D model with NO drawn outlines anywhere: no black or dark lines around the figure, its clothes, pouches or "
    "weapon, and no ink or comic-book linework; every edge comes only from the light and shading, exactly like the attached style references.")
import re
def _rd2_fresh(base, design, real, kind):
    b = UNIT_LOOKS[base]; sub = b['subject']; i = min(k for k in (sub.find('Family look'), sub.find('The vehicle:')) if k >= 0)
    paint = re.search(r'Paint: [^.]*\.', sub[i:]); paint = paint.group(0) if paint else ''
    return {**b, 'subject': sub[:i] + f"The design (this game's own): {design} {paint} Generation 1 of 3, the oldest, a Cold War era design. It must not "
        f"look like {real}, nor closely like any other real {kind}. Plain unmarked paint, no text, numbers, flags, stars, roundels or markings of any kind." + _RD2_NOLINE}
_RD2_JAM = "a six-wheeled military truck carrying a tall, closed box body for the jamming equipment, with several thin antenna masts and a small dish on its roof; its cab: "
for _n, _base, _design, _real, _kind in [
    ('maa-china', 'tc-maa-china', "a mobile anti-aircraft gun on a clean, smooth tracked hull with a long sloped front plate. Its turret: a tall, narrow, faceted box set at the rear of the hull, with one short, thick cannon on each side of the turret (two in all), both raised to point at the sky at about 35 degrees, and a tall cylindrical drum radar standing on a post on the turret roof. No long main gun: it must never read as a tank.", 'a Type 80 or Type 95 anti-aircraft vehicle or a Gepard', 'anti-aircraft vehicle'),
    ('maa-europe', 'tc-maa-europe-2', "a mobile anti-aircraft gun on a long, low, smoothly sloped tracked hull. Its turret: a wide, flat, wedge-shaped turret at the middle of the hull carrying four short, thin rapid-fire cannons in a row across its front, all raised toward the sky at about 35 degrees, and a wide, slim, curved radar bar standing upright on a mast behind them. No long main gun: it must never read as a tank.", 'an AMX-13 DCA, a Gepard or a Shilka', 'anti-aircraft vehicle'),
    ('jam-china', 'ul-jam-china-1-side', _RD2_JAM + "a smooth, angular, forward-control cab of our own sitting over the front wheels with no bonnet, a wide one-piece wraparound windscreen and a narrow horizontal grille band between slim headlights.", 'an Ural, ZIL or KrAZ truck', 'military truck'),
    ('jam-europe', 'ul-jam-europe-1-side', _RD2_JAM + "a short-bonnet cab of our own: a low, gently sloped bonnet, a square cab with large side windows and a wide grille of horizontal slats between rectangular headlights.", 'an M35, Unimog or Ural truck', 'military truck'),
    ('jam-export', 'ul-jam-export-1-side', _RD2_JAM + "a boxy cab of our own with a flat, square bonnet, a mesh grille guard over a plain grille, round headlights on the front wings and a small roof rack.", 'an Ural, ZIL or M35 truck', 'military truck'),
    ('bomb-china', 'ul-bomb-china-1-side', "a bomber of our own: a mid-set wing with a gentle sweep and NO engines under it, two jet engines buried in the wing roots with long intakes in the wing's front edge, a single tall swept fin with the tailplane halfway up it, and a solid pointed nose with a dark radar fairing under it.", 'an Il-28, an H-5 or a Canberra', 'bomber'),
    ('bomb-export', 'ul-bomb-export-1-side', "a mid-size jet bomber of our own: a gently swept wing set on TOP of the body, two jet engines in slim pods on short pylons hanging under that wing, a cross-shaped tail with the tailplane halfway up the fin, and a rounded solid nose with a small chin window; no glazed nose.", 'an Il-28, an H-5 or a Canberra', 'bomber'),
    ('mpa-east', 'ul-mpa-east-1-side', "a flying boat of our own: a deep, boat-shaped hull, a STRAIGHT high wing set on a short pylon above the hull carrying two turboprop engines, small floats under the wing tips, and a SINGLE tall fin with the tailplane at its top (a T-tail). No gull wing, no twin fins.", 'a PBM Mariner or a Be-6', 'flying boat'),
    ('mpa-export', 'ul-mpa-export-1-side', "an older-pattern amphibian of our own: a short, stubby boat hull with a stepped bottom, a wing carried on struts well above the hull with two piston engines, small floats under the wing, and a single fin with a tall rudder. No twin fins, no four engines.", 'a Sunderland, a Catalina or an Albatross', 'flying boat'),
    ('awacs-east', 'ul-awacs-east-1-side', "a body of our own under the dome: a long, slim body with a LOW swept wing, two jet engines in pods under the wing and a T-tail. The round radar dome stands on two struts on top of the body, centred, just behind the wings. No propellers, no high wing.", 'an An-12, a C-130 or an A-50', 'transport aircraft')]:
    _g = _n.split('-')[1]; UNIT_LOOKS[f'rd2-{_n}'] = _rd2_fresh(_base, _design, _real, _kind)
_RD2_RIFLE_EDIT = ("Edit the attached picture of a soldier. Keep the soldier exactly as he is: his face, helmet or cap, uniform, camouflage, kit, pack, pose, "
    "hands, the camera, the light and the plain grey background. Replace ONLY the rifle in his hands with a different rifle of this game's own design, "
    "held the same way: {rifle} The new rifle must look clearly different from the one in the picture and must not look like {real} or any other "
    "real rifle. No drawn outlines: every edge comes only from the light and shading.")
_RD2_RIFLES = {
    'east': "a compact rifle with a smooth, rounded, dark olive polymer body and stock moulded in one piece, a thick round barrel shroud with a row of round cooling holes along it, a short STRAIGHT box magazine, and a raised carry handle with a sight on top. No wooden parts, no curved magazine, no skeleton stock.",
    'export': "a sturdy rifle of plain grey steel and dark wood: a solid straight wooden stock with a thick rubber butt pad, a squared steel body with a flat side plate, a short STRAIGHT box magazine, and a plain barrel ending in a slotted cylinder. No curved magazine, no long wooden front grip."}
for _t, _g, _real in [('spec', 'east', 'an AK rifle'), ('spec', 'export', 'an AK rifle'), ('para', 'east', 'an AK rifle'), ('para', 'export', 'an M1 carbine'),
                      ('mar', 'east', 'an AK rifle'), ('mar', 'export', 'an M1 Garand')]:
    _b = UNIT_LOOKS[f'ul-{_t}-{_g}-1-side']
    UNIT_LOOKS[f'rd2-{_t}-{_g}'] = {**_b, 'fresh': False, 'prefix': _RD2_RIFLE_EDIT.format(rifle=_RD2_RIFLES[_g], real=_real), 'subject': '', 'refs': [f'ul-{_t}-{_g}-1-side.webp']}
for _s in ('spec', 'para', 'mar'):
    UNIT_LOOKS[f'tc-{_s}-b3'] = {**UNIT_LOOKS[f'tc-{_s}-b'], 'subject': UNIT_LOOKS[f'tc-{_s}-b']['subject'] + _RD2_NOLINE}
UNIT_LOOKS['rd2-spec-europe'] = {**UNIT_LOOKS['ul-spec-europe-1-side'], 'subject': UNIT_LOOKS['ul-spec-europe-1-side']['subject'] + _RD2_NOLINE}
UNIT_LOOKS['rd2-spec-china'] = {**UNIT_LOOKS['ul-spec-china-1-side'], 'subject': UNIT_LOOKS['ul-spec-china-1-side']['subject'].replace('a short rifle with a folding stock and a suppressor',
    "a short, compact rifle of this game's own design with its magazine behind the pistol grip (a bullpup), a smooth angular body and a suppressor") + _RD2_NOLINE}
RD2 = [n for n in UNIT_LOOKS if n.startswith('rd2-') or (n.startswith('tc-') and n.endswith('-b3'))]


# ---- THE CARGO SHIP AND THE TANKER (owner 2026-12-11 02:02, to the Tripo session: "CARGO SHIP AND TANKER (Opus, high): make a Gemini picture of each
# first and show me. After my OK, build both as HD models, the same way as the warships, so they sail the trade lanes on the map."). Civilian ships:
# one design for every nation (no doctrine paint). Two options each for the owner to pick from; drawn fresh like the warships' look-1 side views
# (the two style buildings attached, the warships' camera and framing in words), and no drawn outlines.
_SHIP_FRAME = ("A single {u}, seen from a front three-quarter side view from slightly above (about 30 degrees down), its bow turned toward the lower right "
    "of the picture so that the viewer sees its bow and one long side, drawn as a studio model sitting on the plain grey background with its whole hull "
    "down to the waterline visible: no water, no waves, no wake. The whole ship is centred left to right and top to bottom, and its full length spans "
    "about 85 percent of the picture's width; everything, masts and bow included, is inside the frame with a margin all round. Only the {u}: no crew "
    "visible, no other ship, no aircraft, no ground, only a faint, tight soft shadow under the hull. ")
_SHIP_TAIL = (" A civilian merchant ship, unarmed: no guns, no missiles, no military equipment. Original generic design made for this game: it must not be a "
    "line-for-line copy of any real ship or shipping line. Plain unmarked paint: no text, names, numbers, flags, company logos or markings of any kind. "
    "Rendered as a clean 3D model with NO drawn outlines: every edge comes only from the light and shading, exactly like the attached style references.")
_SHIPS = {
    'tc-cargo-a': ('container ship', "The ship: a long container ship with a straight, slab-sided hull, a raked bow and a flat transom stern, its deck stacked "
        "from bow to stern with rows of shipping containers in a few muted colours (rust red, blue, grey, green, white) four or five high, a tall white "
        "accommodation block with the bridge and a wide bridge wing standing near the stern, one squat funnel behind it. Hull paint: dark blue above a "
        "dull red bottom along the waterline."),
    'tc-cargo-b': ('general cargo ship', "The ship: a mid-size general cargo freighter with a sturdy hull, a raised forecastle at the bow, a long main deck with "
        "four large square cargo hatches, three tall deck cranes with their booms lowered along the deck, a white superstructure with the bridge at the "
        "stern and one funnel. Hull paint: dark green-grey above a dull red bottom along the waterline."),
    'tc-tanker-a': ('oil tanker', "The ship: a long, low, broad oil tanker with a nearly flat deck covered by a central walkway, a web of pipes and valves "
        "and a cargo-manifold crane amidships, a white accommodation block with the bridge at the very stern and one funnel. Hull paint: black above a "
        "dull red bottom along the waterline, the deck a muted green."),
    'tc-tanker-b': ('gas tanker', "The ship: a gas tanker with a long hull and four large round white cargo tanks in a row along the deck, each half sunk "
        "into the hull like a dome, a walkway and pipes running along the tops, a white superstructure with the bridge at the stern and one funnel. Hull "
        "paint: dark grey above a dull red bottom along the waterline.")}
for _n, (_u, _body) in _SHIPS.items():
    UNIT_LOOKS[_n] = {**UNIT_LOOKS['ul-frig-europe-1-side'], 'unit': _u, 'unit_key': 'ship', 'group': 'civil', 'fresh': True,
        'subject': _SHIP_FRAME.format(u=_u) + _body + _SHIP_TAIL, 'refs': list(UNIT_ANCHORS)}


# ---- ROCKET ARTILLERY, new options (owner 2026-12-11 16:48, to the Tripo session: "Rocket artillery: the new sheet-12 pictures are ugly. Throw them
# out. Draw 2-3 new options for each doctrine, clearly different from the SAMs. For example: a long truck with a big square rocket pod raised at an
# angle, its face a honeycomb of many small tubes. Show me before and after. Build nothing for rocket artillery until I pick." and "SAMs: keep today's
# SAMs as they are (closed tubes, like the originals)"). Today's SAMs carry a few big closed canisters raised up, with a radar; so every option shows
# MANY SMALL OPEN tube ends (a honeycomb face toward the viewer), no radar, and stabiliser jacks. Drawn fresh from text (the old picture not attached,
# which made near-copies before), each doctrine's paint kept.
#   ra1-mlrs-<doctrine>: the owner's example: a long truck, one big square honeycomb pod raised at an angle
#   ra2-mlrs-<doctrine>: a tracked armoured hull with a low turret carrying one wide honeycomb pod
#   ra3-mlrs-<doctrine>: an armoured six-wheeler with two honeycomb pods stacked one above the other
_RA_TAIL = (" The pod faces forward over the cab, so its whole front face is turned toward the viewer: a tight honeycomb of many small, round, OPEN tube "
    "ends, each a dark hole, in neat rows. No radar dish, no antenna mast, no long closed missile canisters and no missiles visible: at a glance it must "
    "read as rocket artillery, never as an air-defence missile vehicle.")
_RA_REAL = 'an M270, a HIMARS, a BM-21 Grad, a BM-27 Uragan, a BM-30 Smerch, a PHL-03, a LARS or an Astros rocket launcher'
_RA_TRUCK = {'nato': 'a long eight-wheeled heavy military truck (four axles) with a wide, square armoured cab', 'east': 'a long eight-wheeled military truck (four axles) with a flat-fronted cab and a short bonnet',
             'china': 'a long eight-wheeled military truck (four axles) with a smooth, angular forward-control cab', 'europe': 'a long eight-wheeled military truck (four axles) with a low, square, armoured cab',
             'export': 'a long, older six-wheeled military truck (three axles) with a boxy bonneted cab and a canvas cab roof'}
_RA = {
    'ra1': lambda g: (f"a multiple rocket launcher on {_RA_TRUCK[g]}. On its long flat rear bed, on a low turntable, ONE big square rocket pod, as wide as the "
                      "truck, raised at about 30 degrees, its face holding about forty small tubes in a square grid. Two stabiliser jacks are lowered to the "
                      "ground behind the rear wheels."),
    'ra2': lambda g: ("a multiple rocket launcher on a tracked armoured hull with six road wheels per side and side skirts, a sloped front plate and a small "
                      "armoured driver's cab at the front left. At the rear, a low, flat, wide turret carrying ONE broad, flat rectangular rocket pod, wider "
                      "than it is tall, raised at about 20 degrees, its face holding about thirty small tubes in three long rows. A spade-shaped stabiliser "
                      "is lowered at the rear."),
    'ra3': lambda g: ("a multiple rocket launcher on an armoured six-wheeled truck with an armoured, angular cab and slab-sided armoured rear body. On the rear "
                      "body, TWO square rocket pods stacked one directly above the other in a single tall cradle, raised at about 25 degrees, each face holding "
                      "about twenty small tubes in a square grid. Four stabiliser jacks are lowered at the corners of the rear body.")}
for _k, _fn in _RA.items():
    for _g in ('nato', 'east', 'china', 'europe', 'export'):
        UNIT_LOOKS[f'{_k}-mlrs-{_g}'] = _rd2_fresh(f'ul-mlrs-{_g}-1-side', _fn(_g) + _RA_TAIL, _RA_REAL, 'rocket launcher vehicle')
RA = [f'{k}-mlrs-{g}' for k in _RA for g in ('nato', 'east', 'china', 'europe', 'export')]


def ul_path(r):
    """a reference picture's file in assets/art-src (a full file name, or a stem: .png then .webp), or None"""
    for q in (r, r + '.png', r + '.webp'):
        if os.path.exists(os.path.join(OUT, q)): return os.path.join(OUT, q)
    return None

def unit_request_text(name):
    u = UNIT_LOOKS[name]
    return u['prefix'] + '\n\n' + u['subject'] + '\n\n' + u['style']

# ---- THE CHECK (--review): a Gemini text model looks at each new picture against the Art Bible and says PASS or FLAG.
# It never redoes anything: a FLAG is shown to the owner, who decides (Art Bible standing rule).
REVIEW_MODEL = os.environ.get('GEMINI_REVIEW_MODEL') or 'gemini-3.8-flash'   # a Flash-class text model; gemini-2.5-flash answers 404 (closed to new users, 18 Nov 2026)
# ESTIMATE ONLY, not verified (the price page could not be reached): about $0.30 per million tokens in (text and images) and
# $2.50 per million out (thinking included), the published Flash-class price; a check is about 3,000 tokens in and 400 out
REV_IN_USD, REV_OUT_USD = 0.30e-6, 2.50e-6
REVIEW_PROMPT = (
    "You are the quality checker for the pictures of a strategy game. Picture 1 is the NEW picture to check. {refs}\n\n"
    "What the new picture was asked to show:\n{what}\n\n"
    "The art style it must match (the game's STYLE_V2): {style}\n\n"
    "Check the new picture against this checklist, each point on its own:\n"
    "1. SAME UNIT: it shows the kind of unit that was asked for. With a reference picture of the same unit attached, it keeps that "
    "unit's shape family, size in the frame and paint colour; a picture made as a new generation must be clearly a different, newer "
    "model, not a copy of the reference.\n"
    "2. STYLE: it matches the anchor style: a clean, polished 3D game-model render with crisp edges and soft light from the "
    "upper left (studio light on grey backgrounds, natural daylight in outdoor scenes), slightly realistic materials; not a "
    "photograph, not toy-like, not a drawing.\n"
    "3. BACKGROUND: {p3}\n"
    "4. FRAMING: {p4}\n"
    "5. NO MARKINGS: no text, letters, numbers, logos, flags, emblems, roundels, stars or national insignia anywhere.\n"
    "6. ORIGINAL: it is not a line-for-line copy of a real, recognisable product (a real tank, jet, ship or similar); it may only "
    "carry the general family look of its group.\n"
    "7. NO EXTRAS: exactly the one unit asked for (or the set asked for); no extra, duplicated, partial or background units, no "
    "people, no buildings.\n\n"
    'Answer with JSON only, in this shape: {{"verdict": "PASS" or "FLAG", "reasons": ["short plain reason", "..."]}}. '
    "Use PASS only if all seven points are fine (reasons may then be empty). Use FLAG if any point fails or you are unsure, and "
    "name each failed point by its number and a short plain reason (under 20 words each).")

REVIEW_STYLE_3D = REVIEW_PROMPT[REVIEW_PROMPT.index('2. STYLE:'):REVIEW_PROMPT.index('3. BACKGROUND:')]   # (replaced for the painted icon sets)
REVIEW_P3 = "the background is a plain, flat, uniform light grey with at most a faint soft shadow; no base slab, ground, terrain, horizon or other objects."
REVIEW_P4 = ("the whole unit is inside the frame, nothing cut off, centred, filling about 90 percent of the frame along its length, "
             "seen from the same angle and at the same size as the reference or the rest of its set (for units: exactly straight down, nose up).")
REVIEW_KIND = {   # unit pictures: points 3 and 4 and the reference sentence, by kind
    'side': (REVIEW_P3, "the whole tank is inside the frame with a margin, nothing cut off, centred, filling about 85 percent of the frame's "
             "width, seen in a front three-quarter side view from slightly above (not straight down, not a flat side-on profile)."),
    'scene': ("this picture is meant to be a full outdoor scene: a natural landscape and a dirt road filling the whole picture edge to edge. "
              "FAIL this point if there is a plain grey studio background, a frame, a border, or a blue or coloured tint or scanlines. The "
              "ground should be a believable landscape; some dust behind the tank is wanted.",
              "the one tank is whole and in action (driving on the dirt road), clearly visible and not cut off, about half the picture's "
              "width, in a landscape-shaped picture."),
    'top': (REVIEW_P3, "the whole tank is inside the frame, nothing cut off, centred, its length filling about 90 percent of the "
            "picture's height, seen exactly straight down (a true plan view, no side or front visible), gun and front pointing to the top.")}

def review_kind(name):
    """points 3 and 4 of the check for a unit picture: the tank's own texts, or the texts built from the other unit's class"""
    u = UNIT_LOOKS[name]
    if 'cls' not in u: return REVIEW_KIND[u['kind']]
    C, w, k = UL_CLS[u['cls']], u['unit'], u['kind']; dim = 'height' if u['cls'] == 'man' else 'width'
    if k == 'side': return (REVIEW_P3, f"the whole {w} is inside the frame with a margin, nothing cut off, centred, filling about 85 percent of the frame's {dim}, seen in a front three-quarter side view from slightly above (not straight down, not a flat side-on profile).")
    if k == 'scene': return ("this picture is meant to be a full outdoor scene filling the whole picture edge to edge. FAIL this point if there is a plain grey studio background, a frame, a border, or a blue or coloured tint or scanlines. The surroundings should be a believable natural setting for this kind of unit.",
                             C['scene_look'][0].upper() + C['scene_look'][1:] + '.')
    return ("the background is a plain, flat, uniform light grey with NO shadow, shadow plate or ground patch under or beside the unit; no base slab, ground, terrain or horizon.",
            f"the whole {w} is inside the frame, nothing cut off, centred, filling about 90 percent of the picture (85 percent for a soldier), seen exactly straight down (a true plan view, no side or front visible), its front or nose pointing to the top.")

def review_what(name):
    if name in UNIT_LOOKS: return UNIT_LOOKS[name]['prefix'] + ' ' + UNIT_LOOKS[name]['subject']
    if name in AB_REDO_MODEL and name in REF_USED: return ('An edit of picture 2 (the same building, everything kept); picture 3 is the model for '
        'the new jet (this game\'s own made-up export fighter). The only change asked: ' + AB_REDOS[name] + '.\n\nFor point 6, compare the new '
        'jet with real fighters (F-15, F-16, F/A-18, F-22, F-35, Su-27, MiG-29, J-20, Rafale, Eurofighter, Gripen): FLAG if it could be named as '
        'one of them.\n\nThe building as a whole: ' + SUBJECTS[name])
    if name in AB_REDOS and name in REF_USED: return ('An edit of picture 2 (the same building, everything kept) with only this change: ' + AB_REDOS[name] + '.\n\nThe building as a whole: ' + SUBJECTS[name])
    if name in AB_GROWS: return ('A building level made by editing picture 2 (the level below, which was passed shrunk in the middle of the frame, so the '
        'new picture is drawn at a smaller scale than picture 2: that is intended). It must be the same building, clearly grown, with these additions: '
        + AB_GROWS[name][3] + '. Every vehicle keeps its size relative to the building. One building with its few props, vehicles and people allowed.')
    if name in SUBJECTS: return SUBJECTS[name]
    if name in MOMENTS: return MOMENTS[name]
    if name in LOBBY_PICS: return LOBBY_PICS[name]['text']
    if name in BUNKER_EDITS: return 'an edit of the same bunker at level 1, grown to level 5: ' + BUNKER_EDITS[name][1]
    if name in PROV_EDITS: return 'an edit of level 1 of the same countryside outpost (picture 2), grown: ' + PROV_EDITS[name][1]
    if name in HQ_EDITS: return 'an edit of the same headquarters building (one level of a building growing from level 1 to 5): ' + HQ_EDITS[name][1]
    if name in GROWS: return 'a building level: ' + GROWS[name][1]
    if name in RES_ICONS: return 'a resource icon for the top bar of a game (one object or one compact group, not a unit): ' + RES_ICONS[name]
    return name

def review_refs(name):
    if name in AB_GROWS: return [os.path.relpath(os.path.join(OUT, f'ba-{AB_GROWS[name][0]}.png'), ROOT)]
    if name in REF_USED: return REF_USED[name]
    if name in LOBBY_PICS: return list(LOBBY_PICS[name]['refs'])   # (a batch collected in a later run: the lobby picture's own references)
    if name in UNIT_LOOKS: return [os.path.relpath(p, ROOT) for p in (ul_path(r) for r in UNIT_LOOKS[name]['refs']) if p]
    if name in GROWS:
        q = grow_src(GROWS[name][0]); return [os.path.relpath(q, ROOT)] if os.path.exists(q) else []
    if name in RES_ICONS: return [os.path.relpath(os.path.join(OUT, r), ROOT) for r in RES_REFS_BY.get(name, RES_REFS)]
    return []

def review(name, path):
    """the check: returns (verdict, reasons); logs its own cost row; writes <picture>.review.txt. Never raises, never retries."""
    refs = review_refs(name)
    if not refs: rtxt = 'There is no reference picture.'
    elif name in UNIT_LOOKS and UNIT_LOOKS[name]['kind'] != 'side': rtxt = ('Picture 2 is the reference it was made from: the master side view of the very same ' + ('tank' if 'cls' not in UNIT_LOOKS[name] else UNIT_LOOKS[name]['unit']) + '. It must be the same ' + ('tank' if 'cls' not in UNIT_LOOKS[name] else 'unit') + ': same shape, parts, details and paint' + (' (a top-down must keep the same layout of hatches, turrets, sensors, stowage and weapons as the side view, on the same side, not mirrored, with no part added or dropped).' if UNIT_LOOKS[name]['kind'] == 'top' else '.'))
    elif name in UNIT_LOOKS and UNIT_LOOKS[name]['fresh']: rtxt = 'Pictures 2 and 3 are the style anchors (buildings): compare style only, not the subject or the camera.'
    elif name in UNIT_LOOKS: rtxt = 'Pictures 2 and 3 are the style anchors (buildings): compare style only. Picture 4 is generation 1 of the same unit and group: the new one must keep the paint and family look but be a clearly different, newer model.'
    elif name in PROV_EDITS: rtxt = ('Picture 2 is level 1, which the new picture was edited from: it must be the same compound, with every piece of picture 2 kept '
                                     'in the same design, colours and layout, the same camera, and new pieces added around it.')
    elif name in MERC_NAMES: rtxt = ('Picture 2 is a CAMERA reference only (a screenshot of the game map with its city blocks): the new picture must have its camera '
                                     '(from the south, steeply from above, square to the picture, not a 45-degree corner view), not its content.'
                                     + (' Picture 3 is another building of the game, for materials and colours only: not its camera, layout or pieces.' if len(refs) > 1 else ''))
    elif name in LI_NAMES and name in GROWS: rtxt = ('Picture 2 is the level before, which the new picture was grown from: it must be the same site, with every piece of picture 2 '
                                                     'kept in the same design, colours and layout, and new pieces added around it.')
    elif name in LI_NAMES: rtxt = 'The other attached pictures are style anchors (other buildings of the same game): compare style, camera, light and finish only, not the subject.'
    elif name in RES_ICONS: rtxt = 'The other attached picture(s) are the style reference icon(s) it must match in style only (finish, light, angle, outline, detail, framing), not in subject or colour.'
    else: rtxt = 'The other attached picture(s) are the reference(s) it was made from.'
    p3, p4 = (review_kind(name) if name in UNIT_LOOKS else (REVIEW_P3, REVIEW_P4))
    if name in MERC_NAMES: p4 = ("the whole outpost is inside the frame, nothing cut off, centred, filling about 85 to 90 percent of the frame, seen from the city-block "
                                 "camera: from the south, steeply from above (about 60 degrees down), square to the picture, its walls running level and upright in the picture, NOT a 45-degree corner (diamond) view.")
    text = REVIEW_PROMPT.format(refs=rtxt, what=review_what(name), p3=p3, p4=p4, style=UNIT_LOOKS[name]['style'] if name in UNIT_LOOKS else STYLE_V2_PROV if name in MERC_NAMES else RES_STYLE_BY.get(name, RES_STYLE) if name in RES_ICONS else STYLE_V2)
    if name in LOBBY_PICS: text = lb_review_text(name, refs)
    if name in MOMENTS: text = M_REVIEW.format(refs='Picture 2 is the reference: the room of the start screen. Compare the room and the look only, not the camera or the people.' if refs else 'There is no reference picture.', what=MOMENTS[name])
    if name in MERC_NAMES:   # a building, not a unit: points 1, 2 and 7 in a province building's words
        for x, y in (('1. SAME UNIT: it shows the kind of unit that was asked for.', '1. SAME BUILDING: it shows the countryside outpost that was asked for, plain and low in detail (the province rule): earth-filled barrier walls, prefab containers, canvas, sandbags.'),
                     ('slightly realistic materials;', 'plain, simple materials with little detail (the province style, plainer than the anchors);'),
                     ('exactly the one unit asked for (or the set asked for); no extra, duplicated, partial or background units, no people, no buildings.',
                      'only the pieces of the one compound asked for (its walls, containers, tents and its few vehicles); no people, no ground pad, slab, earth patch or paved yard under it, no second site, no flag, tower or fence.')):
            assert x in text; text = text.replace(x, y)
    if name in UNIT_LOOKS and UNIT_LOOKS[name].get('unit_key') in MERC_PEOPLE:   # a contract unit: its own people are part of it, not extras
        k = UNIT_LOOKS[name]['unit_key']; x = 'no people, no buildings.'; assert x in text
        text = text.replace(x, f'no people other than {MERC_PEOPLE[k]}, no buildings.').replace('The one soldier is', 'The three men are' if k == 'mrif' else 'The one soldier is')
    if name in RES_STYLE_BY:   # a painted icon set (C14): point 2 is its own style, and a soldier's bust is the subject, not an extra
        for x, y in ((REVIEW_STYLE_3D, '2. STYLE: it matches the style described above (a painted icon, not a 3D model render), and the style of its set\'s reference icons when they are attached.\n'),
                     ('no people, no buildings', 'no other people or buildings than asked')):
            assert x in text; text = text.replace(x, y)
    if name in LI_NAMES:   # a building, not a unit: points 1 and 7 in a building's words
        for x, y in (('1. SAME UNIT: it shows the kind of unit that was asked for.', '1. SAME BUILDING: it shows the building that was asked for, a generic processing works that shows no one resource (no oil derricks, pumpjacks, headframes, ore heaps or visible goods).'),
                     ('exactly the one unit asked for (or the set asked for); no extra, duplicated, partial or background units, no people, no buildings.',
                      'only the pieces of the one site asked for (its buildings, tanks, conveyors and vehicles); no people, no ground pad or slab, no second site.')):
            assert x in text; text = text.replace(x, y)
    if name.startswith(('c85f-', 'c85r-')):   # a texture tile: its own checklist
        text = C85_REVIEW.format(what=SUBJECTS[name], style=prompt(name).split('\n\n', 1)[1])
    parts = [{'text': text}, image_part(path)] + [image_part(os.path.join(ROOT, r)) for r in refs]
    body = {'contents': [{'parts': parts}], 'generationConfig': {'responseMimeType': 'application/json'}}
    verdict, reasons, usd, tok = 'FLAG', ['the check could not run or its answer was unreadable: look at the picture yourself'], 0.0, {}
    try:
        r = call('POST', f'models/{REVIEW_MODEL}:generateContent', body); u = r.get('usageMetadata', {})
        usd = ((u.get('candidatesTokenCount', 0) + u.get('thoughtsTokenCount', 0)) * REV_OUT_USD + u.get('promptTokenCount', 0) * REV_IN_USD)
        tok = {k: u.get(k) for k in ('promptTokenCount', 'candidatesTokenCount', 'thoughtsTokenCount')}
        raw = ''.join(p.get('text', '') for c in r.get('candidates', []) for p in c.get('content', {}).get('parts', []) if not p.get('thought'))
        j = json.loads(raw.strip().strip('`').removeprefix('json').strip())
        if j.get('verdict') == 'PASS': verdict, reasons = 'PASS', [str(x) for x in j.get('reasons', [])]
        else: verdict, reasons = 'FLAG', [str(x) for x in j.get('reasons', [])] or ['flagged without a reason: look at the picture yourself']
    except SystemExit as e: reasons = [f'the check failed ({e}): look at the picture yourself']
    except Exception as e: reasons = [f'the check answer could not be read ({type(e).__name__}): look at the picture yourself']
    rf = os.path.splitext(path)[0] + '.review.txt'
    with open(rf, 'w') as f: f.write(verdict + '\n' + ''.join(f'- {x}\n' for x in reasons))
    with open(LOG, 'a') as f:
        f.write(json.dumps({'name': name + ' (check)', 'file': os.path.relpath(rf, ROOT), 'batch': False, 'usd_est': round(usd, 4), 'review': verdict, 'tokens': tok}) + '\n')
    return verdict, reasons


# ---- THE THREE-WAY CHECK (--match ul-tank-<group>-<look>): the side view, card scene and top-down of one look go to the Gemini text
# model together. MATCH or FLAG with reasons, to the log row "<look> (match)" and to assets/art-src/<look>.match.txt. It only flags.
MATCH_PROMPT = (
    "You are the quality checker for the unit pictures of a strategy game. Three pictures of ONE {unit} are attached, in this order: "
    "picture 1 is the SIDE view (the master: a three-quarter side view on a plain grey background), picture 2 is the CARD SCENE (the "
    "same {unit} in action outdoors), picture 3 is the TOP-DOWN (seen from straight above, nose up, on a plain grey background). "
    "All three are meant to show exactly the same vehicle. The scene and the top-down were made from the side view.\n\n"
    "Check this checklist, each point on its own:\n"
    "1. SAME VEHICLE: the overall shape, hull, turret, gun, wheels and tracks (the number of road wheels), side skirts, bustle, "
    "sensors, launchers, stowage and other details are the same in all three, as far as each view can show them.\n"
    "2. SAME PAINT: the paint colour and finish are the same in all three (a landscape's light may change them a little).\n"
    "3. RIGHT VIEW: picture 1 is a front three-quarter side view from slightly above on plain grey; picture 2 is a full outdoor scene "
    "with the tank driving on a dirt road, no grey studio background, no tint; picture 3 is a true straight-down plan view, nose up, "
    "on plain grey.\n"
    "4. NO MARKINGS: no text, letters, numbers, logos, flags, emblems, stars or insignia in any of the three.\n"
    "5. NO EXTRAS: exactly one vehicle in each picture; no second vehicle, no people, no buildings (distant trees and hills are fine).\n\n"
    'Answer with JSON only, in this shape: {{"verdict": "MATCH" or "FLAG", "flagged_pictures": ["side" and/or "scene" and/or "top", only the ones that do not match or are wrong], '
    '"reasons": ["short plain reason", "..."]}}. Use MATCH only if all five points are fine (flagged_pictures empty, reasons may be empty). '
    "Use FLAG if any point fails or you are unsure, and name each failed point by its number and the picture it concerns, with a short "
    "plain reason (under 25 words each).")

MATCH_PROMPT2 = (
    "You are the quality checker for the unit pictures of a strategy game. Three pictures of ONE {unit} are attached, in this order: "
    "picture 1 is the SIDE view (the master: a three-quarter side view on a plain grey background), picture 2 is the CARD SCENE (the "
    "same {unit} in action in its natural setting), picture 3 is the TOP-DOWN (seen from straight above, front or nose up, on a plain grey background). "
    "All three are meant to show exactly the same unit. The scene and the top-down were made from the side view.\n\n"
    "Check this checklist, each point on its own:\n"
    "1. SAME UNIT: the overall shape and every part ({parts}) are the same in all three, as far as each view can show them. For the top-down in particular, "
    "the layout of hatches, turrets, sensors, antennas, stowage and weapons must be the same as in the side view, on the same side (not mirrored, not rearranged), with no part added or dropped.\n"
    "2. SAME PAINT: the paint colour and finish are the same in all three (a landscape's or the sky's light may change them a little).\n"
    "3. RIGHT VIEW: picture 1 is a front three-quarter side view from slightly above on plain grey; picture 2 is a full outdoor scene "
    "with no grey studio background and no tint; picture 3 is a true straight-down plan view, front up, on plain grey with no shadow plate.\n"
    "4. NO MARKINGS: no text, letters, numbers, logos, flags, emblems, stars, roundels or insignia in any of the three.\n"
    "5. NO EXTRAS: exactly one unit in each picture; no second vehicle, aircraft, ship or person, no buildings (distant trees, hills, sea and clouds are fine).\n\n"
    'Answer with JSON only, in this shape: {{"verdict": "MATCH" or "FLAG", "flagged_pictures": ["side" and/or "scene" and/or "top", only the ones that do not match or are wrong], '
    '"reasons": ["short plain reason", "..."]}}. Use MATCH only if all five points are fine (flagged_pictures empty, reasons may be empty). '
    "Use FLAG if any point fails or you are unsure, and name each failed point by its number and the picture it concerns, with a short "
    "plain reason (under 25 words each).")

def match(look):
    """look: 'ul-tank-nato-1'. Returns (verdict, reasons) or None when a picture is missing. Logs its own cost row; never raises, never redoes anything."""
    paths = [ul_path(f'{look}-{k}') for k in UNIT_KINDS]
    if not all(paths):
        print(f'{look}: skipped, missing {[f"{look}-{k}" for k, q in zip(UNIT_KINDS, paths) if not q]}'); return None
    U0 = UNIT_LOOKS[f'{look}-side']
    text = MATCH_PROMPT.format(unit=U0['unit']) if 'cls' not in U0 else MATCH_PROMPT2.format(unit=U0['unit'], parts=UL_CLS[U0['cls']]['match_parts'])
    if U0.get('unit_key') in MERC_PEOPLE:   # a contract unit: its own people are part of it
        x = 'exactly one unit in each picture; no second vehicle, aircraft, ship or person,'; assert x in text
        text = text.replace(x, f'exactly one unit in each picture (its people: {MERC_PEOPLE[U0["unit_key"]]}); no second vehicle, no other people,')
    body = {'contents': [{'parts': [{'text': text}] + [image_part(q) for q in paths]}], 'generationConfig': {'responseMimeType': 'application/json'}}
    verdict, reasons, flagged, usd, tok = 'FLAG', ['the check could not run or its answer was unreadable: look at the three pictures yourself'], [], 0.0, {}
    try:
        r = call('POST', f'models/{REVIEW_MODEL}:generateContent', body); u = r.get('usageMetadata', {})
        usd = ((u.get('candidatesTokenCount', 0) + u.get('thoughtsTokenCount', 0)) * REV_OUT_USD + u.get('promptTokenCount', 0) * REV_IN_USD)
        tok = {k: u.get(k) for k in ('promptTokenCount', 'candidatesTokenCount', 'thoughtsTokenCount')}
        raw = ''.join(p.get('text', '') for c in r.get('candidates', []) for p in c.get('content', {}).get('parts', []) if not p.get('thought'))
        j = json.loads(raw.strip().strip('`').removeprefix('json').strip())
        flagged = [str(x) for x in j.get('flagged_pictures', [])]
        if j.get('verdict') == 'MATCH': verdict, reasons = 'MATCH', [str(x) for x in j.get('reasons', [])]
        else: verdict, reasons = 'FLAG', [str(x) for x in j.get('reasons', [])] or ['flagged without a reason: look at the three pictures yourself']
    except SystemExit as e: reasons = [f'the check failed ({e}): look at the three pictures yourself']
    except Exception as e: reasons = [f'the check answer could not be read ({type(e).__name__}): look at the three pictures yourself']
    rf = os.path.join(OUT, look + '.match.txt')
    with open(rf, 'w') as f: f.write(verdict + (' (flagged: ' + ', '.join(flagged) + ')' if flagged else '') + '\n' + ''.join(f'- {x}\n' for x in reasons))
    with open(LOG, 'a') as f:
        f.write(json.dumps({'name': look + ' (match)', 'file': os.path.relpath(rf, ROOT), 'batch': False, 'usd_est': round(usd, 4), 'match': verdict, 'flagged_pictures': flagged, 'match_reasons': reasons, 'tokens': tok}) + '\n')
    print(f'{look}: {verdict}' + (f' (flagged: {", ".join(flagged)})' if flagged else '') + ''.join(f'\n    - {x}' for x in reasons) + ('\n  (flag only: nothing is redone; show the owner and ask)' if verdict == 'FLAG' else ''))
    return verdict, reasons

# ---- SPENDING (owner's decisions 2026-11-18): the log stood at 255 calls, $10.27 when the Gemini balance was $40.88. The $12 line is
# removed. After every run the new spending since then, the running total and the estimated balance are printed; a run that could take
# the estimated balance below $5 is refused. (Add the owner's top-ups to BALANCE_TOPUPS_USD when he says so.)
# History: 10.27, 255, 40.88 with BALANCE_TOPUPS_USD -0.30 (owner's figure 2026-11-19 about $38.75), then 9.70 (owner's $10 top-up,
# 2026-11-19 night); at 2475 calls / $54.24 in this log that estimated about $6.61 left, which was out of date.
# RE-BASED 2026-11-27 on the owner's real figure: "my real balance is $24.05" (owner, 2026-11-27). This branch's log then stood at
# 2475 calls, $54.239, so the baseline is that point and the balance $24.05; new spending is counted from here. $5 floor kept.
# (Log rows on other branches made before 2026-11-27, e.g. master's 4 rebels-picture rows, about $0.21, are already inside the $24.05;
# merged into this log they would count again and lower the estimate by that much: the safe direction.)
# RE-BASED 2026-11-29 on the owner's real figure for the Fable polish pass: "my real balance is $15.23 ... Set the tool's floor guard to $1
# so a batch never runs the account dry" (owner, 2026-11-29). The log then stood at 3017 calls, $64.965 (unit-art-3's log, copied here).
# RE-BASED 2026-12-04 on the owner's figure for the lobby pictures: "My balance is about $12.09" (owner, 2026-12-04 07:07). The log
# (lobby branch) then stood at 3023 calls, $65.217.
# MERGED 2026-12-09 (dev-1209): the master side's rows made before 2026-12-04 07:07 (Army Base test and levels 1-5, C14 icons: 74 calls,
# about $1.543) are inside the owner's $12.09, so they are added to the baseline; rows made after it count as spend. Floor: master's $5.
# MERGED 2026-12-09 (dev-1209, merc-build): the mercenary job's Gemini batch d of 2026-12-03 (46 calls, about $1.206) is inside the owner's
# $12.09 too, so it is added to the baseline; its picture redo of 2026-12-04 (14 calls, about $0.266, after 07:07, on hold) counts as spend.
# TOP-UP 2026-12-04 evening, owner verbatim: "Gemini: I've just added $10, so the balance is about $17 before these jobs." Counted here.
# (The insignia samples on xp-insignia, about $0.39, are not in this log yet: the estimate is that much high until it merges.)
# MERGED 2026-12-09 (art-gold-g2's tool settings): its 4 gold-shape rows of 2026-12-03 (about $0.085) are inside the owner's $12.09 too,
# so they are added to the baseline.
BASELINE_USD, BASELINE_CALLS, BASELINE_BALANCE, BALANCE_TOPUPS_USD, BALANCE_FLOOR = 86.360, 3924, 25.96, 0.0, 5.0
BASELINE_NOTE = "the owner's $25.96 after his $20 top-up (2026-12-12; the log then held 3,924 rows, $86.36 estimated); floor kept at $5"
def spend_totals():
    rows = [json.loads(l) for l in open(LOG)] if os.path.exists(LOG) else []
    return sum(r.get('calls', 1) for r in rows), sum(r.get('usd_est', 0) for r in rows)
def cost_line():
    calls, usd = spend_totals(); new = usd - BASELINE_USD
    return (f'{calls} calls, about ${usd:.2f} in the log (estimate; the real bill is in Google AI Studio). New spending since {BASELINE_NOTE}: '
            f'{calls - BASELINE_CALLS} calls, about ${new:.2f}; estimated balance left about ${BASELINE_BALANCE + BALANCE_TOPUPS_USD - new:.2f} (stop below ${BALANCE_FLOOR:.2f}).')
def balance_guard(planned_usd):
    calls, usd = spend_totals(); left = BASELINE_BALANCE + BALANCE_TOPUPS_USD - (usd - BASELINE_USD)
    if left - planned_usd < BALANCE_FLOOR:
        raise SystemExit(f'stopped: the estimated balance is about ${left:.2f} and this run may cost about ${planned_usd:.2f}, which would take it below ${BALANCE_FLOOR:.2f}. Tell the owner.')


# ---- OPTIONS FOR THE OWNER (job art-g-h7-1211, 11 December 2026): logos, app icons, gold-bar stamp, coalition flags. Candidates only: nothing is wired
# into the game until the owner picks. Names opt-*. kind 'cut': glossy object on grey, saved <name>.grey.png + transparent <name>.png (like ICONS);
# NOTE: the build is at its 500-file limit, so the webp candidates (--prep-opt) are NOT kept in assets/art for now; sources stay in assets/art-src.
# 'full': the whole square is the picture (app icons); 'stamp': flat one-colour artwork on white. --prep-opt makes assets/art/opt-*.webp.
OPT_REFS = ['assets/art-src/lb-ref-money.webp', 'assets/art-src/lb-ref-iron.webp']
OPT_STYLE = ("Style: the same glossy military game-art render as the attached reference icons: bold simple shapes, smooth shine, bright highlights, "
             "a light rim along the edges, a thin dark navy outline, soft studio light from the upper left. Palette: dark steel blue, gunmetal, "
             "brushed silver and warm gold. It must stay clear when shown very small. Original design only: no real-world emblems, no national "
             "flags or colours schemes copied from a country, no religious or political symbols (no crosses, crescents, stars, hammers), no "
             "logos or trademarks, no watermark. ")
OPT_CUT = ("Background: a plain, flat, uniform light grey (#D9D9D9) with no cast shadow and no ground. The object is centred, fills about 80 percent "
           "of the frame, nothing cut off. Square 1:1 image.")
def _opt(kind, text, refs=True): return {'kind': kind, 'text': text, 'refs': OPT_REFS if refs else []}
LOGO_TXT = ("A logo lockup for a modern military strategy game named IRON MERIDIAN. The only text in the picture is the two words IRON MERIDIAN, "
            "in capital letters, spelled exactly I-R-O-N M-E-R-I-D-I-A-N, bold angular letters of light brushed steel with gold edge highlights "
            "and a thin dark navy outline (so they read on both dark and light backgrounds), perfectly legible, no other words or letters. ")
OPT_FLAGS = [
 ("a rectangular cloth banner with a gentle ripple", "crimson red and charcoal black", "a bold diagonal split from corner to corner with one gold chevron on the dividing line"),
 ("a rectangular cloth banner with a gentle ripple", "teal and sand yellow", "three thick concentric rings centred on the banner"),
 ("a rectangular cloth banner with a gentle ripple", "royal blue and bright orange", "one large orange diamond (rhombus) in the middle of a blue field"),
 ("a rectangular cloth banner with a gentle ripple", "forest green and cream", "three bold wedges pointing to the right, stacked one above the other"),
 ("a rectangular cloth banner with a gentle ripple", "violet purple and lemon yellow", "two large interlocking triangles like mountain peaks along the lower half"),
 ("a rectangular cloth banner with a gentle ripple", "black and lime green", "a stack of three thick upward arrow chevrons"),
 ("a rectangular cloth banner with a gentle ripple", "orange and deep navy", "three thick flowing curved stripes running across the field"),
 ("a rectangular cloth banner with a gentle ripple", "magenta pink and slate grey", "one large hexagon in the middle"),
 ("a swallowtail banner (the fly edge cut in a deep V notch)", "cyan and dark navy", "bold diagonal bars running from lower left to upper right"),
 ("a swallowtail banner (the fly edge cut in a deep V notch)", "olive green and gold", "one big ring with a gap on its right side"),
 ("a swallowtail banner (the fly edge cut in a deep V notch)", "maroon and silver", "three nested chevrons pointing left"),
 ("a triangular pennant pointing to the right", "bright yellow and black", "one bold zigzag band across the cloth"),
 ("a triangular pennant pointing to the right", "ice blue and rust orange", "the cloth split in four quarters in alternating colours"),
 ("a triangular pennant pointing to the right", "scarlet and teal green", "one thick vertical bar near the hoist with a large dot beside it"),
 ("a tall vertical hanging banner with a pointed bottom edge", "purple and silver", "three stacked diamonds"),
 ("a tall vertical hanging banner with a pointed bottom edge", "copper brown and sky blue", "a comb of vertical stripes of different widths"),
 ("a tall vertical hanging banner with a pointed bottom edge", "emerald green and gold", "one bold spiral"),
 ("a shield-shaped banner", "navy blue and orange", "one large upward-pointing triangle with a smaller triangle inside"),
 ("a shield-shaped banner", "light grey and crimson", "the field split vertically in two colours with a large downward-pointing triangle sitting on the dividing line"),
 ("a shield-shaped banner", "lavender and dark green", "a stack of three half-circle arches"),
]
OPT = {
 'opt-logo-a': _opt('cut', LOGO_TXT + "Layout A: a horizontal lockup. At the left a shield-shaped metal badge holding a gold meridian line (a single curved vertical arc) over a dark globe grid; to its right the two words IRON MERIDIAN on one line. " + OPT_STYLE + OPT_CUT.replace('Square 1:1 image.', 'Wide lockup centred in a 3:2 image.')),
 'opt-logo-b': _opt('cut', LOGO_TXT + "Layout B: a stacked lockup. Above the words, a round steel medallion ring with a gold meridian arc crossing a bold angular anvil-like shape; the word IRON on the first line and MERIDIAN on the second line below the medallion, both lines the same width. " + OPT_STYLE + OPT_CUT.replace('Square 1:1 image.', 'Stacked lockup centred in a 3:2 image.')),
 'opt-logo-c': _opt('cut', LOGO_TXT + "Layout C: a wide wordmark on one line in which the two arms of the letter M of MERIDIAN are drawn as a gold chevron pair, with a thin gold meridian arc crossing behind the whole word and a small armoured plate shape at the left end. " + OPT_STYLE + OPT_CUT.replace('Square 1:1 image.', 'Wide wordmark centred in a 3:2 image.')),
 'opt-icon-a': _opt('full', "A square mobile app icon for a military strategy game. Design A: a bold, simple monogram of the single large capital letter M built from two thick gunmetal chevrons, with a gold meridian arc passing behind it, on a deep navy background with a soft teal glow. " + OPT_STYLE + "Full-bleed square artwork: the background fills the whole square edge to edge (the phone rounds the corners later), the mark fills about 65 percent of the width and is centred with generous margin. No other text."),
 'opt-icon-b': _opt('full', "A square mobile app icon for a military strategy game. Design B, no letters at all: a dark globe seen from above with a single bright gold meridian line running through it vertically and a thick silver ring around the globe, on a deep steel-blue background. " + OPT_STYLE + "Full-bleed square artwork: the background fills the whole square edge to edge (the phone rounds the corners later), the mark fills about 65 percent of the width and is centred with generous margin. No text."),
 'opt-icon-c': _opt('full', "A square mobile app icon for a military strategy game. Design C, no letters at all: a bold angular shield of brushed steel holding one gleaming gold bar set diagonally, on a dark charcoal-teal background. " + OPT_STYLE + "Full-bleed square artwork: the background fills the whole square edge to edge (the phone rounds the corners later), the mark fills about 65 percent of the width and is centred with generous margin. No text."),
 'opt-goldstamp': _opt('stamp', "A stamp mark to be pressed into a gold bar, as flat one-colour artwork: solid black shapes on a pure white background, no grey, no gradient, no shading, no outline effects. A round seal: a thick outer ring, inside it a globe drawn with one vertical meridian arc and two horizontal latitude arcs, and a bold angular chevron across the lower half. Heavy simple shapes with thick strokes and clear gaps so it still reads when pressed small. No text, no letters, no numbers, no real-world emblems, no crosses, crescents or stars. Centred, filling about 80 percent of the frame, nothing cut off. Square 1:1 image.", refs=False),
}
for _i, (_shape, _col, _dev) in enumerate(OPT_FLAGS, 1):
    OPT[f'opt-flag-{_i:02d}'] = _opt('cut', f"A coalition flag for a strategy game: {_shape}, drawn as one single flag seen almost flat from the front (a slight cloth ripple only), with no pole. Colours: {_col}. Design: {_dev}. Only flat bold colours and one bold device with clear edges, so it reads at 28 pixels and is easy to tell apart from nineteen other flags. Original abstract design: no text, no letters, no numbers, no stars, no crescents, no crosses, no animals, no real-world national flag, emblem or insignia. " + OPT_STYLE.replace('Palette: dark steel blue, gunmetal, brushed silver and warm gold. ', 'Use only the colours named above. ') + OPT_CUT)

# ---- V85 CITY TEXTURES (docs/CITY-TEXTURES-V85.md): 51 tileable wall (c85f-*) and roof (c85r-*) tiles and 3 crane pictures (c85crane-*)
#   python3 -I tools/gen-art.py --batch --review <the 54 names> (the 3 cranes with --ref ba-construction-2.png, in a batch of their own)  ->  assets/art-src/ba-c85*.png
C85_FACADE = "Style: a seamless, tileable texture of a building's outer wall for a 3D strategy game, seen exactly straight on as a flat orthographic elevation, with no perspective and no vanishing lines. The wall fills the whole square from edge to edge and its pattern runs on past all four edges, so the square repeats left-right and up-down with no visible seam: no ground, no sky, no roof edge, no building corner, no frame or border. Light, soft, perfectly even daylight with no cast shadows, no shading gradient and no vignette; the wall colours are pale and slightly desaturated so the game can tint them, and the window glass is a darker neutral blue-grey. Realistic, lightly weathered materials with clean, simple shapes that stay readable when the square is shown very small. An original, generic design that is not any real building. No text, no letters, no numbers, no signs, no logos, no flags, no people, no plants, no watermark."
C85_ROOF = 'Style: a seamless, tileable texture of a roof surface for a 3D strategy game, seen from directly above as a flat orthographic view. The roof surface fills the whole square from edge to edge and its pattern runs on past all four edges, so the square repeats in both directions with no visible seam: no roof edge, no parapet, no wall, no ground, no frame or border. Light, soft, perfectly even daylight with no cast shadows and no shading gradient; pale, slightly desaturated colours so the game can tint them. Realistic, lightly weathered materials with clean shapes that stay readable when shown very small. An original, generic design. No text, no letters, no numbers, no symbols, no logos, no people, no watermark.'
for _r in ('west', 'east', 'mena', 'asia', 'warm', 'africa', 'all'): STYLES['c85f-' + _r] = C85_FACADE; STYLES['c85r-' + _r] = C85_ROOF
STYLES['c85crane'] = STYLE_V2
REF_INTRO['c85crane'] = ('The attached picture is this game\'s construction-site picture: the STYLE ANCHOR. Match it in camera angle, lighting from the upper left, the clean realistic 3D game-model render, materials, colour palette and the plain light grey background. Draw only the one crane described here, not the site.\n\n')
SUBJECTS['c85f-west-house'] = 'The side wall of a small European family house, exactly two storeys high and two bays wide: pale painted render over a low band of grey stone at the bottom, one front door and one window on the ground floor, two windows upstairs, white window frames, dark glass.'
SUBJECTS['c85f-west-shop'] = 'The front of a two-storey row of small European shops, exactly two storeys high and two shop bays wide: two wide dark shop windows with glazed doors under plain fabric awnings in muted grey-green and dull red on the ground floor, plain pale render with two windows above each shop.'
SUBJECTS['c85f-west-low'] = 'The wall of a European town apartment building in pale buff brick, exactly four storeys high and four window bays wide: sixteen tall windows with white frames and thin stone sills, a thin darker brick band between storeys, every storey the same height and every bay the same width, the windows in a perfectly regular grid.'
SUBJECTS['c85f-west-mid'] = 'The wall of a European mid-rise apartment building in smooth pale cream render, exactly four storeys high and four window bays wide: square windows with grey frames and a small shallow balcony with a slim metal railing under every second window, every storey the same height and every bay the same width, the windows in a perfectly regular grid.'
SUBJECTS['c85f-west-high'] = 'The wall of a modern European residential tower, exactly four storeys high and four bays wide: continuous white concrete balcony slabs with pale frosted glass railings along every storey, floor-to-ceiling dark windows and light wall panels behind them in a perfectly regular rhythm.'
SUBJECTS['c85f-east-house'] = 'The side wall of a small Eastern European village house, exactly two storeys high and two bays wide: pale lime-washed render, simple wooden window frames painted light grey, a plain door on the ground floor, two windows upstairs.'
SUBJECTS['c85f-east-shop'] = 'The front of a two-storey Eastern European corner shop block, exactly two storeys high and two shop bays wide: a ground floor of wide dark shop windows with a plain light-grey fascia band above them, pale concrete render with two windows above each shop.'
SUBJECTS['c85f-east-low'] = 'The wall of a 1950s Eastern European apartment building, exactly four storeys high and four window bays wide: pale ochre-grey render, tall double windows with light frames, a thin cornice line between storeys, every storey the same height and every bay the same width, the windows in a perfectly regular grid.'
SUBJECTS['c85f-east-mid'] = 'The wall of a prefabricated concrete panel housing block, exactly four storeys high and four bays wide: large pale grey concrete panels with thin visible joints between them, one wide window with a dark frame in the middle of each panel, the panel grid and the windows perfectly regular.'
SUBJECTS['c85f-east-high'] = 'The wall of a tall concrete panel residential tower, exactly four storeys high and four bays wide: pale panels with thin joints, a narrow glazed loggia in every second bay with a light concrete parapet, dark windows in the other bays, perfectly regular.'
SUBJECTS['c85f-mena-house'] = 'The side wall of a small Middle Eastern house, exactly two storeys high and two bays wide: smooth pale sand-coloured render, small deep-set windows with simple wooden shutters, a plain arched doorway on the ground floor, a thin plain parapet line at the top edge of the tile.'
SUBJECTS['c85f-mena-shop'] = 'The front of a two-storey row of small Middle Eastern shops, exactly two storeys high and two shop bays wide: two wide shop openings with pale metal roll-up shutters half raised over dark interiors on the ground floor, pale sand render with two small windows above each shop.'
SUBJECTS['c85f-mena-low'] = 'The wall of a Middle Eastern apartment building, exactly four storeys high and four window bays wide: smooth pale sand render, rectangular windows with simple light wooden screens of thin slats, small shallow balconies on alternating bays, every storey the same height and every bay the same width, perfectly regular.'
SUBJECTS['c85f-mena-mid'] = 'The wall of a mid-rise apartment block in a hot dry city, exactly four storeys high and four bays wide: pale beige render, deep-set windows shaded by thin concrete fins and small sun hoods over each window, every storey the same height and every bay the same width, perfectly regular.'
SUBJECTS['c85f-mena-high'] = 'The wall of a modern residential tower in a hot dry city, exactly four storeys high and four bays wide: pale stone-coloured panels framing tall dark windows, a thin horizontal sunshade ledge above every storey, perfectly regular.'
SUBJECTS['c85f-asia-house'] = 'The side wall of a small East Asian town house, exactly two storeys high and two bays wide: pale grey render with a light timber-coloured band at the floor line, sliding windows with thin dark frames, a plain door on the ground floor.'
SUBJECTS['c85f-asia-shop'] = 'The front of a two-storey East Asian row of small shops, exactly two storeys high and two shop bays wide: wide dark glass shop fronts with plain light grey canopies on the ground floor, pale tiled wall with two windows above each shop.'
SUBJECTS['c85f-asia-low'] = 'The wall of an East Asian apartment building clad in small pale grey-white square tiles, exactly four storeys high and four window bays wide: windows with thin aluminium frames and small air-conditioning units on brackets under every second window, every storey the same height and every bay the same width, perfectly regular.'
SUBJECTS['c85f-asia-mid'] = 'The wall of an East Asian mid-rise apartment slab, exactly four storeys high and four bays wide: light grey walls with enclosed glazed balconies with pale railings in every bay, thin horizontal lines at each floor, perfectly regular.'
SUBJECTS['c85f-asia-high'] = 'The wall of an East Asian high-rise apartment tower, exactly four storeys high and four bays wide: pale beige and light grey panels with long horizontal window bands and enclosed balconies with white frames, perfectly regular.'
SUBJECTS['c85f-warm-house'] = 'The side wall of a small house in a warm Latin American or tropical town, exactly two storeys high and two bays wide: pale pastel-tinted render, tall windows with light wooden louvred shutters folded open, a plain door on the ground floor.'
SUBJECTS['c85f-warm-shop'] = 'The front of a two-storey row of small shops in a warm town, exactly two storeys high and two shop bays wide: wide dark shop openings under a plain light concrete canopy on the ground floor, pale pastel render with two windows with small balconies above each shop.'
SUBJECTS['c85f-warm-low'] = 'The wall of a low apartment building in a warm city, exactly four storeys high and four window bays wide: pale pastel-tinted render, tall windows with louvred shutters, small balconies with simple iron railings on alternating storeys, every storey the same height and every bay the same width, perfectly regular.'
SUBJECTS['c85f-warm-mid'] = 'The wall of a mid-rise apartment block in a warm city, exactly four storeys high and four bays wide: pale render with deep continuous balconies along every storey, light concrete railings, dark windows and doors behind them, perfectly regular.'
SUBJECTS['c85f-warm-high'] = 'The wall of a residential tower in a warm humid city, exactly four storeys high and four bays wide: white concrete frame with dark windows, deep shading balconies on every storey with pale railings, perfectly regular.'
SUBJECTS['c85f-africa-house'] = 'The side wall of a small house in an African town, exactly two storeys high and two bays wide: pale painted render over a slightly darker plinth, simple metal-framed windows with light grilles, a plain door on the ground floor.'
SUBJECTS['c85f-africa-shop'] = 'The front of a two-storey row of small shops in an African town, exactly two storeys high and two shop bays wide: wide dark shop openings with pale steel security grilles folded open under a plain concrete overhang, pale render with two windows above each shop.'
SUBJECTS['c85f-africa-low'] = 'The wall of a low apartment building in an African city, exactly four storeys high and four window bays wide: pale painted render, windows with light metal grilles, small concrete balconies on alternating bays, every storey the same height and every bay the same width, perfectly regular.'
SUBJECTS['c85f-africa-mid'] = 'The wall of a mid-rise apartment block in an African city, exactly four storeys high and four bays wide: pale concrete with a regular grid of square windows set in shallow frames and thin horizontal sunshades above them, perfectly regular.'
SUBJECTS['c85f-africa-high'] = 'The wall of a modern office or residential tower in an African city, exactly four storeys high and four bays wide: pale concrete frame and dark glass, slim vertical concrete fins between bays, perfectly regular.'
SUBJECTS['c85f-all-glass'] = 'A glass curtain wall of a modern office tower, exactly four storeys high and four bays wide: large pale blue-grey glass panes held by thin silver mullions, a slightly darker opaque band at each floor slab, perfectly regular.'
SUBJECTS['c85f-all-glass2'] = 'A glass curtain wall of a skyscraper, exactly four storeys high and four bays wide: pale silver-green glass in tall narrow panes with slim vertical mullions, every second mullion a slightly deeper fin, faint lines at each floor, perfectly regular.'
SUBJECTS['c85f-all-ribbon'] = 'The wall of a 1970s office building, exactly four storeys high and four bays wide: continuous horizontal ribbon windows of dark glass across each storey, separated by smooth pale concrete bands of equal height, thin vertical window frames dividing each bay.'
SUBJECTS['c85f-all-stone'] = 'The wall of a stone-clad office building, exactly four storeys high and four bays wide: pale sand-coloured stone panels framing tall recessed windows of dark glass, the stone grid perfectly regular.'
SUBJECTS['c85f-all-metal'] = 'The wall of a modern warehouse or factory, exactly two storeys high and four bays wide: vertical ribbed pale grey metal cladding with faint seams between the sheets and one thin strip of translucent windows high up near the top of the square, perfectly regular.'
SUBJECTS['c85f-all-oldbrick'] = 'The wall of an old industrial mill in muted red-brown brick, exactly four storeys high and four bays wide: tall windows with shallow arched brick tops and small-paned steel frames, brick pilasters between the bays, a thin stone band at each floor, perfectly regular.'
SUBJECTS['c85r-west-flat'] = 'A flat roof of fine pale grey gravel over a membrane, faint darker patches and a few thin straight seams showing through.'
SUBJECTS['c85r-west-pitched'] = 'A pitched roof of clay tiles in straight overlapping rows running left to right, muted terracotta to brown, slight natural variation between tiles.'
SUBJECTS['c85r-east-flat'] = 'A flat roof of pale grey bitumen sheets with thin overlapping seams and a few small round vent caps, evenly spread.'
SUBJECTS['c85r-east-pitched'] = 'A pitched roof of pale grey corrugated fibre-cement sheets, the corrugations running from top to bottom, faint overlaps between sheets.'
SUBJECTS['c85r-mena-flat'] = 'A flat roof terrace of pale sand-coloured square concrete tiles with thin joints, a few small water tanks and pipes evenly spread.'
SUBJECTS['c85r-mena-pitched'] = 'A low-pitched roof of pale sandy clay tiles in straight overlapping rows running left to right, sun-bleached, slight variation between tiles.'
SUBJECTS['c85r-asia-flat'] = 'A flat roof of pale grey concrete with neat rows of small solar water heaters and thin pipes, evenly spread.'
SUBJECTS['c85r-asia-pitched'] = 'A pitched roof of grey glazed clay tiles in straight curved rows running left to right, slight blue-grey variation.'
SUBJECTS['c85r-warm-flat'] = 'A flat roof of pale weathered concrete with a few small water tanks and a low parapet-free surface, faint stains.'
SUBJECTS['c85r-warm-pitched'] = 'A pitched roof of orange-terracotta barrel tiles in straight rows running left to right, sun-faded, slight variation.'
SUBJECTS['c85r-africa-flat'] = 'A flat roof of pale weathered concrete with faint patches and a few small water tanks evenly spread.'
SUBJECTS['c85r-africa-pitched'] = 'A pitched roof of corrugated metal sheets in light grey and faded rust tones, the corrugations running from top to bottom.'
SUBJECTS['c85r-all-plant'] = 'A flat roof of light grey membrane with small rooftop equipment: square air-conditioning units with round fans, short vent pipes and low metal ducts, small and evenly spread.'
SUBJECTS['c85r-all-metalroof'] = 'A roof of ribbed pale grey corrugated metal sheets, the ribs running straight from top to bottom, faint overlaps between the sheets.'
SUBJECTS['c85r-all-skylight'] = 'A flat light grey roof with rows of rectangular skylights of pale bluish frosted glass in metal frames, evenly spaced.'
SUBJECTS['c85crane-tower'] = 'A single tall yellow tower crane standing alone: a square steel lattice mast, a long horizontal lattice jib pointing to the left with a trolley and a hanging hook block on a thin steel cable, a short counter-jib to the right with grey concrete counterweight blocks, a small operator cab at the top of the mast, on a square concrete base. Nothing else in the picture.'
SUBJECTS['c85crane-luff'] = 'A single luffing-jib construction crane standing alone: a slim red and white steel lattice mast and a long lattice jib raised steeply at about sixty degrees toward the upper left, a hook block hanging on a thin cable from its tip, a compact machinery deck and cab at the top of the mast, on a square concrete base. Nothing else in the picture.'
SUBJECTS['c85crane-mobile'] = "A single mobile crane truck standing alone: a yellow four-axle crane truck with its outriggers extended onto small pads and its telescopic boom raised toward the upper left, a hook block hanging on a thin cable from the boom's tip. Nothing else in the picture."
C85_NAMES = ['c85f-west-house', 'c85f-west-shop', 'c85f-west-low', 'c85f-west-mid', 'c85f-west-high', 'c85f-east-house', 'c85f-east-shop', 'c85f-east-low', 'c85f-east-mid', 'c85f-east-high', 'c85f-mena-house', 'c85f-mena-shop', 'c85f-mena-low', 'c85f-mena-mid', 'c85f-mena-high', 'c85f-asia-house', 'c85f-asia-shop', 'c85f-asia-low', 'c85f-asia-mid', 'c85f-asia-high', 'c85f-warm-house', 'c85f-warm-shop', 'c85f-warm-low', 'c85f-warm-mid', 'c85f-warm-high', 'c85f-africa-house', 'c85f-africa-shop', 'c85f-africa-low', 'c85f-africa-mid', 'c85f-africa-high', 'c85f-all-glass', 'c85f-all-glass2', 'c85f-all-ribbon', 'c85f-all-stone', 'c85f-all-metal', 'c85f-all-oldbrick', 'c85r-west-flat', 'c85r-west-pitched', 'c85r-east-flat', 'c85r-east-pitched', 'c85r-mena-flat', 'c85r-mena-pitched', 'c85r-asia-flat', 'c85r-asia-pitched', 'c85r-warm-flat', 'c85r-warm-pitched', 'c85r-africa-flat', 'c85r-africa-pitched', 'c85r-all-plant', 'c85r-all-metalroof', 'c85r-all-skylight', 'c85crane-tower', 'c85crane-luff', 'c85crane-mobile']
C85_REVIEW = ('You are the quality checker for the pictures of a strategy game. Picture 1 is a NEW seamless, tileable building texture (a flat wall elevation or a flat roof surface), made to repeat left-right and up-down.\n\nWhat it was asked to show:\n{what}\n\nThe style it must match: {style}\n\nCheck, each point on its own:\n1. SUBJECT: it shows the surface that was asked for, with the counts asked for (storeys and bays).\n2. TILEABLE: it fills the whole square edge to edge with no ground, sky, roof edge, building corner, parapet, frame or border, so it can repeat without an obvious seam; the pattern is regular.\n3. LIGHT: soft, even light, no cast shadows, no gradient or vignette; pale, near-neutral colours.\n4. NO MARKINGS: no text, letters, numbers, signs, logos, flags, people or watermark, and no drawn outline or border around the picture.\n5. ORIGINAL: not a copy of a real recognisable building.\n\nAnswer with JSON only, in this shape: {{"verdict": "PASS" or "FLAG", "reasons": ["short plain reason"]}}. PASS only if all five are fine. FLAG if any fails or you are unsure, naming the failed point number and a short reason (under 20 words each).')

# ---- V85 CITY TEXTURES, ROUND 2 (job ctex2-1212; docs/CITY-TEXTURES-V85.md "Round 2"). Owner 12 Dec: "Make the textures stronger: bolder,
# more detailed walls and roofs, clearer windows, roof tiles and regional colours, so they show at normal zoom, not only zoomed right in. This
# covers C3 and C4: redo every weak tile". The 50 tiles the game uses are drawn again with these bolder words (same names: the new pictures are
# saved next to the first ones as ba-c85*.v2.png, and so on; tools/c85-prep.py cuts each into its exact repeat). The first round's words stay in
# C85_FACADE_V1 / C85_ROOF_V1 and in the doc. Made with:
#   python3 -I tools/gen-art.py --batch --review <the 50 names in C85_NAMES2>
C85_FACADE_V1, C85_ROOF_V1, C85_REVIEW_V1 = C85_FACADE, C85_ROOF, C85_REVIEW
C85_FACADE = ("Style: a seamless, tileable texture of a building's outer wall for a 3D strategy game whose towns are seen from far away, drawn "
  "exactly straight on as a flat orthographic elevation, with no perspective and no vanishing lines. BOLD AND GRAPHIC: it must still read when "
  "the whole square is shown only 24 pixels wide. The windows are large (each about half of its bay's width and half of its storey's height), "
  "with very dark blue-black glass, thick clean light window frames and a light sill under each; the wall between them is one clear, even, "
  "medium-light regional colour (not white, not pale grey), so the dark windows stand out strongly against it. Fine, subtle material texture "
  "only (render, brick or panel joints), never busy. The wall fills the whole square edge to edge and the pattern is exactly regular: every "
  "storey the same height, every bay the same width, every window the same, the windows in a perfect grid; the pattern runs on past all four "
  "edges so the square repeats left-right and up-down with no seam: no ground, no sky, no roof edge, no cornice, no parapet, no building corner, "
  "no frame or border. Flat, even daylight: no cast shadows, no shading gradient, no vignette, no dark corners. An original, generic design "
  "that is not any real building. No text, no letters, no numbers, no signs, no logos, no flags, no people, no plants, no watermark.")
C85_FACADE_GF = ("Style: a texture of the front of a small building for a 3D strategy game whose towns are seen from far away, drawn exactly "
  "straight on as a flat orthographic elevation, with no perspective. BOLD AND GRAPHIC: it must still read when the whole square is shown "
  "only 24 pixels wide: large dark openings, thick light frames, one clear, even, medium-light regional wall colour (not white, not pale grey), "
  "strong contrast. The square shows exactly two storeys, each exactly half the square's height: the upper storey in the top half and the "
  "ground floor in the bottom half, with a clean straight horizontal line between them exactly halfway up. The upper storey is plain wall with "
  "its windows centred in the top half, so the top half can repeat on top of itself as more storeys with no seam. The wall runs past the left "
  "and right edges so the square repeats left-right: no building corner, no side wall. No roof, no roof edge, no cornice or parapet at the top, "
  "no sky, no ground, no pavement, no step at the bottom, no frame or border. Flat, even daylight: no cast shadows, no shading gradient, no "
  "vignette. An original, generic design. No text, no letters, no numbers, no signs, no logos, no flags, no people, no plants, no watermark.")
C85_ROOF = ("Style: a seamless, tileable texture of a roof surface for a 3D strategy game whose towns are seen from far away, drawn from directly "
  "above as a flat orthographic view. BOLD AND GRAPHIC: it must still read when the whole square is shown only 16 pixels wide: large, clearly "
  "separated elements with strong contrast between them and the dark joints or gaps, in one clear regional colour, not pale and not washed out. "
  "The roof surface fills the whole square edge to edge and its pattern is regular and runs on past all four edges, so the square repeats in "
  "both directions with no seam: no roof edge, no ridge, no parapet, no wall, no ground, no frame or border, and nothing cut in half at an edge "
  "that would not continue on the other side. Flat, even daylight: no cast shadows, no shading gradient, no vignette. An original, generic "
  "design. No text, no letters, no numbers, no symbols, no logos, no people, no watermark.")
for _r in ('west', 'east', 'mena', 'asia', 'warm', 'africa', 'all'): STYLES['c85f-' + _r] = C85_FACADE; STYLES['c85r-' + _r] = C85_ROOF
_GF = {'c85f-%s-%s' % (r, k) for r in ('west', 'east', 'mena', 'asia', 'warm', 'africa') for k in ('house', 'shop')}
_G4 = ', exactly four storeys high and four bays wide, every storey and every bay identical'
SUBJECTS.update({
 # Western Europe, North America, Australia
 'c85f-west-house': 'A small European family house. Upper storey: warm cream-yellow render with two tall white-framed windows with dark glass and dark grey-green open shutters. Ground floor: the same render over a band of grey stone, one dark green front door with a light frame on the left and one white-framed window with shutters on the right.',
 'c85f-west-shop': 'A row of two small European shops. Upper storey: warm cream render with two tall white-framed windows with dark glass above each shop. Ground floor: two wide dark glass shop windows with glazed doors, each under a bold striped fabric awning, one dark green and white, one deep red and white, with a dark grey shop fascia band above them.',
 'c85f-west-low': 'The wall of a European town apartment building in warm honey-buff brick' + _G4 + ': tall windows with bold white frames, white stone sills and a white stone lintel over each, dark glass.',
 'c85f-west-mid': 'The wall of a European mid-rise apartment building in light warm grey-beige render' + _G4 + ': large square windows with white frames and dark glass, each with a slim black metal balcony railing across its lower part, a thin white band at every floor line.',
 'c85f-west-high': 'The wall of a modern European residential tower' + _G4 + ': a bold grid of white concrete floor slabs and white columns, floor-to-ceiling dark windows filling each bay, light grey-blue glass balcony railings along the bottom of every storey.',
 # Eastern Europe and the planned capitals
 'c85f-east-house': 'A small Eastern European village house. Upper storey: pale blue lime-washed render with two white-framed windows with dark glass and white carved window surrounds. Ground floor: the same render over a darker grey plinth, a brown wooden door on the left and one white-framed window on the right.',
 'c85f-east-shop': 'A two-storey Eastern European corner shop block. Upper storey: light ochre-grey render with two white-framed windows with dark glass above each shop. Ground floor: one wide row of large dark shop windows with aluminium frames under a bold faded blue fascia band.',
 'c85f-east-low': 'The wall of a 1950s Eastern European apartment building in warm ochre-yellow render' + _G4 + ': tall double windows with bold white frames and dark glass, a white moulded surround round each window, a white cornice line at every floor.',
 'c85f-east-mid': 'The wall of a prefabricated concrete panel housing block' + _G4 + ': one large light grey concrete panel per bay and storey with clear dark joints between the panels, one wide window with a white frame and dark glass in the middle of each panel, a band of faded blue-green tiles under each window.',
 'c85f-east-high': 'The wall of a tall concrete panel residential tower' + _G4 + ': light grey panels with clear dark joints, in every bay a wide window with a white frame and dark glass above a solid light concrete balcony parapet with a band of faded terracotta-red tiles.',
 # Middle East, North Africa, South Asia, the Gulf
 'c85f-mena-house': 'A small Middle Eastern house. Upper storey: smooth warm sand-beige render with two small deep-set windows with dark glass and turquoise-painted wooden shutters folded open. Ground floor: the same render, a dark wooden door under a round arch on the left and one window with a turquoise shutter on the right.',
 'c85f-mena-shop': 'A row of two small Middle Eastern shops. Upper storey: warm sand render with two small windows with dark glass and light wooden frames above each shop. Ground floor: two wide shop openings with dark interiors, each with a light grey metal roll-up shutter raised to the top and a bold faded green fascia above.',
 'c85f-mena-low': 'The wall of a Middle Eastern apartment building in warm light limestone colour' + _G4 + ': tall rectangular windows with dark glass, each half covered by a bold brown wooden lattice screen (mashrabiya) in a white stone frame.',
 'c85f-mena-mid': 'The wall of a mid-rise apartment block in a hot dry city in warm beige render' + _G4 + ': large windows with dark glass set deep inside bold square white concrete sunshade frames that stand out from the wall, one per bay.',
 'c85f-mena-high': 'The wall of a modern tower in a hot dry city' + _G4 + ': warm sand-coloured stone panels framing tall dark windows, a bold white horizontal sunshade ledge across the top of every window row.',
 # East Asia
 'c85f-asia-house': 'A small East Asian town house. Upper storey: light grey render with two wide sliding windows with dark glass and thin dark aluminium frames, a band of dark brown timber at the floor line. Ground floor: the same render, a dark grey roll-up garage door on the left and a dark glass sliding door on the right.',
 'c85f-asia-shop': 'A two-storey East Asian row of two small shops. Upper storey: light beige tiled wall with two wide windows with dark glass and white frames above each shop. Ground floor: wide dark glass shop fronts under a bold light blue-grey canopy band across the whole width.',
 'c85f-asia-low': 'The wall of an East Asian apartment building clad in small light beige-white square tiles' + _G4 + ': wide windows with dark glass and silver aluminium frames, a small white air-conditioning unit on a bracket under each window, a thin grey line at every floor.',
 'c85f-asia-mid': 'The wall of an East Asian mid-rise apartment slab' + _G4 + ': light grey walls, in every bay an enclosed glazed balcony with dark glass, bold white frames and a white solid lower panel, a darker grey line at every floor.',
 'c85f-asia-high': 'The wall of an East Asian high-rise apartment tower' + _G4 + ': light beige panels with one long horizontal band of dark windows with white frames across each storey, a white enclosed balcony box in every bay below the window band.',
 # Latin America and the tropics
 'c85f-warm-house': 'A small house in a warm Latin American town. Upper storey: bold warm coral-pink render with two tall windows with dark glass, bold white window surrounds and dark green wooden shutters folded open. Ground floor: the same coral render over a white plinth band, a dark green wooden door with a white surround on the left and one shuttered window on the right.',
 'c85f-warm-shop': 'A row of two small shops in a warm Latin American town. Upper storey: bold warm ochre-yellow render with two tall windows with dark glass, white surrounds and a small black iron balcony railing above each shop. Ground floor: two wide dark shop openings with light grey metal shutters raised to the top under a plain white concrete canopy band.',
 'c85f-warm-low': 'The wall of a low apartment building in a warm city in bold warm apricot-orange render' + _G4 + ': tall windows with dark glass, bold white window surrounds, dark green louvred shutters folded open, a small black iron balcony railing under each window.',
 'c85f-warm-mid': 'The wall of a mid-rise apartment block in a warm city in light turquoise and white' + _G4 + ': a white concrete balcony slab along every storey with a white solid parapet, turquoise-painted wall behind with dark windows and dark glass doors.',
 'c85f-warm-high': 'The wall of a residential tower in a warm humid city' + _G4 + ': a bold white concrete frame of slabs and columns, dark windows filling each bay, a light sea-green glass balcony railing along the bottom of every storey.',
 # Sub-Saharan Africa
 'c85f-africa-house': 'A small house in an African town. Upper storey: warm terracotta-orange render with two windows with dark glass behind bold white metal security grilles. Ground floor: the same render over a dark red-brown plinth band, a bold blue painted metal door on the left and one window with a white grille on the right.',
 'c85f-africa-shop': 'A row of two small shops in an African town. Upper storey: light yellow render with two windows with dark glass and white grilles above each shop. Ground floor: two wide dark shop openings with grey steel security gates folded to the sides, each shop front painted a bold colour band above the opening, one blue and one red.',
 'c85f-africa-low': 'The wall of a low apartment building in an African city in warm pale yellow render' + _G4 + ': windows with dark glass behind bold white metal grilles, a white concrete frame round each window.',
 'c85f-africa-mid': 'The wall of a mid-rise apartment block in an African city in light warm grey-beige concrete' + _G4 + ': square windows with dark glass set in bold deep white concrete box frames, one per bay.',
 'c85f-africa-high': 'The wall of a modern office tower in an African city' + _G4 + ': a white concrete frame, tall dark blue glass windows filling each bay, a bold slim white vertical fin between every bay.',
 # shared
 'c85f-all-glass': 'A glass curtain wall of a modern office tower' + _G4 + ': large dark blue-green glass panes, one per bay and storey, held by bold bright silver mullions, a lighter grey opaque spandrel band at each floor slab.',
 'c85f-all-glass2': 'A glass curtain wall of a skyscraper' + _G4 + ': dark teal glass in each bay split by one thin silver mullion, a bold light silver vertical fin between every bay, a thin silver line at each floor.',
 'c85f-all-ribbon': 'The wall of a 1970s office building' + _G4 + ': one continuous horizontal ribbon window of dark glass across each storey, taking the upper half of the storey, a smooth white concrete band of the same height below it, thin silver vertical window frames, four panes per bay.',
 'c85f-all-stone': 'The wall of a stone-clad office building' + _G4 + ': warm sand-coloured stone panels in a bold regular grid framing one tall recessed window of dark glass with a dark bronze frame in every bay.',
 'c85f-all-metal': 'The wall of a modern warehouse or factory, exactly two storeys high and four bays wide: vertical ribbed light grey-blue metal cladding with clear vertical ribs, one bold continuous strip of dark windows high up across each storey, a white trim line under each strip.',
 'c85f-all-oldbrick': 'The wall of an old industrial mill in bold red-brown brick' + _G4 + ': tall windows with dark glass, small-paned white steel frames and a shallow brick arch over each, a light stone band at every floor line.',
 # roofs
 'c85r-west-flat': 'A flat roof of medium grey gravel over a membrane, with a regular grid of slightly lighter square paving slabs and a few small dark round vent caps evenly spread.',
 'c85r-west-pitched': 'A pitched roof of bold terracotta-red clay tiles laid in exactly eight straight rows running left to right, each row with a clear dark shadow line under its lower edge, the tiles staggered row to row.',
 'c85r-east-flat': 'A flat roof of dark grey bitumen sheets in long strips running left to right with clear lighter overlapping seams between them and a few small round light grey vent caps evenly spread.',
 'c85r-east-pitched': 'A pitched roof of green-painted standing-seam metal sheets, bold straight light ridges running from top to bottom every few centimetres apart, a slightly faded green.',
 'c85r-mena-flat': 'A flat roof terrace of light sand-coloured square concrete tiles with clear grey joints in a regular grid, with a few small white cylindrical water tanks lying evenly spread.',
 'c85r-mena-pitched': 'A low-pitched roof of warm sandy-ochre clay tiles laid in exactly eight straight rows running left to right, each row with a clear dark line under its lower edge, sun-bleached.',
 'c85r-asia-flat': 'A flat roof of light grey concrete with neat rows of small solar water heaters: dark blue panels with a white tank above each, in a regular grid.',
 'c85r-asia-pitched': 'A pitched roof of dark blue-grey glazed clay tiles in exactly eight straight curved rows running left to right, each row with a bold light highlight along its rounded top and a dark line under it.',
 'c85r-warm-flat': 'A flat roof of light weathered concrete divided by clear grey joints into large squares, with a few small dark blue plastic water tanks evenly spread.',
 'c85r-warm-pitched': 'A pitched roof of bold orange-terracotta barrel tiles in exactly eight straight rows running left to right, the rounded tiles alternating up and down with clear dark gaps between them.',
 'c85r-africa-flat': 'A flat roof of light weathered concrete with clear grey joints in large squares and a few small black plastic water tanks evenly spread.',
 'c85r-africa-pitched': 'A pitched roof of corrugated metal sheets in a patchwork of rust-red, brown and light grey sheets, bold corrugations running from top to bottom.',
 'c85r-all-plant': 'A flat roof of light grey membrane in large panels with clear darker seams, with small rooftop equipment in a regular grid: square white air-conditioning units with dark round fans and short dark vent pipes.',
 'c85r-all-metalroof': 'An industrial roof of ribbed light blue-grey metal sheets, bold ribs running straight from top to bottom, with one long strip of white translucent skylight panels running from top to bottom.',
})
STYLE_BY_NAME = {_n: C85_FACADE_GF for _n in _GF}   # (each house and shop its own style paragraph: two storeys, the ground floor in the bottom half)
C85_NAMES2 = [n for n in C85_NAMES if n.startswith(('c85f-', 'c85r-')) and n != 'c85r-all-skylight']
C85_REVIEW = ('You are the quality checker for the pictures of a strategy game. Picture 1 is a NEW building texture (a flat wall elevation or a flat roof surface) that the game repeats over its buildings, seen from far away.\n\nWhat it was asked to show:\n{what}\n\nThe style it must match: {style}\n\nCheck, each point on its own:\n1. SUBJECT: it shows the surface that was asked for, with the counts asked for (storeys and bays, or rows).\n2. REGULAR: it fills the whole square edge to edge with no ground, sky, roof edge, building corner, parapet, frame or border; the pattern is exactly regular (every storey, bay or row the same).\n3. LIGHT: flat even light, no cast shadows, no gradient, vignette or dark corners.\n4. BOLD: it would still read when shown very small: strong contrast (dark windows or joints against a clear medium-light colour), not pale or washed out.\n5. NO MARKINGS: no text, letters, numbers, signs, logos, flags, people or watermark.\n\nAnswer with JSON only, in this shape: {{"verdict": "PASS" or "FLAG", "reasons": ["short plain reason"]}}. PASS only if all five are fine. FLAG if any fails or you are unsure, naming the failed point number and a short reason (under 20 words each).')

def building(name): return name.rsplit('-', 1)[0]   # naval-yard-3 -> naval-yard

def prompt(name): return SUBJECTS[name] + '\n\n' + (STYLE_BY_NAME.get(name) or STYLES.get(building(name), STYLE_V2 if name.startswith('v2-') else STYLE))

def stem(name): return name if name in LOBBY_PICS or name in ICONS or name in RES_ICONS or name in R_BANNERS or name in R_ICONS or name in UNIT_LOOKS or name in MOMENTS or name in OPT else f'ba-{name}'

def free_path(name, force):
    p = os.path.join(OUT, f'{stem(name)}.png')
    taken = lambda q: os.path.exists(q) or os.path.exists(q[:-4] + '.webp')
    if force or not taken(p): return p
    v = 2
    while taken(os.path.join(OUT, f'{stem(name)}.v{v}.png')): v += 1
    return os.path.join(OUT, f'{stem(name)}.v{v}.png')

def shrunk(src):
    """the picture shrunk to SHRINK, centred on its own background grey (the median of its border), as PNG bytes"""
    from PIL import Image
    im = Image.open(src).convert('RGB'); w, h = im.size
    border = [im.getpixel((x, y)) for x in range(0, w, 8) for y in (0, h - 1)] + [im.getpixel((x, y)) for y in range(0, h, 8) for x in (0, w - 1)]
    bg = tuple(sorted(c[i] for c in border)[len(border) // 2] for i in range(3))
    out = Image.new('RGB', (w, h), bg); sm = im.resize((round(w * SHRINK), round(h * SHRINK)), Image.LANCZOS)
    out.paste(sm, ((w - sm.width) // 2, (h - sm.height) // 2)); b = io.BytesIO(); out.save(b, 'PNG'); return b.getvalue()

def cutout(im, lo=14, hi=48, pad=0.06):
    """the icon with its plain grey background made transparent: pixels joined to the border whose colour is within hi of
    the background grey (median of the border) are background, fading from opaque at hi to clear at lo (edges keep their
    colour, un-mixed from the grey); trimmed to the icon and centred on a square with a small margin"""
    import numpy as np
    from PIL import Image, ImageDraw
    a = np.asarray(im.convert('RGB')).astype(np.float32); h, w, _ = a.shape
    border = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]); bg = np.median(border, 0)
    d = np.sqrt(((a - bg) ** 2).sum(-1))
    m = Image.fromarray(np.where(d < hi, 255, 0).astype(np.uint8)).copy()   # a copy: floodfill does nothing on the read-only array view
    for xy in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)):
        if m.getpixel(xy) == 255: ImageDraw.floodfill(m, xy, 128)
    joined = np.asarray(m) == 128
    al = np.where(joined, np.clip((d - lo) / (hi - lo), 0, 1), 1.0)
    rgb = np.where(al[..., None] > 0.02, (a - (1 - al[..., None]) * bg) / np.maximum(al[..., None], 0.02), 0)
    out = np.dstack([np.clip(rgb, 0, 255), al * 255]).astype(np.uint8)
    ys, xs = np.nonzero(al > 0.02); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    cut = Image.fromarray(out, 'RGBA').crop((x0, y0, x1, y1)); side = round(max(cut.size) * (1 + 2 * pad))
    sq = Image.new('RGBA', (side, side), (0, 0, 0, 0)); sq.paste(cut, ((side - cut.width) // 2, (side - cut.height) // 2)); return sq

def image_part(r):
    if isinstance(r, bytes): return {'inlineData': {'mimeType': 'image/png', 'data': base64.b64encode(r).decode()}}
    mime = {'jpg': 'image/jpeg', 'jpeg': 'image/jpeg', 'webp': 'image/webp'}.get(os.path.splitext(r)[1].lower().lstrip('.'), 'image/png')
    return {'inlineData': {'mimeType': mime, 'data': base64.b64encode(open(r, 'rb').read()).decode()}}

def grow_src(before):
    """the picture a GROWS level or a province edit is made from: ba-<before>.png, or its kept .webp once the PNG work file is gone"""
    p = os.path.join(OUT, f'ba-{before}.png'); w = p[:-4] + '.webp'
    return p if os.path.exists(p) or not os.path.exists(w) else w

def request(name, refs, change=None):
    """the generateContent request body for a name (SUBJECTS or GROWS), or for an --edit (change set)"""
    if change is not None:
        REF_USED[name] = [os.path.relpath(x, ROOT) for x in refs if isinstance(x, str)]
    if change is not None: text, images = (AB_EDIT_MODEL if name in AB_REDO_MODEL else AB_EDIT if name in AB_REDOS else PROV_EDIT if name in PROV_EDITS else EDIT_V2 if name.startswith('v2-') else EDIT_HQ if name in HQ_EDITS else EDIT).format(change), refs
    elif name in AB_GROWS:   # all buildings, step 2: one edit of the level below (countryside: of level 1), shrunk to make room
        before, s, text, _ = AB_GROWS[name]; src = os.path.join(OUT, f'ba-{before}.png')
        if not os.path.exists(src):
            if not PRINT_ONLY: raise SystemExit(f'{name} is an edit of {os.path.relpath(src, ROOT)}, which is not there yet: make it first (one batch a level)')
            images = []
        else: images = [ab_shrunk(src, s)]
        REF_USED[name] = [os.path.relpath(src, ROOT) + f' (shrunk to {s} in the middle of the frame)']
    elif name in MERC_REFS:   # the Mercenary Outpost (province rule): the camera reference, and the one anchor when its test or level says so
        k = MERC_REFS[name]; images = [os.path.join(OUT, PROV_CAM_REF)] + ([os.path.join(OUT, PROV_ANCHOR)] if k == 'cam+anchor' else [])
        text = PROV_INTRO[k] + prompt(name); REF_USED[name] = [os.path.relpath(x, ROOT) for x in images]
    elif name in GROWS:
        before, add = GROWS[name]; src = grow_src(before)
        if not os.path.exists(src): raise SystemExit(f'{name} grows from {os.path.relpath(src, ROOT)}, which is not there yet')
        text, images = GROW_TEXT.get(building(name), GROW).format(add, GROW_END.get(building(name), GROW_END['recruiting-office'])), [shrunk(src)]
    elif name in REDRAWS:
        src, desc = REDRAWS[name]; src = os.path.join(OUT, src)
        if not os.path.exists(src): raise SystemExit(f'{name} is redrawn from {os.path.relpath(src, ROOT)}, which is not there')
        text, images = REDRAW.format(desc), [src]
    elif name in UNIT_LOOKS:   # a unit look: a new picture drawn from its text, with its reference pictures attached
        u = UNIT_LOOKS[name]; paths = [ul_path(r) for r in u['refs']]
        if not PRINT_ONLY and not all(paths): raise SystemExit(f'{name} needs {[r for r, p in zip(u["refs"], paths) if not p]} first: make the side view before the pictures made from it (one batch after the other)')
        text, images = unit_request_text(name), [p for p in paths if p]
        REF_USED[name] = [os.path.relpath(p, ROOT) if p else r + ' (not made yet)' for r, p in zip(u['refs'], paths)]
        return {'contents': [{'parts': [{'text': text}] + [image_part(p) for p in images]}],
                'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': u['aspect'], 'imageSize': '1K'}}}
    elif name in LOBBY_PICS:   # a lobby picture: its text and style, its references attached (docs/SHOP-SUBSCRIPTION-PROPOSAL.md 5)
        P = LOBBY_PICS[name]; paths = [os.path.join(ROOT, r) for r in P['refs']]
        if not PRINT_ONLY and not all(os.path.exists(q) for q in paths): raise SystemExit(f'{name} needs {P["refs"]}')
        REF_USED[name] = list(P['refs'])
        return {'contents': [{'parts': [{'text': lb_text(name)}] + [image_part(q) for q in paths if os.path.exists(q)]}],
                'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': P['aspect'], 'imageSize': P['size']}}}
    elif name in OPT:   # candidates for the owner (logos, app icons, gold stamp, coalition flags)
        P = OPT[name]; paths = [os.path.join(ROOT, r) for r in P['refs']]; REF_USED[name] = list(P['refs'])
        return {'contents': [{'parts': [{'text': ('Match only the glossy rendering style of the attached reference icons, not their subject.\n\n' if paths else '') + P['text']}] + [image_part(q) for q in paths]}],
                'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': '3:2' if name.startswith('opt-logo') else '1:1', 'imageSize': '1K'}}}
    elif name in ICON_EDITS:
        before, text = ICON_EDITS[name]; src = os.path.join(OUT, f'{before}.grey.png')
        if not os.path.exists(src): raise SystemExit(f'{name} is made from {os.path.relpath(src, ROOT)}, which is not there yet')
        images = [src]
    elif name in ICONS: text, images = ICONS[name], []
    elif name in RES_ICONS:
        text, images = RES_ICONS[name] + '\n\n' + RES_STYLE_BY.get(name, RES_STYLE), [os.path.join(OUT, r) for r in RES_REFS_BY.get(name, RES_REFS)]
        miss = [os.path.relpath(x, ROOT) for x in images if not os.path.exists(x)]
        if miss and not PRINT_ONLY: raise SystemExit(f'{name} is drawn with {miss} attached, which are not there yet: make them first (a batch before)')
        images = [x for x in images if os.path.exists(x)]
    elif name in MOMENTS:   # a big-moment scene: the start screen's war room (--ref) at another moment
        REF_USED[name] = [os.path.relpath(os.path.abspath(x), ROOT) for x in refs]
        return {'contents': [{'parts': [{'text': MOMENTS[name] + '\n\n' + M_STYLE}] + [image_part(r) for r in refs]}],
                'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': '21:9', 'imageSize': '2K'}}}
    elif name in R_BANNERS or name in R_ICONS:   # the research screen: no reference picture, the shared style
        ban = name in R_BANNERS
        return {'contents': [{'parts': [{'text': (R_BANNERS if ban else R_ICONS)[name] + '\n\n' + (R_BANNER if ban else R_ICON) + '\n\n' + R_STYLE}]}],
                'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': '21:9' if ban else '1:1', 'imageSize': '2K' if ban else '1K'}}}
    elif name in AB_SUBJECTS:   # all buildings, step 1: the style anchor (and, province rule, the camera reference first), whatever --ref says
        images = [os.path.join(OUT, r) for r in AB_REFS[name]]
        if not PRINT_ONLY and not all(os.path.exists(x) for x in images): raise SystemExit(f'{name} needs {AB_REFS[name]} in assets/art-src')
        text = (AB_PROV_INTRO if name in AB_PROV else AB_INTRO) + prompt(name); REF_USED[name] = [os.path.relpath(x, ROOT) for x in images]
    else:
        text, images = prompt(name), refs
        if name in LI_NAMES and refs: REF_USED[name] = [os.path.relpath(os.path.abspath(x), ROOT) for x in refs]   # (the check compares style with them)
        if refs and building(name) in REF_INTRO: text = REF_INTRO[building(name)] + text
        elif refs and building(name) in STYLES:   # a detail reference only (e.g. a top-down crop of another base)
            text = ('The attached picture is a top-down detail crop of another military base. Match only its realistic level of '
                    'detail, its materials and textures; use the camera, background and layout described here, not the '
                    "picture's.\n\n") + text
        elif refs: text = ('Match the rendering style, camera angle, palette, lighting and plain grey background of the attached '
                           'reference picture(s), but draw the facility described here.\n\n') + text
    return {'contents': [{'parts': [{'text': text}] + [image_part(r) for r in images]}],
            'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': '1:1', 'imageSize': '1K'}}}

def call(method, path, body=None):
    headers = {'Content-Type': 'application/json'}
    if os.environ.get('GEMINI_API_KEY'): headers['x-goog-api-key'] = os.environ['GEMINI_API_KEY']
    req = urllib.request.Request(API + path, json.dumps(body).encode() if body is not None else None, headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=300) as r: return json.load(r)
    except urllib.error.HTTPError as e:
        try: msg = json.load(e).get('error', {}).get('message', '')
        except Exception: msg = ''
        raise SystemExit(f'API error {e.code}: {msg}')

def save(name, reply, force, batch):
    """saves the picture of one reply, logs its cost; returns the path or None"""
    u = reply.get('usageMetadata', {})
    usd = ((u.get('candidatesTokenCount', 0) + u.get('thoughtsTokenCount', 0)) * OUT_USD + u.get('promptTokenCount', 0) * IN_USD) * (BATCH if batch else 1)
    data = next((base64.b64decode(p['inlineData']['data']) for c in reply.get('candidates', [])
                 for p in c.get('content', {}).get('parts', []) if 'inlineData' in p and not p.get('thought')), None)
    p = None
    if data:
        from PIL import Image   # saved as a true PNG whatever format the API returns
        p = free_path(name, force); im = Image.open(io.BytesIO(data))
        print(f'  {name}: reply picture {im.size[0]}x{im.size[1]}')
        if name in OPT:
            if OPT[name]['kind'] == 'cut': im.save(p[:-4] + '.grey.png'); cutout(im).save(p)
            else: im.save(p)
        elif name in ICONS or (name in LOBBY_PICS and LOBBY_PICS[name]['kind'] == 'cut'): im.save(p[:-4] + '.grey.png'); cutout(im).save(p)
        elif name in LOBBY_PICS: p = p[:-4] + '.webp'; im.convert('RGB').save(p, 'WEBP', quality=92, method=6)
        elif name in R_BANNERS or name in R_ICONS or name in UNIT_LOOKS or name in MOMENTS: p = p[:-4] + '.webp'; im.convert('RGB').save(p, 'WEBP', quality=95 if name in UNIT_LOOKS else 92, method=6)   # research sources: webp q92, not big PNGs
        else: im.save(p)
    verdict, reasons = (review(name, p[:-4] + '.grey.png' if name in LOBBY_PICS and LOBBY_PICS[name]['kind'] == 'cut' else p) if REVIEW and p else (None, []))   # the check only flags; nothing is redone
    with open(LOG, 'a') as f:
        row = {'name': name, 'file': p and os.path.relpath(p, ROOT), 'batch': batch, 'usd_est': round(usd, 4),
               'tokens': {k: u.get(k) for k in ('promptTokenCount', 'candidatesTokenCount', 'thoughtsTokenCount')}}
        if verdict: row['review'], row['review_reasons'] = verdict, reasons
        f.write(json.dumps(row) + '\n')
    if p: print(f'{os.path.relpath(p, ROOT)}  (~${usd:.4f})')
    if verdict: print(f'  check: {verdict}' + ''.join(f'\n    - {x}' for x in reasons) + ('\n  (flag only: nothing is redone; show the owner and ask)' if verdict == 'FLAG' else ''))
    if not p: print(f'{name}: no picture in the reply, finish {[c.get("finishReason") for c in reply.get("candidates", [])]} '
                f'{reply.get("promptFeedback", "")}  (~${usd:.4f})')
    return p

def batch_run(jobs, force):
    """jobs: [(name, request body)] sent as one batch job; waits for it and saves the pictures"""
    body = {'batch': {'display_name': 'gen-art ' + ' '.join(n for n, _ in jobs)[:100],
                      'input_config': {'requests': {'requests': [{'request': r, 'metadata': {'key': n}} for n, r in jobs]}}}}
    op = call('POST', f'models/{MODEL}:batchGenerateContent', body)
    job = op.get('name') or op.get('metadata', {}).get('name')
    print(f'batch job {job} sent ({len(jobs)} pictures); waiting (if stopped: --collect {job})', flush=True)
    collect(job, force)

def collect(job, force):
    t0 = time.time()
    while True:
        op = call('GET', job)
        state = op.get('metadata', {}).get('state') or op.get('state', '')
        if op.get('done') or state.endswith(('SUCCEEDED', 'FAILED', 'CANCELLED', 'EXPIRED')): break
        print(f'  {state or "pending"} after {int(time.time() - t0)} s', flush=True); time.sleep(30)
    if op.get('error'): raise SystemExit(f'batch job failed: {op["error"].get("message", op["error"])}')
    out = op.get('response') or op.get('metadata', {}).get('output') or {}
    items = out.get('inlinedResponses', {}).get('inlinedResponses', [])
    if not items: raise SystemExit(f'batch job {job} ended ({state}) with no inline replies')
    for it in items:
        name = it.get('metadata', {}).get('key', 'unknown')
        if 'error' in it: print(f'{name}: error {it["error"].get("message", it["error"])}'); continue
        save(name, it.get('response', {}), force, True)

def doc_unit(key):
    """the markdown section of docs/UNIT-LOOKS-PROMPTS.md for one unit (printed; paste or append it): the unit-specific words of all 15 looks, and how the 45 prompts are put together"""
    d = UD[key]; C = UL_CLS[d['cls']]; u = d['label']; GN = {'nato': 'US/NATO', 'east': 'Eastern', 'china': 'China', 'europe': 'Europe', 'export': 'Export'}
    if d.get('only'):   # a unique unit: one group, one look, 3 prompts
        g = d['only']; fam, gl = d['groups'][g]
        o = [f"#### {u[0].upper() + u[1:]} (`{key}`, {GN[g]} only): 3 prompts, built from these words", '',
             f"Class of picture: `{d['cls']}`. One look, in its own group only. Files: `assets/art-src/ul-{key}-{g}-1-<side|scene|top>.webp` (the look number is always 1, so the picture lookup and `--match ul-{key}-{g}-1` work as for every other unit). Each prompt is `prefix` + blank line + `subject` + blank line + `style`, exactly as `python3 -I tools/gen-art.py --dry-run ul-{key}-{g}-1-side` prints it; the prefix is the look-1 one.", '',
             f"- **Side frame:** {d['side'].format(u=u)}" + (' ' + d['note'] if d['note'] else ''),
             f"- **Top-down frame:** {d['top'].format(u=u)}" + (' ' + d['note'] if d['note'] else ''),
             f"- **Card scene:** \"A single {u} {d['action']}. The setting: {d['setting'][g]}. {d['scene_frame']} The {u} is described in words as: <the words below>\""] + ([f"- **Side view style (this unit's own, instead of the shared one):** {d['side_style']}"] if d['side_style'] != STYLE_V2_SIDE else []) + [
             f"- **Family look:** {fam} Paint: {d['paint'][g]}.", f"- **The one look (all levels):** {d['gens'][0]}{gl[0]}", f"- **Extra sentence after the tail of the description:** {d['rule']}", '']
        print('\n'.join(o)); return
    L1 = d['looks'] == (1,)   # look 1 only (the new ships, owner 28 November 2026): 15 prompts
    o = [f"### {u[0].upper() + u[1:]} (`{key}`): " + ("15 prompts, look 1 only, built from these words" if L1 else "45 prompts, built from these words"), '',
         f"Class of picture: `{d['cls']}`. Files: `assets/art-src/ul-{key}-<group>-<look>-<side|scene|top>.webp`. " + (f"Only look 1 of each group is built for now (`ul-{key}-<group>-1-<kind>`); looks 2 and 3 can be added later with the same frames. Batches: 1 = the 5 look-1 side views, 2 = the 10 scenes and top-downs (each from its own side view)." if L1 else "Batches: 1 = the 5 look-1 side views, 2 = the 10 look-2 and look-3 side views, 3 = the 30 scenes and top-downs (each from its own side view)."), '',
         f"Each prompt is `prefix` + blank line + `subject` + blank line + `style`, exactly as `python3 -I tools/gen-art.py --dry-run ul-{key}-nato-1-side` prints it. The prefix, the style and the class frames are the shared blocks of the section \"The other units\" above; what is unit-specific is below.", '',
         f"- **Side frame:** {d['side'].format(u=u)}" + (' ' + d['note'] if d['note'] else ''),
         f"- **Top-down frame:** {d['top'].format(u=u)}" + (' ' + d['note'] if d['note'] else ''),
         f"- **Card scene:** \"A single {u} {d['action']}. The setting: <the group's setting>. {d['scene_frame']} The {u} is described in words as: <the look's words>\""] + ([f"- **Extra sentence after the tail of every description:** {d['rule']}"] if d['rule'] else []) + ['']
    if d['side_style'] != STYLE_V2_SIDE: o[-1:-1] = [f"- **Side view style (this unit's own, instead of the shared one):** {d['side_style']}"]
    for g in UNIT_GROUPS:
        fam, gl = d['groups'][g]
        o += [f"#### {GN[g]}", '', f"- **Setting of the card scene:** {d['setting'][g]}.", f"- **Family look:** {fam} Paint: {d['paint'][g]}."]
        for n in d['looks']: o.append(f"- **Look {n} (levels {['1-3', '4-6', '7-8'][n - 1]}):** {d['gens'][n - 1]}{gl[n - 1]}")
        o.append('')
    print('\n'.join(o))

def doc_shared():
    """the shared blocks of the other units' prompts, as the section header of docs/UNIT-LOOKS-PROMPTS.md part 5"""
    q = lambda t: '```text\n' + t + '\n```\n'
    o = ['## 5. The other units (owner: "make the rest, with the Gemini check on every picture", 2026-11-19)', '',
         "The tank's pattern for every other unit with looks: 5 groups x 3 looks x 3 kinds = 45 pictures a unit, no shared designs. The unit-specific words (frames, scene action, family look, paint, setting and the three generations of each group) are written per unit below; the blocks every unit shares are here. `python3 -I tools/gen-art.py --dry-run ul-<unit>-<group>-<look>-<kind>` prints any complete prompt (free).", '',
         '**What the tank sets taught, now in every prompt.** The top-down keeps exactly the same layout of hatches, turrets, sensors, stowage and weapons as the side view, on the same side, not mirrored, nothing added or dropped (the three-way check flagged 8 of the 15 tank looks for this). Light from the upper left in every kind. The top-down has no shadow on the grey (the map draws its own); `prep-art.py` also removes any shadow left. The card scenes stay photo-real. Nothing flagged is redone: the owner decides.', '',
         '**Side view, look 1 (prefix):**', q(UNIT_PREFIX_SIDE_NEW), '**Side view, looks 2 and 3 (prefix; the group\'s look-1 side view is attached as the third picture):**', q(UNIT_PREFIX_SIDE_FAMILY),
         '**Side view style:**', q(STYLE_V2_SIDE), '**Card scene prefix** (`{detail}` is the class\'s list of parts):', q(UL_PREFIX_SCENE), '**Card scene style:**', q(STYLE_UL_SCENE),
         '**Top-down prefix:**', q(UL_PREFIX_TOP), '**Top-down style** (the crop sentence is the class\'s):', q(STYLE_UL_TOP), '**Tail of every unit description:**', q(UL_UNIT_TAIL), '']
    for c, C in UL_CLS.items():
        o += [f"**Class `{c}`: parts to keep the same:** {C['detail']}", f"- crop sentence of the top-down: {C['crop']}", f"- paint by group: " + '; '.join(f"{g}: {UL_PAINT[c][g]}" for g in UNIT_GROUPS), '']
    o += ['**Card scene settings by class and group**', '']
    for nm, T in (('ground units', UL_LAND), ('aircraft', UL_SKY), ('helicopters', UL_LOW), ('ships and submarines', UL_SEA)):
        o += [f"- {nm}: " + '; '.join(f"{g}: {T[g]}" for g in UNIT_GROUPS)]
    print('\n'.join(o) + '\n')

def prep_opt(names):
    """the option candidates as webp into assets/art/opt-*.webp: flags 192 px with alpha, icons 512 px, stamp 256 px, logos 768 px wide (no API call)"""
    from PIL import Image
    for n in names or list(OPT):
        k = OPT[n]['kind']; src = os.path.join(OUT, f'{n}.png')
        if not os.path.exists(src): print(f'{n}: not made'); continue
        im = Image.open(src); dst = os.path.join(ROOT, 'assets', 'art', f'{n}.webp')
        if n.startswith('opt-flag'): im.convert('RGBA').resize((192, 192), Image.LANCZOS).save(dst, 'WEBP', quality=88, method=6)
        elif n.startswith('opt-icon'): im.convert('RGB').resize((512, 512), Image.LANCZOS).save(dst, 'WEBP', quality=90, method=6)
        elif k == 'stamp': im.convert('L').resize((256, 256), Image.LANCZOS).save(dst, 'WEBP', quality=90, method=6)
        else:
            im = im.convert('RGBA'); a = im.getchannel('A').getbbox(); im = im.crop(a); im = im.resize((768, round(768 * im.height / im.width)), Image.LANCZOS); im.save(dst, 'WEBP', quality=90, method=6)
        print(f'{os.path.relpath(dst, ROOT)}  {os.path.getsize(dst) // 1024} KB')

def main(a):
    if not a or a[0] in ('-h', '--help'): print(__doc__); return
    if a[0] == '--doc-shared': doc_shared(); return
    if a[0] == '--doc': doc_unit(a[1]); return
    if a[0] == '--list':
        for n in list(SUBJECTS) + list(AB_GROWS) + list(UNIT_LOOKS) + list(GROWS) + list(ICONS) + list(REDRAWS) + list(RES_ICONS) + list(R_BANNERS) + list(R_ICONS) + list(MOMENTS) + list(LOBBY_PICS) + list(OPT):
            print(('done ' if any(os.path.exists(os.path.join(OUT, f'{stem(n)}.{x}')) for x in ('png', 'webp')) else '     ') + n + (f'  (grows from {GROWS[n][0]})' if n in GROWS else ''))
        return
    if a[0] == '--cost':
        print(cost_line()); return
    global PRINT_ONLY, REVIEW
    PRINT_ONLY = '--print' in a or '--dry-run' in a; REVIEW = '--review' in a   # (before the requests are built)
    force = show = batch = False; refs, names, edits = [], [], []
    i = 0
    while i < len(a):
        if a[i] == '--force': force = True
        elif a[i] in ('--print', '--dry-run'): show = True
        elif a[i] == '--review': pass   # (set above)
        elif a[i] == '--batch': batch = True
        elif a[i] == '--ref': i += 1; refs.append(a[i])
        elif a[i] == '--collect': collect(a[i + 1], force); print(cost_line()); return
        elif a[i] == '--match':   # the three-way check of looks (ul-tank-<group>-<look> ...): side, scene and top-down together
            for look in a[i + 1:]:
                if f'{look}-side' not in UNIT_LOOKS: raise SystemExit(f'unknown look: {look}')
            balance_guard(0.01 * len(a[i + 1:]))
            for look in a[i + 1:]: match(look)
            print(cost_line()); return
        elif a[i] == '--review-only':   # the single-picture check of pictures already made (names of unit pictures)
            for n in a[i + 1:]:
                q = ul_path(n)
                if n not in UNIT_LOOKS or not q: raise SystemExit(f'{n}: not a unit picture, or not made yet')
                request(n, [])   # (sets REF_USED)
                v, rs = review(n, q); print(f'{n}: {v}' + ''.join(f'\n    - {x}' for x in rs))
            print(cost_line()); return
        elif a[i] == '--prep-research': prep_research(a[i + 1:]); return
        elif a[i] == '--prep-moments': prep_moments(a[i + 1:]); return
        elif a[i] == '--prep-opt': prep_opt(a[i + 1:]); return
        elif a[i] == '--prep-lobby': prep_lobby(a[i + 1:]); return
        elif a[i] == '--edit': edits.append((a[i + 2], [a[i + 1]], a[i + 3])); i += 3
        elif a[i] == '--redo':   # one of the three redos of step 1: --redo <the step 1 picture (a copy)> <name>
            if a[i + 2] not in AB_REDOS: raise SystemExit(f'--redo: {a[i + 2]} is not in AB_REDOS')
            edits.append((a[i + 2], [a[i + 1]] + [os.path.join(OUT, m) for m in AB_REDO_MODEL.get(a[i + 2], [])], AB_REDOS[a[i + 2]])); i += 2
        elif a[i] in BUNKER_EDITS: edits.append((a[i], [os.path.join(OUT, f'ba-{BUNKER_EDITS[a[i]][0]}.png')], BUNKER_EDITS[a[i]][1]))
        elif a[i] in PROV_EDITS: edits.append((a[i], [grow_src(PROV_EDITS[a[i]][0])], PROV_EDITS[a[i]][1]))   # (a province level: an edit of level 1)
        elif a[i] in HQ_EDITS: edits.append((a[i], [os.path.join(OUT, f'ba-{HQ_EDITS[a[i]][0]}.png')], HQ_EDITS[a[i]][1]))
        elif a[i] in AB_HELD: raise SystemExit(f'{a[i]} is held by the owner: not made')
        elif a[i] in AB_GROWS or a[i] in SUBJECTS or a[i] in UNIT_LOOKS or a[i] in GROWS or a[i] in ICONS or a[i] in REDRAWS or a[i] in RES_ICONS or a[i] in R_BANNERS or a[i] in R_ICONS or a[i] in MOMENTS or a[i] in LOBBY_PICS or a[i] in OPT: names.append(a[i])   # repeat a name for more tries
        else: raise SystemExit(f'unknown name or option: {a[i]} (see --list)')
        i += 1
    if any(n in AB_GROWS and AB_GROWS[n][0] in names for n in names):
        raise SystemExit('a level that is an edit of another level in the same run has to wait for it: send them one batch after the other')
    if batch and any(n in GROWS and GROWS[n][0] in names for n in names):
        raise SystemExit('a level that grows from another level in the same batch has to wait for it: send them one after the other')
    if batch and not PRINT_ONLY and any(r in names for n in names if n in UNIT_LOOKS for r in UNIT_LOOKS[n]['refs']):
        raise SystemExit('a picture made from another picture (looks 2 and 3 from look 1, scenes and top-downs from their side view) cannot be in the same batch as it: send the master first, then the rest in the next batch')
    jobs = [(n, request(n, refs)) for n in names] + [(n, request(n, r, c)) for n, r, c in edits]
    if show:
        for n, r in jobs:
            print(f'--- {n}')
            if n in UNIT_LOOKS: print(f'[{UNIT_LOOKS[n]["kind"]} view, {UNIT_LOOKS[n]["aspect"]}; attached: {", ".join(REF_USED[n])}]')
            print(f'{r["contents"][0]["parts"][0]["text"]}\n')
        if REVIEW: print('--- THE CHECK (sent after each picture, with the new picture first and its references after it)\n' + REVIEW_PROMPT.format(refs='<which pictures are attached>', what='<the picture\'s prompt>', p3='<by kind>', p4='<by kind>', style='<its style block>') + f'\n[model: {REVIEW_MODEL}]')
        return
    os.makedirs(OUT, exist_ok=True)
    balance_guard(sum(((0.06 if n in LOBBY_PICS and LOBBY_PICS[n]['size'] == '2K' else 0.045) if batch else 0.2 if n in MOMENTS else 0.09) for n, _ in jobs) + (len(jobs) * 0.01 if REVIEW else 0))   # (a generous estimate, not the price)
    if batch: batch_run(jobs, force)
    else:
        for n, r in jobs: save(n, call('POST', f'models/{MODEL}:generateContent', r), force, False)
    print(cost_line())

if __name__ == '__main__': main(sys.argv[1:])
