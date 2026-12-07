// r27 산 날 덧칸(a·b) 셈이 엔진과 같은지 확인(씨앗 1048576 앞 1만 길)
import * as dp from './r27-dp.mjs';
const set = dp.loadSet('work/r27-fit.bin');
const cfg = {form: 'blk', sigE: [0.02, 0.03, 0.045], kappa: 4, eta: -0.10, tlo: -0.30, cap: 0.30, force: true, bl: 40, M: 2, sx: {a: {f: 5, e: [0.05]}, b: {f: 4, e: [-0.01, 0.02]}}};
const pm = dp.fitMulti(set, cfg, dp.allIdx(set.N));
const {rs, ds} = dp.simM(set, pm, dp.allIdx(10000)); console.log('in-memory 1만', dp.line(dp.stats(rs, ds)));
dp.writeRuleBlk('work/r27-vcand.mjs', pm, {id: 'v', name: 'v', idea: 'v', params: {}});
