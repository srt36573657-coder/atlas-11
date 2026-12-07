// r26 — 남은 기대값 표(주문 1208-0247 · 파는 법 서른여섯)
//   표 T 의 칸 = 며칠째 칸 × 번 몫 칸 × 고점에서 내려온 몫 칸 · 값 = 「남은 몫을 지금 안 팔고 더 들고 가면 앞으로 더 얻는 몫」의 평균(프로 · train 길로만 셈)
//   null = 길이 모자라 모르는 칸(들고 감) · 표 값이 문턱(th) 아래인 칸에 닿으면 남은 것을 모두 판다
//   손절은 비탈: 산 값에서 (rc − rw) 넘게 내려가면 조금씩 팔고 (rc + rw) 면 다 판다(rw = 0 이면 한 줄)
export const meta = {"id":"r26","name":"남은 기대값 표 3판","idea":"표로 판 뒤 다시 셈하기를 네 번 되풀이해 표를 다듬는다","params":{"th":0,"minP":200,"jm":0,"inner":3,"rw":0,"stop":0.075,"rc":0.075,"dE":[1,2,3,5,7,10,14,19,25,32,40],"gE":[-0.06,-0.04,-0.02,0,0.02,0.04,0.07,0.1,0.15,0.2,0.3],"kE":[-0.02,-0.04,-0.07,-0.1,-0.15],"fv":1,"method":"pi"}};
const P = {"th":0,"minP":200,"jm":0,"inner":3,"rw":0,"stop":0.075,"rc":0.075,"dE":[1,2,3,5,7,10,14,19,25,32,40],"gE":[-0.06,-0.04,-0.02,0,0.02,0.04,0.07,0.1,0.15,0.2,0.3],"kE":[-0.02,-0.04,-0.07,-0.1,-0.15],"fv":1};
const T = [
  null,null,0.98,0.71,null,null,null,null,0.71,-0.64,null,null,null,1.11,0.74,-0.35,null,null,1.39,0.96,0.73,null,null,null,1.3,0.76,0.13,null,null,null,1.26,0.47,-1.44,null,null,null,1.61,0.11,null,null,null,null,2.48,null,null,null,null,null,4.28,null,null,null,null,null,4.35,null,null,null,null,null,4.41,null,null,null,null,null,null,null,null,null,null,null,
  null,null,0.34,0.19,0.61,null,null,null,0.5,0.5,0.6,null,null,0.96,0.7,1.37,null,null,1.39,1.06,0.98,2.94,null,null,1.54,1.16,1.14,-0.15,null,null,1.67,0.87,1.17,null,null,null,1.76,0.89,2.48,null,null,null,2.15,1.75,0.39,null,null,null,2.51,-0.45,null,null,null,null,3.27,-0.4,null,null,null,null,3.62,null,null,null,null,null,5.35,null,null,null,null,null,
  null,null,0.16,0.24,1.02,null,null,null,0.58,0.47,1.06,null,null,0.76,0.71,0.56,-0.22,null,1.22,0.9,1.02,0.98,null,null,1.53,1.45,1.87,2.02,null,null,1.94,1.17,1.03,1.65,null,null,2.08,1.61,2.58,1.99,null,null,2.48,1.69,1.65,null,null,null,2.31,0.1,-0.7,null,null,null,1.64,0.22,null,null,null,null,2.38,-0.62,null,null,null,null,3.81,null,null,null,null,null,
  null,null,0.15,0.29,0.6,null,null,null,0.5,0.62,0.62,null,null,0.68,0.57,0.99,0.73,null,0.91,0.82,0.69,1.01,0.57,null,1.5,1.35,1.28,1.29,0.49,null,1.97,1.67,2.19,0.82,null,null,2.44,2.18,2.78,1.13,null,null,2.86,2.4,2.15,-0.57,null,null,2.84,1.2,0.39,-0.06,null,null,2.62,0.4,0.61,null,null,null,2.29,-0.18,null,null,null,null,0.92,null,null,null,null,null,
  null,null,0.32,0.22,0.5,null,null,null,0.42,0.45,0.97,null,null,0.69,0.55,0.68,1.08,null,0.99,0.83,0.84,1.32,1.67,null,1.28,1.13,1.12,1.91,2.81,null,1.91,1.67,1.97,2.15,1.59,null,2.84,2.59,2.91,3.05,null,null,3.35,3.03,2.27,-0.24,null,null,3.75,2.9,1.5,0.65,null,null,3.19,1.72,1.52,null,null,null,3.34,0.95,0.47,null,null,null,4.21,null,null,null,null,null,
  null,null,0.41,0.29,0.23,1.52,null,null,0.51,0.41,0.88,0.72,null,0.74,0.57,0.51,1.08,0.93,0.57,0.65,0.6,0.82,0.91,null,0.83,0.86,1.17,1.35,1.26,null,1.2,1.6,1.65,2.09,3.01,null,2.26,2.25,2.4,2.27,2.94,null,3.14,2.67,3.18,3.05,0.8,null,4.59,3.9,3.59,2.33,null,null,5.84,3.84,2.6,1.57,null,null,6.15,2.92,1.79,null,null,null,5.03,0.44,null,null,null,null,
  null,null,0.57,0.47,0.37,0.14,null,null,0.61,0.4,0.54,0.58,null,0.75,0.71,0.58,0.8,1.11,0.94,0.74,0.73,0.68,1.16,2.02,0.84,0.91,0.8,0.65,2.17,null,1.12,1.16,0.95,1.82,3.24,null,1.75,1.46,1.45,2.27,2.37,null,2.36,1.89,2.53,1.42,0.78,null,3.61,3.54,2.86,1.44,0.27,null,5.32,3.92,3.36,0.95,null,null,7.57,6.42,4.57,1.13,null,null,10.37,9.67,6.6,null,null,null,
  null,null,0.55,0.36,0.46,0.43,null,null,0.6,0.52,0.42,0.55,null,0.62,0.71,0.52,0.49,0.18,0.98,0.75,0.61,0.48,0.82,-0.46,0.68,0.63,0.5,0.59,1.03,0.37,0.63,0.58,0.64,0.85,1.64,null,1.25,1.05,0.95,1.2,1.67,null,2,1.47,1.73,1.35,0.39,null,3.32,2.48,2.52,1.65,0.49,null,4.87,3.92,3.7,2.53,3.53,null,6.88,5.29,5.79,4.16,3.7,null,12.41,10.87,10.76,5.93,null,null,
  null,null,0.2,0.14,0.18,0.65,null,null,0.37,0.47,0.3,0.78,null,0.67,0.5,0.38,0.56,0.41,0.74,0.54,0.56,0.39,0.49,-0.67,0.36,0.36,0.44,0.35,0.51,0.95,0.04,0.3,0.52,0.56,0.51,null,0.49,0.74,0.53,0.53,1.07,0.27,0.98,0.87,0.8,0.9,0.76,null,1.43,1.29,1.37,1.46,1.88,5.1,2.8,1.91,2.21,3.92,4.75,8.13,4.48,4.59,6.02,5.76,4.99,null,9.9,8.69,9.54,7.49,5.15,null,
  null,null,null,0.28,0.09,0.3,null,null,0.39,0.51,0.41,0.5,null,0.43,0.28,0.39,0.45,0.78,0.33,0.42,0.47,0.34,0.51,0.91,0.19,0.25,0.47,0.36,0.52,1.42,0.02,0.21,0.22,0.41,0.43,0.93,0.68,0.31,0.44,0.55,0.81,1.45,0.75,0.78,0.76,0.58,1.25,2.29,1.28,0.99,0.86,1.48,2.24,2.91,1.59,0.47,0.87,2.57,3.06,3.43,1.78,1.18,2.45,2.53,2.12,3.2,6.1,5.39,5.67,5.51,5.22,7.14,
  null,null,null,0.01,0.22,0.4,null,null,0.21,0.29,0.28,0.73,null,0.45,0.37,0.5,-0.01,0.69,0.26,0.5,0.38,0.43,0.05,0.4,0.13,0.05,0.26,0.03,0.05,0.51,-0.02,0.23,0.06,-0.09,-0.02,0.12,null,0.03,0.02,-0.1,0.03,0.34,null,0.02,0.04,0,0.48,0.91,0.9,0.44,0.4,0.51,0.92,0.75,1.14,0.8,0.7,0.86,0.71,1.54,1.12,0.58,0.84,0.93,0.94,2.19,2.87,2.06,2.29,1.7,2.92,3.09,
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
  if (c.held - keep > 1e-6) return {why: 's', frac: keep <= 1e-6 ? 1 : c.held - keep};
  return null;
}
