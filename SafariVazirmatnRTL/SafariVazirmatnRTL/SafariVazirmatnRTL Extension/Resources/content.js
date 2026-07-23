(function () {
  'use strict';

  const api = globalThis.browser || globalThis.chrome;
  const core = globalThis.SafariVazirmatnRTLCore;
  if (!api || !core || globalThis.__SAFARI_VAZIRMATN_RTL_LOADED__) return;
  globalThis.__SAFARI_VAZIRMATN_RTL_LOADED__ = true;

  const DEFAULTS = {
    enabled: true,
    directionEnabled: true,
    excludedHosts: []
  };

  let settings = { ...DEFAULTS };
  let active = false;
  let observer = null;
  let observedRoots = new WeakSet();
  let pendingRoots = new Set();
  let scheduled = false;

  function storageGet(defaults) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const done = value => {
        if (!settled) { settled = true; resolve(value); }
      };
      try {
        const result = api.storage.local.get(defaults, done);
        if (result?.then) result.then(done, reject);
      } catch (error) { reject(error); }
    });
  }

  function isExcludedElement(element) {
    return !element || element.nodeType !== Node.ELEMENT_NODE ||
      Boolean(element.closest(core.EXCLUDED_SELECTOR));
  }

  function elementText(element) {
    if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
      return `${element.value || ''} ${element.placeholder || ''}`;
    }
    return element.textContent || '';
  }

  function markTextParent(parent, text) {
    if (isExcludedElement(parent) || !core.containsRtl(text)) return;
    parent.classList.add('svrtl-font');

    const block = parent.closest(core.BLOCK_SELECTOR);
    if (settings.directionEnabled && block && !isExcludedElement(block) &&
        core.shouldApplyDirection(elementText(block))) {
      block.classList.add('svrtl-block');
      const list = block.closest(core.LIST_SELECTOR);
      if (list && !isExcludedElement(list)) list.classList.add('svrtl-list');
    }
  }

  function processInput(element) {
    if (isExcludedElement(element)) return;
    const text = elementText(element);
    element.classList.toggle('svrtl-font', core.containsRtl(text));
    element.classList.toggle('svrtl-block',
      settings.directionEnabled && core.shouldApplyDirection(text));
  }

  function processRoot(root) {
    if (!active || !root) return;
    if (root.nodeType === Node.TEXT_NODE) {
      markTextParent(root.parentElement, root.nodeValue);
      return;
    }

    const base = root.nodeType === Node.DOCUMENT_NODE ? root.documentElement : root;
    if (!base ||
        ![Node.ELEMENT_NODE, Node.DOCUMENT_FRAGMENT_NODE].includes(base.nodeType) ||
        (base.nodeType === Node.ELEMENT_NODE && isExcludedElement(base))) return;

    if (base.nodeType === Node.ELEMENT_NODE &&
        base.matches('input,textarea,[contenteditable="true"]')) processInput(base);

    const walker = document.createTreeWalker(base, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const text = core.normalizeText(node.nodeValue);
        if (!text || !core.containsRtl(text) || isExcludedElement(node.parentElement)) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    let node;
    let processed = 0;
    while ((node = walker.nextNode())) {
      markTextParent(node.parentElement, node.nodeValue);
      processed += 1;
      if (processed >= 5000) break;
    }

    base.querySelectorAll('input,textarea,[contenteditable="true"]').forEach(processInput);
    base.querySelectorAll('*').forEach(element => {
      if (element.shadowRoot) {
        observeRoot(element.shadowRoot);
        processRoot(element.shadowRoot);
      }
    });
  }

  function observeRoot(root) {
    if (!observer || observedRoots.has(root)) return;
    observer.observe(root, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['placeholder', 'value', 'dir', 'lang']
    });
    observedRoots.add(root);
  }

  function flush() {
    scheduled = false;
    const roots = Array.from(pendingRoots);
    pendingRoots.clear();
    roots.forEach(processRoot);
  }

  function queue(root) {
    if (!active) return;
    pendingRoots.add(root);
    if (scheduled) return;
    scheduled = true;
    if ('requestIdleCallback' in globalThis) {
      requestIdleCallback(flush, { timeout: 250 });
    } else {
      setTimeout(flush, 16);
    }
  }

  function clearClasses() {
    document.querySelectorAll('.svrtl-font,.svrtl-block,.svrtl-list').forEach(element => {
      element.classList.remove('svrtl-font', 'svrtl-block', 'svrtl-list');
    });
  }

  function start() {
    if (active) return;
    active = true;
    observedRoots = new WeakSet();
    document.documentElement.classList.add('svrtl-enabled');
    queue(document);
    observer = new MutationObserver(mutations => {
      for (const mutation of mutations) {
        if (mutation.type === 'characterData') queue(mutation.target);
        else if (mutation.type === 'attributes') queue(mutation.target);
        else mutation.addedNodes.forEach(queue);
      }
    });
    observeRoot(document.documentElement);
  }

  function stop() {
    active = false;
    observer?.disconnect();
    observer = null;
    pendingRoots.clear();
    document.documentElement.classList.remove('svrtl-enabled');
    clearClasses();
  }

  async function refresh() {
    settings = await storageGet(DEFAULTS);
    const excluded = core.isExcludedHost(location.hostname, settings.excludedHosts);
    if (settings.enabled && !excluded) start();
    else stop();
  }

  api.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === 'svrtl-refresh') {
      refresh().then(() => sendResponse({
        active,
        hostname: location.hostname,
        marked: document.querySelectorAll('.svrtl-font').length
      }));
      return true;
    }
    if (message?.type === 'svrtl-status') {
      sendResponse({
        active,
        hostname: location.hostname,
        marked: document.querySelectorAll('.svrtl-font').length
      });
    }
    return false;
  });

  api.storage.onChanged.addListener((_changes, area) => {
    if (area === 'local') refresh();
  });

  refresh();
})();
