const DEFAULTS = { enabled: true, blueLight: 0, dimmer: 0, contrast: 1.0, grayscale: false };

const PRESETS = {
  day:     { enabled: true, blueLight: 0,    dimmer: 0,   contrast: 1.0,  grayscale: false },
  night:   { enabled: true, blueLight: 0.25, dimmer: 0.3, contrast: 0.95, grayscale: false },
  reading: { enabled: true, blueLight: 0.12, dimmer: 0.1, contrast: 1.1,  grayscale: false },
  reset:   { ...DEFAULTS }
};

const saveTimers = {};

async function sendToAllTabs(data) {
  const tabs = await chrome.tabs.query({ url: ['http://*/*', 'https://*/*'] });
  for (const tab of tabs) {
    if (!tab.id) continue;
    chrome.tabs.sendMessage(tab.id, { type: 'apply', data })
      .catch(async () => {
        try {
          await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content.js'] });
          setTimeout(() => chrome.tabs.sendMessage(tab.id, { type: 'apply', data }).catch(() => {}), 150);
        } catch {}
      });
  }
}

function saveDebounced(key, val) {
  clearTimeout(saveTimers[key]);
  saveTimers[key] = setTimeout(() => chrome.storage.sync.set({ [key]: val }), 300);
}

function pct(val, min, max) {
  return Math.round(((val - min) / (max - min)) * 100) + '%';
}

function setFill(el, val, min, max) {
  el.style.setProperty('--fill', (((val - min) / (max - min)) * 100).toFixed(1) + '%');
}

function loadUI(s) {
  const blEl  = document.getElementById('blue-light');
  const dimEl = document.getElementById('dimmer');
  const ctEl  = document.getElementById('contrast');

  document.getElementById('enabled').checked    = s.enabled;
  blEl.value  = s.blueLight;
  dimEl.value = s.dimmer;
  ctEl.value  = s.contrast;
  document.getElementById('grayscale').checked  = s.grayscale;

  document.getElementById('bl-val').textContent  = pct(s.blueLight, 0, 0.4);
  document.getElementById('dim-val').textContent = pct(s.dimmer, 0, 0.8);
  document.getElementById('ct-val').textContent  = pct(s.contrast, 0.5, 1.5);

  setFill(blEl,  s.blueLight, 0,   0.4);
  setFill(dimEl, s.dimmer,    0,   0.8);
  setFill(ctEl,  s.contrast,  0.5, 1.5);

  document.getElementById('controls').style.opacity = s.enabled ? '1' : '0.42';
}

chrome.storage.sync.get(DEFAULTS, (stored) => loadUI({ ...DEFAULTS, ...stored }));

chrome.tabs.query({ url: ['http://*/*', 'https://*/*'] }, (tabs) => {
  if (!tabs.length) document.getElementById('status-bar').style.display = 'block';
});

const sliders = [
  { id: 'blue-light', key: 'blueLight', dispId: 'bl-val',  min: 0,   max: 0.4, fmt: v => pct(v, 0, 0.4) },
  { id: 'dimmer',     key: 'dimmer',    dispId: 'dim-val',  min: 0,   max: 0.8, fmt: v => pct(v, 0, 0.8) },
  { id: 'contrast',   key: 'contrast',  dispId: 'ct-val',   min: 0.5, max: 1.5, fmt: v => pct(v, 0.5, 1.5) },
];

sliders.forEach(({ id, key, dispId, min, max, fmt }) => {
  const el   = document.getElementById(id);
  const disp = document.getElementById(dispId);
  el.addEventListener('input', () => {
    const val = parseFloat(el.value);
    disp.textContent = fmt(val);
    setFill(el, val, min, max);
    sendToAllTabs({ [key]: val });
    saveDebounced(key, val);
  });
});

document.getElementById('enabled').addEventListener('change', (e) => {
  const v = e.target.checked;
  chrome.storage.sync.set({ enabled: v });
  sendToAllTabs({ enabled: v });
  document.getElementById('controls').style.opacity = v ? '1' : '0.42';
});

document.getElementById('grayscale').addEventListener('change', (e) => {
  const v = e.target.checked;
  chrome.storage.sync.set({ grayscale: v });
  sendToAllTabs({ grayscale: v });
});

document.querySelectorAll('.preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const preset = PRESETS[btn.dataset.preset];
    chrome.storage.sync.set(preset);
    sendToAllTabs(preset);
    loadUI(preset);
  });
});
