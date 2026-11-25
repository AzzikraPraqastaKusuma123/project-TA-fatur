const puppeteer = require('puppeteer');
const fs = require('fs');

// Konsep 1: Flat Line Bowl & Leaf (Super Clean, Organic, Human-Designed)
const svgKonsep1 = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 90" width="100%" height="100%" fill="none">
  <!-- Icon Mark -->
  <g transform="translate(10, 10)">
    <!-- Flat Minimal Bowl -->
    <path d="M 8 36 C 8 56, 26 68, 44 68 C 62 68, 80 56, 80 36 Z" 
          fill="#16a34a"/>
    <!-- Bowl Rim Line -->
    <rect x="4" y="32" width="80" height="6" rx="3" fill="#16a34a"/>
    <!-- Fresh Leaf Rising -->
    <path d="M 44 32 C 44 14, 62 6, 62 6 C 62 6, 68 22, 54 32 Z" 
          fill="#22c55e"/>
  </g>
  <!-- Clean Human Logotype -->
  <text x="115" y="55" font-family="'Plus Jakarta Sans', -apple-system, sans-serif" font-size="38" font-weight="800" letter-spacing="-1">
    <tspan fill="#f8fafc">Meal</tspan><tspan fill="#22c55e">Planner</tspan>
  </text>
  <circle cx="340" cy="50" r="4.5" fill="#22c55e"/>
</svg>
`;

// Konsep 2: Tech-SaaS 'M' Monogram (Linear / Stripe style, Flat & Bold)
const svgKonsep2 = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 90" width="100%" height="100%" fill="none">
  <!-- Minimalist M + Leaf Glyph -->
  <g transform="translate(10, 12)">
    <!-- Left stem -->
    <rect x="12" y="14" width="11" height="46" rx="5.5" fill="#22c55e"/>
    <!-- Right stem -->
    <rect x="55" y="14" width="11" height="46" rx="5.5" fill="#22c55e"/>
    <!-- Middle leaf peak (forms M) -->
    <path d="M 23 24 C 23 24, 39 12, 39 38 C 39 48, 23 48, 23 48 Z" fill="#16a34a"/>
    <path d="M 55 24 C 55 24, 39 12, 39 38 C 39 48, 55 48, 55 48 Z" fill="#4ade80"/>
  </g>
  <!-- Sharp Modern Logotype -->
  <text x="105" y="55" font-family="'Plus Jakarta Sans', -apple-system, sans-serif" font-size="38" font-weight="700" letter-spacing="-0.8">
    <tspan fill="#f8fafc">meal</tspan><tspan fill="#22c55e" font-weight="800">planner</tspan>
  </text>
</svg>
`;

// Konsep 3: Modern Scandinavian Plate & Sprout (Simple, Friendly, Premium)
const svgKonsep3 = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 90" width="100%" height="100%" fill="none">
  <!-- Flat Circle Plate with Leaf Cutout -->
  <g transform="translate(15, 12)">
    <!-- Clean Round Base Plate -->
    <circle cx="34" cy="34" r="32" fill="#15803d"/>
    <!-- Inner Rim Ring -->
    <circle cx="34" cy="34" r="26" stroke="#22c55e" stroke-width="2.5" fill="none"/>
    <!-- Center Minimal Leaf Pair -->
    <path d="M 34 46 C 34 32, 46 22, 46 22 C 46 22, 48 36, 36 46 Z" fill="#86efac"/>
    <path d="M 34 46 C 34 35, 24 28, 24 28 C 24 28, 22 39, 32 46 Z" fill="#ffffff"/>
  </g>
  <!-- Elegant Bold Logotype -->
  <text x="105" y="54" font-family="'Plus Jakarta Sans', -apple-system, sans-serif" font-size="37" font-weight="800" letter-spacing="-0.5">
    <tspan fill="#ffffff">Meal</tspan><tspan fill="#4ade80">Planner</tspan>
  </text>
  <text x="106" y="70" font-family="'Plus Jakarta Sans', -apple-system, sans-serif" font-size="11" font-weight="600" fill="#94a3b8" letter-spacing="2">
    PERENCANA MAKAN KELUARGA
  </text>
</svg>
`;

(async () => {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();

  // 1. Generate clean preview sheet comparing the 3 realistic human-designed concepts
  await page.setViewport({ width: 1200, height: 700, deviceScaleFactor: 2 });
  const sheetHtml = `
  <!DOCTYPE html>
  <html>
  <head>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        width: 1200px;
        height: 700px;
        background: #090d0b;
        font-family: 'Plus Jakarta Sans', -apple-system, sans-serif;
        color: #f8fafc;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 40px;
        gap: 30px;
      }
      .header {
        text-align: center;
      }
      .header h1 {
        font-size: 26px;
        font-weight: 800;
        letter-spacing: -0.5px;
        color: #ffffff;
      }
      .header p {
        font-size: 14px;
        color: #64748b;
        margin-top: 4px;
      }
      .options-grid {
        display: flex;
        flex-direction: column;
        gap: 16px;
        width: 100%;
        max-width: 900px;
      }
      .opt-card {
        background: #111714;
        border: 1px solid #1e2922;
        border-radius: 16px;
        padding: 16px 28px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 24px;
      }
      .opt-num {
        font-size: 13px;
        font-weight: 700;
        color: #22c55e;
        background: rgba(34, 197, 94, 0.1);
        padding: 6px 14px;
        border-radius: 8px;
        white-space: nowrap;
      }
      .opt-preview {
        flex: 1;
        height: 80px;
        display: flex;
        align-items: center;
      }
      .opt-desc {
        width: 250px;
        text-align: right;
        font-size: 12.5px;
        color: #94a3b8;
        line-height: 1.4;
      }
      .opt-desc strong {
        color: #e2e8f0;
        display: block;
        margin-bottom: 2px;
        font-size: 13.5px;
      }
    </style>
  </head>
  <body>
    <div class="header">
      <h1>Pilihan Desain Logo Simpel & Realistis</h1>
      <p>Tanpa efek lebay, tanpa glow AI — bersih, tegas, dan mudah dibaca</p>
    </div>

    <div class="options-grid">
      <!-- Opsi 1 -->
      <div class="opt-card">
        <div class="opt-num">OPSI 1</div>
        <div class="opt-preview">${svgKonsep1}</div>
        <div class="opt-desc">
          <strong>Flat Bowl & Leaf</strong>
          Ikon mangkuk minimalis + tunas daun segar. Sangat simpel dan ramah.
        </div>
      </div>

      <!-- Opsi 2 -->
      <div class="opt-card">
        <div class="opt-num">OPSI 2</div>
        <div class="opt-preview">${svgKonsep2}</div>
        <div class="opt-desc">
          <strong>Geometric 'M' Glyph</strong>
          Monogram huruf 'M' berpadu daun. Modern ala tech SaaS (Linear/Stripe).
        </div>
      </div>

      <!-- Opsi 3 -->
      <div class="opt-card">
        <div class="opt-num">OPSI 3</div>
        <div class="opt-preview">${svgKonsep3}</div>
        <div class="opt-desc">
          <strong>Scandinavian Plate</strong>
          Piring bulat bersih + tunas gizi + teks tagline rapi. Profesional.
        </div>
      </div>
    </div>
  </body>
  </html>
  `;

  await page.setContent(sheetHtml, { waitUntil: 'networkidle0' });
  await page.screenshot({
    path: 'c:/Users/azzik/Documents/New Project 2026/fatrur/screenshots/pilihan_logo_simpel.png',
    fullPage: false
  });

  // Save Konsep 1 as the default clean logo for now
  fs.writeFileSync('c:/Users/azzik/Documents/New Project 2026/fatrur/frontend/public/logo.svg', svgKonsep1.trim());
  
  // Also render standalone PNG for Konsep 1, 2, 3
  await page.setViewport({ width: 420, height: 90, deviceScaleFactor: 2 });
  await page.setContent(`<!DOCTYPE html><html><body style="margin:0;background:transparent;">${svgKonsep1}</body></html>`);
  await page.screenshot({ path: 'c:/Users/azzik/Documents/New Project 2026/fatrur/screenshots/logo_opsi1.png', omitBackground: true });

  await page.setContent(`<!DOCTYPE html><html><body style="margin:0;background:transparent;">${svgKonsep2}</body></html>`);
  await page.screenshot({ path: 'c:/Users/azzik/Documents/New Project 2026/fatrur/screenshots/logo_opsi2.png', omitBackground: true });

  await page.setContent(`<!DOCTYPE html><html><body style="margin:0;background:transparent;">${svgKonsep3}</body></html>`);
  await page.screenshot({ path: 'c:/Users/azzik/Documents/New Project 2026/fatrur/screenshots/logo_opsi3.png', omitBackground: true });

  await browser.close();
  console.log('Clean human-designed logo options generated!');
})();
