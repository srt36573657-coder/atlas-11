// 주문 1130-2246 이어서 — 11월 중순에 빠진 날 분봉이 아직 남아 있는지 확인(까닭 찾기 전용 · 원문 그대로)
import fs from 'node:fs/promises';
const dir = 'reports/atlas11/probe/minute-gaps-1130'; await fs.mkdir(dir, {recursive: true});
const pairs = [['241560', '20261109'], ['066970', '20261112'], ['329180', '20261112'], ['005830', '20261116'], ['026890', '20261117'], ['122450', '20261119'], ['097950', '20261119'], ['310210', '20261123'], ['002840', '20261123'],
  ['207940', '20261001'], ['207940', '20261002'], ['207940', '20261130'], ['290650', '20261023'], ['290650', '20261130'], ['005930', '20261102'], ['005930', '20261112']];
for (const [code, day] of pairs) {
  const url = `https://api.stock.naver.com/chart/domestic/item/${code}/minute?startDateTime=${day}1520&endDateTime=${day}1600`;
  try { const r = await fetch(url, {headers: {'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) Chrome/126.0', Referer: 'https://m.stock.naver.com/'}}); const t = await r.text();
    await fs.writeFile(`${dir}/${code}-${day}.json`, t); console.log(code, day, r.status, t.length); } catch (e) { console.log(code, day, 'ERR', String(e?.message ?? e)); }
  await new Promise(r => setTimeout(r, 150));
}
