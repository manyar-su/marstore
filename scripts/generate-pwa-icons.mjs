import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve('public/icons');
fs.mkdirSync(outDir, { recursive: true });

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="120" fill="#059669"/>
  <rect x="78" y="78" width="356" height="356" rx="92" fill="#0f172a"/>
  <path d="M162 196h188l-16 108H178l-16-108Z" fill="#ecfeff"/>
  <path d="M196 174c0-33 27-58 60-58s60 25 60 58h-24c0-19-16-34-36-34s-36 15-36 34h-24Z" fill="#ecfeff"/>
  <circle cx="210" cy="344" r="24" fill="#f59e0b"/>
  <circle cx="302" cy="344" r="24" fill="#f59e0b"/>
  <path d="M194 228h120" stroke="#059669" stroke-width="18" stroke-linecap="round"/>
  <path d="M194 266h102" stroke="#059669" stroke-width="18" stroke-linecap="round"/>
</svg>
`.trim();

const dataUrl = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

const html = (size) => `
<!doctype html>
<html>
  <body style="margin:0;background:transparent;display:grid;place-items:center">
    <img src="${dataUrl}" width="${size}" height="${size}" />
  </body>
</html>`;

const { chromium } = await import('playwright');
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();

for (const size of [192, 512]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(html(size));
  await page.screenshot({ path: path.join(outDir, `icon-${size}.png`), omitBackground: true });
}

await browser.close();
