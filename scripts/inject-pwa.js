const fs = require('fs');
const path = require('path');

const htmlPath = path.join(__dirname, '..', 'dist', 'index.html');
if (!fs.existsSync(htmlPath)) {
  process.exit(0);
}

let html = fs.readFileSync(htmlPath, 'utf8');
const tags = [
  '<link rel="manifest" href="/manifest.json" />',
  '<link rel="apple-touch-icon" href="/icon-192.png" />',
  '<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png" />',
  '<meta name="theme-color" content="#09090b" />',
  '<meta name="apple-mobile-web-app-capable" content="yes" />',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />',
].join('\n    ');

if (!html.includes('manifest.json')) {
  html = html.replace('</head>', `    ${tags}\n  </head>`);
  fs.writeFileSync(htmlPath, html, 'utf8');
  console.log('Injected PWA manifest & colorful grid icon into dist/index.html');
}
