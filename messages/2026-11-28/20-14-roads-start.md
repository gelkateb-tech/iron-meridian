**The roads job has started** on its own branch. It's one round, then it waits for your OK. Nothing is merged.

Your two France screenshots didn't reach me as files, so the job works from the provinces you named: Haute-Marne, Drôme, Savoie, Côte-d'Or and west of Lyon.

**How it runs**
1. **Broken joins first:**
   - **Before pictures:** it takes them first, with the same cameras used later for the after pictures.
   - **Whole-map script:** it writes one that counts each of your five problems on both maps: dead ends, hooks and zigzags, overshoots, crossings with no junction, and tiny triangles.
   - **Fixes:** it snaps road ends onto shared junctions, merges junctions that sit close together, removes stubs, hooks and tails, and makes every crossing a junction.
   - **Report:** you'll get the counts before and after, plus a list of anything left, by province.
2. **Then the look:**
   - gentle curves along valleys, rivers and coasts;
   - highways a bit stronger, smaller roads thinner and fainter, fading out when zoomed out;
   - a softer colour, with roads drawn under the province names.
   - The strongest road style stays well below a thicker style, so the logistics depot roads will still stand out.
3. **Movement stays exactly the same:**
   - **Test:** a script compares every road link and movement number on both maps, today against the branch. Any difference fails the job.
   - **Provinces:** if a drawn road ends up linking different provinces, you get a list of which provinces gain or lose one; the rules aren't changed.
4. **Checks and pictures:**
   - An independent check, then at most one repair.
   - Before and after pictures will go in `shots/2026-11-28/roads/`: France (your view), Germany and the USA, at play zoom and closest zoom, on desktop and phone.

**Still running:** the cities merge (then the Dev Build with the cities, then Naval Yards), and missiles plan 2.

---
Pictures: `roads/`
