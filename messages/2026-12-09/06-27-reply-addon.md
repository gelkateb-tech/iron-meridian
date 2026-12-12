Got it. Your add-on is saved word for word, and the merges keep running. Art picks, the glossy icons and the lobby are in. XP is next, then replays, buildings, anti-air and mercenaries. Nothing from this add-on starts until the new Dev Build is out and you have the version number and the change list.

**The standing rule** goes into docs/ in the same push as the new build's notes. The docs can't change while the merge is running.

**Your order holds.** I found no wasteful step. Four small notes:
- **Darker red (B8):** it comes first as you said. After the new map texture I'll check that the red still reads well on the new ground. That's one colour value, so nothing gets redone.
- **Smooth movement (B2):** the cause is most likely in the movement code that every unit shares. So I'll fix it on the Tripo test units (tank, soldiers, transport) and won't wait for the full roster.
- **The older queued jobs fit in like this:**
  - The five old failing tests and the sea test fix: any time (cheap).
  - The map drawings of the Hospital, Field Hospital, Local Industry and Bunker: after the new map texture, so they match the new ground.
  - The Anti-Air Gun picture and deleting the old Interceptor pictures: with Tripo, since the gun is a vehicle.
  - Missile Defence: its rules in Step 2. How its missiles look on the globe waits for the globe proposal (E1).
- **Tripo:** I'd sent 8 questions, and your answers cover 1-6. The two left:
  - 7. To save memory, use fewer animation frames and load only the doctrines that are in the game?
  - 8. Should the next test also include one aircraft and one ship? It already gets the better soldier and the transport, all within the 335 credits left.

  Answer 7 and 8 whenever you like. Tripo isn't until step 1c.

**Map texture job:** the first part (recording the zoom and finding where and why the look switches) costs nothing. I'll tell you the test costs, and whether Blender can run here or needs your Mac, before anything is spent.
