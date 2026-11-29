# Order 1129-1955 — shared contract for every worker (read fully before touching anything)

Owner (Korean only, no coding knowledge) approved at 19:55: move the first-page "서른여섯 꾀" (36 tricks) to the 꾀 tab, and do the "first three":
(1) first page (#/) fits in TWO phone screens, (2) the "사기 전에 멈춤" stop box goes to the very top of the first screen,
(3) first page uses only FOUR font sizes and FOUR text colors. Deadline: everything integrated by 20:45 KST. Owner wants it live by 22:00.

Repo: /home/claude/atlas-11 (branch musk-1023b). Site files: site/su/*. Checks: scripts/atlas11/next/check_su.mjs. Tests: tests/atlas11/*.test.mjs.
Order record: docs/design/jobs3-2026-11-29/order-1955.txt. Approved mock: /tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/jobs36/mock.html

## Hard rules (all workers)
- Do NOT git commit, push, or run scripts/atlas11/next/full_run.mjs. Only the lead does that.
- Edit ONLY the files you own (listed in your prompt). Other workers edit other files at the same time.
- Every visible UI word is easy Korean (elementary-school level), short sentences (≤30 chars ideal). No hanja, no English letters, no '%' sign in UI text.
- Banned words anywhere on screen: 추천, 매수, 매도, 팔라, 사세요, 파세요, 예측, 확률, 유망, 기회, 신호, 저평가, 1위, TOP, 사라, 팔아라.
- Text ≥ 17px everywhere. Every tap target ≥ 48×48px. Red text only for price gains; NO red anywhere on the first page.
- Never delete these owner-ordered parts (move/fold is OK): 응원 한 줄 「한사장 화이팅 힘내!」(.sj-cheer, first page, right after h1) · 한국어/영어 toggle (header .sj-lang) · gold 선물 button (#giftBtn in header) · 격언 열 가지 (section.sj-mind, first item visible + fold button) · 지금 시장 한 줄 (div.sj-mkt) · 오늘 더 보기 drawer contents (인사 · 오늘의 기업 · 오늘 할 일 · 오늘의 한 줄) · 사고팔 tab · 기록 sub-tabs · the 36 tricks content itself (moves to #/k, not deleted) · 형세 section with 지금 시장 nowBox and 어제와 오늘 ydBox (moves to #/k with it).
- Never write secrets, site IDs, deploy URLs. Don't touch .github/workflows/atlas11-daily.yml or atlas11-evening.yml.

## New first page (#/) — exact DOM contract
`main.sj-page[data-page="sonja"]` direct children, in exactly this order:
1. `section.sj-sec.sj-jh[aria-label="오늘"]` → children: `p.sj-jhk` (date, jDate()) · `h1.sj-jht` text 「오늘」 · `div.sj-cheer` (cheerLine(), immediately after the h1) · `p.sj-jid` (JID text unchanged) · `p.sj-step` (stepTag(1, dd) moved here from the old cover; text 「1 / 5 · 오늘」 + span.sj-stepd 「<날> 값」).
2. `section.sj-sec.sj-jst[aria-label="사기 전에 멈춤"]` (jStop — same inner classes: p.sj-jk, h2.sj-jstt, p.sj-jsts, form.sj-pzf > input.sj-pzi, ol.sj-pzl, p.sj-pzn, optional a.sj-pzo, a.sj-pzo0 「회사 없이 물어보기」, optional p.sj-jstn). Lead text may be shortened.
3. `div.sj-mkt[role="status"]` (mktLine(T) unchanged — now a direct child of main; it used to live inside section.sj-jl).
4. `section.sj-mind` (격언 열 가지 — same inner DOM incl. .sj-gk > ol.sj-gkl > li.sj-gki and the fold button button.sj-f7b 「나머지 속담 9가지 더 보기」; keep su-bg.svg background; only make it shorter).
5. `section.sj-sec.sj-jkk` (오늘의 꾀 — one trick only; same inner classes; .sj-jkr record line filled after data).
6. `p.sj-jend` (JEND text unchanged, now a direct child of main; it used to be inside section.sj-jnot).
7. `details.sj-drawer.sj-jmore` (「오늘 더 보기」, closed by default) → after its summary, children in order: `section.sj-jl` (오늘의 땅 — WITHOUT the market line) → `section.sj-j3` (덜 잃은 꾀 셋 — filled after data) → `section.sj-greet` → `section.sj-coday` → `section.sj-todo` → `section.sj-jword` (may be absent if no quote) → `section.sj-jnot` (우리가 하지 않는 일 — WITHOUT p.sj-jend). Summary span.sj-s2 text: 「오늘의 땅 · 덜 잃은 꾀 · 오늘의 기업 · 오늘 할 일」.
8. `details.sj-drawer.sj-more` (자세히 — moreBox unchanged).
9. `p.sj-safe.sj-jsafe` (safe line unchanged).
10. `footer.sj-end` (endSec unchanged).

Removed from #/: `section.sj-cover` (cover art + its 그림 뜻 caption + step tag → step tag moves into sj-jh), `section.sj-sun` (형세), `section.sj-s36` / its loading placeholder (서른여섯 꾀). Outside main, unchanged: `header.sj-top`, `nav.sj-dock`, `nav.sj-tabs`.
Data fill after load: jRecFill → `main > section.sj-jkk`; jTop3Fill → `main section.sj-j3` (now inside the drawer); coDayFill → `main section.sj-coday`. main `data-wait` is removed when filling finishes (checks wait for it).

## 꾀 tab (#/k) — `main.sj-page[data-page="kkoes"]`
Keep everything that is there now. Insert, right after the ranking body (section.sj-krank, or the six section.sj-kset when unrated) and before `section.sj-pkin`:
`section.sj-sun` (sunSec(T) unchanged) → `section.sj-s36` (trickSec(g, T) unchanged; only when the s36 data is valid, i.e. ok36(g, T); otherwise nothing).
su-sonja.js exports `sunSec`, `trickSec`, `trickWait` (lead adds the `export` keyword before workers start — names unchanged).

## Pre-paint (site/su/index.html) and shell
`header.sj-top.sj-pre` + `main.sj-page.sj-pre` must no longer contain the cover (`section.sj-cover` with the big data-URI `img.sj-art`). Pre-painted main keeps `section.sj-jh` (empty date, h1 오늘) and `section.sj-mind` (as now). Remove any preload of /su/su-sonja-hero.svg used only by the cover.
`sonjaShell()` in su-sonja-top.js recognises the pre-painted main by `:scope > section.sj-jh` (instead of `.sj-cover img.sj-art`). vSonja must not create a cover any more.

## Screen targets for #/ (phone 390×844, deviceScaleFactor 1, isMobile)
- Page length H = max(documentElement.scrollHeight, body.scrollHeight) ≤ 1688 px (two screens).
- Font sizes: only 28 (큰 제목) · 22 (작은 제목) · 19 (본문) · 17 (작은 글) among all visible elements that have their own text (header, main, dock, tabs included).
- Text colors: at most four — 검정 · 회색 · 오름 빨강 · 내림 파랑 (red not used on #/). White text on dark buttons counts as a fifth color, so avoid it on #/.
- Measuring tool: node /tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/jobs36/measure.mjs <port> <outdir>  (prints screens / fonts / colors per page; writes PNG shots + measure.json).

## Local test servers (already running; restart with run_in_background + timeout 7200000 if dead)
node scripts/atlas11/invite_dev.mjs --dir <dist dir> --port <port>
- F (first page): dist /tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j3/dF port 8851
- K (꾀 tab): dist .../scratchpad/j3/dK port 8852
- T (fonts/colors): dist .../scratchpad/j3/dT port 8853
Copy only YOUR changed files into YOUR dist: cp --remove-destination site/su/<file> <dist>/su/<file>
CSS: do not edit site/su/su-sonja.css directly. Put your CSS in your own snippet file (paths in your prompt). To test, rebuild your dist css: cat site/su/su-sonja.css <your snippet> > <dist>/su/su-sonja.css
One check block of check_su.mjs can be run against a port: PORT=<port> node /tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/kp/kblk7.mjs "<mark> "   (mark = the circled number after `{ // ` at the block start)
Unit tests: cd /home/claude/atlas-11 && node --test tests/atlas11/su.test.mjs tests/atlas11/su-mind.test.mjs
