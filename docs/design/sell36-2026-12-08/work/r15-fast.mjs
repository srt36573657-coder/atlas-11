// r15 빠른 견줌 — r15-cache 로 담아 둔 길 위에서 파는 법(see)을 엔진과 똑같은 차례로 부름(숫자가 엔진과 같아야 함)
// 쓰는 법: node work/r15-fast.mjs '<JSON 배열 [{label, ...값}]>' [cache=work/r15-cache-train-50000]
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
import {mk, line} from './r15-lab.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const HMS = ['09:00', '10:01', '11:01', '12:01', '13:01', '14:01', '15:01', '15:30'];
export function loadCache(base = path.join(HERE, 'r15-cache-train-50000')) {
  const head = JSON.parse(fs.readFileSync(base + '.json', 'utf8')); const buf = fs.readFileSync(base + '.bin');
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength); const P = {};
  for (const [k, [off, len]] of Object.entries(head.parts)) P[k] = new Float64Array(ab, off, len);
  return {head, ...P};
}
const COST = 0.0025;
export function evalRule(rule, K) {
  const {N, H} = K.head, rs = new Float64Array(N), ds = new Float64Array(N), W = new Map();
  for (let i = 0; i < N; i++) {
    const buy = K.buy[i];
    const c = {buy, n: K.nn[i], sig: K.sig[i], past: Array.from(K.past.subarray(i * 60, i * 60 + 60)), closes: [buy], mkt: [0], peak: buy, low: buy, held: 1, d: 0, st: {}};
    rule.init?.(c);
    let got = 0, days = 0, why = null;
    const o = {d: 0, j: 0, hm: '', v: 0, dayHi: 0, dayLo: 0, prev: 0};
    for (let d = 1; d <= H; d++) {
      const pc = c.closes[d - 1], base = (i * H + (d - 1)) * 8, cl = K.V[base + 7];
      c.d = d; o.d = d; o.prev = pc;
      for (let j = 0; j < 8; j++) {
        const v = K.V[base + j];
        o.j = j; o.hm = HMS[j]; o.v = v; o.dayHi = j ? Math.max(o.dayHi, v) : v; o.dayLo = j ? Math.min(o.dayLo, v) : v;
        if (c.held > 1e-9) {
          const s = rule.see(c, o);
          if (s) { const f = Math.min(c.held, s.frac > 0 ? s.frac : 1); got += f * v; days += f * d; c.held -= f; why = s.why ?? why; }
        }
        if (v > c.peak) c.peak = v; if (v < c.low) c.low = v;
      }
      c.closes.push(cl); c.mkt.push(d < H ? K.MK[i * H + d] : 0);
      if (c.held <= 1e-9) break;
      if (d === H) { got += c.held * cl; days += c.held * H; c.held = 0; why = why ?? 'H'; }
    }
    rs[i] = got / buy - 1 - COST; ds[i] = days; const w = why ?? 'H'; W.set(w, (W.get(w) ?? 0) + 1);
  }
  return stats(rs, ds, W);
}
const pct = (a, q) => a[Math.min(a.length - 1, Math.max(0, Math.floor(q * (a.length - 1))))];
export function stats(rs, ds, ws) {
  const n = rs.length; let s = 0, win = 0, sd = 0; for (let i = 0; i < n; i++) { s += rs[i]; if (rs[i] > 0) win++; sd += ds[i]; }
  const so = Float64Array.from(rs).sort(), k5 = Math.max(1, Math.floor(n * 0.05)); let cv = 0; for (let i = 0; i < k5; i++) cv += so[i];
  const r6 = x => Math.round(x * 1e6) / 1e6;
  return {mean: r6(s / n), cvar5: r6(cv / k5), win: r6(win / n), days: Math.round(sd / n * 1000) / 1000, med: r6(pct(so, 0.5)), p5: r6(pct(so, 0.05)), perDay: r6(s / sd),
    why: Object.fromEntries([...ws.entries()].sort((a, b) => b[1] - a[1])), rs};
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const [arg, cache, logf] = process.argv.slice(2);
  const list = JSON.parse(arg.startsWith('@') ? fs.readFileSync(arg.slice(1), 'utf8') : arg);
  const K = loadCache(cache ? path.resolve(cache) : undefined);
  for (const q of list) {
    const {label, ...p} = q; const t0 = Date.now(); const r = evalRule(mk(p), K); delete r.rs;
    console.log(line(label ?? JSON.stringify(p), r) + `  ${Date.now() - t0}ms`);
    if (logf) fs.appendFileSync(logf, JSON.stringify({label, p, ...r}) + '\n');
  }
}
