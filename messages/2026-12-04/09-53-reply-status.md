Status: I'm finding out why one map test fails on the army-limit branch, but not on master, before merging. Next I'll run it on the branch as it was before the master merge.

What I found so far:
- **patrol-loop** fails on master too, with the same kind of loop-shape items. It's the known busy-machine failure, not from job 1.
- **pinpoint** passes on master but failed 3 times out of 3 on the branch. A force arrives exactly on the tapped point, but its dot is drawn about 2 map pixels short of it.

I'm now running pinpoint on the branch as it was before I merged master into it, to see whether job 1 alone causes it or the mix with master's newer polish. Job 1 does not merge until this is understood.

---
Pictures: none
