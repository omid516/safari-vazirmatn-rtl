'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', 'extension');
const manifestPath = path.join(root, 'manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const errors = [];

function requireFile(relative) {
  if (!fs.existsSync(path.join(root, relative))) errors.push(`Missing: ${relative}`);
}

for (const script of manifest.content_scripts || []) {
  for (const file of [...(script.js || []), ...(script.css || [])]) requireFile(file);
}
if (manifest.action?.default_popup) requireFile(manifest.action.default_popup);
for (const weight of [400, 500, 600, 700]) {
  requireFile(`fonts/vazirmatn-arabic-${weight}-normal.woff2`);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Valid extension: ${manifest.name} ${manifest.version}`);
}
