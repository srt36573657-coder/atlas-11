// r26 — 남은 기대값 표(주문 1208-0247 · 파는 법 서른여섯)
//   표 T 의 칸 = 며칠째 칸 × 번 몫 칸 × 고점에서 내려온 몫 칸 · 값 = 「남은 몫을 지금 안 팔고 더 들고 가면 앞으로 더 얻는 몫」의 평균(프로 · train 길로만 셈)
//   null = 길이 모자라 모르는 칸(들고 감) · 표 값이 문턱(th) 아래인 칸에 닿으면 남은 것을 모두 판다
//   손절은 비탈: 산 값에서 (rc − rw) 넘게 내려가면 조금씩 팔고 (rc + rw) 면 다 판다(rw = 0 이면 한 줄)
export const meta = {"id":"r26","name":"표 지운 비탈 손절","idea":"표 없이 비탈 손절과 흔들림 큰 회사 바로 팔기만 쓴다","params":{"th":0,"minP":300,"jm":0,"inner":3,"rw":0.04,"rc":0.09,"sigCut":0.06,"dE":[40],"gE":[],"kE":[],"stop":0.09,"method":"none"}};
const P = {"th":0,"minP":300,"jm":0,"inner":3,"rw":0.04,"rc":0.09,"sigCut":0.06,"dE":[40],"gE":[],"kE":[],"stop":0.09};
const T = [
  null,
];
function cellOf(P, d, j, g, dd, sig) {
  let di = 0; while (di < P.dE.length - 1 && d > P.dE[di]) di++;
  const gx = P.gs ? g / sig : g; let gi = 0; while (gi < P.gE.length && gx >= P.gE[gi]) gi++;
  const kx = P.ks ? dd / sig : dd; let ki = 0; while (ki < P.kE.length && kx < P.kE[ki]) ki++;
  const ji = P.jm === 0 ? 0 : P.jm === 1 ? (j === 0 ? 0 : 1) : P.jm === 2 ? (j === 0 ? 0 : (j === 7 ? 2 : 1)) : j;
  let si = 0; if (P.sE) while (si < P.sE.length && sig >= P.sE[si]) si++;
  const G = P.gE.length + 1, K = P.kE.length + 1, J = [1, 2, 3, 8][P.jm], S = P.sE ? P.sE.length + 1 : 1;
  return (((di * G + gi) * K + ki) * J + ji) * S + si;
}
function keepOf(P, sig, v) {
  const c = P.rc + (P.rb ?? 0) * (sig - 0.03), w = P.rw, drop = 1 - v;
  return w > 0 ? Math.min(1, Math.max(0, (c + w - drop) / (2 * w))) : (drop >= c ? 0 : 1);
}
export function init(c) {}
export function see(c, o) {
  const v = o.v / c.buy, pk = Math.max(c.peak / c.buy, v), g = v - 1, dd = v / pk - 1;
  if (P.sigCut && c.sig >= P.sigCut) return {why: 's'};
  if (!(o.d === 40 && o.j === 7)) { const x = T[cellOf(P, o.d, o.j, g, dd, c.sig)]; if (x !== null && x < P.th) return {why: 'e'}; }
  const keep = keepOf(P, c.sig, v);
  if (P.r9 && o.j === 0 && keep > 0) return null;
  if (c.held - keep > 1e-6) return {why: 's', frac: keep <= 1e-6 ? 1 : c.held - keep};
  return null;
}
