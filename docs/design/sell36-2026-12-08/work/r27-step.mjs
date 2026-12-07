// r27 한 단 — 맞추기 길로 표를 만들고(κ·η 고르기 포함) work/r27-cand.mjs 로 굳힌다
//   node work/r27-step.mjs '<json cfg>'
//   cfg: {form: 'tab'|'thr', S, sigE?, gmin, gw, B, zs, xf, xE, kappa: [..], eta: [..], minN, margin, slots, tw, target, cv: true|'all', fitN, out}
import * as dp from './r27-dp.mjs';
import fs from 'node:fs';
const {loadSet, quantiles, makeCI, line, allIdx, stats} = dp;
const cfg0 = JSON.parse(process.argv[2] ?? '{}');
const set = loadSet(cfg0.file ?? 'work/r27-fit.bin');
const ordAll = new Int32Array(new Uint8Array(fs.readFileSync((cfg0.file ?? 'work/r27-fit.bin').replace(/\.bin$/, '.ord'))).buffer);
if (cfg0.fitN) set.N = Math.min(set.N, cfg0.fitN);
const ord = ordAll.subarray(0, set.N);
const sigs = Array.from({length: set.N}, (_, i) => set.F[i * 8]);
const cfgB = {form: 'tab', gmin: -0.30, gw: 0.01, B: 90, minN: 100, margin: 0, target: -0.1035, ...cfg0};
cfgB.sigE = cfg0.sigE ?? (cfg0.S === 1 ? [] : quantiles(sigs, cfg0.S ?? 3).map(x => +x.toFixed(5)));
const idx = allIdx(set.N);
let FIT, SIM, CV, WRITE;
if (cfgB.form === 'blk') {
  FIT = (cfg, ix) => dp.fitMulti(set, cfg, ix); SIM = (cfg, pm, ix) => dp.simM(set, pm, ix);
  CV = cfg => dp.cvGen(set, cfg, ord, dp.fitMulti, dp.simM); WRITE = (f, cfg, pm, meta) => dp.writeRuleBlk(f, pm, meta);
} else if (cfgB.form === 'thr') {
  FIT = (cfg, ix) => dp.fitThr(set, cfg, ix); SIM = (cfg, th, ix) => dp.simThr(set, cfg, th, ix);
  CV = cfg => dp.cvThr(set, cfg, ord); WRITE = (f, cfg, th, meta) => dp.writeRuleThr(f, cfg, th, meta);
} else {
  const C = makeCI(set, cfgB);
  FIT = (cfg, ix) => dp.fit(set, cfg, C, ix); SIM = (cfg, pol, ix) => dp.simulate(set, C, pol, ix);
  CV = cfg => dp.cv(set, cfg, C, ord); WRITE = (f, cfg, pol, meta) => dp.writeRule(f, cfg, pol, C, meta);
}
const KS = [].concat(cfg0.kappa ?? 0), ES = [].concat(cfg0.eta ?? -1), rows = [];
const t0 = Date.now();
if (cfgB.autoEta) { // κ 마다 η 를 반씩 잘라 찾기 — 맞춘 길 cvar5 가 target 바로 위에 오는 가장 너그러운 η
  ES.length = 0;
  for (const kappa of KS) { let a = cfgB.autoEta[0] ?? -0.16, b = cfgB.autoEta[1] ?? -0.05; const ev = eta => { const c = {...cfgB, kappa, eta}; const pol = FIT(c, idx); return stats(...Object.values(SIM(c, pol, idx))); };
    for (let it = 0; it < (cfgB.iters ?? 7); it++) { const mid = (a + b) / 2, m = ev(mid); if (m.cvar5 >= cfgB.target) b = mid; else a = mid; }
    const eta = +b.toFixed(5), cfg = {...cfgB, kappa, eta}; const pol = FIT(cfg, idx); const m = stats(...Object.values(SIM(cfg, pol, idx)));
    const row = {kappa, eta, m}; let s = `κ ${kappa} η ${eta} 맞춘 길 ${dp.line(m)}`; if (cfgB.cv === 'all') { row.cv = CV(cfg); s += ` | 때 덩이 검증 ${dp.line(row.cv)}`; } rows.push(row); console.log(s); }
}
for (const kappa of (cfgB.autoEta ? [] : KS)) for (const eta of ES) {
  const cfg = {...cfgB, kappa, eta}; const pol = FIT(cfg, idx); const {rs, ds} = SIM(cfg, pol, idx); const m = stats(rs, ds);
  const row = {kappa, eta, m}; let s = `κ ${kappa} η ${eta} 맞춘 길 ${line(m)}`;
  if (cfgB.cv === 'all') { row.cv = CV(cfg); s += ` | 때 덩이 검증 ${line(row.cv)}`; }
  rows.push(row); console.log(s);
}
const ok = rows.filter(r => r.m.cvar5 >= cfgB.target); const best = (ok.length ? ok : rows).sort((a, b) => b.m.mean - a.m.mean)[0];
const cfg = {...cfgB, kappa: best.kappa, eta: best.eta}; const pol = FIT(cfg, idx);
let cvs = ''; if (cfgB.cv) { const m = best.cv ?? CV(cfg); cvs = ' | 때 덩이 검증 ' + line(m); best.cvm = m; }
console.log('고름 κ', best.kappa, 'η', best.eta, '맞춘 길', line(best.m), ok.length ? '' : '(잣대 맞는 것 없음)', cvs, 's', ((Date.now() - t0) / 1000).toFixed(0));
const out = cfg0.out ?? 'work/r27-cand.mjs';
const meta = {id: 'r27', name: '가장 좋은 멈춤', idea: '날마다 칸을 보고 더 들 때 얻을 것보다 지금 팔 때가 나으면 판다',
  params: {form: cfg.form, S: cfg.sigE.length + 1, sigE: cfg.sigE, zs: !!cfg.zs, kappa: cfg.kappa, eta: cfg.eta, k2: cfg.k2 ?? 0, margin: cfg.margin, slots: cfg.slots ?? null, fitN: set.N, fitSeed: 1048576,
    ...(cfg.form === 'blk' ? {bl: cfg.bl ?? 5, bEdges: cfg.bEdges ?? null, tgw: cfg.tgw ?? 0.0025, cap: cfg.cap ?? null, dOpen: cfg.dOpen ?? 0, tlo: cfg.tlo ?? -0.30, force: !!cfg.force, sx: cfg.sx ?? null, shrink: cfg.shrink ?? 0, M: cfg.M ?? 1, ws: cfg.ws ?? null, spread: cfg.spread ?? 0.03, rounds: cfg.rounds ?? null, tr: cfg.tr ?? null} : {}),
    ...(cfg.form === 'thr' ? {tgw: cfg.tgw ?? 0.0025, cap: cfg.cap ?? null, minSold: cfg.minSold ?? 0, smooth: cfg.smooth ?? null} : {}),
    ...(cfg.form === 'tab' ? {gmin: cfg.gmin, gw: cfg.gw, B: cfg.B, xf: cfg.xf ?? null, xE: cfg.xE ?? [], minN: cfg.minN, tw: cfg.tw ?? 0} : {})}};
const w = WRITE(out, cfg, pol, meta); console.log('적음', out, JSON.stringify(w));
if (cfg.form === 'blk') for (const [m, p] of pol.pols.entries()) { console.log('몫', m, '무게', pol.ws[m].toFixed(3)); for (let s = 0; s < p.S; s++) console.log('  흔들림 칸', s, Array.from({length: p.bs.length - 1}, (_, b) => { const v = p.L[b * p.S + s]; return Number.isFinite(v) ? (v * 100).toFixed(1) : '-'; }).join(' ')); }
fs.writeFileSync('work/r27-last.json', JSON.stringify({cfg, fitm: best.m, cvm: best.cvm ?? null}));
