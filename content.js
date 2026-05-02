(function () {
  if (window.__rwp_init) return;
  window.__rwp_init = true;

  const DEFAULTS = { enabled: true, blueLight: 0, dimmer: 0, contrast: 1.0, grayscale: false };
  let settings = { ...DEFAULTS };
  let domReady = false;

  function ensureOverlay(id) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('div');
      el.id = id;
      el.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;pointer-events:none;z-index:2147483647;transition:background-color 0.2s';
      document.documentElement.appendChild(el);
    }
    return el;
  }

  function applyBodyFilter(filterStr) {
    let styleEl = document.getElementById('__rwp_style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = '__rwp_style';
      (document.head || document.documentElement).appendChild(styleEl);
    }
    styleEl.textContent = filterStr ? `body { filter: ${filterStr} !important; }` : '';
  }

  function buildFilter() {
    const parts = [];
    if (settings.contrast !== 1.0) parts.push(`contrast(${settings.contrast})`);
    if (settings.grayscale) parts.push('grayscale(1)');
    return parts.join(' ');
  }

  function applyAll() {
    if (!domReady) return;
    if (settings.enabled) {
      applyBodyFilter(buildFilter());
      ensureOverlay('__rwp_blue').style.backgroundColor = `rgba(255,140,0,${settings.blueLight})`;
      ensureOverlay('__rwp_dim').style.backgroundColor  = `rgba(0,0,0,${settings.dimmer})`;
    } else {
      applyBodyFilter('');
      const b = document.getElementById('__rwp_blue');
      const d = document.getElementById('__rwp_dim');
      if (b) b.style.backgroundColor = 'transparent';
      if (d) d.style.backgroundColor = 'transparent';
    }
  }

  function init() {
    domReady = true;
    chrome.storage.sync.get(DEFAULTS, (stored) => {
      settings = { ...DEFAULTS, ...stored };
      applyAll();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  chrome.runtime.onMessage.addListener((msg, _sender, respond) => {
    if (msg.type === 'ping') { respond({ alive: true }); return true; }
    if (msg.type === 'apply') { Object.assign(settings, msg.data); applyAll(); }
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return;
    for (const [key, { newValue }] of Object.entries(changes)) settings[key] = newValue;
    applyAll();
  });

})();
