const fs = require('fs'); const path = require('path');
const {JSDOM} = require('/home/claude/atlas-11/node_modules/jsdom');
const D = '/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/pyr/dash';
const html = fs.readFileSync(path.join(D, 'index.html'), 'utf8');
const body = html.replace(/<script>[\s\S]*<\/script>/, ''); const js = html.match(/<script>([\s\S]*)<\/script>/)[1];
const dom = new JSDOM(`<!doctype html><html><body><div id="dash-root">${body}</div></body></html>`, {runScripts: 'outside-only', pretendToBeVisual: true});
const w = dom.window;
w.eval(fs.readFileSync('/tmp/claude-0/-home-claude/e38c6e2a-a659-5015-b86a-265061dd2612/scratchpad/streak/harness/node_modules/d3/dist/d3.min.js', 'utf8'));
const files = {}; for (const id of ['sets', 'funnel', 'dist', 'grow', 'ex', 'allsets', 'facts']) files[id] = JSON.parse(fs.readFileSync(path.join(D, id + '.json'), 'utf8')).rows;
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
console.log('lead:', t('#top .sk-lead').slice(0, 200));
console.log('cards:', t('#card-own').slice(0, 200), '||', t('#card-half').slice(0, 200), '||', t('#card-pass').slice(0, 160));
console.log('half rects', q('[data-draw="half"] svg')?.querySelectorAll('rect').length, t('[data-draw="half"]').slice(0, 200));
console.log('pick options', q('#sk-pick').options.length, q('#sk-pick').value, '| dist rects', q('[data-draw="dist"] svg')?.querySelectorAll('rect').length);
console.log('note:', t('[data-draw="distNote"]'));
const sel = q('#sk-pick'); sel.value = 'r1'; sel.onchange();
console.log('note r1:', t('[data-draw="distNote"]').slice(0, 160));
console.log('sets rows', q('[data-draw="setsBody"]').children.length); for (const tr of q('[data-draw="setsBody"]').children) console.log('  ', tr.textContent.replace(/\s+/g, ' ').slice(0, 200));
console.log('race:', t('[data-draw="race"]').slice(0, 300));
console.log('grow:', t('[data-draw="growBody"]'));
console.log('ex rows', q('[data-draw="exBody"]').children.length, t('[data-draw="exBody"]').slice(0, 400));
console.log('how:', t('#how').slice(0, 900));
console.log('care:', t('#care').slice(0, 500));
console.log('skeleton left', w.document.querySelectorAll('.dash-skeleton').length, '| dash left', [...w.document.querySelectorAll('[data-draw="n"]')].filter((e) => e.textContent === '—').length);
