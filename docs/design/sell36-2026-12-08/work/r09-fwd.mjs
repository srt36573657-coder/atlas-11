// r09 앞으로 남은 오름 분석 — d 날 장 끝에 본 것(지금까지 오름 · 시장 · 어제 하루 오름 · 흔들림)에 따라 40장날까지 남은 오름(팔지 않고 지켜봄 · train)
import {load, run} from '../engine.mjs';
load();
const DS = [3, 10, 20, 30]; const REC = [];
const rule = {meta: {id: 'fwd'},
  init(c) { c.st.R = {sig: c.sig, at: {}, v40: null, mom20: c.past[59] / c.past[39] - 1, hi60: c.past[59] / Math.max(...c.past) }; REC.push(c.st.R); },
  see(c, o) {
    const R = c.st.R;
    if (o.j === 7 && DS.includes(o.d)) { let m = 0; for (const x of c.mkt) m += x; R.at[o.d] = {v: o.v / c.buy, day: o.v / o.prev - 1, mk: m + 0, pk: Math.max(c.peak, o.v) / c.buy, lo: Math.min(c.low, o.v) / c.buy}; }
    if (o.d === 40 && o.j === 7) R.v40 = o.v / c.buy;
    return null;
  }};
run({rule, n: 50000, seed: 20261208, split: 'train'});
const P = x => (x * 100).toFixed(2).padStart(6), avg = (a, f) => a.reduce((s, x) => s + f(x), 0) / Math.max(1, a.length);
const qs = (a, f, k) => { const v = a.map(f).sort((x, y) => x - y); return Array.from({length: k - 1}, (_, i) => v[Math.floor((i + 1) / k * v.length)]); };
const show = (name, A, f, g, k = 5) => { const cut = qs(A, f, k); const line = []; for (let i = 0; i < k; i++) { const B = A.filter(x => cut.filter(c => f(x) > c).length === i); line.push(`${P(avg(B, f))}→${P(avg(B, g))}(${P(avg(B, x => g(x) < -0.12 ? 1 : 0))})`); } console.log(name.padEnd(26), line.join(' | ')); };
for (const d of DS) {
  const A = REC.filter(r => r.at[d] && r.v40); const g = r => r.v40 / r.at[d].v - 1;
  console.log(`— ${d}날 장 끝 (길 ${A.length}) · 칸마다 「그 값 고른 → 40장날까지 남은 오름 고른(남은 오름이 −12% 아래 몫)」`);
  show('지금까지 오름', A, r => r.at[d].v - 1, g);
  show('그날 하루 오름', A, r => r.at[d].day, g);
  show('산 뒤 시장 오름(로그 합)', A, r => r.at[d].mk, g);
  show('가장 높았던 값에서 떨어짐', A, r => r.at[d].v / r.at[d].pk - 1, g);
  show('흔들림 sig', A, r => r.sig, g);
  if (d === 3) { show('산 날 20일 오름', A, r => r.mom20, g); show('산 날 60일 높은 값 대비', A, r => r.hi60, g); }
}
