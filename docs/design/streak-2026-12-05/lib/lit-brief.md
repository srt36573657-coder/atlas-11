# Library brief — what published sources say about up/down day streaks (order 1205-1249)

Context: we counted, for KOSPI and KOSDAQ over 2026-06-05..2026-12-04 (125 trading days), how many days in a row the index tends to rise (up runs) and fall (down runs), overall and by regime (bull = 20-day return above +5%, bear = below -5%, sideways = between). You are a research librarian. Find what trustworthy published sources say that we can compare with such counts.

Rules
- Use WebSearch (standard mode first) and WebFetch. Prefer, in this order: peer-reviewed journal articles (with journal name and year), official statistics or exchange/central-bank publications (KRX, Bank of Korea, S&P Dow Jones Indices, national statistics), well-known textbooks, and only then major newspapers. No blogs, forums, or trading-tip sites.
- Never invent a number, title, author, year, or URL. If you could not open a source, say "열어 보지 못함" for it. If you find nothing for a point, say so.
- Quote at most one short phrase (under 15 words) per source; otherwise paraphrase.
- Nothing about what to buy or sell, and no forecasts.

Write your findings to `/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/lib/lit/L{N}.json` (N = your number) as:
{"angle": "...", "findings": [{"claim_ko": "쉬운 한국말 한 줄", "number": "the key number if any, else null", "source": "author(s), title, journal/publisher", "year": 2004, "url": "https://...", "kind": "논문|공식|책|기사", "opened": true, "reliability": "높음|보통|낮음", "note": "how it compares with our counting, one line"}], "summary_ko": "쉬운 한국말 세 줄 안쪽"}
Then reply with only that JSON.

Your angle (N):
- L1: Studies of runs / streaks of daily returns in the KOREAN market (KOSPI, KOSDAQ): runs tests, random-walk tests, serial correlation of daily index returns, any reported average length of up/down runs or longest streaks. Korean-language academic sources (e.g., 한국증권학회지, 재무연구, 금융연구) count if you can open them.
- L2: Classic and modern finance literature on runs of daily stock index returns in general (e.g., Fama 1965 runs tests on daily prices; tests of whether streaks are longer or shorter than chance; daily autocorrelation of index returns), and any reputable statistic on average or typical length of up and down streaks in a major index (e.g., S&P 500). Explain what "same as coin flips" would predict (mean up-run = 1/(1-p), mean down-run = 1/p, where p = share of up days) if a source states it.
- L3: How academic work defines bull, bear, and sideways (flat) markets and what it finds about their durations and about how often prices rise inside each: e.g., Pagan & Sossounov (2003, Journal of Applied Econometrics), Lunde & Timmermann (2004, Journal of Business & Economic Statistics), Maheu & McCurdy and others; any work on "sideways/correction" regimes. Note which definitions resemble a 20-day +-5% rule and which are longer-horizon (e.g., +-20%).
- L4: Official or authoritative Korean market facts relevant to counting streaks in 2026: KRX rules that shape daily moves (daily price limit, circuit breakers/sidecars and the actual dates they fired in 2025-2026 if reported), record winning/losing streaks of KOSPI or KOSDAQ reported by KRX or major Korean outlets (연합뉴스, 한국경제, 매일경제 etc.), and reported reasons for the big 2026 moves if covered by such outlets. Dates and numbers only from sources you opened.
