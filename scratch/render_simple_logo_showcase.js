const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox']
  });

  const page = await browser.newPage();

  const svgBadgePath = 'c:/Users/azzik/Documents/New Project 2026/fatrur/frontend/public/logo.svg';
  const svgBadge = fs.readFileSync(svgBadgePath, 'utf8');

  const svgHoriPath = 'c:/Users/azzik/Documents/New Project 2026/fatrur/frontend/public/logo-horizontal.svg';
  const svgHori = fs.readFileSync(svgHoriPath, 'utf8');

  // 1. Render badge PNG
  await page.setViewport({ width: 512, height: 512, deviceScaleFactor: 2 });
  await page.setContent(`<!DOCTYPE html><html><body style="margin:0;padding:0;background:transparent;display:flex;align-items:center;justify-content:center;width:512px;height:512px;">${svgBadge}</body></html>`);
  await page.screenshot({
    path: 'c:/Users/azzik/Documents/New Project 2026/fatrur/frontend/public/logo.png',
    omitBackground: true
  });
  await page.screenshot({
    path: 'c:/Users/azzik/Documents/New Project 2026/fatrur/screenshots/logo_simple_badge.png',
    omitBackground: true
  });

  // 2. Render horizontal PNG
  await page.setViewport({ width: 540, height: 140, deviceScaleFactor: 2 });
  await page.setContent(`<!DOCTYPE html><html><body style="margin:0;padding:0;background:transparent;display:flex;align-items:center;justify-content:center;width:540px;height:140px;">${svgHori}</body></html>`);
  await page.screenshot({
    path: 'c:/Users/azzik/Documents/New Project 2026/fatrur/frontend/public/logo-horizontal.png',
    omitBackground: true
  });
  await page.screenshot({
    path: 'c:/Users/azzik/Documents/New Project 2026/fatrur/screenshots/logo_simple_horizontal.png',
    omitBackground: true
  });

  // 3. Render Master Showcase Board (1280x720 16:9)
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1.5 });
  const showcaseHtml = `
  <!DOCTYPE html>
  <html>
  <head>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        width: 1280px;
        height: 720px;
        background: radial-gradient(circle at 75% 20%, #102a1d 0%, #06150e 65%, #020704 100%);
        font-family: 'Plus Jakarta Sans', -apple-system, sans-serif;
        color: #ffffff;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 40px;
        gap: 28px;
        position: relative;
        overflow: hidden;
      }
      .ambient-glow {
        position: absolute;
        width: 700px;
        height: 700px;
        background: radial-gradient(circle, rgba(34, 197, 94, 0.15) 0%, rgba(34, 197, 94, 0) 70%);
        top: -150px;
        left: -100px;
        pointer-events: none;
      }
      .header-section {
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
      }
      .badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: rgba(34, 197, 94, 0.12);
        color: #4ade80;
        padding: 6px 14px;
        border-radius: 100px;
        font-size: 13px;
        font-weight: 700;
        border: 1px solid rgba(74, 222, 128, 0.25);
        letter-spacing: 0.5px;
      }
      .main-title {
        font-size: 32px;
        font-weight: 800;
        color: #ffffff;
      }
      .main-title span {
        color: #34d399;
      }
      .subtitle {
        color: #94a3b8;
        font-size: 14px;
      }
      .grid-container {
        display: flex;
        gap: 32px;
        width: 100%;
        max-width: 1140px;
        align-items: stretch;
      }
      .card {
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 24px;
        padding: 32px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        backdrop-filter: blur(16px);
        box-shadow: 0 20px 50px rgba(0,0,0,0.5);
      }
      .card-badge {
        flex: 1.1;
      }
      .card-hori {
        flex: 1.5;
      }
      .card-label {
        font-size: 13px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 1.5px;
        color: #cbd5e1;
        margin-bottom: 20px;
        align-self: flex-start;
      }
      .logo-render-badge {
        width: 250px;
        height: 250px;
        filter: drop-shadow(0 16px 32px rgba(0,0,0,0.45));
      }
      .logo-render-badge svg {
        width: 100%;
        height: 100%;
      }
      .logo-render-hori {
        width: 100%;
        max-width: 480px;
        filter: drop-shadow(0 16px 32px rgba(0,0,0,0.45));
        margin: auto 0;
      }
      .logo-render-hori svg {
        width: 100%;
        height: auto;
      }
      .features {
        display: flex;
        gap: 12px;
        width: 100%;
        margin-top: 20px;
      }
      .feat {
        flex: 1;
        background: rgba(255,255,255,0.03);
        border: 1px solid rgba(255,255,255,0.06);
        border-radius: 12px;
        padding: 10px 14px;
        font-size: 11.5px;
        color: #94a3b8;
        line-height: 1.4;
      }
      .feat strong {
        color: #f1f5f9;
        display: block;
        margin-bottom: 2px;
      }
    </style>
  </head>
  <body>
    <div class="ambient-glow"></div>
    <div class="header-section">
      <div class="badge">✦ IDENTITAS LOGO RESMI TERBARU</div>
      <div class="main-title">Meal<span>Planner</span> — Logo Simpel & Profesional</div>
      <div class="subtitle">Desain minimalis berdefinisi tinggi dilengkapi nama aplikasi yang jelas dan elegan</div>
    </div>

    <div class="grid-container">
      <!-- OPSI 1: Badge Emblem dengan Tulisan -->
      <div class="card card-badge">
        <div class="card-label">Format 1: Badge Squircle (App Icon + Teks)</div>
        <div class="logo-render-badge">
          ${svgBadge}
        </div>
        <div class="features">
          <div class="feat">
            <strong>✓ Terintegrasi</strong>
            Ikon cloche & tunas daun berpadu langsung dengan teks nama.
          </div>
          <div class="feat">
            <strong>✓ Universal</strong>
            Sangat cocok untuk App Icon, Splash Screen, dan Profil Sosial.
          </div>
        </div>
      </div>

      <!-- OPSI 2: Horizontal Lockup dengan Tulisan -->
      <div class="card card-hori">
        <div class="card-label">Format 2: Horizontal Lockup (Header / Navbar)</div>
        <div class="logo-render-hori">
          ${svgHori}
        </div>
        <div class="features">
          <div class="feat">
            <strong>✓ Format Lebar</strong>
            Sangat elegan untuk Navbar Header, Landing Page, dan Dokumen Laporan.
          </div>
          <div class="feat">
            <strong>✓ Tagline Lengkap</strong>
            Dilengkapi subjudul resmi "Perencana Makan Keluarga".
          </div>
        </div>
      </div>
    </div>
  </body>
  </html>
  `;

  await page.setContent(showcaseHtml, { waitUntil: 'networkidle0' });
  await page.screenshot({
    path: 'c:/Users/azzik/Documents/New Project 2026/fatrur/screenshots/logo_simple_showcase.png',
    fullPage: false
  });

  await browser.close();
  console.log('All simple logos and showcase generated successfully!');
})();
