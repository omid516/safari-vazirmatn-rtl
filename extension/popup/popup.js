(function () {
  'use strict';

  const api = globalThis.browser || globalThis.chrome;
  const defaults = { enabled: true, directionEnabled: true, excludedHosts: [] };
  const elements = {
    enabled: document.getElementById('enabled'),
    directionEnabled: document.getElementById('directionEnabled'),
    siteEnabled: document.getElementById('siteEnabled'),
    siteName: document.getElementById('siteName'),
    status: document.getElementById('status')
  };
  let hostname = '';
  let tabId = null;

  function compatibleCall(context, method, ...args) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const done = value => {
        if (!settled) { settled = true; resolve(value); }
      };
      try {
        const result = method.call(context, ...args, done);
        if (result?.then) result.then(done, reject);
      } catch (error) { reject(error); }
    });
  }

  const storageGet = values => compatibleCall(api.storage.local, api.storage.local.get, values);
  const storageSet = values => compatibleCall(api.storage.local, api.storage.local.set, values);
  const queryTabs = query => compatibleCall(api.tabs, api.tabs.query, query);

  function hostMatches(host, rule) {
    const clean = String(rule || '').replace(/^\*\./, '').toLowerCase();
    return host === clean || host.endsWith(`.${clean}`);
  }

  async function notify() {
    if (tabId == null) return;
    try {
      const response = await api.tabs.sendMessage(tabId, { type: 'svrtl-refresh' });
      elements.status.textContent = response?.active
        ? `${response.marked || 0} بخش فارسی شناسایی شد`
        : 'افزونه در این صفحه غیرفعال است';
    } catch {
      elements.status.textContent = 'این صفحه اجازه اجرای افزونه را نمی‌دهد';
    }
  }

  async function load() {
    const [tab] = await queryTabs({ active: true, currentWindow: true });
    tabId = tab?.id ?? null;
    try { hostname = new URL(tab?.url || '').hostname; } catch { hostname = ''; }
    const settings = await storageGet(defaults);
    elements.enabled.checked = settings.enabled;
    elements.directionEnabled.checked = settings.directionEnabled;
    elements.siteEnabled.checked = hostname
      ? !settings.excludedHosts.some(rule => hostMatches(hostname, rule))
      : false;
    elements.siteEnabled.disabled = !hostname;
    elements.siteName.textContent = hostname || 'صفحه داخلی Safari';
    await notify();
  }

  elements.enabled.addEventListener('change', async () => {
    await storageSet({ enabled: elements.enabled.checked });
    await notify();
  });

  elements.directionEnabled.addEventListener('change', async () => {
    await storageSet({ directionEnabled: elements.directionEnabled.checked });
    await notify();
  });

  elements.siteEnabled.addEventListener('change', async () => {
    const settings = await storageGet(defaults);
    const remaining = settings.excludedHosts.filter(rule => !hostMatches(hostname, rule));
    if (!elements.siteEnabled.checked && hostname) remaining.push(hostname);
    await storageSet({ excludedHosts: Array.from(new Set(remaining)) });
    await notify();
  });

  load();
})();
