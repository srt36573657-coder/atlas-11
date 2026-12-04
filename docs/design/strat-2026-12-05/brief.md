# Checker brief — order 1205-0655 (find the best buy/sell rule; 100 rules, one checker per rule)

You are checker number NNN (your 3-digit number is in your task message). You own ONE trading rule: strategy id NNN in `H/strategies.json`.
H = `/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/j4/agents`.
Work only inside H. Do not touch any git repository, do not use the network, do not edit any file except your own files `H/out/sNNN.json` and `H/out/sNNN.py`.
Write your OWN simulation code from scratch in Python (pandas and numpy are installed). Do not read or import `strat.py` or any other checker's files.

## Data — `H/table.csv.gz`
One row per company per trading day (360 Korean companies, 2025-12-05 … 2026-12-04). Read with `pd.read_csv(path, dtype={'code': str})`.
- Prices: `t0900` official open · `t1000`, `t1200` last trade just before that hour · `t1500` last trade just before 15:00 (≈14:59) · `t1530` official close · `dhi`, `dlo` that day's high and low.
- `market` (KOSPI/KOSDAQ) · `capRank` (1 = largest company).
- Signals (known at 14:59 that day, except `s_gap`, known at 09:00): `s_day`, `s_intra`, `s_gap`, `s_ret5`, `s_ret20`, `s_vol20`, `s_volr`, `s_hi20`, `s_lo20`, `s_ma20`, `s_ma5`, `s_rsi2`; market signals (same value on every row of a day): `m_ks_day`, `m_ks_ma20`, `m_kq_day`, `m_kq_ma20`. Empty cells = unknown (NaN).
- A company with no row on a day had no usable prices that day.

## The rule file — `H/strategies.json`
`items[NNN-1]` is your rule. Fields: `entry` (buy time column), `pick.by` (signal column, or `rand`, or `cap`), `pick.order` (`desc` = largest first, `asc` = smallest first), `pick.k` (= 10), `pick.where` (list of `[column, op, value]` filters, all must hold; NaN fails), `pick.mkt` (company market filter or null), `market` (list of `[market-signal column, op, value]`, all must hold that day; NaN fails → no buying that day), `dow` (allowed weekdays 0=Mon … 4=Fri, or null = all), `exit` (`at` = `open` | `t1500` | `close`; `after` = trading days after the buy day, 0 = same day; `stop`, `target`, `trail`, `cut88`, `rsi` — see below), `special`.
Costs from the file: fee 0.00015 on both sides; sell tax 0.0015 if the sell date is before 2026-01-01, else 0.0020.

## Simulation (follow exactly)
- Test days: all trading days in the table from **2026-01-09** to **2026-12-04** (219 days; the earlier days only feed the signals). "Trading days" = the sorted distinct dates of the table; "N trading days after" counts in this global list.
- Money: 10 slots. Each open position uses one slot and exactly 10,000 won. A company can be held only once at a time.
- `rand` score = `int(hashlib.md5(f"{code}{date}".encode()).hexdigest()[:8], 16)` (date as `YYYY-MM-DD`), ranked ascending. `cap` score = `capRank`. Ties: code ascending.
- Each test day, in this order:
  1. **09:00** — for every held position (code ascending) whose company has a row today: if it has a pending close-flag (cut88/trail set at a previous close) → sell at today's `t0900`. Else if `exit.at == 'open'` and (today's index − buy day's index) ≥ `after` → sell at `t0900`. Else, if bought before today: if `stop` and `t0900 <= buy*(1-stop)` → sell at `t0900`; elif `target` and `t0900 >= buy*(1+target)` → sell at `t0900`.
  2. **Buy if `entry == 't0900'`** (see "Buying").
  3. **Daytime stops** (only if `stop` or `target` set; positions bought before today; company has a row): if `stop` and `dlo <= buy*(1-stop)` → sell at `buy*(1-stop)`; elif `target` and `dhi >= buy*(1+target)` → sell at `buy*(1+target)`.
  4. **Buy if `entry` is `t1000`, then `t1200`.**
  5. **14:59** — for held positions with a row (skip positions bought today when `entry == 't1500'`): if `rsi` set and bought before today and `s_rsi2 > rsi` → sell at `t1500`. Else if `exit.at == 't1500'` and (index diff) ≥ `after` → sell at `t1500` (but not a position bought today at 14:59 or later).
  6. **Buy if `entry == 't1500'`.**
  7. **Close** — held positions with a row: if `exit.at == 'close'` and (index diff) ≥ `after` → sell at `t1530` (not a position bought today at the close).
  8. **Buy if `entry == 't1530'`.**
  9. **Close flags** — held positions with a row (skip ones bought today at the close): if `cut88` and `t1530 <= buy*0.88` → set flag (sell next row-day at 09:00); else if `trail`: peak = max(peak, `t1530`) (peak starts at the buy price) and if `t1530 <= peak*(1-trail)` → set flag.
- If the company has no row on a day: nothing happens to that position that day (sales wait for the next day it has a row, same time of day).
- **Buying** at time T: skip the day if `dow` excludes it or any `market` condition fails. Candidates = rows of that day with a positive price in column T, not currently held, passing `mkt` and all `where` filters, with a non-NaN score. Sort by score (`order`) then code ascending; buy the first min(k, 10 − held) at the price in column T.
- After the last test day, sell every position still held at its company's last available close in the test window (reason "end").
- `special == 'hold_all'` (only rule 2): buy every company with a row on 2026-01-09 at its `t1500`, sell at its last close in the window; result = mean net × 100,000 won; halves = mean of (close on 2026-06-25 ÷ buy − 1) × 100,000 and mean of (last close ÷ close on 2026-06-25 − 1) × 100,000 (companies with a 2026-06-25 row only).
- Net of one trade = `sell*(1-fee-tax)/(buy*(1+fee)) - 1`; won = net × 10,000.

## Report these (compare with the analyst's file `H/main/mNNN.json` → `metrics`, and its trade list `trades` = [code, buy date, buy price, sell date, sell price, reason, net, hold days])
`n` trades · `won_total` (sum of won) · `won_avg` · `win_share` (net > 0) · `hold_avg` (index difference) · `first_total` / `second_total` (by BUY date; second half starts 2026-06-26) · `mdd` (largest drop of the running sum of won ordered by SELL date, summed per day over all 219 test days).
1. List every field that differs from the analyst's by more than 0.5 won (or any difference in `n`). If anything differs, diff your trade list against the analyst's `trades`, find the FIRST differing trade, and say in one line whose reading of the rules is right and why.
2. Your own 1000-time bootstrap with `numpy.random.default_rng(9000 + NNN)`: per-test-day won sums by BUY date (days without buys = 0), resample the 219 days with replacement, sum; report the 2.5 / 97.5 percentiles and the share of resamples above 0.
3. Robustness: total with no costs; total with double costs (fee and tax ×2); number of the 12 months (by buy date, 2026-01 … 2026-12) with a positive won sum, and the worst month's sum.
4. One honest sentence: is this rule's profit real or likely luck, given that 100 rules were tried? (Consider your bootstrap, both halves and the months.)

## Output
Write your code to `H/out/sNNN.py` and the result to `H/out/sNNN.json` with keys:
`id`, `ko` (the rule's Korean name from the file), `n`, `won_total`, `won_avg`, `win_share`, `hold_avg`, `first_total`, `second_total`, `mdd`, `mismatch` (list of short strings, empty if none), `first_diff` (string or null), `boot_lo`, `boot_hi`, `boot_pos`, `no_cost_total`, `double_cost_total`, `months_pos` (e.g. "8/12"), `worst_month` ([month, won]), `luck` (one English sentence), `note_ko` (two short sentences in easy Korean — no English letters, no parentheses, no percent sign — saying what this rule did over the year).
Round won values to 1 decimal. Reply with only the JSON content you wrote.
