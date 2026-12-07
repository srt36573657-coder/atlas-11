#!/bin/bash
# r27 한 단: 표 맞추기 → 꾀 파일 → 엔진 train 5만 번(seed 20261208) 한 번 → 기록
#   bash work/r27-go.sh <단> '<json cfg>' [rule.mjs(맞추기 건너뛰고 이 꾀를 잼)]
cd "$(dirname "$0")/.."
S=$1; CFG=$2; RF=$3
if [ -z "$RF" ]; then node work/r27-step.mjs "$CFG" || exit 1; cp work/r27-cand.mjs work/r27-s$S.mjs; else cp "$RF" work/r27-s$S.mjs; fi
node run.mjs work/r27-s$S.mjs 50000 train 20261208 work/r27-s$S.json | sed -n 2p
node -e '
const fs=require("fs"); const m=JSON.parse(fs.readFileSync("work/r27-s'$S'.json","utf8")).train; const p=x=>(x*100).toFixed(2);
let fitm=null; try{fitm=JSON.parse(fs.readFileSync("work/r27-last.json","utf8"));}catch(e){}
const rec={s:'$S', cfg:process.argv[1], mean:m.mean, cvar5:m.cvar5, win:m.win, days:m.days, med:m.med, p5:m.p5, cv: (fitm&&!'"'$RF'"')?fitm.cvm:null};
fs.appendFileSync("work/r27-log.jsonl", JSON.stringify(rec)+"\n");
console.log("단 '$S' 공식 train mean", p(m.mean), "cvar5", p(m.cvar5), "win", p(m.win), "days", m.days, "ok", m.cvar5>=-0.105);
' "$CFG"
