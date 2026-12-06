const {chromium} = require('playwright');
(async () => {
  const S = process.argv[2], names = process.argv.slice(3), b = await chromium.launch();
  for (const n of names) for (const sc of [1, 2]) {
    const ctx = await b.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: sc}); const p = await ctx.newPage();
    await p.goto('file://' + S + '/' + n + '.html'); await p.waitForTimeout(150);
    if (sc === 1) console.log(n, 'height', await p.evaluate(() => document.documentElement.scrollHeight));
    await p.screenshot({path: S + '/' + n + (sc === 2 ? '@2x' : '') + '.png', fullPage: true}); await ctx.close();
  }
  await b.close();
})();
