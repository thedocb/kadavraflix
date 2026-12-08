/* ==========================================================================
   KADAVRAFLIX SYNC — MV3 BACKGROUND PORT RELAY (TAB-ISOLATED, ZERO PERMISSIONS)
   Relays sync messages strictly between a Kadavraflix top tab (bridge.js)
   and nested player iframes (player_sync.js) inside that exact same tab.
   ========================================================================== */

const hostPorts = new Map();       // tabId -> Port
const playerPorts = new Map();     // tabId -> Set<Port>
const activeWatchPartyTabs = new Set(); // tabIds currently inside Watch Party
const allowTabUntil = new Map();   // tabId -> timestamp (for legitimate top-frame links)

// Layer 2 Popup Shield: instantly close rogue ad tabs spawned from an active Watch Party tab
if (chrome.tabs && chrome.tabs.onCreated) {
  chrome.tabs.onCreated.addListener((tab) => {
    if (!tab || !tab.id || !tab.openerTabId) return;
    if (!activeWatchPartyTabs.has(tab.openerTabId)) return;
    if (Date.now() < (allowTabUntil.get(tab.openerTabId) || 0)) return;
    const url = String(tab.pendingUrl || tab.url || '');
    if (/kadavraflix\.xyz|chrome:\/\//i.test(url)) return;
    try { chrome.tabs.remove(tab.id); } catch (e) {}
  });
}

function getPlayers(tabId) {
  let set = playerPorts.get(tabId);
  if (!set) {
    set = new Set();
    playerPorts.set(tabId, set);
  }
  return set;
}

chrome.runtime.onConnect.addListener((port) => {
  const tabId = port.sender && port.sender.tab ? port.sender.tab.id : null;
  if (tabId === null || tabId === undefined) {
    try { port.disconnect(); } catch (e) {}
    return;
  }

  if (port.name === 'kdf-host') {
    hostPorts.set(tabId, port);

    // Notify any player iframes already waiting in this tab that Kadavraflix host is active!
    const players = playerPorts.get(tabId);
    if (players && players.size) {
      players.forEach((p) => {
        try { p.postMessage({ type: 'KDF_HOST_ACTIVE' }); } catch (e) {}
      });
    }

    port.onMessage.addListener((msg) => {
      if (!msg || msg.type === 'KEEPALIVE') return;
      if (msg.type === 'ROOM_STATE') {
        if (msg.active) activeWatchPartyTabs.add(tabId);
        else activeWatchPartyTabs.delete(tabId);
      }
      if (msg.type === 'ALLOW_NEXT_TAB') {
        allowTabUntil.set(tabId, Date.now() + 2000);
        return;
      }
      const targets = playerPorts.get(tabId);
      if (!targets || !targets.size) return;
      targets.forEach((p) => {
        try { p.postMessage(msg); } catch (e) {}
      });
    });

    port.onDisconnect.addListener(() => {
      if (hostPorts.get(tabId) === port) {
        hostPorts.delete(tabId);
      }
      activeWatchPartyTabs.delete(tabId);
      allowTabUntil.delete(tabId);
      const targets = playerPorts.get(tabId);
      if (targets) {
        targets.forEach((p) => {
          try { p.postMessage({ type: 'KDF_HOST_CLOSED' }); } catch (e) {}
        });
      }
    });
    return;
  }

  if (port.name === 'kdf-player') {
    const host = hostPorts.get(tabId);
    if (!host) {
      // Not a Kadavraflix tab — immediately tell child frame to stay dormant and disconnect.
      try { port.postMessage({ type: 'NOT_KADAVRA' }); } catch (e) {}
      try { port.disconnect(); } catch (e) {}
      return;
    }

    const players = getPlayers(tabId);
    players.add(port);
    try { port.postMessage({ type: 'KDF_HOST_ACTIVE' }); } catch (e) {}

    port.onMessage.addListener((msg) => {
      if (!msg || msg.type === 'KEEPALIVE') return;
      const currentHost = hostPorts.get(tabId);
      if (!currentHost) return;
      try { currentHost.postMessage(msg); } catch (e) {}
    });

    port.onDisconnect.addListener(() => {
      const set = playerPorts.get(tabId);
      if (set) {
        set.delete(port);
        if (set.size === 0) playerPorts.delete(tabId);
      }
    });
  }
});
