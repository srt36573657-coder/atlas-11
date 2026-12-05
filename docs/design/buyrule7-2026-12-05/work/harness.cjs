const fs = require('fs'); const path = require('path');
const {JSDOM} = require('/home/claude/atlas-11/node_modules/jsdom');
const D = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/buy2/dash';
const html = fs.readFileSync(path.join(D, 'index.html'), 'utf8');
const body = html.replace(/<script>[\s\S]*<\/script>/, ''); const js = html.match(/<script>([\s\S]*)<\/script>/)[1];
const dom = new JSDOM(`<!doctype html><html><body><div id="dash-root">${body}</div></body></html>`, {runScripts: 'outside-only', pretendToBeVisual: true});
const w = dom.window;
w.eval(fs.readFileSync('/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/harness/node_modules/d3/dist/d3.min.js', 'utf8'));
const files = {}; for (const id of ['strategies', 'funnel', 'mc', 'daily', 'variants', 'fwd', 'luck', 'facts']) files[id] = JSON.parse(fs.readFileSync(path.join(D, id + '.json'), 'utf8')).rows;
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
console.log('lead:', t('#top .t7-lead').slice(0, 160));
console.log('cards:', t('#card-now').slice(0, 90), '||', t('#card-top').slice(0, 160), '||', t('#card-pass').slice(0, 150));
console.log('race:', t('[data-draw="race"]').slice(0, 300));
console.log('bars:', t('[data-draw="bars"]').slice(0, 260));
console.log('pick:', t('[data-draw="pickName"]'), '| mc rects', q('[data-draw="mcHist"] svg')?.querySelectorAll('rect').length, '| cum paths', q('[data-draw="cum"] svg')?.querySelectorAll('path').length);
w.document.querySelector('.t7-seg button[data-s="s1"]').dispatchEvent(new w.Event('click'));
console.log('pick after:', t('[data-draw="pickName"]'), '| pressed', [...w.document.querySelectorAll('.t7-seg button')].map((b) => b.getAttribute('aria-pressed')).join(','));
console.log('fwd rows', q('[data-draw="fwdBody"]').children.length, t('[data-draw="fwdBody"] tr').slice(0, 120));
console.log('luck rows', q('[data-draw="luckBody"]').children.length, t('[data-draw="luckBody"]').slice(0, 200));
console.log('var rows', q('[data-draw="varBody"]').children.length, t('[data-draw="varBody"] tr').slice(0, 160));
console.log('bars ref text:', t('#bars-sec p').slice(0, 60));
console.log('skeleton left', w.document.querySelectorAll('.dash-skeleton').length, '| dash left', [...w.document.querySelectorAll('[data-draw="n"]')].filter((e) => e.textContent === '—').length);
