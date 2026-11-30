// 주문 1130-2246(사장님 2026-11-30 22:46 「응」 — 삼성전자 등 11곳 11월 30일 값 채우기) — 까닭 확인용 실제 원문
//   11월 30일 15:30 종가 단일가 봉을 못 받은 곳 + 늘 빠지는 셋 · 견줄 날 11월 27일 · 15:25 ~ 15:45 분봉 원문을 그대로 남김(검사 · 까닭 찾기 전용)
import fs from 'node:fs/promises';
const dir = 'reports/atlas11/probe/minute-20261130'; await fs.mkdir(dir, {recursive: true});
const codes = ['005930', '000660', '002030', '002840', '024110', '034730', '058470', '071050', '081660', '192080', '272290', '066410', '066790', '182400', '180640'];
for (const code of codes) for (const day of ['20261130', '20261127']) {
  const url = `https://api.stock.naver.com/chart/domestic/item/${code}/minute?startDateTime=${day}1520&endDateTime=${day}1600`;
  try { const r = await fetch(url, {headers: {'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) Chrome/126.0', Referer: 'https://m.stock.naver.com/'}}); const t = await r.text();
    await fs.writeFile(`${dir}/${code}-${day}.json`, t); console.log(code, day, r.status, t.length); } catch (e) { console.log(code, day, 'ERR', String(e?.message ?? e)); }
  await new Promise(r => setTimeout(r, 150));
}
await fs.writeFile(`${dir}/README.md`, `# 네이버 분봉 실제 수신 원문(주문 1130-2246)\n\n${new Date().toISOString()} 깃허브 실행기에서 받은 15:20 ~ 16:00 분봉 — 11월 30일 15:30 봉을 못 받은 곳과 견줄 날(11월 27일 · 180640 은 받은 곳). 까닭 찾기 전용.\n`);
