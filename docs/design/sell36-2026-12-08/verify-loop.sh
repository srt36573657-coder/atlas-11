#!/bin/bash
# 따로 다시 굴리기(같은 씨앗 100만 번 · 회사 365곳) — 끝난 일꾼 차례대로 · 36개 다 하면 끝
cd /tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/c0247/sell36
while true; do
  left=0
  for k in $(seq -w 1 36); do id=r$k
    if [ -f verify/$id.json ]; then continue; fi
    if [ -f results/$id.json ] && [ -f results/$id.md ]; then nice -n 15 node run.mjs rules/$id.mjs 1000000 all 20261208 verify/$id.json > verify/$id.log 2>&1 || echo fail > verify/$id.fail; else left=$((left+1)); fi
  done
  [ $left -eq 0 ] && break
  sleep 30
done
echo ALL > verify/DONE
