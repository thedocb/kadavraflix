/* ==========================================================================
   KADAVRAFLIX SYNC — NESTED IFRAME VIDEO CONTROLLER
   Dormant on all normal websites; activates ONLY inside a Kadavraflix tab!
   ========================================================================== */
(() => {
  if (window.top === window) return; // Only runs inside embedded player iframes

  let port = null;
  let activeInKadavra = false;
  let roomOpen = true;
  let connectAttempt = 0;
  let currentVideo = null;
  let suppressUntil = 0;
  let scanInterval = null;
  let keepaliveInterval = null;
  let observer = null;
  let lastEmitAt = 0;
  let lastSeekTime = -1;
  let announcedReadyFor = null;

  function isSuppressed() {
    return Date.now() < suppressUntil;
  }

  function suppress(ms = 750) {
    suppressUntil = Math.max(suppressUntil, Date.now() + ms);
  }

  function sendToHost(msg) {
    if (!port || !activeInKadavra) return;
    try { port.postMessage(msg); } catch (e) {}
  }

  // Deep-collect all <video> elements including open Shadow DOM roots
  function collectVideos(root, out = []) {
    if (!root) return out;
    try {
      const vids = root.querySelectorAll ? root.querySelectorAll('video') : [];
      vids.forEach((v) => out.push(v));
      const all = root.querySelectorAll ? root.querySelectorAll('*') : [];
      for (let i = 0; i < all.length; i++) {
        if (all[i].shadowRoot) collectVideos(all[i].shadowRoot, out);
      }
    } catch (e) {}
    return out;
  }

  function pickBestVideo() {
    const videos = collectVideos(document);
    if (!videos.length) return null;
    if (videos.length === 1) return videos[0];

    let best = null;
    let bestScore = -1;
    videos.forEach((v) => {
      let score = 0;
      const rect = v.getBoundingClientRect ? v.getBoundingClientRect() : { width: 0, height: 0 };
      const area = (rect.width || 0) * (rect.height || 0);
      if (area > 40000) score += 50;
      if (v.readyState >= 1) score += 25;
      if (!v.paused) score += 40;
      if (isFinite(v.duration) && v.duration > 120) score += 80;
      else if (isFinite(v.duration) && v.duration > 30) score += 30;
      if (v.currentSrc || v.src) score += 20;
      if (score > bestScore) {
        bestScore = score;
        best = v;
      }
    });
    return best;
  }

  function emitPlayerEvent(eventName, video, force = false) {
    if (!video || !roomOpen) return;
    if (!force && isSuppressed()) return;
    const now = Date.now();
    if (!force && eventName === 'seek' && now - lastEmitAt < 200) return;
    lastEmitAt = now;
    lastSeekTime = video.currentTime || 0;

    sendToHost({
      type: 'PLAYER_EVENT',
      event: eventName,
      playing: !video.paused && !video.ended,
      currentTime: Number(video.currentTime) || 0,
      duration: isFinite(video.duration) ? Number(video.duration) : 0,
      playbackRate: Number(video.playbackRate) || 1
    });
  }

  function attachVideo(v) {
    if (!v || v === currentVideo) return;
    if (v.__kdfSynced) {
      currentVideo = v;
      return;
    }
    v.__kdfSynced = true;
    currentVideo = v;

    const notifyReady = () => {
      if (announcedReadyFor === v && v.readyState < 1) return;
      announcedReadyFor = v;
      sendToHost({
        type: 'VIDEO_READY',
        playing: !v.paused && !v.ended,
        currentTime: Number(v.currentTime) || 0,
        duration: isFinite(v.duration) ? Number(v.duration) : 0
      });
    };

    v.addEventListener('loadedmetadata', notifyReady);
    v.addEventListener('canplay', () => {
      if (announcedReadyFor !== v) notifyReady();
    });

    v.addEventListener('play', () => {
      if (v !== currentVideo) currentVideo = v;
      emitPlayerEvent('play', v);
    });

    v.addEventListener('pause', () => {
      if (v !== currentVideo) return;
      if (v.seeking) return; // Ignore transient pause while scrubbing
      emitPlayerEvent('pause', v);
    });

    v.addEventListener('seeked', () => {
      if (v !== currentVideo) currentVideo = v;
      emitPlayerEvent('seek', v);
    });

    v.addEventListener('ratechange', () => {
      if (v !== currentVideo) return;
      emitPlayerEvent('rate', v);
    });

    if (v.readyState >= 1) {
      notifyReady();
    } else {
      sendToHost({ type: 'VIDEO_DETECTED' });
    }
  }

  function scanForVideo() {
    if (!activeInKadavra) return;
    const best = pickBestVideo();
    if (best && best !== currentVideo) {
      attachVideo(best);
    }
  }

  function applyRemoteSync(cmd) {
    const v = currentVideo || pickBestVideo();
    if (!v) return;
    if (v !== currentVideo) attachVideo(v);

    const targetTime = Math.max(0, Number(cmd.targetTime) || 0);
    const rate = Number(cmd.playbackRate) || 1;
    const isDriftOnly = cmd.type === 'DRIFT_CHECK';
    const tolerance = isDriftOnly ? 1.8 : 0.9;

    suppress(isDriftOnly ? 600 : 850);

    if (v.readyState >= 1 && Math.abs((v.currentTime || 0) - targetTime) > tolerance) {
      try { v.currentTime = targetTime; } catch (e) {}
    }

    if (isDriftOnly) return;

    if (rate > 0.25 && rate <= 4 && Math.abs((v.playbackRate || 1) - rate) > 0.05) {
      try { v.playbackRate = rate; } catch (e) {}
    }

    if (cmd.playing) {
      if (v.paused) {
        const p = v.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            // Browser blocked unmuted autoplay — fallback to muted play & inform user
            suppress(850);
            v.muted = true;
            const p2 = v.play();
            if (p2 && typeof p2.catch === 'function') p2.catch(() => {});
            sendToHost({ type: 'AUTOPLAY_MUTED' });
          });
        }
      }
    } else {
      if (!v.paused) {
        try { v.pause(); } catch (e) {}
      }
    }
  }

  function handleTogglePlay() {
    const v = currentVideo || pickBestVideo();
    if (!v) return;
    if (v !== currentVideo) attachVideo(v);
    if (v.paused) {
      v.play().catch(() => {
        v.muted = true;
        v.play().catch(() => {});
        sendToHost({ type: 'AUTOPLAY_MUTED' });
      });
    } else {
      v.pause();
    }
  }

  function startWatchingDom() {
    scanForVideo();
    if (!scanInterval) {
      scanInterval = setInterval(scanForVideo, 1500);
    }
    if (!observer && document.documentElement) {
      observer = new MutationObserver(() => {
        if (!currentVideo || !document.contains(currentVideo)) {
          scanForVideo();
        }
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
    }
    if (!keepaliveInterval) {
      keepaliveInterval = setInterval(() => {
        if (port && activeInKadavra && roomOpen) {
          try { port.postMessage({ type: 'KEEPALIVE' }); } catch (e) {}
        }
      }, 22000);
    }
  }

  function stopWatchingDom() {
    if (scanInterval) { clearInterval(scanInterval); scanInterval = null; }
    if (keepaliveInterval) { clearInterval(keepaliveInterval); keepaliveInterval = null; }
    if (observer) { observer.disconnect(); observer = null; }
  }

  function connectToBackground() {
    try {
      port = chrome.runtime.connect({ name: 'kdf-player' });
    } catch (e) {
      return;
    }

    port.onMessage.addListener((msg) => {
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'NOT_KADAVRA') {
        activeInKadavra = false;
        stopWatchingDom();
        // One delayed retry in case top-frame bridge was reconnecting after service worker wake
        if (connectAttempt === 0) {
          connectAttempt = 1;
          setTimeout(connectToBackground, 1400);
        }
        return;
      }
      if (msg.type === 'KDF_HOST_ACTIVE') {
        activeInKadavra = true;
        startWatchingDom();
        return;
      }
      if (msg.type === 'KDF_HOST_CLOSED') {
        activeInKadavra = false;
        stopWatchingDom();
        return;
      }
      if (msg.type === 'ROOM_STATE') {
        roomOpen = !!msg.active;
        if (roomOpen) scanForVideo();
        return;
      }
      if (msg.type === 'APPLY_SYNC' || msg.type === 'DRIFT_CHECK') {
        applyRemoteSync(msg);
        return;
      }
      if (msg.type === 'TOGGLE_PLAY') {
        handleTogglePlay();
        return;
      }
      if (msg.type === 'REQUEST_STATUS') {
        const v = currentVideo || pickBestVideo();
        if (v) {
          sendToHost({
            type: 'VIDEO_READY',
            playing: !v.paused && !v.ended,
            currentTime: Number(v.currentTime) || 0,
            duration: isFinite(v.duration) ? Number(v.duration) : 0
          });
        }
      }
    });

    port.onDisconnect.addListener(() => {
      const wasActive = activeInKadavra;
      port = null;
      // Reconnect ONLY if this iframe truly belongs to a Kadavraflix tab
      if (wasActive) {
        setTimeout(connectToBackground, 1200);
      }
    });
  }

  connectToBackground();
})();
