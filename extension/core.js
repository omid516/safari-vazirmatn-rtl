(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.SafariVazirmatnRTLCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const RTL_CHAR_RE = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/u;
  const RTL_STRONG_RE = /[\u05D0-\u05EA\u0620-\u063F\u0641-\u064A\u066E-\u066F\u0671-\u06D3\u06FA-\u06FC\u0750-\u077F\u08A0-\u08C9\uFB1D-\uFDFF\uFE70-\uFEFC]/u;
  const LTR_STRONG_RE = /[A-Za-z\u00C0-\u02AF\u0370-\u058F]/u;

  const BLOCK_SELECTOR = [
    'p', 'li', 'blockquote', 'dd', 'dt', 'figcaption', 'summary',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'td', 'th', 'label', 'button',
    '[role="article"]', '[role="textbox"]', '[role="listitem"]',
    '[contenteditable="true"]'
  ].join(',');

  const LIST_SELECTOR = 'ul,ol,[role="list"]';

  const EXCLUDED_SELECTOR = [
    'pre', 'code', 'kbd', 'samp', 'script', 'style', 'noscript', 'svg', 'math',
    '[data-code-editor]', '[data-language]',
    '[data-testid*="code"]', '[data-testid*="terminal"]', '[data-testid*="diff"]',
    '.monaco-editor', '.cm-editor', '.CodeMirror', '.xterm', '.terminal',
    '.diff-editor', '.ace_editor',
    '[class*="syntax-"]', '[class*="highlight"]', '[class*="json-view"]',
    '[class*="file-path"]'
  ].join(',');

  function normalizeText(value) {
    return String(value || '').replace(/\s+/g, ' ').trim();
  }

  function containsRtl(value) {
    return RTL_CHAR_RE.test(normalizeText(value));
  }

  function firstStrongDirection(value) {
    for (const character of normalizeText(value)) {
      if (RTL_STRONG_RE.test(character)) return 'rtl';
      if (LTR_STRONG_RE.test(character)) return 'ltr';
    }
    return 'neutral';
  }

  function shouldApplyDirection(value) {
    return containsRtl(value) && firstStrongDirection(value) === 'rtl';
  }

  function hostnameMatches(hostname, rule) {
    const host = String(hostname || '').toLowerCase();
    const normalizedRule = String(rule || '').trim().toLowerCase().replace(/^\*\./, '');
    return Boolean(normalizedRule) && (host === normalizedRule || host.endsWith(`.${normalizedRule}`));
  }

  function isExcludedHost(hostname, excludedHosts) {
    return (excludedHosts || []).some(rule => hostnameMatches(hostname, rule));
  }

  return {
    BLOCK_SELECTOR,
    LIST_SELECTOR,
    EXCLUDED_SELECTOR,
    normalizeText,
    containsRtl,
    firstStrongDirection,
    shouldApplyDirection,
    hostnameMatches,
    isExcludedHost
  };
});
