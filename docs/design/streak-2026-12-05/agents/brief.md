# Brief — up/down streaks in KOSPI and KOSDAQ by market regime (order 1205-1249)

You are one of twenty independent checkers. Write your OWN Python code from scratch (numpy allowed). Do not look for or reuse anyone else's code. Follow these rules exactly; they were fixed before anyone looked at the results.

## Files
- Input: `/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/agents/closes.csv` — columns `date,kospi,kosdaq`, 469 Korean trading days from 2025-01-02 to 2026-12-04, daily closing index values (2 decimals). Rows are in date order; every row is a trading day.
- Write your code to `.../streak/agents/code/aNN.py` and your result to `.../streak/agents/out/aNN.json` (NN = your two-digit checker number, e.g. 07). Write nothing else anywhere.

## Main rules
R1. Window = trading days with 2026-06-05 <= date <= 2026-12-04 (inclusive). There are 125 such days.
R2. Direction of a window day t: compare close(t) with the close of the previous row in the file (for 2026-06-05 that is 2026-06-04). up if close(t) > close(prev); down if close(t) < close(prev); flat if exactly equal.
R3. Runs: inside the window, a run is a maximal block of consecutive window days with the same direction (all up, or all down). A flat day ends any run and belongs to no run. A run touching the first or last window day is cut at the window edge and still counted.
R4. Mean run length = (sum of run lengths) / (number of runs), separately for up runs and down runs. max = longest run.
R5. 합침 (combined) = pool the runs of KOSPI and KOSDAQ together (each run counted once) and take means over the pooled runs. Day counts for 합침 are the sum of both indices' day counts.
R6. Regime (장) of a window day t, per index, using only information before t's own move: let p = the previous row before t. R20 = close(p) / close(row 20 rows before p) - 1. 상승장 if R20 > 0.05; 하락장 if R20 < -0.05; otherwise 횡보장. The regime of a run is the regime of its FIRST day.
R7. For each index and for 합침, report cells 전체 (whole window), 상승장, 횡보장, 하락장. In a regime cell, day counts count the window days whose own regime (R6) is that regime; runs count the runs whose first day is in that regime (run length is the full run length even if later days of the run fall in another regime).
R8. Bootstrap 1000: for each index in {KOSPI, KOSDAQ, 합침} and each cell in {전체, 상승장, 횡보장, 하락장}, in each of 1000 iterations resample the up runs of that cell with replacement (same count) and the down runs of that cell with replacement (same count), and compute both means. Report the 2.5 and 97.5 percentiles (numpy.percentile default) of the up mean and of the down mean, and the share of the 1000 iterations in which up mean > down mean. If a cell has fewer than 2 runs of a direction, report null for that interval.
R9. Shuffle 1000: for KOSPI and for KOSDAQ separately, randomly permute the 125 window-day directions (keep flats as flats) 1000 times; for each permutation compute the whole-window mean up-run and mean down-run length (R3, R4). Report the mean of the 1000 values, their 2.5/97.5 percentiles, and the share of permutations whose mean up-run >= the actual one (p_up_ge) and whose mean down-run >= the actual one (p_down_ge).

## Your variant (in addition to the main rules)
Checker NN does variant V = ((NN-1) mod 10) + 1, computed like the main table but with ONE change:
- V01: regime thresholds +-0.03 instead of +-0.05.
- V02: thresholds +-0.07.
- V03: thresholds +-0.10.
- V04: R10 (10 rows back from p) with thresholds +-0.03.
- V05: R60 (60 rows back from p) with thresholds +-0.10.
- V06: moving-average rule instead of R20: MA20(x) = mean of the 20 closes ending at row x. 상승장 if close(p) > MA20(p) and MA20(p) > MA20(p-5 rows); 하락장 if close(p) < MA20(p) and MA20(p) < MA20(p-5 rows); otherwise 횡보장.
- V07: regime of a day/run measured including that day's own move: use p = t itself (R20 = close(t)/close(20 rows before t) - 1).
- V08: exclude edge runs: drop a run if it starts on the first window day or ends on the last window day (per index); everything else as main.
- V09: one combined index instead of pooling: daily change g(t) = (kospi(t)/kospi(prev) - 1 + kosdaq(t)/kosdaq(prev) - 1) / 2; direction from the sign of g; build the synthetic index I = cumulative product of (1+g) starting at 1.0 on 2025-01-02; regime from R20 of I with +-0.05. Report it under the key "합친지수" (cells 전체/상승장/횡보장/하락장).
- V10: window 2025-12-05 .. 2026-12-04 (one year) instead of R1; everything else as main.

## Output JSON (exact keys; Korean keys as written)
CELL = {"days": int, "up_days": int, "down_days": int, "flat_days": int, "up_runs": int, "up_mean": float rounded to 4 decimals or null, "up_max": int or null, "down_runs": int, "down_mean": float rounded to 4 decimals or null, "down_max": int or null}
CELLSET = {"전체": CELL, "상승장": CELL, "횡보장": CELL, "하락장": CELL}
{
 "agent": NN (int),
 "variant": "V01".."V10",
 "seed": your integer seed,
 "main": {"KOSPI": CELLSET, "KOSDAQ": CELLSET, "합침": CELLSET},
 "variant_result": {"KOSPI": CELLSET, "KOSDAQ": CELLSET, "합침": CELLSET}   (for V09: {"합친지수": CELLSET}),
 "boot": {"<index>|<cell>": {"up_lo": float|null, "up_hi": float|null, "down_lo": float|null, "down_hi": float|null, "up_gt_down": float|null}} for all 12 index/cell pairs (main rules only),
 "shuffle": {"KOSPI": {"up_mean": f, "up_lo": f, "up_hi": f, "down_mean": f, "down_lo": f, "down_hi": f, "p_up_ge": f, "p_down_ge": f}, "KOSDAQ": {...}},
 "note_ko": "one short plain Korean sentence on what the main table shows (no stock advice, no prediction)"
}

Reply with only the JSON you wrote to out/aNN.json.
