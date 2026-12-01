# 감시 방이 「바꿀까요?」를 여쭌 뒤 — 사장님 답에 따라 할 일(주문 1202-0701)

여쭌 곳은 `public/data/atlas11/view/manifest.json` 의 `asks`(code · name · industry · since · line)다. 날마다 받기(16:05)와 저녁 받기가 새 판을 만들 때마다 다시 센다.
`asks` 에 드는 곳 = 365곳 가운데 끝에서 거래 없이 같은 값이 20장날 넘게 이어진 곳(값이 안 온 장날 포함 · n365-v2 · 주문 1202-0214) 가운데
그대로 둔 곳(`input.universe.held`) · 사장님이 그대로 두라 하신 곳(`config/atlas11/universe.json` `keep`) · 바뀔 묶음에 이미 든 곳(`universeNext`)이 아닌 곳.
다시 거래하면 저절로 빠진다. 감시 방(「일하는 방 감시 · 카톡 보고」 · 지시문 원본 `watch-task.md`)이 정기 보고(아침 8시 · 낮 2시 · 밤 8시)마다 「🙋 거래 멈춘 회사 · 바꿀까요?」로 옮긴다.

## 「응」(바꿈)
1. 새 자료: `gh workflow run atlas11-universe.yml -R srt36573657-coder/atlas-11 --ref main` → 끝나면 `reports/atlas11/universe/<오늘>/bundle.json.gz`(장이 열린 때는 받지 않음 · 저녁 8시 뒤나 장 전에)
2. 빈자리 채우기(한 번에):
   `node scripts/atlas11/universe/refill.mjs --ref-bundle reports/atlas11/universe/2026-10-05-0911/bundle.json.gz --fresh-bundle reports/atlas11/universe/<오늘>/bundle.json.gz --out-dir reports/atlas11/universe/<오늘>-refill --now <ISO> --set-next --switch-on <다음 장날> --at "<말씀 때 KST>" --order "<말씀 그대로>" --decided "<정한 것>"`
   - 같은 업종 다음 차례(묶음을 고른 날의 줄 → 새 자료의 같은 업종 줄 · 들어올 잣대 n365-v2) · 대신할 회사가 없으면 그대로 둠(held · 365곳을 지킴 · 다시 여쭙지 않음)
   - 그대로 두라 하신 곳(keep)은 건너뜀 · 남는 곳은 한 글자도 고치지 않음 · 끝 코드 3 = 채운 곳 없음(묶음 그대로 · 사장님께 그렇다고 보고)
   - 「조심 알림」(관리종목 · 거래정지 · 실질심사)은 새 모음에 없으니 들어올 회사마다 웹 검색으로 본다
3. 시험(`tests/atlas11/n365.test.mjs` 의 바뀔 묶음 기대값을 새 묶음으로) · 바뀐 쪽 검사 → `full_run.mjs` 전체 검사 → 올리기
   - 올리면 회사 쪽에 「곧 365곳에서 빠져요」 · 「곧 365곳에 들어와요」가 바로 뜨고, 바꾸는 날 16:05 받기가 바꿈(옛 묶음은 보관본 · 지난 기록은 그대로)
4. 장부 · 카톡 한 통 · 보고

## 「그대로」(안 바꿈)
`node scripts/atlas11/universe/refill.mjs --keep <번호> --at "<말씀 때 KST>" --why "<말씀 그대로>"` → 설정 `keep` 에 한 줄(지우지 않음) → 커밋 → 전체 검사 → 올리기.
다음 판부터 `asks` 에서 빠지고 빈자리 채우기도 건너뛴다. 정기 점검(4월 · 10월)에서 다시 본다.

## 답이 없을 때
그대로 둔다(바꾸기는 사장님 말씀으로만 — 심판 결정 F′ · 주문 1202-0214). 정할 때까지 정기 보고마다 한 번호로만 보인다(따로 카톡을 더 보내지 않음).
