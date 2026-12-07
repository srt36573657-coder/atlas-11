// r27 덩이 문턱(여러 몫 · 덩이 첫 때 칸) 셈이 엔진과 같은지 확인(씨앗 1048576 앞 1만 길)
import * as dp from './r27-dp.mjs';
const set = dp.loadSet('work/r27-fit.bin'); const sigs = Array.from({length: set.N}, (_, i) => set.F[i * 8]);
const cfg = {form: 'blk', sigE: dp.quantiles(sigs, 3).map(x => +x.toFixed(5)), kappa: 4, eta: -0.10, tlo: -0.16, cap: -0.03, force: true, bl: 10, M: 2, sx: {g: [-0.03, 0.05], m: [0], v: [1.0]}};
const pm = dp.fitMulti(set, cfg, dp.allIdx(set.N));
const {rs, ds} = dp.simM(set, pm, dp.allIdx(10000)); console.log('in-memory 1만', dp.line(dp.stats(rs, ds)));
dp.writeRuleBlk('work/r27-vcand.mjs', pm, {id: 'v', name: 'v', idea: 'v', params: {}});
