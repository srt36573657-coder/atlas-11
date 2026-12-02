/* 첫 화면 비번 칸(주문 1203-0611 · 사장님 2026-12-03(서울) 06:11 「첫화면에 비번을 설정해 … 그래서 비번 입력하는 칸을 만들어 놓아라」 · 06:14 「응」)
   손자병법을 열면 비번 칸만 먼저 보임 · 맞는 비번을 넣어야 안의 모든 쪽이 보임 · 한 번 넣은 휴대폰은 다시 묻지 않음(이 휴대폰 저장소 su-gate · 쿠키 짝)
   가벼운 잠금(사장님께 알림 — 컴퓨터를 잘 아는 사람은 풀 수 있음) · 비번은 어디에도 적지 않음 — 이 파일에는 지문(SHA-256 · 앞에 붙인 말 SALT)만
   index.html 머리 속에서 바로 돎(su-boot.js 다음) — html.sj-lock 이면 #su 는 가려지고(su-sonja.css) 몸이 생기는 대로 비번 칸을 맨 앞에 붙임
   자동 검사 브라우저(navigator.webdriver)는 다른 검사를 가리지 않게 안 보임 — 주소에 ?sjgate=1 을 붙이면 사람처럼 보임(check_su 66 이 이 길로 따로 잼 · su-boot.js 열림 쪽 sjopen 과 같은 길)
   보안 규칙: 글 속 스크립트 없음(이 파일은 같은 주소 파일) · 사이트 밖 주소 없음 · 화면 글에 사용자 글을 넣지 않음 */
(function () {
  var d = document.documentElement, KEY = 'su-gate', SALT = 'sonja-gate-1203:';
  var HASH = '4a94f90c95671ec19c4964f6b0f9e643930510eb0bf07db82e3fba0cfd6e25e3', MARK = HASH.slice(0, 12);
  var force = /[?&]sjgate=1(&|$)/.test(location.search);
  if (!force && navigator.webdriver) return;
  var ok = false;
  try { ok = localStorage.getItem(KEY) === MARK; } catch (e) { /* 저장소 없음 — 쿠키로 */ }
  if (!ok) try { ok = (';' + document.cookie.replace(/\s+/g, '') + ';').indexOf(';' + KEY + '=' + MARK + ';') >= 0; } catch (e) { /* 쿠키 없음 */ }
  if (ok) return;

  var EN = false; // 고른 말 — su.js LANG_EN 과 같은 셈(주소 ?hl= 먼저 · 없으면 이 휴대폰에 기억한 su-lang)
  try { var q = (/[?&]hl=(en|ko)(&|$)/.exec(location.search) || [])[1]; EN = q ? q === 'en' : localStorage.getItem('su-lang') === 'en'; } catch (e) { /* 한국어 */ }
  var T = EN ? {name: 'Sun Tzu', say: 'Please enter the password.', lab: 'Password', btn: 'Open', note: 'Once you enter it, this phone will not ask again.', bad: 'Wrong password. Please try again.', empty: 'Please enter the password.'}
             : {name: '손자병법', say: '비번을 넣어 주세요.', lab: '비번', btn: '열기', note: '한 번 넣으면 이 휴대폰은 다시 묻지 않아요.', bad: '비번이 달라요. 다시 넣어 주세요.', empty: '비번을 넣어 주세요.'};
  d.classList.add('sj-lock');

  // SHA-256(UTF-8) — 같은 셈을 tests/atlas11/su-gate.test.mjs 가 node crypto 와 맞대어 봄
  function sha256(s) {
    var mw = Math.pow(2, 32), H = [], K = [], seen = {}, i, j, n = 0, c;
    for (c = 2; n < 64; c++) if (!seen[c]) { for (i = 0; i < 313; i += c) seen[i] = c; H[n] = (Math.pow(c, 0.5) * mw) | 0; K[n++] = (Math.pow(c, 1 / 3) * mw) | 0; }
    H = H.slice(0, 8);
    var b = unescape(encodeURIComponent(s)), l = b.length, W = [], w = [];
    for (i = 0; i < l; i++) W[i >> 2] |= (b.charCodeAt(i) & 255) << ((3 - (i & 3)) * 8);
    W[l >> 2] |= 0x80 << ((3 - (l & 3)) * 8);
    var N = (((l + 8) >> 6) + 1) * 16;
    for (i = 0; i < N; i++) W[i] = W[i] | 0;
    W[N - 1] = l * 8;
    for (j = 0; j < N; j += 16) {
      var a = H[0], bb = H[1], cc = H[2], dd = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        if (i < 16) w[i] = W[j + i];
        else { var x = w[i - 15], y = w[i - 2]; w[i] = (((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3)) + w[i - 16] + (((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10)) + w[i - 7] | 0; }
        var t1 = h + (((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))) + ((e & f) ^ (~e & g)) + K[i] + w[i] | 0;
        var t2 = (((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))) + ((a & bb) ^ (a & cc) ^ (bb & cc)) | 0;
        h = g; g = f; f = e; e = dd + t1 | 0; dd = cc; cc = bb; bb = a; a = t1 + t2 | 0;
      }
      H[0] = H[0] + a | 0; H[1] = H[1] + bb | 0; H[2] = H[2] + cc | 0; H[3] = H[3] + dd | 0; H[4] = H[4] + e | 0; H[5] = H[5] + f | 0; H[6] = H[6] + g | 0; H[7] = H[7] + h | 0;
    }
    var o = '';
    for (i = 0; i < 8; i++) o += ('00000000' + (H[i] >>> 0).toString(16)).slice(-8);
    return o;
  }

  function el(tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text) x.textContent = text; return x; }
  function build() {
    if (!d.classList.contains('sj-lock') || !document.body || document.getElementById('sj-gate')) return;
    var g = el('div'), f = el('form', 'sj-gbox'), inp = el('input', 'sj-gin'), lab = el('label', 'sj-glab', T.lab), err = el('p', 'sj-gerr'), btn = el('button', 'sj-gbtn', T.btn), nm = el('h1', 'sj-gname', T.name);
    g.id = 'sj-gate'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-labelledby', 'sj-gname'); g.setAttribute('lang', EN ? 'en' : 'ko');
    nm.id = 'sj-gname'; f.setAttribute('novalidate', ''); f.setAttribute('autocomplete', 'off');
    inp.id = 'sj-gin'; inp.name = 'pin'; inp.type = 'password'; inp.setAttribute('inputmode', 'numeric'); inp.setAttribute('pattern', '[0-9]*'); inp.setAttribute('maxlength', '12'); inp.setAttribute('autocomplete', 'off'); inp.setAttribute('enterkeyhint', 'go'); inp.setAttribute('aria-describedby', 'sj-gerr');
    lab.setAttribute('for', 'sj-gin'); err.id = 'sj-gerr'; err.setAttribute('role', 'alert'); btn.type = 'submit';
    f.appendChild(nm); f.appendChild(el('p', 'sj-gsay', T.say)); f.appendChild(lab); f.appendChild(inp); f.appendChild(err); f.appendChild(btn); f.appendChild(el('p', 'sj-gnote', T.note));
    g.appendChild(f);
    document.body.insertBefore(g, document.body.firstChild);
  }
  function open() {
    try { localStorage.setItem(KEY, MARK); } catch (e) { /* 저장소 없음 — 쿠키만 */ }
    try { document.cookie = KEY + '=' + MARK + '; max-age=31536000; path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : ''); } catch (e) { /* 쿠키 없음 — 이번만 열림 */ }
    d.classList.remove('sj-lock');
    var g = document.getElementById('sj-gate'); if (g && g.parentNode) g.parentNode.removeChild(g);
  }
  document.addEventListener('submit', function (ev) {
    var f = ev.target; if (!f || !f.closest || !f.closest('#sj-gate')) return;
    ev.preventDefault();
    var inp = document.getElementById('sj-gin'), err = document.getElementById('sj-gerr'), v = String(inp && inp.value || '').replace(/\s+/g, '');
    if (!v) { if (err) err.textContent = T.empty; if (inp) inp.focus(); return; }
    if (sha256(SALT + v) === HASH) { open(); return; }
    if (err) err.textContent = T.bad;
    if (inp) { inp.value = ''; inp.focus(); }
  }, true);
  if (document.body) build();
  else if (window.MutationObserver) { var mo = new MutationObserver(function () { if (document.body) { mo.disconnect(); build(); } }); mo.observe(d, {childList: true}); }
  document.addEventListener('DOMContentLoaded', build);
})();
