# Reply to the owner, 12 Dec 2026 11:25 UTC (main session)

The one diplomacy check that had been failing is fixed; the test only, no game change.

But it turned up a real rules issue: since the Market change made one lot 1,000 units, a computer nation can only propose a trade if it holds 40,000 to 80,000 of the good it picks at random. Most hold 30,000 to 70,000, so in real games the computer almost never proposes a trade to you.

Question: Should I fix it so the computer offers trades again, sized to what it actually holds? (Yes, CoN-style: the computer regularly offers deals.) It changes the game's results, so I'll show you the effect on the test game before it goes in.
