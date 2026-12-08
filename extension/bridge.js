/* ==========================================================================
   KADAVRAFLIX SYNC — TOP-FRAME BRIDGE (Runs ONLY on Kadavraflix pages)
   ========================================================================== */
(() => {
  // Activate ONLY on Kadavraflix pages that contain the Watch Party overlay
  if (!document.getElementById('watch-party-overlay')) return;

  const EXT_VERSION = '1.1.0';
  document.documentElement.dataset.kdfSyncExt = EXT_VERSION;

  let port = null;
  let keepaliveTimer = null;
  let roomActive = false;

  function announceReady() {
    window.postMessage({ source: 'KDF_EXT', type: 'EXT_READY', version: EXT_VERSION }, '*');
  }

  function connectPort() {
    if (port) return;
    try {
      port = chrome.runtime.connect({ name: 'kdf-host' });
    } catch (e) {
      port = null;
      return;
    }

    port.onMessage.addListener((msg) => {
      if (!msg || typeof msg !== 'object') return;
      window.postMessage({ source: 'KDF_EXT', ...msg }, '*');
    });

    port.onDisconnect.addListener(() => {
      port = null;
      if (keepaliveTimer) {
        clearInterval(keepaliveTimer);
        keepaliveTimer = null;
      }
      // Auto-reconnect seamlessly if service worker slept
      setTimeout(() => {
        if (document.getElementById('watch-party-overlay')) connectPort();
      }, 900);
    });

    if (keepaliveTimer) clearInterval(keepaliveTimer);
    keepaliveTimer = setInterval(() => {
      if (port && roomActive) {
        try { port.postMessage({ type: 'KEEPALIVE' }); } catch (e) {}
      }
    }, 20000);
  }

  connectPort();
  announceReady();
  setTimeout(announceReady, 800);

  // Allow legitimate top-frame <a target="_blank"> links clicked directly on Kadavraflix
  document.addEventListener('click', (ev) => {
    const a = ev.target && ev.target.closest ? ev.target.closest('a[target="_blank"]') : null;
    if (a && port) {
      try { port.postMessage({ type: 'ALLOW_NEXT_TAB' }); } catch (e) {}
    }
  }, true);

  window.addEventListener('message', (ev) => {
    if (ev.source !== window) return;
    const data = ev.data;
    if (!data || data.source !== 'KDF_PAGE') return;

    if (data.type === 'PING_EXT') {
      announceReady();
      if (!port) connectPort();
      return;
    }

    if (data.type === 'ROOM_STATE') {
      roomActive = !!data.active;
      if (!port) connectPort();
      if (port) {
        try { port.postMessage({ type: 'ROOM_STATE', active: roomActive }); } catch (e) {}
      }
      return;
    }

    if (data.type === 'APPLY_SYNC' || data.type === 'DRIFT_CHECK' || data.type === 'REQUEST_STATUS' || data.type === 'TOGGLE_PLAY') {
      if (!port) connectPort();
      if (port) {
        try { port.postMessage(data); } catch (e) {}
      }
    }
  });
})();
