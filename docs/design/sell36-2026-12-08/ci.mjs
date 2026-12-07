// 차례가 셈 흔들림보다 큰가 — 같은 씨앗 100만 번을 한 번마다 적어 두 법의 차이를 「산 달」 묶음으로 다시 뽑기(주문 1208-0247)
//   같은 i 번째 길 = 같은 회사 · 같은 산 날 · 같은 장 중 값(엔진 그대로) → 차이 d_i = 법A_i − 법B_i
//   같은 달에 산 것끼리는 시장이 함께 움직이므로 달을 한 덩이로 보고 덩이째 2,000번 다시 뽑아 95프로 폭을 잼(넉넉한 쪽)
//   쓰는 법: node ci.mjs <data.json|data2.json> <기준 id> <id...>   → ci/<자료>.json (cache 는 ci/cache/)
import fs from 'node:fs'; import path from 'node:path'; import {pathToFileURL, fileURLToPath} from 'node:url';
import {load, one} from './engine.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const [df, ref, ...ids] = process.argv.slice(2), N = 1e6, SEED = 20261208, tag = path.basename(df, '.json');
const D = load(path.resolve(HERE, df));
const pool = [...D.ep.train.map(e => [...e, 0]), ...D.ep.test.map(e => [...e, 1])];   // engine.load 의 all 과 같은 차례
// 엔진과 같은 아무 수(고치지 않고 옮겨 적음) — i 번째 길이 고른 산 날을 알려고
const mix = (a, b) => { let h = (a ^ 0x9E3779B9) >>> 0; h = Math.imul(h ^ (b + 0x7F4A7C15), 0x85EBCA6B) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const CD = path.join(HERE, 'ci', 'cache'); fs.mkdirSync(CD, {recursive: true});
const mf = path.join(CD, `${tag}-month.bin`), sf = path.join(CD, `${tag}-split.bin`);
let MON, SP, months;
if (fs.existsSync(mf) && fs.existsSync(sf)) { MON = new Uint16Array(fs.readFileSync(mf).buffer.slice(0)); SP = new Uint8Array(fs.readFileSync(sf)); }
else {
  MON = new Uint16Array(N); SP = new Uint8Array(N); const mk = new Map();
  for (let i = 0; i < N; i++) { const u = rng(mix(SEED, i)), e = pool[Math.floor(u() * pool.length)], m = D.dates[e[1]].slice(0, 7); if (!mk.has(m)) mk.set(m, mk.size); MON[i] = mk.get(m); SP[i] = e[2]; }
  fs.writeFileSync(mf, Buffer.from(MON.buffer)); fs.writeFileSync(sf, Buffer.from(SP.buffer)); fs.writeFileSync(path.join(CD, `${tag}-months.json`), JSON.stringify([...mk.keys()]));
}
months = JSON.parse(fs.readFileSync(path.join(CD, `${tag}-months.json`), 'utf8'));
const rf = id => path.join(HERE, 'rules', (id.startsWith('b') ? id : id) + '.mjs');
async function runs(id) {
  const cf = path.join(CD, `${tag}-${id}.f32`); if (fs.existsSync(cf)) return new Float32Array(fs.readFileSync(cf).buffer.slice(0));
  const rule = await import(pathToFileURL(rf(id)).href), R = new Float32Array(N), t0 = Date.now(); let s = 0;
  for (let i = 0; i < N; i++) { const x = one(rule, SEED, i, pool); R[i] = x.r; s += x.r; }
  fs.writeFileSync(cf, Buffer.from(R.buffer)); process.stderr.write(`${tag} ${id} 굴림 ${Math.round((Date.now() - t0) / 1000)}초 mean ${(s / N * 100).toFixed(3)}\n`); return R;
}
// 달 덩이 다시 뽑기 — split: 0 앞 때 · 1 나중 때 · 2 모든 때
function boot(dA, dB, split, B = 2000) {
  const K = months.length, sum = new Float64Array(K), cnt = new Float64Array(K);
  for (let i = 0; i < N; i++) { if (split < 2 && SP[i] !== split) continue; const k = MON[i]; sum[k] += dA[i] - dB[i]; cnt[k]++; }
  const ks = [...Array(K).keys()].filter(k => cnt[k] > 0), tot = ks.reduce((s, k) => s + sum[k], 0) / ks.reduce((s, k) => s + cnt[k], 0);
  const u = rng(mix(777, split)), bs = new Float64Array(B);
  for (let b = 0; b < B; b++) { let s = 0, c = 0; for (let j = 0; j < ks.length; j++) { const k = ks[Math.floor(u() * ks.length)]; s += sum[k]; c += cnt[k]; } bs[b] = s / c; }
  bs.sort(); return {d: tot, lo: bs[Math.floor(0.025 * B)], hi: bs[Math.floor(0.975 * B)], months: ks.length, win: bs.filter(x => x > 0).length / B};
}
const out = {schema: 'sell36-ci-1', data: tag, n: N, seed: SEED, ref, how: '같은 길 차이 · 산 달 덩이 2,000번 다시 뽑기 · 95프로 폭', rows: []};
const A = await runs(ref), live = ids.includes('b2-live') ? null : await runs('b2-live');
for (const id of ids) {
  const X = await runs(id), L = id === 'b2-live' ? X : live;
  out.rows.push({id, vsRef: id === ref ? null : {test: boot(X, A, 1), all: boot(X, A, 2)}, vsLive: id === 'b2-live' ? null : {test: boot(X, L ?? (await runs('b2-live')), 1), all: boot(X, L ?? (await runs('b2-live')), 2)}});
}
fs.mkdirSync(path.join(HERE, 'ci'), {recursive: true}); fs.writeFileSync(path.join(HERE, 'ci', `${tag}.json`), JSON.stringify(out, null, 1));
const p = x => (x * 100).toFixed(2);
for (const r of out.rows) console.log(tag, r.id.padEnd(8), r.vsRef ? `1등과 나중 ${p(r.vsRef.test.d)} [${p(r.vsRef.test.lo)}, ${p(r.vsRef.test.hi)}] 모든 ${p(r.vsRef.all.d)} [${p(r.vsRef.all.lo)}, ${p(r.vsRef.all.hi)}]` : '(1등)'.padEnd(60), r.vsLive ? `지금 법과 나중 ${p(r.vsLive.test.d)} [${p(r.vsLive.test.lo)}, ${p(r.vsLive.test.hi)}] 모든 ${p(r.vsLive.all.d)} [${p(r.vsLive.all.lo)}, ${p(r.vsLive.all.hi)}]` : '');
