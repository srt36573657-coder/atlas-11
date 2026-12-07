#!/bin/bash
# 다른 회사 묶음(2,557곳) 100만 번 — 견줄 것 넷 → 끝난 일꾼 차례대로(이미 한 것은 건너뜀) · 36개 다 하면 끝
cd /tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/c0247/sell36
for b in b2-live b0-date b1-old b3-hold; do [ -f out2/$b.json ] || nice -n 15 node run2.mjs rules/$b.mjs data2.json 1000000 all 20261208 out2/$b.json > out2/$b.log 2>&1; done
while true; do
  left=0
  for k in $(seq -w 1 36); do id=r$k
    if [ -f out2/$id.json ]; then continue; fi
    if [ -f results/$id.json ] && [ -f results/$id.md ]; then nice -n 15 node run2.mjs rules/$id.mjs data2.json 1000000 all 20261208 out2/$id.json > out2/$id.log 2>&1 || echo fail > out2/$id.fail; else left=$((left+1)); fi
  done
  [ $left -eq 0 ] && break
  sleep 30
done
echo ALL > out2/DONE
