/* ==========================================================================
   KADAVRAFLIX SYNC v1.1 — EMBEDDED PLAYER POP-UP & CLICK-HIJACK SHIELD
   Runs in MAIN world ONLY inside iframes embedded on Kadavraflix.
   Blocks ad popunders (window.open & target="_blank" redirects) without
   using iframe sandbox or breaking video playback.
   ========================================================================== */
(() => {
  if (window.top === window) return;

  let isKadavraHost = false;
  try {
    const ancestors = Array.from(window.location.ancestorOrigins || []);
    isKadavraHost = ancestors.some((o) => /kadavraflix|localhost|127\.0\.0\.1/i.test(String(o || '')));
  } catch (e) {}

  if (!isKadavraHost) return;

  // 1. Neutralize popunder window.open calls cleanly (returns harmless stub)
  const dummyWin = {
    closed: false,
    close() { this.closed = true; },
    focus() {},
    blur() {},
    postMessage() {},
    location: { href: 'about:blank', replace() {}, assign() {} }
  };
  try {
    Object.defineProperty(window, 'open', {
      configurable: true,
      writable: true,
      value: function blockedPopup() { return dummyWin; }
    });
  } catch (e) {
    try { window.open = function blockedPopup() { return dummyWin; }; } catch (e2) {}
  }

  // 2. Block programmatic <a target="_blank">.click() popunders
  try {
    const origClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function guardedAnchorClick() {
      const target = String(this.target || '').toLowerCase();
      const href = String(this.href || '');
      if (target === '_blank' && href && !href.startsWith('javascript:')) {
        return;
      }
      return origClick.apply(this, arguments);
    };
  } catch (e) {}

  // 3. Block programmatic <form target="_blank">.submit() popunders
  try {
    const origSubmit = HTMLFormElement.prototype.submit;
    HTMLFormElement.prototype.submit = function guardedFormSubmit() {
      const target = String(this.target || '').toLowerCase();
      if (target === '_blank') return;
      return origSubmit.apply(this, arguments);
    };
  } catch (e) {}

  // 4. Block transparent full-screen click-hijack anchor links inside the embed
  try {
    document.addEventListener('click', (ev) => {
      const a = ev.target && ev.target.closest ? ev.target.closest('a[target="_blank"]') : null;
      if (a && a.href && !/^javascript:/i.test(a.href)) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
      }
    }, true);
  } catch (e) {}
})();
