// js/chara.js の絵から icons/icon.svg と PNG アイコンを作る（Playwright を使用）: node tools/make-icons.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { charaSVG } = require('../js/chara.js');
(async () => {
  const inner = charaSVG().replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
<rect width="120" height="120" rx="26" fill="#FFF3D6"/>
<g transform="translate(14 10) scale(0.767)">${inner}</g>
</svg>
`;
  fs.writeFileSync(path.join(__dirname, '../icons/icon.svg'), svg);
  const b = await chromium.launch();
  for (const size of [192, 512]) {
    const p = await b.newPage({ viewport: { width: size, height: size } });
    await p.setContent(`<html><body style="margin:0;background:#FFF3D6">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `).replace('class="ch-open"', 'class="ch-open" opacity="0"')}</body></html>`);
    await p.screenshot({ path: path.join(__dirname, `../icons/icon-${size}.png`) });
  }
  await b.close();
})();
