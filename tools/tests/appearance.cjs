// Run with Playwright or playwright-core and a local Chromium executable.
// The real shell is loaded offline. No identity, storage cache or network is needed.
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require('playwright-core');

async function main() {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined});
  try {
    const page = await browser.newPage({colorScheme:'light', viewport:{width:390,height:844}});
    await page.route(/^https?:/, route => route.abort());
    await page.goto(pathToFileURL(path.join(__dirname,'../index.html')).href);
    await page.waitForSelector('body.id-locked .idcard');
    // Keep the same course cells alive while the system appearance changes.
    const script = require('node:fs').readFileSync(path.join(__dirname,'../src/app.js'),'utf8');
    const start = script.indexOf('var TT_COLORS='), end = script.indexOf('function ttAccent(',start);
    assert.ok(start >= 0 && end > start);
    const courses = require('node:vm').runInNewContext(script.slice(start,end) +
      'Array.from({length:16}, (_,i) => ttColorOf("课程" + i))');
    await page.evaluate(courses => {
      const table = document.createElement('table');
      table.className = 'tt';
      table.hidden = true;
      const row = table.insertRow();
      for (let i = 0; i < 16; ++i) {
        const [bg, fg] = courses[i];
        const cell = row.insertCell();
        cell.className = 'crs';
        cell.style.background = bg;
        cell.style.color = fg;
        cell.dataset.testCourse = i;
      }
      document.body.appendChild(table);
    },courses);
    for (const [mode, system, effective] of [
      ['system','light','light'], ['system','dark','dark'],
      ['light','dark','light'], ['dark','light','dark'], ['system','light','light']
    ]) {
      await page.evaluate(mode => window.APPEARANCE.apply(mode, true), mode);
      await page.emulateMedia({colorScheme:system});
      await page.waitForFunction(color => document.documentElement.dataset.appearance === color, effective);
      await page.evaluate(() => Promise.all(document.getAnimations().filter(a => a instanceof CSSTransition).map(a => a.finished.catch(()=>{}))));
      if (process.env.THEME_SHOTS && mode === 'system')
        await page.screenshot({path:path.join(process.env.THEME_SHOTS, effective + '.png')});
      const result = await page.evaluate(() => {
        const root = document.documentElement;
        const $ = sel => document.querySelector(sel);
        const css = sel => getComputedStyle($(sel));
        const contrast = (a,b) => {
          if (a.includes('rgba') || b.includes('rgba')) throw Error('Expected opaque pair ' + [a,b]);
          const lum = rgb => rgb.match(/[\d.]+/g).slice(0,3).map(n => n/255)
            .map(v => v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4)
            .reduce((s,n,i) => s + n*[.2126,.7152,.0722][i],0);
          const x = lum(a), y = lum(b);
          return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
        };
        const ratios = {};
        const card = css('.idcard').backgroundColor;
        for(const sel of ['.idtitle','.idsub','.idfield label','.idfoot','.idver','.idagree','.idagree a','.idicp a'])
          ratios[sel] = contrast(css(sel).color,card);
        for(const sel of ['.idfield input','.idqr','.idgo','.btn.pri','.ap-opt.on'])
          ratios[sel] = contrast(css(sel).color,css(sel).backgroundColor);
        ratios.placeholder = contrast(getComputedStyle($('#igSid'),'::placeholder').color,css('#igSid').backgroundColor);
        const cells = Array.from(document.querySelectorAll('[data-test-course]'));
        for(const cell of cells) {
          const {color, backgroundColor} = getComputedStyle(cell);
          ratios['course' + cell.dataset.testCourse] = contrast(color,backgroundColor);
        }
        const first = getComputedStyle(cells[0]).backgroundColor;
        return {ratios, first, scheme:getComputedStyle(root).colorScheme, theme:$('#themeColorMeta').content};
      });
      assert.equal(result.scheme,effective);
      assert.equal(result.theme,effective === 'dark' ? '#111614' : '#F4F0E6');
      assert.equal(result.first,effective === 'dark' ? 'rgb(42, 60, 78)' : 'rgb(220, 230, 240)');
      for(const [selector, ratio] of Object.entries(result.ratios))
        assert.ok(ratio >= 4.5, [mode,system,selector,ratio].join(' '));
      console.log(mode,system,effective,'minimum contrast',Math.min(...Object.values(result.ratios)).toFixed(2));
    }
    for (const size of [{width:320,height:480},{width:844,height:390},{width:1280,height:800}]) {
      await page.setViewportSize(size);
      await page.locator('.idicp a').last().scrollIntoViewIfNeeded();
      assert.ok(await page.evaluate(() => {
        const gate = document.querySelector('.idgate');
        const bottom = gate.querySelector('.idicp').getBoundingClientRect().bottom;
        return gate.scrollWidth <= gate.clientWidth && bottom <= innerHeight + 1;
      }), JSON.stringify(size));
    }
    await page.evaluate(() => window.APPEARANCE.apply('dark', true));
    await page.reload();
    await page.waitForSelector('.idcard');
    assert.equal(await page.getAttribute('html','data-appearance'),'dark');
  } finally { await browser.close(); }
}
main().catch(error=>{console.error(error); process.exitCode=1;});
