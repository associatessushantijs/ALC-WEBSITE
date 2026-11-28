const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'public');
const rootAssets = new Set(['favicon.ico', 'manifest.json', 'robots.txt', 'sitemap.xml', 'llms.txt']);

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output);

for (const file of fs.readdirSync(root, { withFileTypes: true })) {
  if (file.isFile() && (file.name.endsWith('.html') || rootAssets.has(file.name))) {
    fs.copyFileSync(path.join(root, file.name), path.join(output, file.name));
  }
}
fs.cpSync(path.join(root, 'assets'), path.join(output, 'assets'), { recursive: true });
