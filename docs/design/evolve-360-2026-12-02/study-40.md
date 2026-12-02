# 손자병법 스마트 진화 — 공부 팀 배움 (2026-12-02)

잣대는 `docs/손자병법_본질.md` 이다. 손실을 먼저 막고, 지난 기록만 보이고, 앞날을 맞히지 않고, 사고팔기를 권하지 않는다. 진화는 사장님 확인으로 한 번에 한 가지씩이다.
규칙 근거는 원문이나 공식 견본·초록을 직접 연 것 가운데 믿음 8점 이상만 썼다. 「셈」이라고 적은 숫자는 우리가 계산한 값이다.

**먼저 본 우리 사실**: 진화 기록(`site/next/data/jinhwa.json`)에 들어간 진화는 1건이다(2026-10-19 첫 화면 흰 바탕). 2026-11-12 기록까지도 채점은 「표본이 작아 판단하지 않아요 — 모으는 중」이다. 판정 문턱(`config/atlas11/jinhwa-metrics.v1.json`)은 앞 칸과 뒤 칸이 10거래일씩, 칸마다 30건 이상, |z| 1.96 아래면 소음이다. 그래서 작은 고침은 행동 잣대만으로 거의 판정되지 않는다(규칙 3).

## 1. 배운 갈래 42

| # | 갈래 | 출처 | 믿음 | 원문 |
|---|---|---|---|---|
| 1 | 목표 잣대 하나(OEC) · A/A 시험 · 표본식 16σ²/Δ² · 새것 효과 | Kohavi 외, *Data Mining & Knowledge Discovery* 18(1), 2009 | 9 | 예 |
| 2 | 일곱 어림 규칙: 큰 승리는 드묾 · 속도 · 되풀이 · 사람 수 | Kohavi 외, KDD 2014 | 9 | 예(PDF 사본) |
| 3 | 지표 해석 함정 12(힘 모자람 · 아슬한 p값 · 중간 멈춤 · 트와이먼) | Dmitriev 외, KDD 2017 | 9 | 예 |
| 4 | 중간에 엿보기(Johari 외, KDD 2017) · 지표 일곱 교훈(Deng·Shi, KDD 2016) | KDD | 9 | 아니오(서지만, 안 씀) |
| 5 | 짧은 효과와 긴 효과가 다름(배움 반감기 약 60일) | Hohnhold 외, KDD 2015 | 9 | 예(PDF 사본) |
| 6 | 표본 비율 어긋남(KDD 2019) · 분산 줄이기 CUPED(WSDM 2013) | KDD·WSDM | 9 | 아니오 — 나눠 시험·사람 단위 기록이 없어 못 씀 |
| 7 | HEART · 목표를 잣대로 옮기는 순서 | Rodden 외, CHI 2010 | 9 | 일부(초록만, PDF 막힘) |
| 8 | 사람 중심 설계 원칙 여섯 · 되풀이 | ISO 9241-210:2019 §5 | 10 | 예(공식 견본) |
| 9 | 쓰기 쉬움 = 효과 · 효율 · 만족 | ISO 9241-11:2018 §3 | 10 | 예(공식 견본) |
| 10 | 계획-실행-확인-개선(PDCA) · 위험 기반 생각 | ISO 9001:2015 §0.3 | 10 | 일부(서문만) |
| 11 | 쉬운 말 네 원칙 | ISO 24495-1:2023 | 9 | 일부(최종 직전 FDIS 본문) |
| 12 | 누르는 자리 24px(AA) · 중요 단추 44px(AAA) | W3C WCAG 2.2 SC 2.5.8 · 2.5.5 | 10 | 예 |
| 13 | 길잡이 · 도움 자리 같은 차례 | WCAG 2.2 SC 3.2.3 · 3.2.6 | 10 | 예 |
| 14 | 나이 든 사용자의 눈 · 손 · 기억 | W3C WAI Older Users(2025-11-20) | 9 | 예 |
| 15 | 인지 쉬움 여덟 목표 | W3C COGA 그룹 노트(2021) | 8 | 예 |
| 16 | 나이 든 분과 터치(움직임 시간 35% 줄어듦 · 끌기가 가장 느림) | Findlater 외, CHI 2013 | 9 | 예 |
| 17 | 나이 든 분 20명의 손짓 · 일주일이면 익숙해짐 | Kobayashi 외, INTERACT 2011 | 8 | 일부(초록) |
| 18 | 나이 든 분 누를 크기 연구(Leitão·Silva 약 2012 · Jin 외 2007) | 패턴 학회 · UAHCI | 6~7 | 일부 — 학회가 약하거나 숫자를 못 봐 안 씀 |
| 19 | 바뀜 거부감 줄이기 | Sedley·Müller, CHI EA 2013 | 7 | 일부(초록) |
| 20 | 다크 패턴 1.1만 곳 · 일곱 갈래 | Mathur 외, CSCW 2019 | 9 | 예 |
| 21 | 다크 패턴 다섯 전략(조르기 · 화면 간섭 …) | Gray 외, CHI 2018 | 9 | 예 |
| 22 | 다크 패턴 효과 11.3%→25.8%→41.9% | Luguri·Strahilevitz, *J. Legal Analysis* 2021 | 9 | 예 |
| 23 | 거래 게임화 실험(거래량 5.17% 늘어남) | Chapkovski 외, *Management Science* 2024 | 9 | 일부(초록) |
| 24 | 눈길 끌린 매수 → 20일 −4.7% | Barber 외, *Journal of Finance* 2022 | 10 | 일부(초록) |
| 25 | 디지털로 끌어들이는 관행 | 미 SEC 보도자료 2021-167 | 8 | 예 |
| 26 | 한국 다크패턴 6유형 법 시행(2025-02-14) | 공정위(서울시 누리집 · 정책브리핑) | 9 | 예 |
| 27 | 금융 다크패턴 4범주 15유형(2026년 4월 시행) | 금융위 보도자료 2025-12-26 | 9 | 예 |
| 28 | 꼭 필요한 만큼만 모으기 | 개인정보 보호법 제3조 ① | 10 | 예 |
| 29 | 작은 묶음 · 실패율 · 회복 시간 | DORA(구글 클라우드, 2026-01-05) | 8 | 예 |
| 30 | 오류 예산을 다 쓰면 올리기 멈춤 | Google SRE Book 3장 | 8 | 예 |
| 31 | 일부만 · 잠깐 올리고 동시에 견줌, 앞뒤 비교는 약함 | SRE Workbook 16장 | 8 | 예 |
| 32 | 탓하지 않는 사후 검토 · 다시 안 나게 막기 | SRE Book 15장 | 8 | 예 |
| 33 | 기능 스위치를 쓰고 나면 치우기 | Mahdavi-Hezaveh 외(arXiv 2020) | 6 | 예 — 학회 표기가 없어 안 씀 |
| 34 | 결과를 보기 전에 분석 계획을 적기 | Nosek 외, PNAS 2018 | 10 | 일부(초록) |
| 35 | 사용성 문제 찾기 수식(λ=0.31) | Nielsen·Landauer, INTERCHI 1993 | 9 | 예 |
| 36 | 5명 가정을 넘어 | Faulkner, BRM 2003 | 8 | 아니오(안 씀) |
| 37 | 목적에서 잣대 · 기준선 · 끝낸 비율 · 30~60명 기준 재기 | GOV.UK Service Manual | 8 | 예 |
| 38 | 평균으로 돌아감 | Barnett 외, *Int J Epidemiol* 2005 | 9 | 일부(초록) |
| 39 | 끊긴 시계열: 계절 · 시간 따라 바뀌는 혼란 | Bernal 외, *Int J Epidemiol* 2017 | 9 | 일부(초록) |
| 40 | 속도 기준 2.5초 · 0.2초 · 0.1(75번째 백분위) | web.dev Core Web Vitals | 8 | 예 |
| 41 | RICE 고르기 | Intercom 블로그 2018 | 4 | 예 — 실무 글이라 고르는 잣대 모양만 참고 |
| 42 | 캠벨의 법칙(1979) · 한국형 접근성 지침 | 학술지 · 국가표준 | — | 아니오(문장 못 봄, 안 씀) |

## 2. 스마트 진화 규칙 12

**규칙 1. 한 번에 한 가지만, 작게, 바로 되돌릴 수 있게 올린다.**
- 왜: SRE Workbook 16장 "small, self-contained changes", "only one canary deployment at a time"(8, https://sre.google/workbook/canarying-releases/). DORA "Smaller changes are easier to review, merge, and roll back"(8, https://dora.dev/capabilities/working-in-small-batches/). Kohavi KDD 2014 규칙 6 "Avoid Complex Designs: Iterate"(9, https://doi.org/10.1145/2623330.2623341). ISO 9241-210 §5.5 "progressively eliminate uncertainty"(10, https://www.iso.org/standard/77520.html).
- 손자병법에: 진화 한 회차에 대안 하나, 파일 다섯 개 안(이미 있음). 앞 진화의 10거래일 채점 칸이 끝나기 전에는 새 진화를 같은 잣대로 채점하지 않는다. 두 고침이 한 칸에 섞이면 어느 쪽 효과인지 모른다. 올린 뒤 `round.mjs revert` 를 실제로 한 번 시험한다.
- 잴 것: 채점 칸이 겹친 진화 0건 · 되돌리기 시험 통과 100% · 문제를 본 뒤 되돌림까지 1시간 안 [가정].

**규칙 2. 올리기 전에 「성공 숫자 하나」와 「지킴 숫자 넷」을 장부에 먼저 적는다.**
- 왜: Nosek PNAS 2018 "define the research questions and analysis plan before observing the research outcomes"(10, https://doi.org/10.1073/pnas.1708274114). Kohavi 2009 OEC "A quantitative measure of the experiment's objective"(9, https://doi.org/10.1007/s10618-008-0114-1). Dmitriev KDD 2017 지킴 잣대 "we do not want to significantly harm"(9). GOV.UK "Establish a 'baseline'"(8).
- 손자병법에: 주문 장부 `ledger.json` 의 「성공」 기준을 올리기 전에 숫자로 못박고 확인 카드에 그대로 보인다. 지킴 넷은 사실 다른 곳 0, 전체 검사 실패 0, 휴대폰 첫 그림 2.5초 안(web.dev 75번째 백분위), 쓰지 않을 말 0이다. 속도 근거는 Bing "every 100msec speedup improves revenue by 0.6%"(KDD 2014)이다.
- 잴 것: 올리기 전에 성공 숫자가 적힌 주문 100% · 올린 뒤 기준을 고친 수 0 · 지킴 하나라도 깨진 주문의 「성공」 0건.

**규칙 3. 표본이 모자라면 「좋아졌다」도 「나빠졌다」도 말하지 않는다. 볼 수 있는 가장 작은 차이를 먼저 셈해 적는다.**
- 왜: Kohavi 2009 n=16σ²/Δ², "The coefficient of 16 … provides 80% power"(9). KDD 2014 규칙 7 "Have Enough Users"(9). Dmitriev KDD 2017 함정 4 "Assuming Underpowered Metrics had no Change", 함정 5 "Claiming Success with a Borderline Pvalue"(9).
- 손자병법에(셈): 앞 칸이 30건이면 뒤 칸이 48건 넘게(+57%) 나와야 소음 밖이다. 열에 여덟 번 알아보려면 +87%가 필요하다. 「쉬어 가자 몫」이 3할 안팎이면, 칸마다 30건으로는 33점쯤 차이만 보인다. 10점 차이를 보려면 칸마다 약 336건이 있어야 한다. 그러니 작은 고침의 성공은 규칙 5와 규칙 6으로 정하고, 행동 잣대에는 「판단 못 함」을 정직하게 적는다.
- 잴 것: 대안 카드마다 「볼 수 있는 가장 작은 차이」 한 줄 100% · 기대 효과가 그보다 작은데 「맞았어요」를 낸 수 0.

**규칙 4. 앞뒤 비교는 시장 날씨에 흔들린다. 먼저 「가짜 시험」으로 헛울림을 재고, 놀라운 숫자는 의심부터 한다.**
- 왜: SRE Workbook 16장 "difficult to assess degradation … with before/after evaluation"(8). Kohavi 2009 A/A 시험: 아무것도 안 바꿔도 약 5%는 「다르다」가 나와야 정상이다(9). Bernal 2017: 계절과 시간 따라 바뀌는 혼란을 다뤄야 한다(9, https://researchonline.lshtm.ac.uk/id/eprint/2550793). Barnett 2005 "make natural variation … look like real change"(9, https://pubmed.ncbi.nlm.nih.gov/15333621/). 트와이먼 법칙 "Any figure that looks interesting or different is usually wrong"(KDD 2014, 9).
- 손자병법에: 진화가 없던 지난 기간에서 붙어 있는 두 10거래일 칸에 같은 판정(`judge`)을 돌려 「달라졌다」가 몇 번 나오는지 센다. 장이 크게 빠진 주에는 멈춤 수가 저절로 늘 수 있다. 가장 나빠 보인 쪽을 골라 고치면 다음 칸에서 저절로 나아 보이기 쉽다.
- 잴 것: 가짜 시험 20번 가운데 「달라졌다」 1번 이하(약 5%). 넘으면 앞뒤 비교는 참고로만 쓴다. 두 배 넘게 뛴 숫자는 봇 · 두 번 셈 · 장 급변을 확인한 기록이 100% 있을 때만 보고한다.

**규칙 5. 사람 수가 필요 없는 「사실 · 규칙 검사」로 먼저 성공을 정하고, 고친 것마다 다시 무너지지 않게 검사 한 줄을 더한다.**
- 왜: ISO 9001 §0.3.2 "Check: monitor and … measure", "Act: take actions to improve performance"(10, 견본 https://www.en-standard.eu/publicdoc/iso-9001-prev-1.pdf). ISO 9241-11 효과 "accuracy and completeness"(10, https://www.iso.org/standard/63500.html). SRE Book 15장 "preventive actions … reduce the likelihood … of recurrence"(8, https://sre.google/sre-book/postmortem-culture/).
- 손자병법에: 화면 숫자와 자료 맞대기, 글씨 17px, 누르는 자리 48px, 영어 0은 사람 수 없이 바로 판정된다. 고칠 거리의 성공도 이런 검사로 정의한다. 예: 「정산 표에서 줄어든 묶음이 보이는 쪽 = 전체」. 고친 뒤 그 검사를 짝 검사(`check_*`)에 넣어 잠그고, 틀림 장부 한 줄마다 막는 검사를 하나씩 단다.
- 잴 것: 진화마다 새로 단 검사 1개 이상(100%) · 같은 틀림이 다시 나온 수 0.

**규칙 6. 핵심 화면을 크게 고칠 때는 다섯 사람에게 휴대폰으로 직접 시켜 보고 막힌 곳을 센다.**
- 왜: Nielsen·Landauer 1993 Found(i)=N(1−(1−λ)^i), λ=0.31이다. 5명이면 문제의 약 84%를 찾는다(셈). 처음 판은 덜 철저하게 여러 번 보는 것이 낫다고 한다(9, https://course.ccs.neu.edu/is4800/ssl/nielsen93.pdf). ISO 9241-210 §5.4 "Feedback from users is a critical source"(10). GOV.UK 기준 재기는 끝냈나 · 걸린 시간 · 쉬움 1~5를 본다(8).
- 손자병법에: 「왜 사?」 열한 질문과 첫 화면의 형세에서 꾀 줄까지를 나이 든 분이 섞인 다섯 사람이 혼자 해 본다. 돕지 않고 끝냈나, 몇 분 걸렸나, 쉬웠나, 어디서 멈췄나만 적는다. 다음 판에서 다시 다섯 사람이 해 본다. 사람 모으기는 사장님 몫이다(확인 필요).
- 잴 것: 도움 없이 끝낸 사람 5명 중 5명 [가정] · 막힌 곳 수가 판마다 줄어듦 · 쉬움 평균 4 이상 [가정].

**규칙 7. 나이 든 분이 익힌 자리는 지킨다. 아래 단추와 도움말 자리는 그대로 두고 속만 고친다.**
- 왜: WCAG 2.2 SC 3.2.3 "same relative order each time"(AA), SC 3.2.6 Consistent Help(A)(10, https://www.w3.org/WAI/WCAG22/Understanding/consistent-help). W3C 나이 든 사용자 "reduced short-term memory … easily distracted"(9, https://www.w3.org/WAI/older-users). Kobayashi 2011 "a week's experience generally improved their proficiency"(8). Findlater CHI 2013 "older adults were slowest with dragging"(9, https://faculty.washington.edu/wobbrock/pubs/chi-13.04.pdf). Sedley·Müller 2013 "anxiety and confusion … new interface"(7).
- 손자병법에: 아래 단추 다섯(오늘 장 · 시황 · 매매일지 · 관심 · 보유종목)의 차례 · 이름 · 그림은 사장님 확인 없이 바꾸지 않는다. 끌기와 꼬집기 대신 누르기로 한다. 찌꺼기는 과감히 버리되, 자리를 옮기는 고침에는 「무엇이 바뀌었나」 한 줄을 그 화면과 기록 탭에 둔다.
- 잴 것: 확인 없이 아래 단추가 바뀐 수 0 · 끌기로만 되는 일 0 · 자리 옮긴 고침의 안내 100% · 주요 단추 48px 이상 100%(WCAG 2.5.5 권고 44px보다 큼).

**규칙 8. 바뀐 화면은 쉬운 말 네 원칙을 지키고, 「이 화면이 무엇을 하는 곳인지」 한 문장으로 말할 수 있어야 한다.**
- 왜: ISO 24495-1은 필요한 것만, 찾기 쉽게, 알기 쉽게, 쓰기 쉽게를 원칙으로 둔다(9, https://iso.org/standard/78907.html). W3C COGA "Use Clear Words", "Keep Text Succinct", "Avoid Too Much Content", "Make the Purpose of Your Page Clear"(8, https://www.w3.org/TR/coga-usable).
- 손자병법에: 이미 있는 쉬운 말 문 · `glossary.js` · `words.js` 를 거친다. 다섯 사람 시험 때 「이 화면은 무엇을 하는 곳인가요?」도 묻는다.
- 잴 것: 목적을 맞게 말한 사람 5명 중 4명 이상 [가정] · 어려운 낱말 0 · 바뀐 화면의 글 줄 수가 전보다 늘지 않음.

**규칙 9. 모든 고침에 「망치는 길 문」을 건다. 서두르게 하기, 남 따라 하게 하기, 조르기, 크기로 속이기, 폭죽, 연속 보상이 하나도 없어야 지나간다.**
- 왜: Barber 2022, 몰려 산 종목 "20‐day abnormal returns are −4.7%"(10, https://ideas.repec.org/a/bla/jfinan/v77y2022i6p3141-3190.html). Chapkovski 2024: 폭죽과 배지 같은 게임 요소가 거래량을 5.17% 늘렸다(9, https://doi.org/10.1287/mnsc.2022.02650). Luguri 2021: 가벼운 속임만으로 가입이 11.3%에서 25.8%로 늘었고, 덜 배운 사람이 더 잘 넘어갔다(9). Mathur 2019의 긴박감 · 남들도 산다 · 부끄럽게 하기(9, https://doi.org/10.1145/3359183)와 Gray 2018의 조르기 · 화면 간섭(9)도 같은 쪽이다. 금융위 2025-12-26은 오도 · 방해 · 압박 · 편취 유도의 4범주 15유형을 둔다(9, https://www.fsc.go.kr/po010101/85942). 공정위 6유형에는 반복 간섭과 잘못된 계층 구조가 들어간다(9, https://news.seoul.go.kr/economy/archives/566114).
- 손자병법에: 진화 카드의 세 눈(카너먼 · 멍거)에 이 목록을 칸으로 박는다. 남은 시간, 「지금 몇 명」, 되풀이 알림, 사기 쪽만 큰 단추, 급등 목록이 그 칸이다. 「쉬어 가자」 쪽 안내는 사람을 지키는 쪽이라 둔다.
- 잴 것: 바뀐 화면에서 목록에 걸린 것 0 · 정산 표의 줄어든 묶음이 잘된 묶음과 같은 글씨 크기 100%.

**규칙 10. 재는 일은 사람을 모르게 한다. 합계만 세고, 새 신호는 사장님 확인 뒤에만 더한다.**
- 왜: 개인정보 보호법 제3조 ① "목적에 필요한 범위에서 최소한의 개인정보만을"(10, https://elaw.klri.re.kr/kor_service/lawViewMultiContent.do?hseq=62389).
- 손자병법에: 합계 칸(`tally.js` 의 몸 {k} 하나, 쿠키 없음, 주소 없음)을 유일한 통로로 둔다. GOV.UK 「끝낸 비율 = 끝낸 수 ÷ 시작한 수」(8)를 보려면 「시작」 신호가 하나 더 있어야 한다. 잣대 파일은 기계가 못 고치므로 사장님 말씀으로만 더한다.
- 잴 것: 서버로 가는 몸에 {k} 말고 다른 칸 0 · 말씀 없이 잣대 파일을 바꾼 수 0.

**규칙 11. 짧게 한 번(10거래일), 길게 한 번(60거래일) 따로 채점한다. 처음의 반짝 효과에 속지 않는다.**
- 왜: Hohnhold KDD 2015 "short-term effect is not always predictive of the long-term effect", 배움 반감기 "approximately 60 days"(9, https://research.google/pubs/focus-on-the-long-term-its-better-for-users-and-business/). Kohavi 2009와 Dmitriev 2017 함정 10은 새것 효과와 처음 효과를 경고한다(9).
- 손자병법에: 지금은 10거래일 채점 하나뿐이다(표본이 작으면 60거래일까지 늘림). 60거래일째 「긴 채점」 한 줄을 더하고, 한 달 뒤 「정한 대로 했어?」(약속 잣대)를 긴 효과로 본다.
- 잴 것: 들어간 진화 가운데 긴 채점까지 적힌 비율 100%.

**규칙 12. 고장이 나면 새 진화를 멈추고 고친다. 고장 예산을 두고, 빨리 되돌리고, 탓하는 대신 막는다.**
- 왜: SRE Book 3장 "releases are temporarily halted"(8, https://sre.google/sre-book/embracing-risk/). DORA는 실패율과 회복 시간을 보고 "speed and stability are not tradeoffs"라고 한다(8, https://dora.dev/guides/dora-metrics/). SRE 15장 "without indicting any individual or team"(8). ISO 9001 §0.3.3 "Risk-based thinking is essential"(10).
- 손자병법에: 최근 10번 올린 것 가운데 바로 고쳐야 했던 것이 2번 이상이거나 사실 다른 곳이 1이라도 나오면, 원인을 막는 검사가 들어갈 때까지 새 진화를 멈추고 고침만 한다. 이미 있는 「전체 검사 11번」 상한과 함께 쓴다.
- 잴 것: 바로 고침 10번 중 1번 이하 [가정] · 고장 예산을 넘긴 뒤 올린 새 진화 0.

## 3. 고르는 잣대

먼저 문 둘을 지나야 한다. 하나는 본질 문이다. 망치는 길이나 앞날 맞히기, 사고팔기 권유에 닿으면 바로 떨어진다. 다른 하나는 사장님 확인이다. 지나간 후보만 아래처럼 0~3으로 매긴다. 무게는 우리 설계다 [가정].

| 칸 | 무게 | 3 | 0 | 근거 |
|---|---|---|---|---|
| 효과 | 30 | 핵심 일 셋(형세→꾀 줄 · 「왜 사?」 · 한 달 뒤 돌아보기)에서 대부분이 지나는 자리 | 꾸밈 | ISO 9241-210 §5.1 |
| 증거 | 25 | 다섯 사람이 막힌 것을 봄, 또는 검사가 잡은 고장 | 느낌 · 남 따라 하기 | KDD 2014(Bing 아이디어 성공 10~20%, 규칙 3 "Your Mileage WILL Vary") |
| 잴 수 있음 | 15 | 사실 · 규칙 검사로 10거래일 안에 맞음 · 틀림이 남 | 잴 길 없음 | Nosek 2018 · 규칙 3 |
| 작음 · 되돌림 | 15 | 파일 다섯 안 · 한 화면 · 되돌리기 시험됨 | 자료를 옮겨야 함 | SRE 16장 · DORA |
| 품 | 10 | 반나절 | 1주 넘음 | DORA "longer than a week … too big" |
| 익숙함 지킴 | 5 | 자리 · 차례 그대로 | 아래 단추를 옮김 | WCAG 3.2.3 |

증거의 2점은 우리 합계 칸 기록이 표본 문턱을 넘겨 같은 쪽을 가리킬 때, 1점은 8점 이상 바깥 연구만 있을 때 준다. 다른 칸의 1~2점은 3점과 0점 사이에서 고른다.
점수 = Σ(무게 × 칸 점수 ÷ 3). 100점 만점이다. 점수가 같으면 증거가 높은 쪽, 그다음 작은 쪽을 먼저 고른다. 증거 1(바깥 연구)짜리는 우리 사이트에서는 다르게 나올 수 있다고 보고, 규칙 5나 규칙 6으로 먼저 확인한다.

## 4. 하지 말 것

1. 방문 수 · 머문 시간 · 다시 온 날 수를 성공 숫자로 쓰지 않는다(망치는 길 「방문 수를 잣대로」).
2. 폭죽 · 연속 접속 상 · 배지 · 「오늘 n명이 샀어요」를 넣지 않는다(폭죽과 연속 보상, 사라고 부추기기).
3. 남은 시간 · 「곧 끝나요」 · 되풀이 알림으로 서두르게 하지 않는다(사라고 부추기기).
4. 잘된 묶음만 크게, 줄어든 묶음은 작고 흐리게 그리지 않는다(손실 숨기기, 수익 순위).
5. 표본이 모자란 숫자로 「좋아졌다」고 알리거나, 숫자를 본 뒤 성공 기준을 바꾸지 않는다(급등 자랑과 같은 꼴).
6. 동의 없이 사람이나 기기를 알아볼 칸(번호 · 쿠키 · 주소)을 잣대 신호에 더하지 않는다(동의 없는 수집).

## 덧: 열지 못한 것

다음 주소는 막혔거나 빈 화면이었다. 그래서 규칙에는 쓰지 않았다.
- research.google.com/pubs/archive/36299.pdf(HEART PDF)와 그 사본, dl.acm.org/doi/10.1145/1753326.1753687
- w3.org/TR/WCAG22 본문(풀이 쪽으로 대신 확인)
- Faulkner 2003(link.springer.com · PubMed 빈 화면)
- aaa7377.com/api/tally/sum(작업 망이 막아 실제 합계 숫자를 못 봄)
