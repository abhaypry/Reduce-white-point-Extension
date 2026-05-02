# White Point Reducer

A Chrome extension to reduce screen white point and control display settings for eye comfort — inspired by iPhone's **Reduce White Point** feature in Accessibility settings.

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-4285F4?style=flat&logo=googlechrome&logoColor=white)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-green?style=flat)
![License](https://img.shields.io/badge/License-MIT-blue?style=flat)

---

## Features

| Feature | Description |
|---|---|
| **Reduce White Point** | Dims the screen with a dark overlay — reduces peak white intensity like iPhone's accessibility setting |
| **Blue Light Filter** | Warm orange overlay to reduce blue light emission, easier on eyes at night |
| **Contrast Control** | Increase or decrease page contrast |
| **Grayscale Mode** | Remove all color from the display |
| **Presets** | One-click Day / Night / Reading profiles |
| **All Tabs** | Settings apply instantly across all open tabs |
| **Persistent** | Settings saved via `chrome.storage.sync` — survive restarts and sync across devices |

---

## Screenshots

> Popup UI styled after iPhone's Control Center with frosted glass aesthetic.

---

## Installation

### From Source (Developer Mode)

1. Clone this repo:
   ```bash
   git clone https://github.com/abhaypry/white-point-reducer.git
   ```

2. Open Chrome and go to `chrome://extensions`

3. Enable **Developer mode** (toggle in the top-right corner)

4. Click **Load unpacked**

5. Select the `white-point-reducer` folder

6. The extension icon appears in the toolbar — click it to open the popup

---

## Usage

| Control | Range | Effect |
|---|---|---|
| White Point | 0 – 100% | Applies a dark overlay to reduce peak brightness |
| Blue Light | 0 – 100% | Adds warm orange tint to filter blue light |
| Contrast | 0 – 100% | Adjusts CSS contrast filter on page body |
| Grayscale | On / Off | Removes all color from the page |

**Presets:**
- **Day** — All filters off, normal display
- **Night** — White point 30%, blue light 25%, slight dim
- **Reading** — Mild white point, low blue light, slight contrast boost
- **Reset** — Clears everything back to defaults

---

## How It Works

### Content Script (`content.js`)
- Injects into every `http`/`https` page at `document_start`
- Applies a `rgba(0,0,0,opacity)` overlay for white point reduction
- Applies a `rgba(255,140,0,opacity)` overlay for blue light filtering
- Injects a `<style>` tag with `!important` for contrast/grayscale CSS filters on `<body>`
- Overlays are appended to `<html>` (outside `<body>`'s filter) so `position:fixed` works correctly

### Popup (`popup.js`)
- Sends settings **directly to all open tabs** via `chrome.tabs.sendMessage` — no storage throttle
- Auto-injects content script via `chrome.scripting.executeScript` if a tab is missing it
- Debounces `chrome.storage.sync` writes (300ms) to avoid write quota limits
- Slider tracks update fill in real time via CSS `--fill` custom property

### Architecture
```
popup.js
  └─ chrome.tabs.sendMessage → content.js (all tabs, instant)
  └─ chrome.storage.sync.set (debounced, for persistence)

content.js
  ├─ chrome.runtime.onMessage → applyAll() (primary, live)
  └─ chrome.storage.onChanged → applyAll() (backup, cross-tab sync)
```

---

## File Structure

```
white-point-reducer/
├── manifest.json       # Manifest V3 config
├── content.js          # Injected into every webpage
├── background.js       # Service worker — initializes storage defaults
├── popup.html          # Extension popup UI
├── popup.css           # iOS Control Center glass aesthetic
├── popup.js            # Popup logic — messaging + storage
└── icons/
    ├── icon-16.png
    ├── icon-48.png
    └── icon-128.png
```

---

## Permissions

| Permission | Reason |
|---|---|
| `storage` | Persist settings across sessions |
| `tabs` | Query all open tabs to apply settings everywhere |
| `scripting` | Auto-inject content script into tabs opened before extension install |
| `host_permissions: <all_urls>` | Apply filters to any webpage |

---

## License

MIT — free to use, modify, and distribute.
