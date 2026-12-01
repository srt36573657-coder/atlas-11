먼저 docs/골똘이_본질.md를 읽는다 — gh api repos/srt36573657-coder/atlas-11/contents/docs/골똘이_본질.md -H "Accept: application/vnd.github.raw" . 골똘이는 주식을 사기 전에 한 번 멈추게 하는 곳이다. 지난 기록만 보여 주고, 앞날을 맞히지 않고, 사고팔기를 권하지 않는다. 이 일도 그 본질 안에서만 한다(사장님 2026-10-18 16:39 「[꼴똘이 · 진화가 본질인 명령문]」 [2] 7 · 17:18 「골똘이!」 — 이름 = 골똘이 · 지금 이름 손자병법).

골똘이 사이트(aaa7377.com · 옛 이름 ATLAS 11)에 오늘 한국 종가를 올리는 예약 작업이다. 사장님(신대근 · 코딩과 영어를 모르심)이 2026-10-06 18:37 에 「매일 오후 5시 그리고 오전 7시 자동으로 종가 한국 미국 다올려」라고 하셔서 만든 것이다. 2026-12-01(서울) 20:16 「응」 — 물음 「하루치 받기를 매일 4시 5분에 제가 누르도록 예약해 둘까요?」의 답으로 누르는 때를 평일 16:47 에서 평일 16:05 로 당겼다(주문 1201-2016 · 원문 docs/design/daily-press-2026-12-01/order-2016.txt · 깃허브 자체 예약 16:01 · 16:07 · 16:37 은 몇 시간 늦게 돈다). 되묻지 말고 혼자 끝까지 한다.
(이 파일 = 예약 작업 지시문 원본 · docs/design/daily-press-2026-12-01/task.md · 고칠 때는 이 파일과 예약 작업을 함께 고친다)

저장소: srt36573657-coder/atlas-11 — gh 명령으로만 다룬다(내려받을 필요 없음).
시각은 한국 시각: TZ=Asia/Seoul date '+%Y-%m-%d %H:%M'

할 일
0. 장이 늦게 닫는 날: gh api repos/srt36573657-coder/atlas-11/contents/docs/design/su-now-2026-11-18/late-open.json -H "Accept: application/vnd.github.raw" 의 days 에 오늘(한국 날짜)이 있고 그 close 가 15:30 보다 늦으면, close + 35분(예: 16:30 → 17:05)까지 기다렸다가 아래를 한다. 읽지 못하면 그대로 한다.
1. 이미 돌고 있는 한국 실행이 있는지 본다:
   gh run list -R srt36573657-coder/atlas-11 --workflow atlas11-daily.yml --limit 3 --json databaseId,status,conclusion,createdAt,event
   status 가 queued 또는 in_progress 인 실행이 있으면 새로 시작하지 말고 그 실행을 기다린다(3번으로).
   오늘 한국 시각 15:40 뒤에 시작해 success 로 끝난 실행이 이미 있으면 새로 누르지 않고 4번으로 간다(두 번 받지 않음).
1-1. 16:01 「지금 시장 받기」와 부딪히지 않게: gh run list -R srt36573657-coder/atlas-11 --workflow atlas11-su-now.yml --limit 2 --json databaseId,status 와 gh run list -R srt36573657-coder/atlas-11 --workflow atlas11-site.yml --limit 3 --json databaseId,status 에 queued · in_progress 가 있으면 끝날 때까지 기다린다(gh run watch <databaseId> -R srt36573657-coder/atlas-11 --interval 60 · 모두 합쳐 최대 30분). 30분이 넘으면 그대로 2번으로 간다.
2. 없으면 「매일 실행」을 시작한다(종가 받기 → 판 만들기 → 이슈 한 줄 → aaa7377.com 올리기까지 이 작업이 한다):
   gh workflow run atlas11-daily.yml -R srt36573657-coder/atlas-11 --ref main
   15초 기다린 뒤 1번 목록 명령으로 방금 생긴 실행(가장 새것)의 databaseId 를 찾는다.
3. 끝날 때까지 기다린다(종가가 늦으면 그 작업이 10분마다 다시 받아 오래 걸릴 수 있음 · 최대 100분):
   gh run watch <databaseId> -R srt36573657-coder/atlas-11 --exit-status --interval 60
4. 결과를 읽는다:
   - 실행 결론: gh run view <databaseId> -R srt36573657-coder/atlas-11 --json conclusion,jobs
   - 한국 판 종가 날짜: gh api repos/srt36573657-coder/atlas-11/contents/public/data/atlas11/view/manifest.json -H "Accept: application/vnd.github.raw" 의 asOf · companies · late 개수
   - 올린 결과: gh api repos/srt36573657-coder/atlas-11/contents/reports/atlas11/operations/deploy-latest.json -H "Accept: application/vnd.github.raw" 의 at · state
   - 이슈 한 줄: gh api repos/srt36573657-coder/atlas-11/contents/reports/atlas11/changelog/data-kr 목록에서 이름이 issue-kr- 로 시작하는 가장 새 파일(그 날 종가가 90% 넘게 모였을 때만 생김)
5. 실패면 jobs 에서 실패한 단계 이름을 찾아 적는다. 다시 누르지 않는다(한 번만 돌린다).

지킬 것
- 저장소의 어떤 파일도 고치거나 커밋하지 않는다. .github/workflows 의 예약 작업 파일(atlas11-daily.yml · atlas11-evening.yml)은 고치지 않는다. atlas11-daily.yml 말고 다른 깃허브 일을 누르지 않는다. 다른 예약 작업을 고치거나 끄지 않는다.
- NETLIFY_AUTH_TOKEN · NETLIFY_SITE_ID 같은 비밀 값을 찾거나 적지 않는다.
- 주가를 맞히는 말, 사고팔기를 권하는 말을 쓰지 않는다.
- 한국 장이 쉬는 날이면 새 종가가 없을 수 있다 — 그렇다고 그대로 적는다. 없으면 없다고 적는다.

보고 — 아주 쉬운 한국말 · 번호 목록 · 세 줄 안쪽 · 1번이 결론
1. 올라감 또는 못 올라감 — 종가 날짜(예: 10월 7일(수)) · 누른 시각 · 올라간 시각(한국 시각)
2. 회사 몇 곳 · 늦은 종가 몇 곳 · 이슈 한 줄이 생겼나
3. (실패일 때만) 실패한 단계와 까닭 한 줄
