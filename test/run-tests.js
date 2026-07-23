'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const core = require('../extension/core');

assert.equal(core.containsRtl('سلام دنیا'), true);
assert.equal(core.containsRtl('hello world'), false);
assert.equal(core.containsRtl('version 2 نسخه'), true);
assert.equal(core.firstStrongDirection('سلام world'), 'rtl');
assert.equal(core.firstStrongDirection('Safari برای فارسی'), 'ltr');
assert.equal(core.firstStrongDirection('123 — שלום'), 'rtl');
assert.equal(core.firstStrongDirection('   ۱۲۳   '), 'neutral');
assert.equal(core.shouldApplyDirection('سلام Safari'), true);
assert.equal(core.shouldApplyDirection('Safari برای فارسی'), false);
assert.equal(core.hostnameMatches('docs.example.com', 'example.com'), true);
assert.equal(core.hostnameMatches('badexample.com', 'example.com'), false);
assert.equal(core.isExcludedHost('mail.example.com', ['example.com']), true);

const manifest = JSON.parse(fs.readFileSync(
  path.join(__dirname, '..', 'extension', 'manifest.json'), 'utf8'));
assert.equal(manifest.manifest_version, 3);
assert.ok(manifest.host_permissions.includes('<all_urls>'));
assert.equal(manifest.content_scripts[0].all_frames, true);

for (const weight of [400, 500, 600, 700]) {
  const font = path.join(__dirname, '..', 'extension', 'fonts',
    `vazirmatn-arabic-${weight}-normal.woff2`);
  assert.ok(fs.existsSync(font), `missing font ${weight}`);
  assert.ok(fs.statSync(font).size > 1000, `font ${weight} is unexpectedly small`);
}

const css = fs.readFileSync(path.join(__dirname, '..', 'extension', 'content.css'), 'utf8');
assert.ok(css.includes('.svrtl-block'));
assert.ok(css.includes('direction: rtl !important'));
assert.ok(css.includes('.monaco-editor'));
assert.ok(css.includes('direction: ltr !important'));

console.log('All tests passed: RTL detection, direction heuristic, domain exclusions, manifest, fonts, and CSS guards.');
