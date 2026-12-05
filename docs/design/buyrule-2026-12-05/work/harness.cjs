const fs = require('fs'); const path = require('path');
const {JSDOM} = require('/home/claude/atlas-11/node_modules/jsdom');
const D = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/buy/dash';
const html = fs.readFileSync(path.join(D, 'index.html'), 'utf8');
const body = html.replace(/<script>[\s\S]*<\/script>/, ''); const js = html.match(/<script>([\s\S]*)<\/script>/)[1];
const dom = new JSDOM(`<!doctype html><html><body><div id="dash-root">${body}</div></body></html>`, {runScripts: 'outside-only', pretendToBeVisual: true});
const w = dom.window;
w.eval(fs.readFileSync('/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/harness/node_modules/d3/dist/d3.min.js', 'utf8'));
const files = {}; for (const id of ['rules', 'states', 'funnel', 'mc', 'luck', 'daily', 'fwd', 'facts']) files[id] = JSON.parse(fs.readFileSync(path.join(D, id + '.json'), 'utf8')).rows;
const calcs = {}, draws = {}; const errors = [];
w.dash = {
  data(id) { if (files[id]) return {status: 'ok', data: files[id]}; if (calcs[id]) return {status: 'ok', data: calcs[id].fn(...calcs[id].inputs.map((i) => files[i]))}; return {status: 'missing', data: []}; },
  calc(id, o) { calcs[id] = o; }, draw(name, fn) { if (fn) draws[name] = fn; else run(name); }, onData() {}, params: () => ({}), setParams() {}, colors: ['#3b6fd8', '#c47a2c'],
};
function run(name) { const fn = draws[name]; if (!fn) { errors.push('no draw ' + name); return; } for (const el of w.document.querySelectorAll(`[data-draw="${name}"]`)) { try { (typeof fn === 'function' ? fn : fn.update)(el); } catch (e) { errors.push(name + ': ' + e.stack.split('\n').slice(0, 3).join(' | ')); } } }
try { w.eval(js); } catch (e) { errors.push('script: ' + e.stack); }
for (const n of Object.keys(draws)) run(n);
const used = new Set([...w.document.querySelectorAll('[data-draw]')].map((e) => e.dataset.draw)); for (const u of used) if (!draws[u]) errors.push('drawing without fn: ' + u);
const q = (s) => w.document.querySelector(s); const t = (s) => (q(s)?.textContent || '').replace(/\s+/g, ' ').trim();
console.log('errors', errors.length, errors.slice(0, 6));
console.log('cards:', t('#card-now').slice(0, 120), '||', t('#card-best').slice(0, 200), '||', t('#card-luck').slice(0, 200));
console.log('board:', t('[data-draw="board"]').slice(0, 260));
console.log('funnel:', t('[data-draw="funnel"]').slice(0, 300));
console.log('mc svg rects', q('[data-draw="mcHist"] svg')?.querySelectorAll('rect').length, '| luck circles', q('[data-draw="luck"] svg')?.querySelectorAll('circle').length, '| cum paths', q('[data-draw="cum"] svg')?.querySelectorAll('path').length);
console.log('stateBars (장):', t('[data-draw="stateBars"]').slice(0, 260));
w.document.querySelector('.tm-seg button[data-fam="오늘 2시까지 넷"]').dispatchEvent(new w.Event('click'));
console.log('stateBars (넷):', t('[data-draw="stateBars"]').slice(0, 200), '| pressed', [...w.document.querySelectorAll('.tm-seg button')].map((b) => b.getAttribute('aria-pressed')).join(','));
console.log('fwd:', t('[data-draw="fwdBody"]').slice(0, 300));
console.log('rules rows', q('[data-draw="rulesBody"]').children.length, t('[data-draw="rulesBody"] tr').slice(0, 200));
console.log('how:', t('#how').slice(0, 200));
console.log('skeleton left', w.document.querySelectorAll('.dash-skeleton').length, '| dash left', [...w.document.querySelectorAll('[data-draw="n"]')].filter((e) => e.textContent === '—').length);
