# Checker brief — order 1204-0519 (which time of day was the most favorable to SELL, past year, 364 Korean stocks)

Work only inside `/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/hour` (call it H). Do not touch any git repository, do not use the network, do not edit any file except your own output file.

## Your data
- `H/out_sell/lensNNN.csv.gz` (NNN = your 3-digit number) — one row per company per trading day for your slice. Columns: `code, date, r_t0900, r_t1000, r_t1100, r_t1200, r_t1300, r_t1400, r_t1500, r_t1530`.
- Each `r_` value = (price at that time ÷ that day's closing price − 1) × 100, in percent. **Positive = selling at that time got a higher price than selling at the close.** The most favorable time to sell is the one with the HIGHEST mean.
- Times: `t0900` = opening price (official open), `t1000` … `t1400` = last trade just before that hour, `t1500` = last trade before 15:00, `t1530` = official close (always 0).
- The main analyst's numbers for your slice: `H/lensjson_sell/lensNNN.json` (fields `n, days, mean[8], median[8], dearer[8]` = share above 0, `win` = time with the HIGHEST mean, `boot_win` = winner shares over 1000 day resamples, the winner being the time with the highest pooled mean). Times are always in the order above.

## Do this with your own Python code (pandas and numpy are installed)
1. Recompute n, number of days, mean, median and share above 0 for all eight times, and the winner (HIGHEST mean). Compare with the analyst's file and list every field that differs by more than 0.001.
2. Your own 1000-time bootstrap with `numpy.random.default_rng(8000 + NNN)`: resample trading **days** with replacement (all rows of a drawn day come together), recompute the pooled mean for each time, record which time is HIGHEST. Report each time's winning share and the 2.5 / 97.5 percentiles of the `t0900` and `t1000` means.
3. Robustness: (a) drop the 1% of days with the largest absolute day-average of `r_t0900` and recompute the winner; (b) the winner by median instead of mean (if several medians tie for the highest, write all tied times joined with "/"); (c) the winner using only the first half of the dates, then only the second half.
4. Say whether the opening price (`t0900`) has the highest mean in your slice, and whether `t1500` has the lowest mean of the seven times before the close.

## Output
Write `H/agents_sell/sNNN.json` with keys:
`id` (number), `name` (your slice name from the lens file), `n`, `days`, `mean` (8 numbers rounded to 4), `win`, `mismatch` (list of short strings, empty if none), `boot_win` (dict time → share), `ci_t0900` ([lo, hi]), `ci_t1000` ([lo, hi]), `robust` ({`drop1pct_win`, `median_win`, `first_half_win`, `second_half_win`}), `open_best` (true/false), `three_worst` (true/false), `note_ko` (two short sentences in easy Korean — no English letters, no parentheses — saying what your slice shows about the best time to sell).

Reply with only the JSON content you wrote.
