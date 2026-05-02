chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(
    { enabled: true, whitePoint: 0, blueLight: 0, dimmer: 0, contrast: 1.0, grayscale: false },
    (current) => chrome.storage.sync.set(current)
  );
});
