const puppeteer = require('puppeteer');
const fs = require('fs');

(async () => {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();

  const svgIcon = fs.readFileSync('c:/Users/azzik/Documents/New Project 2026/fatrur/frontend/public/logo.svg', 'utf8');
  const svgHori = fs.readFileSync('c:/Users/azzik/Documents/New Project 2026/fatrur/frontend/public/logo-horizontal.svg', 'utf8');

  // 1. Render square logo.png
  await page.setViewport({ width: 256, height: 256, deviceScaleFactor: 2 });
  await page.setContent(`<!DOCTYPE html><html><body style="margin:0;padding:0;background:transparent;display:flex;align-items:center;justify-content:center;width:256px;height:256px;">${svgIcon}</body></html>`);
  await page.screenshot({ path: 'c:/Users/azzik/Documents/New Project 2026/fatrur/frontend/public/logo.png', omitBackground: true });
  await page.screenshot({ path: 'c:/Users/azzik/Documents/New Project 2026/fatrur/screenshots/logo_opsi1_icon.png', omitBackground: true });

  // 2. Render horizontal logo.png
  await page.setViewport({ width: 420, height: 90, deviceScaleFactor: 2 });
  await page.setContent(`<!DOCTYPE html><html><body style="margin:0;padding:0;background:transparent;width:420px;height:90px;">${svgHori}</body></html>`);
  await page.screenshot({ path: 'c:/Users/azzik/Documents/New Project 2026/fatrur/frontend/public/logo-horizontal.png', omitBackground: true });
  await page.screenshot({ path: 'c:/Users/azzik/Documents/New Project 2026/fatrur/screenshots/logo_opsi1_horizontal.png', omitBackground: true });

  await browser.close();
  console.log('Logo Opsi 1 PNGs rendered successfully!');
})();
