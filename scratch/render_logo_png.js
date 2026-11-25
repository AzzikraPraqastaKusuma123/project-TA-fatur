const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 512, height: 512, deviceScaleFactor: 2 });
  
  const svgPath = 'c:/Users/azzik/Documents/New Project 2026/fatrur/frontend/public/logo.svg';
  const svgContent = fs.readFileSync(svgPath, 'utf8');

  // 1. Render transparent square logo.png
  await page.setContent(`<!DOCTYPE html><html><body style="margin:0;padding:0;background:transparent;display:flex;align-items:center;justify-content:center;width:512px;height:512px;">${svgContent}</body></html>`);
  await page.screenshot({
    path: 'c:/Users/azzik/Documents/New Project 2026/fatrur/frontend/public/logo.png',
    omitBackground: true
  });
  await page.screenshot({
    path: 'c:/Users/azzik/Documents/New Project 2026/fatrur/screenshots/logo_preview.png',
    omitBackground: true
  });

  // 2. Render a professional Branding Showcase card (1200x675 HD 16:9)
  await page.setViewport({ width: 1200, height: 675, deviceScaleFactor: 1.5 });
  const showcaseHtml = `
  <!DOCTYPE html>
  <html>
  <head>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        width: 1200px;
        height: 675px;
        background: radial-gradient(circle at 80% 20%, #153322 0%, #07170e 60%, #030a06 100%);
        font-family: 'Plus Jakarta Sans', -apple-system, sans-serif;
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        overflow: hidden;
      }
      .ambient-glow {
        position: absolute;
        width: 600px;
        height: 600px;
        background: radial-gradient(circle, rgba(34, 197, 94, 0.18) 0%, rgba(34, 197, 94, 0) 70%);
        top: -100px;
        left: 100px;
        pointer-events: none;
      }
      .card {
        width: 1080px;
        height: 550px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 32px;
        backdrop-filter: blur(20px);
        display: flex;
        padding: 50px 60px;
        align-items: center;
        gap: 60px;
        box-shadow: 0 30px 80px rgba(0, 0, 0, 0.6);
      }
      .logo-col {
        flex-shrink: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 20px;
      }
      .logo-wrapper {
        width: 240px;
        height: 240px;
        filter: drop-shadow(0 20px 40px rgba(0,0,0,0.5));
      }
      .logo-wrapper svg {
        width: 100%;
        height: 100%;
      }
      .scale-demos {
        display: flex;
        gap: 20px;
        align-items: center;
        background: rgba(255,255,255,0.04);
        padding: 12px 24px;
        border-radius: 100px;
        border: 1px solid rgba(255,255,255,0.08);
      }
      .scale-item {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 12px;
        color: #94a3b8;
      }
      .info-col {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 20px;
      }
      .badge {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        background: rgba(34, 197, 94, 0.12);
        color: #4ade80;
        padding: 6px 14px;
        border-radius: 100px;
        font-size: 13px;
        font-weight: 600;
        border: 1px solid rgba(74, 222, 128, 0.25);
        width: fit-content;
      }
      .title {
        font-size: 44px;
        font-weight: 800;
        letter-spacing: -0.02em;
        line-height: 1.15;
      }
      .title span {
        background: linear-gradient(135deg, #4ade80 0%, #22c55e 50%, #facc15 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
      .desc {
        color: #cbd5e1;
        font-size: 15px;
        line-height: 1.6;
      }
      .traits {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 16px;
        margin-top: 10px;
      }
      .trait {
        background: rgba(255,255,255,0.03);
        border: 1px solid rgba(255,255,255,0.07);
        border-radius: 14px;
        padding: 12px 16px;
      }
      .trait-title {
        font-size: 13px;
        font-weight: 700;
        color: #f1f5f9;
        margin-bottom: 4px;
      }
      .trait-desc {
        font-size: 12px;
        color: #94a3b8;
      }
    </style>
  </head>
  <body>
    <div class="ambient-glow"></div>
    <div class="card">
      <div class="logo-col">
        <div class="logo-wrapper">
          ${svgContent}
        </div>
        <div class="scale-demos">
          <div class="scale-item">
            <div style="width:32px;height:32px;">${svgContent}</div>
            <span>32px</span>
          </div>
          <div class="scale-item">
            <div style="width:24px;height:24px;">${svgContent}</div>
            <span>24px</span>
          </div>
          <div class="scale-item">
            <div style="width:16px;height:16px;">${svgContent}</div>
            <span>16px</span>
          </div>
        </div>
      </div>
      <div class="info-col">
        <div class="badge">✦ BRAND IDENTITY & LOGO CONCEPT</div>
        <div class="title">Meal<span>Planner</span></div>
        <div class="desc">
          Identitas visual modern yang menggabungkan <strong>Dining Cloche (Tudung Saji / Piring Saji)</strong> sebagai simbol masakan keluarga yang tertata rapi, dan <strong>Organic Sprout (Tunas Daun Segar)</strong> sebagai lambang pemenuhan nutrisi sehat keluarga.
        </div>
        <div class="traits">
          <div class="trait">
            <div class="trait-title">👁️ High Legibility (Mudah Dilihat)</div>
            <div class="trait-desc">Bentuk ikonik tegas yang jelas terbaca di ukuran mini (16px favicon / 32px sidebar) hingga format billboard.</div>
          </div>
          <div class="trait">
            <div class="trait-title">✨ Professional & Modern</div>
            <div class="trait-desc">Sentuhan Deep Forest Emerald & Soft Golden Spark memberikan kesan teknologi terpercaya dan premium.</div>
          </div>
          <div class="trait">
            <div class="trait-title">🥗 Smart Nutrition Metaphor</div>
            <div class="trait-desc">Menggambarkan sistem perencanaan makan yang cerdas dan menjamin gizi seimbang keluarga.</div>
          </div>
          <div class="trait">
            <div class="trait-title">⚡ Scalable Vector SVG</div>
            <div class="trait-desc">Vektor resolusi tanpa batas yang ringan, tajam, dan adaptif untuk web, mobile, maupun cetak.</div>
          </div>
        </div>
      </div>
    </div>
  </body>
  </html>
  `;

  await page.setContent(showcaseHtml, { waitUntil: 'networkidle0' });
  await page.screenshot({
    path: 'c:/Users/azzik/Documents/New Project 2026/fatrur/screenshots/logo_branding_showcase.png',
    fullPage: false
  });

  await browser.close();
  console.log('Logo preview and branding showcase generated successfully!');
})();
