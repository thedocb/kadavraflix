/* ==========================================================================
   KADAVRAFLIX SYNC — MV3 BACKGROUND PORT RELAY (TAB-ISOLATED, ZERO PERMISSIONS)
   Relays sync messages strictly between a Kadavraflix top tab (bridge.js)
   and nested player iframes (player_sync.js) inside that exact same tab.
   ========================================================================== */

const hostPorts = new Map();   // tabId -> Port
const playerPorts = new Map(); // tabId -> Set<Port>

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
