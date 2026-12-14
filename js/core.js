/* ==========================================================================
   KADAVRAFLIX — SHARED CORE ENGINE (v3.0 AAA EDITION)
   Firebase RTDB, XSS Protection, Web Audio Studio SFX, Ranks,
   Distinct Store Frames vs Mega Theme Frames, 8 Faction 1M Capstone Rewards,
   Procedural Multi-Layer Canvas Worlds & Iconic Entrance Productions
   ========================================================================== */

const API_KEY = '98148cd009e2989e8e10c7d0abdfbaad';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_BASE = 'https://image.tmdb.org/t/p/';
const LANG = 'tr-TR';

const firebaseConfig = {
  apiKey: "AIzaSyCYgxFhUw_xs1SOLYsZXLKGCB_mNckL-HU",
  authDomain: "kadavraflix.firebaseapp.com",
  databaseURL: "https://kadavraflix-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "kadavraflix",
  storageBucket: "kadavraflix.firebasestorage.app",
  messagingSenderId: "962184141597",
  appId: "1:962184141597:web:271e4d2998d1dd98e25ff4"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}
const database = firebase.database();

const FOUNDER_ADMINS = ['kadavra', 'fraude'];
let adminler = [...FOUNDER_ADMINS];
const _adminListeners = [];

database.ref('sistem/adminler').on('value', snap => {
  if (snap.exists()) {
    const extra = Object.keys(snap.val()).map(k => k.toLowerCase());
    adminler = Array.from(new Set([...FOUNDER_ADMINS, ...extra]));
  } else {
    adminler = [...FOUNDER_ADMINS];
  }
  _adminListeners.forEach(fn => { try { fn(adminler); } catch (e) {} });
});

function onAdminsUpdated(fn) {
  _adminListeners.push(fn);
}

/* ==========================================================================
   UTILITIES & XSS PROTECTION
   ========================================================================== */

function toSafeNick(nick) {
  return String(nick || '').trim().toLowerCase().replace(/[.#$\[\]\/]/g, '_');
}

function getCurrentUser() {
  return localStorage.getItem('kadavra_vip_user') || '';
}

function isAdminUser(nick) {
  if (!nick) return false;
  const low = String(nick).trim().toLowerCase();
  const safe = toSafeNick(nick);
  return adminler.includes(low) || adminler.includes(safe);
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/`/g, '&#96;');
}

function getAvatar(name) {
  const shown = (typeof getDisplayNick === 'function' ? getDisplayNick(name) : name) || name || 'K';
  const safe = encodeURIComponent(shown);
  return `https://ui-avatars.com/api/?name=${safe}&background=111117&color=e50914&size=256&font-size=0.42&bold=true`;
}

function formatKarma(val, isInfinite = false) {
  if (isInfinite) return '∞';
  const n = Number(val) || 0;
  return n.toLocaleString('tr-TR');
}

function openProfilePage(nick) {
  if (!nick) return;
  window.location.href = `profile.html?u=${encodeURIComponent(nick)}&v=2026w33`;
}

/* ==========================================================================
   KOD ADI (NICK) DEĞİŞİMİ & ALIAS SİSTEMİ (75.000 ⚡ KARMA + ADMİN ÜCRETSİZ)
   Hesap verisi kullanicilar/{orijinalSafe} altında kalır -> %0 login/veri kaybı!
   ========================================================================== */

const NICK_CHANGE_PRICE = 75000;
window._kdfDisplayNickMap = window._kdfDisplayNickMap || {};
let _nickDisplaySyncStarted = false;

function getDisplayNick(rawNick) {
  if (!rawNick) return '';
  const safe = toSafeNick(rawNick);
  return (window._kdfDisplayNickMap && window._kdfDisplayNickMap[safe]) || String(rawNick);
}

function getCurrentDisplayNick() {
  return getDisplayNick(getCurrentUser());
}

function initNickAliasesSync() {
  if (_nickDisplaySyncStarted || typeof database === 'undefined') return;
  _nickDisplaySyncStarted = true;
  try {
    database.ref('nick_display_map').on('value', (snap) => {
      window._kdfDisplayNickMap = snap.val() || {};
      const me = getCurrentUser();
      if (me) {
        const dn = getDisplayNick(me);
        const ddEl = document.getElementById('dropdown-user-name');
        if (ddEl) ddEl.textContent = dn.toUpperCase();
        const badgeEl = document.getElementById('profile-badge');
        if (badgeEl && !badgeEl.querySelector('img')) {
          badgeEl.textContent = dn.charAt(0).toUpperCase();
        }
      }
    });
  } catch (e) {}
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initNickAliasesSync);
  else setTimeout(initNickAliasesSync, 50);
}

/* ==========================================================================
   UNIFIED LUCIDE ICON HYDRATOR (THIN-STROKE EDITORIAL ICONS + AUTO-OBSERVER)
   ========================================================================== */

let _kfIconRaf = null;
window.kfRefreshIcons = function(root) {
  if (!window.lucide || typeof window.lucide.createIcons !== 'function') return;
  try {
    window.lucide.createIcons({
      root: root || document,
      attrs: { 'stroke-width': 1.75 }
    });
  } catch (e) {}
};

function _initKfLucideObserver() {
  window.kfRefreshIcons(document);
  if (typeof MutationObserver === 'undefined' || !document.body) return;
  const obs = new MutationObserver((mutations) => {
    let needsHydrate = false;
    for (let i = 0; i < mutations.length; i++) {
      const added = mutations[i].addedNodes;
      for (let j = 0; j < added.length; j++) {
        const n = added[j];
        if (n.nodeType === 1 && (n.hasAttribute?.('data-lucide') || n.querySelector?.('[data-lucide]'))) {
          needsHydrate = true;
          break;
        }
      }
      if (needsHydrate) break;
    }
    if (needsHydrate && !_kfIconRaf) {
      _kfIconRaf = requestAnimationFrame(() => {
        _kfIconRaf = null;
        window.kfRefreshIcons(document);
      });
    }
  });
  obs.observe(document.body, { childList: true, subtree: true });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _initKfLucideObserver);
  else setTimeout(_initKfLucideObserver, 30);
}

async function resolveAccountKeyByNick(inputNick) {
  const clean = String(inputNick || '').trim();
  if (!clean || typeof database === 'undefined') return null;
  const safe = toSafeNick(clean);
  if (!safe) return null;

  // 1. Direct match under kullanicilar/{safe}
  const directSnap = await database.ref('kullanicilar/' + safe).once('value');
  if (directSnap.exists()) {
    return { key: safe, data: directSnap.val() || {} };
  }

  // 2. Alias lookup under nick_aliases/{safe} -> canonical account key
  const aliasSnap = await database.ref('nick_aliases/' + safe).once('value');
  if (aliasSnap.exists()) {
    const canonicalKey = String(aliasSnap.val() || '').trim();
    if (canonicalKey) {
      const targetSnap = await database.ref('kullanicilar/' + canonicalKey).once('value');
      if (targetSnap.exists()) {
        return { key: canonicalKey, data: targetSnap.val() || {} };
      }
    }
  }
  return null;
}

window.executeNicknameChange = async function(targetNickOrKey, newRawNick, opts = {}) {
  const isAdminFree = !!opts.isAdminFree;
  const newClean = String(newRawNick || '').trim().replace(/\s+/g, ' ');
  if (newClean.length < 3 || newClean.length > 18) {
    return { ok: false, error: 'Yeni kod adı 3 ile 18 karakter arasında olmalı.' };
  }
  if (!/^[a-zA-Z0-9çğıöşüÇĞİÖŞÜ _.\-]+$/.test(newClean)) {
    return { ok: false, error: 'Sadece harf, rakam, boşluk ve . _ - kullanabilirsin.' };
  }
  const newSafe = toSafeNick(newClean);
  if (!newSafe || newSafe.length < 2) {
    return { ok: false, error: 'Geçerli bir kod adı gir.' };
  }

  const resolved = await resolveAccountKeyByNick(targetNickOrKey);
  if (!resolved) {
    return { ok: false, error: 'Hesap bulunamadı.' };
  }

  const accountKey = resolved.key;
  const u = resolved.data || {};
  const oldDisplay = u.displayNick || accountKey;
  if (oldDisplay === newClean) {
    return { ok: false, error: 'Yeni kod adı mevcut adınla aynı.' };
  }

  // Collision check across both canonical accounts & active aliases
  if (newSafe !== accountKey) {
    const [existingUserSnap, existingAliasSnap] = await Promise.all([
      database.ref('kullanicilar/' + newSafe).once('value'),
      database.ref('nick_aliases/' + newSafe).once('value')
    ]);
    if (existingUserSnap.exists()) {
      return { ok: false, error: 'Bu kod adı başka bir üye tarafından kullanılıyor.' };
    }
    if (existingAliasSnap.exists() && String(existingAliasSnap.val()) !== accountKey) {
      return { ok: false, error: 'Bu kod adı başka bir üye tarafından alınmış.' };
    }
  }

  // Karma check (75.000 ⚡ unless admin override or infinite karma)
  const curKarma = Number(u.karma) || 0;
  const hasInf = !!u.infiniteKarma;
  if (!isAdminFree && !hasInf && curKarma < NICK_CHANGE_PRICE) {
    return {
      ok: false,
      error: `Yetersiz Karma! Kod adı değişimi ${NICK_CHANGE_PRICE.toLocaleString('tr-TR')} ⚡ gerektirir (Mevcut: ${curKarma.toLocaleString('tr-TR')} ⚡).`
    };
  }

  const oldAliasSafe = u.displayNick ? toSafeNick(u.displayNick) : '';
  const updates = {};
  if (oldAliasSafe && oldAliasSafe !== accountKey && oldAliasSafe !== newSafe) {
    updates[`nick_aliases/${oldAliasSafe}`] = null;
  }
  if (newSafe !== accountKey) {
    updates[`nick_aliases/${newSafe}`] = accountKey;
  }
  updates[`nick_display_map/${accountKey}`] = newClean;
  updates[`kullanicilar/${accountKey}/displayNick`] = newClean;
  updates[`kullanicilar/${accountKey}/nickChangedAt`] = Date.now();
  if (!isAdminFree && !hasInf) {
    updates[`kullanicilar/${accountKey}/karma`] = curKarma - NICK_CHANGE_PRICE;
  }

  await database.ref().update(updates);

  if (!isAdminFree && !hasInf && typeof logKarmaEvent === 'function') {
    logKarmaEvent('market', -NICK_CHANGE_PRICE, `Kod Adı Değişimi: ${newClean}`, accountKey);
  }
  window._kdfDisplayNickMap[accountKey] = newClean;

  return { ok: true, accountKey, oldDisplay, displayNick: newClean };
};

function _ensureNickChangeModalDom() {
  if (document.getElementById('nick-change-modal')) return;
  const wrap = document.createElement('div');
  wrap.id = 'nick-change-modal';
  wrap.className = 'kf-modal-backdrop fixed inset-0 z-[6500] p-4';
  wrap.onclick = (e) => { if (e.target === wrap) closeBackdropModal('nick-change-modal'); };
  wrap.innerHTML = `
    <div class="kf-modal-panel p-0 w-full max-w-md overflow-hidden" onclick="event.stopPropagation()">
      <div class="kf-modal-header flex items-center justify-between gap-3 px-5 py-4">
        <div>
          <span class="kf-eyebrow">KARA BORSA HİZMETİ</span>
          <h3 class="font-display text-2xl text-white tracking-wider leading-none mt-1">KOD ADI DEĞİŞTİR</h3>
        </div>
        <button type="button" onclick="closeBackdropModal('nick-change-modal')" class="kf-modal-close" aria-label="Kapat">✕</button>
      </div>
      <div class="p-5 space-y-4">
        <div class="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3">
          <div class="min-w-0">
            <p class="font-mono text-[9px] text-zinc-500 uppercase tracking-widest">MEVCUT KOD ADIN</p>
            <p id="nc-current-nick" class="font-display text-2xl text-white tracking-wider truncate mt-0.5">—</p>
          </div>
          <div class="text-right shrink-0">
            <p class="font-mono text-[9px] text-zinc-500 uppercase tracking-widest">ÜCRET</p>
            <p id="nc-price-label" class="font-mono text-sm font-bold text-[#d4b06a] mt-0.5">75.000 ⚡</p>
          </div>
        </div>

        <div>
          <label class="block font-mono text-[10px] text-zinc-400 uppercase tracking-widest mb-1.5">YENİ KOD ADIN (3–18 KARAKTER)</label>
          <input type="text" id="nc-new-input" maxlength="18" placeholder="Örn: Corleone" class="kf-input text-sm" onkeydown="if(event.key==='Enter') submitNickChangeFromModal()" />
        </div>

        <p id="nc-status-msg" class="hidden font-mono text-[11px] rounded-lg px-3 py-2 border"></p>

        <div class="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/25 font-mono text-[10px] text-emerald-200/90 leading-relaxed">
          ✓ Eski ve yeni kod adınla giriş yapabilirsin. İzleme geçmişin, kupaların, test sonuçların ve karman olduğu gibi korunur.
        </div>

        <button type="button" id="nc-submit-btn" onclick="submitNickChangeFromModal()" class="kf-btn kf-btn-white w-full py-3 text-lg">ONAYLA VE DEĞİŞTİR (75.000 ⚡)</button>
      </div>
    </div>`;
  document.body.appendChild(wrap);
}

window.openNickChangeModal = async function() {
  const me = getCurrentUser();
  if (!me) { showToast('Önce giriş yapmalısın.'); return; }
  _ensureNickChangeModalDom();
  const curEl = document.getElementById('nc-current-nick');
  const priceEl = document.getElementById('nc-price-label');
  const btnEl = document.getElementById('nc-submit-btn');
  const inpEl = document.getElementById('nc-new-input');
  const msgEl = document.getElementById('nc-status-msg');
  if (curEl) curEl.textContent = getDisplayNick(me).toUpperCase();
  if (inpEl) inpEl.value = '';
  if (msgEl) msgEl.classList.add('hidden');

  const resolved = await resolveAccountKeyByNick(me);
  const inf = !!(resolved && resolved.data && resolved.data.infiniteKarma);
  if (priceEl) priceEl.textContent = inf ? 'ÜCRETSİZ (∞)' : `${NICK_CHANGE_PRICE.toLocaleString('tr-TR')} ⚡`;
  if (btnEl) btnEl.textContent = inf ? 'ONAYLA VE DEĞİŞTİR (∞)' : `ONAYLA VE DEĞİŞTİR (${NICK_CHANGE_PRICE.toLocaleString('tr-TR')} ⚡)`;

  openBackdropModal('nick-change-modal');
  setTimeout(() => inpEl && inpEl.focus(), 120);
};

window.submitNickChangeFromModal = async function() {
  const me = getCurrentUser();
  if (!me) return;
  const inpEl = document.getElementById('nc-new-input');
  const msgEl = document.getElementById('nc-status-msg');
  const btnEl = document.getElementById('nc-submit-btn');
  const rawNew = (inpEl?.value || '').trim();

  if (btnEl) btnEl.disabled = true;
  const res = await executeNicknameChange(me, rawNew, { isAdminFree: false });
  if (btnEl) btnEl.disabled = false;

  if (!res.ok) {
    if (msgEl) {
      msgEl.textContent = res.error;
      msgEl.className = 'font-mono text-[11px] rounded-lg px-3 py-2 border bg-red-950/40 border-red-500/40 text-red-200';
      msgEl.classList.remove('hidden');
    }
    return;
  }

  closeBackdropModal('nick-change-modal');
  if (typeof playSfx === 'function') playSfx('win', 0.7);
  showToast(`✓ Yeni kod adın aktif: ${res.displayNick}!`, true);

  const ddEl = document.getElementById('dropdown-user-name');
  if (ddEl) ddEl.textContent = res.displayNick.toUpperCase();
  const marketBal = document.getElementById('market-karma-display');
  if (marketBal && typeof openKarmaMarket === 'function' && !document.getElementById('karma-market-modal')?.classList.contains('hidden')) {
    openKarmaMarket(typeof currentMarketTab !== 'undefined' ? currentMarketTab : 'themes');
  }
};

async function tmdb(path, params = {}) {
  const q = new URLSearchParams({ api_key: API_KEY, language: LANG, ...params });
  const r = await fetch(`${BASE_URL}${path}?${q}`);
  if (!r.ok) throw new Error(`TMDB ${r.status}`);
  return r.json();
}

/* ==========================================================================
   SPOILER PERDESİ FORMATTER (||spoiler metni|| — XSS-SAFE)
   ========================================================================== */

function formatSpoilerText(rawText) {
  if (!rawText) return '';
  const escaped = escapeHtml(rawText);
  return escaped.replace(/\|\|([^|\n]+?)\|\|/g, '<span class="kf-spoiler" onclick="event.stopPropagation(); this.classList.toggle(\'revealed\'); if(typeof playSfx===\'function\') playSfx(\'tick\', 0.3);" title="Spoiler\'ı görmek için tıkla">$1</span>');
}

/* ==========================================================================
   OBSERVER RICH TEXT FORMATTER (XSS-SAFE MARKDOWN-LITE)
   ========================================================================== */

function formatObserverText(rawText) {
  if (!rawText) return '';
  const escaped = escapeHtml(rawText).replace(/\r\n/g, '\n');
  const lines = escaped.split('\n');
  let html = '';
  let inList = false;

  const formatInline = (txt) => txt
    .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer" class="text-red-400 underline underline-offset-2 hover:text-white break-all">$1</a>')
    .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-red-950/50 border border-red-800/40 text-red-300 font-mono text-[12px]">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong class="text-white font-semibold">$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em class="text-zinc-300 italic">$1</em>');

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      if (inList) { html += '</ul>'; inList = false; }
      html += '<div class="h-2.5"></div>';
      continue;
    }
    if (/^[-•*]\s+/.test(line)) {
      if (!inList) { html += '<ul class="space-y-1.5 my-2 pl-1">'; inList = true; }
      html += `<li class="flex items-start gap-2.5 text-zinc-200 text-sm leading-relaxed"><span class="w-1.5 h-1.5 rounded-full bg-red-500 mt-2 shrink-0"></span><span>${formatInline(line.replace(/^[-•*]\s+/, ''))}</span></li>`;
      continue;
    }
    if (inList) { html += '</ul>'; inList = false; }
    if (/^#{1,2}\s+/.test(line)) {
      html += `<h4 class="font-display text-2xl text-white tracking-wider uppercase border-l-2 border-red-500 pl-2.5 mt-3 mb-1.5">${formatInline(line.replace(/^#{1,2}\s+/, ''))}</h4>`;
    } else if (/^&gt;\s?/.test(line)) {
      html += `<blockquote class="border-l-2 border-red-500/70 bg-red-950/20 px-3.5 py-2 my-2 rounded-r text-zinc-300 font-mono text-xs leading-relaxed">${formatInline(line.replace(/^&gt;\s?/, ''))}</blockquote>`;
    } else {
      html += `<p class="text-zinc-200 text-sm leading-7">${formatInline(line)}</p>`;
    }
  }
  if (inList) html += '</ul>';
  return html;
}

/* ==========================================================================
   PROFILE MUSIC URL PARSER + BUILT-IN AMBIENT PRESETS
   ========================================================================== */

function parseProfileMusicSource(rawUrl) {
  const url = String(rawUrl || '').trim();
  if (!url) return null;

  // Built-in Web Audio Ambient Synth Tracks (100% reliable everywhere including file://)
  if (url.startsWith('synth:')) {
    return { type: 'synth', preset: url.slice(6).trim().toLowerCase(), url };
  }

  // YouTube
  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?.*v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (ytMatch) return { type: 'youtube', id: ytMatch[1], url };

  // Spotify
  const spMatch = url.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist)\/([A-Za-z0-9]+)/);
  if (spMatch) return { type: 'spotify', kind: spMatch[1], id: spMatch[2], url };

  // Direct Audio (Catbox.moe, Archive.org, Dropbox raw, GitHub raw, direct MP3/OGG/WAV/M4A)
  let cleanUrl = url;
  if (cleanUrl.includes('dropbox.com')) {
    cleanUrl = cleanUrl.replace('www.dropbox.com', 'dl.dropboxusercontent.com').replace(/[?&]dl=[01]/g, '');
  }
  return { type: 'audio', url: cleanUrl };
}

/* ==========================================================================
   STUDIO WEB AUDIO API SOUND ENGINE (AUTO-UNLOCKED & BALANCED)
   ========================================================================== */

let _sfxMuted = localStorage.getItem('kadavra_sfx_muted') === '1';
let _sfxVolume = (() => {
  const v = parseInt(localStorage.getItem('kadavra_sfx_vol') || '75', 10);
  return isNaN(v) ? 75 : Math.max(0, Math.min(100, v));
})();
let _sfxNotifOnly = localStorage.getItem('kadavra_sfx_notif_only') === '1';
let _audioCtx = null;

const _SFX_NOTIF_PRESETS = new Set(['notif', 'observer', 'chest_open', 'win', 'coin', 'konami', 'wasted', 'weide', 'mission_passed', 'blood']);

window.getSfxSettings = function() {
  return { muted: _sfxMuted, volume: _sfxVolume, notifOnly: _sfxNotifOnly };
};

window.setSfxVolume = function(pct) {
  const n = Math.max(0, Math.min(100, parseInt(pct, 10) || 0));
  _sfxVolume = n;
  localStorage.setItem('kadavra_sfx_vol', String(n));
  if (n > 0 && _sfxMuted) {
    _sfxMuted = false;
    localStorage.setItem('kadavra_sfx_muted', '0');
  }
};

window.setSfxNotifOnly = function(flag) {
  _sfxNotifOnly = !!flag;
  localStorage.setItem('kadavra_sfx_notif_only', _sfxNotifOnly ? '1' : '0');
};

function _getAudioCtx() {
  if (_sfxMuted || _sfxVolume <= 0) return null;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!_audioCtx) _audioCtx = new AudioCtx();
    if (_audioCtx.state === 'suspended') _audioCtx.resume().catch(() => {});
    return _audioCtx;
  } catch (e) {
    return null;
  }
}

['pointerdown', 'keydown'].forEach(evt => {
  window.addEventListener(evt, () => {
    if (_audioCtx && _audioCtx.state === 'suspended') _audioCtx.resume().catch(() => {});
  }, { passive: true });
});

function playSfx(preset, volumeScale = 1.0) {
  if (_sfxMuted || _sfxVolume <= 0) return;
  if (_sfxNotifOnly && !_SFX_NOTIF_PRESETS.has(preset)) return;
  const ctx = _getAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const master = ctx.createGain();
  const userGain = _sfxVolume / 100;
  master.gain.setValueAtTime(Math.min(0.6, 0.42 * volumeScale * userGain), now);
  master.connect(ctx.destination);

  const tone = (freq, type, startOffset, dur, peakGain, endFreq = null) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + startOffset + dur);
    g.gain.setValueAtTime(0.0001, now + startOffset);
    g.gain.linearRampToValueAtTime(peakGain, now + startOffset + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + dur + 0.03);
  };

  const filteredNoise = (startOffset, dur, filterFreq, peakGain, filterType = 'lowpass') => {
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now + startOffset);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now + startOffset);
    g.gain.linearRampToValueAtTime(peakGain, now + startOffset + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start(now + startOffset);
  };

  const brass = (freq, startOffset, dur, peakGain, cutoff = 1650) => {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, now + startOffset);
    osc2.frequency.setValueAtTime(freq * 1.006, now + startOffset); // subtle ensemble detune
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(320, now + startOffset);
    flt.frequency.exponentialRampToValueAtTime(cutoff, now + startOffset + 0.08);
    flt.frequency.exponentialRampToValueAtTime(420, now + startOffset + dur);
    g.gain.setValueAtTime(0.0001, now + startOffset);
    g.gain.linearRampToValueAtTime(peakGain, now + startOffset + 0.04);
    g.gain.setValueAtTime(peakGain * 0.85, now + startOffset + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);
    osc1.connect(flt); osc2.connect(flt); flt.connect(g); g.connect(master);
    osc1.start(now + startOffset); osc2.start(now + startOffset);
    osc1.stop(now + startOffset + dur + 0.04); osc2.stop(now + startOffset + dur + 0.04);
  };

  const pluck = (freq, startOffset, dur, peakGain) => {
    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + startOffset);
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(freq * 4.5, now + startOffset);
    flt.frequency.exponentialRampToValueAtTime(freq * 1.2, now + startOffset + dur);
    g.gain.setValueAtTime(0.0001, now + startOffset);
    g.gain.linearRampToValueAtTime(peakGain, now + startOffset + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);
    osc.connect(flt); flt.connect(g); g.connect(master);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + dur + 0.03);
  };

  const drum = (startOffset, pitchStart = 120, pitchEnd = 38, dur = 0.42, peakGain = 0.48) => {
    tone(pitchStart, 'sine', startOffset, dur, peakGain, pitchEnd);
    filteredNoise(startOffset, 0.14, 520, peakGain * 0.45, 'lowpass');
  };

  switch (preset) {
    case 'tick':
      tone(680, 'triangle', 0, 0.04, 0.28, 280);
      break;
    case 'win':
      tone(523.25, 'sine', 0.00, 0.32, 0.35);
      tone(659.25, 'sine', 0.07, 0.38, 0.32);
      tone(783.99, 'sine', 0.14, 0.45, 0.30);
      tone(1046.5, 'triangle', 0.21, 0.60, 0.22);
      break;
    case 'lose':
      tone(196, 'triangle', 0.0, 0.28, 0.32, 130);
      tone(146.8, 'sine', 0.12, 0.45, 0.28, 92);
      break;
    case 'dice':
      for (let i = 0; i < 4; i++) {
        filteredNoise(i * 0.065, 0.04, 1400 + i * 220, 0.28, 'bandpass');
        tone(340 + i * 45, 'triangle', i * 0.065, 0.04, 0.14, 210);
      }
      break;
    case 'coin':
      tone(1318.5, 'sine', 0, 0.18, 0.25);
      tone(1975.5, 'sine', 0.06, 0.42, 0.22);
      break;
    case 'notif':
      tone(587.3, 'sine', 0, 0.22, 0.24);
      tone(880, 'sine', 0.09, 0.34, 0.22);
      break;
    case 'observer':
      tone(110, 'sine', 0, 1.1, 0.32, 72);
      tone(220.5, 'triangle', 0.05, 0.9, 0.16, 165);
      filteredNoise(0, 0.55, 650, 0.12, 'bandpass');
      break;
    case 'shot':
      filteredNoise(0, 0.35, 900, 0.55, 'lowpass');
      tone(140, 'sawtooth', 0, 0.24, 0.42, 34);
      break;
    case 'calamity':
      tone(65.4, 'sawtooth', 0, 1.9, 0.24, 52);
      tone(98.0, 'sine', 0.1, 2.0, 0.30, 82.4);
      tone(138.6, 'triangle', 0.25, 1.7, 0.15, 128);
      filteredNoise(0, 1.6, 1100, 0.14, 'bandpass');
      break;
    case 'clay':
      filteredNoise(0, 0.95, 480, 0.34, 'lowpass');
      tone(95, 'sine', 0, 0.9, 0.32, 168);
      tone(145, 'triangle', 0.28, 0.72, 0.22, 62);
      break;
    case 'uber': // TF2 Medi-Gun Charge + Heavy Stamp + Big-Band Spy Brass Stinger!
      tone(146.8, 'sawtooth', 0, 0.85, 0.12, 440);
      filteredNoise(0, 0.85, 1800, 0.10, 'bandpass');
      drum(0.92, 140, 42, 0.32, 0.42);
      brass(196.0, 0.96, 0.18, 0.20, 1900);
      brass(261.63, 1.14, 0.18, 0.22, 2100);
      brass(293.66, 1.32, 0.18, 0.24, 2200);
      brass(311.13, 1.50, 0.95, 0.26, 2500);
      brass(196.0, 1.50, 0.95, 0.22, 1400);
      brass(392.0, 1.52, 0.92, 0.18, 2800);
      break;
    case 'spin': // Tusk Act 4 Dimensional Tear + Infinite Golden Spin
      filteredNoise(0.25, 0.75, 2200, 0.26, 'bandpass');
      tone(261.6, 'sine', 0, 0.8, 0.24, 523.25);
      tone(423.3, 'triangle', 0.14, 0.95, 0.22, 846.6);
      tone(685.0, 'sine', 0.28, 1.1, 0.20, 1108.7);
      drum(0.48, 150, 36, 0.45, 0.40);
      break;
    case 'got': // Game of Thrones Ice & Fire: Medieval Cello Ostinato + Frost Crack + Dragon Roar
      filteredNoise(0, 1.2, 3400, 0.18, 'highpass'); // Arctic wind
      drum(0.75, 115, 32, 0.65, 0.50); // Ice & Fire collision boom
      filteredNoise(0.72, 1.1, 520, 0.26, 'lowpass'); // Dragonfire blast
      // Iconic minor cello motif
      brass(146.83, 0.10, 0.42, 0.22, 950);  // D3
      brass(98.00, 0.54, 0.42, 0.24, 850);   // G2
      brass(116.54, 0.98, 0.24, 0.22, 980);  // Bb2
      brass(130.81, 1.22, 0.24, 0.22, 1020); // C3
      brass(146.83, 1.48, 0.52, 0.25, 1150); // D3
      brass(98.00, 2.02, 0.52, 0.25, 920);   // G2
      brass(116.54, 2.56, 0.26, 0.22, 1050); // Bb2
      brass(130.81, 2.84, 0.26, 0.22, 1080); // C3
      brass(146.83, 3.12, 1.15, 0.26, 1300); // D3 sustained
      tone(293.66, 'triangle', 1.48, 2.4, 0.12);
      break;
    case 'godfather': // 1972 Sicilian Mandolin Waltz Motif + Warm Cello Drone
      tone(110.0, 'sine', 0, 3.8, 0.16, 109.5); // Deep A2 cello drone
      tone(164.81, 'sine', 0.4, 3.4, 0.10);     // E3 fifth
      // Iconic Sicilian minor melody (plucked mandolin timbre)
      [
        [329.63, 0.18, 0.36], // E4
        [440.00, 0.52, 0.38], // A4
        [523.25, 0.86, 0.36], // C5
        [493.88, 1.18, 0.36], // B4
        [440.00, 1.50, 0.38], // A4
        [523.25, 1.84, 0.34], // C5
        [440.00, 2.14, 0.34], // A4
        [493.88, 2.44, 0.34], // B4
        [440.00, 2.74, 0.36], // A4
        [349.23, 3.08, 0.38], // F4
        [392.00, 3.42, 0.38], // G4
        [329.63, 3.76, 0.85]  // E4 resolve
      ].forEach(([f, s, d]) => {
        pluck(f, s, d, 0.24);
        pluck(f * 2, s + 0.03, d * 0.5, 0.06); // mandolin octave shimmer
      });
      break;
    case 'requiem': // Gold Experience Requiem: Time Erase Glitch -> REVERSE REWIND -> Golden Piano/Choir!
      // Act 1: King Crimson glitch buzz
      tone(92, 'sawtooth', 0, 0.52, 0.22, 60);
      filteredNoise(0, 0.50, 950, 0.22, 'bandpass');
      // Act 2: TIME REWIND vacuum reverse sweep!
      tone(65, 'sawtooth', 0.56, 0.62, 0.26, 980);
      filteredNoise(0.56, 0.62, 3600, 0.24, 'bandpass');
      drum(1.20, 180, 34, 0.55, 0.46); // Return to Zero impact!
      // Act 3: Golden Requiem Heroic Piano & Divine Choir
      [
        [369.99, 1.28, 0.65], // F#4
        [440.00, 1.52, 0.65], // A4
        [493.88, 1.76, 0.65], // B4
        [587.33, 2.00, 0.80], // D5
        [739.99, 2.28, 1.50]  // F#5
      ].forEach(([f, s, d]) => pluck(f, s, d, 0.25));
      tone(293.66, 'sine', 1.35, 2.6, 0.16);
      tone(440.00, 'triangle', 1.50, 2.5, 0.13);
      tone(739.99, 'sine', 2.28, 1.9, 0.15);
      break;
    case 'caesar': // SPQR Roman Legion: Marching War Timpani + Imperial Brass Cornu Horns!
      drum(0.05, 110, 36, 0.40, 0.46);
      drum(0.42, 100, 34, 0.35, 0.36);
      drum(0.76, 115, 34, 0.45, 0.50);
      drum(1.12, 125, 32, 0.62, 0.54);
      // Imperial Brass Cornu Horn Fifths
      brass(146.83, 0.78, 0.36, 0.24, 1400); // D3
      brass(220.00, 0.78, 0.36, 0.18, 1800); // A3
      brass(174.61, 1.15, 0.42, 0.24, 1550); // F3
      brass(261.63, 1.15, 0.42, 0.20, 1950); // C4
      brass(196.00, 1.58, 0.45, 0.26, 1750); // G3
      brass(293.66, 1.58, 0.45, 0.22, 2100); // D4
      brass(220.00, 2.05, 1.65, 0.28, 2200); // A3 triumphant hold
      brass(329.63, 2.05, 1.65, 0.22, 2400); // E4 triumphant hold
      brass(110.00, 2.05, 1.75, 0.26, 900);  // A2 imperial bass
      break;
    case 'saber': // Star Wars Lightsaber Ignition + Hyperspace Jump
      filteredNoise(0.0, 0.38, 2400, 0.34, 'bandpass');
      tone(180, 'sawtooth', 0.0, 0.28, 0.28, 92);
      tone(98, 'sawtooth', 0.25, 1.8, 0.18, 94);
      tone(101, 'sawtooth', 0.25, 1.8, 0.16, 97);
      tone(160, 'sine', 1.15, 0.9, 0.28, 920); // Hyperspace surge
      drum(1.95, 160, 32, 0.55, 0.46);
      break;
    case 'ring': // LOTR One Ring & Eye of Sauron: Mordor Brass + Fire + Valinor Choir
      filteredNoise(0, 1.8, 620, 0.22, 'lowpass');
      brass(110.0, 0.1, 1.6, 0.26, 900);
      brass(116.54, 0.85, 1.5, 0.24, 1100); // ominous half-step tension
      brass(146.83, 1.6, 1.8, 0.26, 1500);
      tone(587.33, 'sine', 1.5, 2.1, 0.16);
      tone(880.00, 'sine', 1.7, 1.9, 0.12);
      break;
    case 'fanfare': // Imperial / Heroic Brass
      brass(196, 0.0, 0.5, 0.22, 1600);
      brass(293.66, 0.18, 0.55, 0.24, 1800);
      brass(392.0, 0.38, 1.1, 0.28, 2200);
      tone(587.33, 'sine', 0.42, 1.2, 0.22);
      break;
    case 'vault': // Heavy Hydraulic Vault 13 Door Roll + Lock Clank
      drum(0.05, 140, 42, 0.35, 0.45);
      tone(68, 'sawtooth', 0.2, 1.8, 0.28, 46);
      filteredNoise(0.25, 1.7, 420, 0.28, 'lowpass');
      drum(1.95, 160, 36, 0.45, 0.50);
      brass(220, 2.05, 0.95, 0.22, 1600);
      break;
    case 'bass808': // Hip-Hop Heavy 808 Drop + Hi-Hat Roll
      drum(0.0, 140, 34, 0.85, 0.52);
      for (let i = 0; i < 6; i++) filteredNoise(0.45 + i * 0.075, 0.05, 6500, 0.18, 'highpass');
      drum(0.95, 125, 32, 0.95, 0.54);
      drum(1.65, 135, 30, 1.1, 0.56);
      brass(146.83, 0.95, 0.65, 0.20, 1500);
      brass(174.61, 1.65, 0.85, 0.22, 1700);
      break;
    case 'nuke':
      tone(92, 'sine', 0, 1.4, 0.45, 28);
      filteredNoise(0.05, 1.3, 420, 0.34, 'lowpass');
      break;
    case 'blood':
      filteredNoise(0, 0.45, 1800, 0.24, 'bandpass');
      tone(130, 'sawtooth', 0.05, 0.85, 0.24, 48);
      break;
    case 'wasted': // GTA Wasted / Dark Souls slow heavy drop
      drum(0.0, 145, 30, 0.95, 0.56);
      tone(110, 'sawtooth', 0.05, 1.35, 0.26, 36);
      tone(82.4, 'sine', 0.2, 1.5, 0.32, 34);
      filteredNoise(0.02, 0.7, 360, 0.28, 'lowpass');
      break;
    case 'weide': // Playful Curb-style comedic tuba bounce
      brass(130.81, 0.00, 0.16, 0.26, 950);
      brass(116.54, 0.18, 0.16, 0.24, 850);
      brass(130.81, 0.36, 0.14, 0.26, 1000);
      brass(174.61, 0.54, 0.22, 0.28, 1200);
      brass(155.56, 0.80, 0.36, 0.26, 950);
      break;
    case 'konami': // Classic 8-bit retro chiptune victory arpeggio
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, idx) => {
        tone(f, 'square', idx * 0.065, 0.14, 0.16);
      });
      tone(2093.0, 'square', 0.42, 0.45, 0.18);
      break;
    case 'mission_passed': // Golden Respect synth brass chord
      brass(196.0, 0.0, 0.35, 0.24, 1500);
      brass(246.94, 0.18, 0.35, 0.24, 1650);
      brass(293.66, 0.36, 0.45, 0.26, 1850);
      brass(392.0, 0.56, 1.1, 0.30, 2200);
      tone(587.33, 'triangle', 0.56, 1.15, 0.22);
      break;
    case 'void':
      tone(146.8, 'sine', 0, 1.4, 0.28, 220);
      tone(293.6, 'triangle', 0.1, 1.3, 0.16, 196);
      tone(587.3, 'sine', 0.25, 1.1, 0.12, 440);
      break;
    case 'heisenberg': // Breaking Bad: Slide Desert Dobro Riff + Blue Crystal Shatter
      filteredNoise(0.05, 0.45, 4200, 0.24, 'highpass');
      pluck(146.83, 0.0, 0.55, 0.28);
      pluck(174.61, 0.28, 0.45, 0.26);
      pluck(220.00, 0.54, 0.55, 0.28);
      tone(207.65, 'sawtooth', 0.85, 0.75, 0.18, 220.0);
      tone(146.83, 'triangle', 0.90, 1.4, 0.24, 146.83);
      drum(1.25, 110, 38, 0.5, 0.40);
      break;
    case 'bladerunner': // Blade Runner 2049: Lush Vangelis CS-80 Brass Swell + Cyberpunk Rain
      filteredNoise(0, 2.2, 1600, 0.12, 'bandpass');
      brass(110.0, 0.0, 2.4, 0.24, 1100);
      brass(164.81, 0.25, 2.2, 0.20, 1600);
      brass(246.94, 0.60, 1.9, 0.22, 2200);
      brass(329.63, 1.15, 1.7, 0.18, 2600);
      tone(55.0, 'sine', 0.0, 2.5, 0.28);
      break;
    case 'eclipse': // Berserk: Heavy Metallic Dragonslayer CLANG + Blood Eclipse Abyssal Choir
      filteredNoise(0.08, 0.55, 2800, 0.36, 'bandpass');
      tone(520, 'sawtooth', 0.08, 0.55, 0.24, 185);
      tone(742, 'square', 0.08, 0.38, 0.14, 310);
      drum(0.10, 150, 28, 0.72, 0.55);
      brass(82.41, 0.55, 2.5, 0.26, 780);
      brass(123.47, 0.70, 2.3, 0.20, 950);
      brass(130.81, 1.10, 2.0, 0.22, 1150);
      break;
    case 'projector': // 35mm Underground Cinema Projector Shutter Clicks + Sub-Bass Thump
      for (let i = 0; i < 6; i++) {
        filteredNoise(i * 0.11, 0.03, 2400, 0.22, 'bandpass');
        tone(420 + i * 25, 'triangle', i * 0.11, 0.025, 0.10, 180);
      }
      drum(0.72, 115, 34, 0.55, 0.44);
      tone(220, 'sine', 0.75, 0.9, 0.12, 110);
      break;
    case 'chest_open': // Vault Chest Unlock Burst + Sparkling Loot Chimes
      drum(0.0, 145, 36, 0.45, 0.48);
      filteredNoise(0.02, 0.4, 2800, 0.24, 'highpass');
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
        tone(f, 'sine', 0.08 + idx * 0.065, 0.55, 0.24);
      });
      break;
    case 'click_chamber': // Crisp Metallic Revolver Dry-Fire Click
      filteredNoise(0, 0.045, 3600, 0.34, 'bandpass');
      tone(1450, 'square', 0, 0.03, 0.18, 420);
      break;
    case 'mfdoom': // MF DOOM: Dusty Boom-Bap Vinyl Chop + Supervillain Brass Horn!
      filteredNoise(0, 0.08, 4500, 0.14, 'highpass');
      drum(0.0, 118, 36, 0.38, 0.48);
      filteredNoise(0.32, 0.14, 1800, 0.30, 'bandpass'); // Dusty snare
      drum(0.64, 118, 36, 0.38, 0.48);
      drum(0.84, 112, 34, 0.35, 0.42);
      filteredNoise(1.04, 0.16, 1750, 0.32, 'bandpass'); // Snare 2
      brass(146.83, 0.06, 0.42, 0.22, 1300); // Villain horn stab 1
      brass(174.61, 0.42, 0.38, 0.22, 1450); // Villain horn stab 2
      brass(207.65, 0.80, 0.55, 0.24, 1650); // Minor villain swell
      brass(196.00, 1.38, 1.15, 0.26, 1800);
      break;
    case 'akira': // Akira: Screaming Neo-Tokyo Bike Tire Skid + Taiko & Synth Burst!
      tone(680, 'sawtooth', 0, 0.72, 0.18, 190); // Bike screech down-sweep
      filteredNoise(0, 0.75, 2900, 0.26, 'bandpass'); // Tire skid friction
      drum(0.74, 160, 32, 0.55, 0.52); // Taiko slam
      drum(1.04, 140, 34, 0.45, 0.44);
      tone(293.66, 'triangle', 0.76, 1.3, 0.22);
      tone(440.00, 'sine', 0.90, 1.4, 0.20);
      break;
    case 'sandevistan': // Cyberpunk: Time-Dilation Power-Up + Neon Synth Drop!
      tone(90, 'sawtooth', 0, 0.65, 0.22, 1120); // Neural spine pitch-up
      filteredNoise(0.55, 0.45, 3800, 0.22, 'highpass');
      drum(0.70, 180, 30, 0.65, 0.54);
      brass(110.0, 0.72, 1.8, 0.24, 2400);
      tone(55.0, 'sine', 0.72, 2.0, 0.30);
      break;
    case 'top1': // #1 THE ONE-EYED KING: Glass Shatter + Dark Sovereign Choir!
      filteredNoise(0, 0.42, 4800, 0.32, 'highpass');
      drum(0.08, 155, 28, 0.7, 0.55);
      brass(98.0, 0.25, 2.4, 0.26, 1200);
      brass(146.83, 0.45, 2.2, 0.24, 1600);
      brass(233.08, 0.85, 2.0, 0.22, 2100);
      tone(587.33, 'sine', 1.0, 1.9, 0.18);
      break;
    case 'top2': // #2 THE HONORABLE ONE: Celestial Convergence + Hollow Purple Boom!
      tone(220, 'sine', 0, 0.85, 0.22, 440);
      tone(329.63, 'sine', 0, 0.85, 0.22, 659.25);
      drum(0.88, 170, 26, 0.75, 0.54);
      tone(523.25, 'triangle', 0.92, 1.8, 0.22);
      tone(783.99, 'sine', 1.02, 1.9, 0.18);
      tone(1046.5, 'sine', 1.15, 1.8, 0.16);
      break;
    case 'top3': // #3 PRINCE OF DARKNESS: Gothic Cathedral Bell Toll + Abyssal Brass!
      tone(196.0, 'sine', 0, 2.2, 0.30, 195.0);
      tone(392.0, 'triangle', 0, 1.6, 0.18);
      tone(587.3, 'sine', 0, 1.1, 0.12);
      drum(0.65, 115, 30, 0.65, 0.50);
      brass(98.0, 0.70, 2.2, 0.26, 950);
      brass(116.54, 1.15, 1.9, 0.22, 1150);
      break;
    case 'hotline': // Hotline Miami 1989: VHS Tracking Static + Driving Outrun Synthwave Bass + Gated Snare!
      filteredNoise(0, 0.22, 3200, 0.18, 'bandpass');
      [0, 0.24, 0.48, 0.72, 0.96, 1.20, 1.44].forEach((tOff, idx) => {
        const notes = [110, 110, 130.81, 146.83, 110, 164.81, 146.83];
        tone(notes[idx % notes.length], 'sawtooth', tOff, 0.22, 0.24);
        if (idx % 2 === 0) drum(tOff, 130, 38, 0.25, 0.44);
        else filteredNoise(tOff, 0.16, 2100, 0.28, 'bandpass');
      });
      brass(220.0, 0.96, 0.95, 0.22, 2400);
      brass(329.63, 1.18, 0.95, 0.18, 2800);
      break;
    case 'nerv': // Evangelion NERV Alert: Twin Pattern-Blue Alarm Klaxon + A.T. Field Sub-Impact!
      [0.0, 0.48, 0.96].forEach(tOff => {
        tone(880, 'sawtooth', tOff, 0.22, 0.22, 620);
        tone(620, 'square', tOff + 0.18, 0.20, 0.14, 880);
      });
      drum(1.38, 160, 28, 0.78, 0.56);
      brass(110.0, 1.42, 1.8, 0.26, 1750);
      brass(164.81, 1.56, 1.65, 0.22, 2200);
      break;
    case 'bloodborne': // Bloodborne: Gothic Yharnam Cathedral Bell + Abyssal Choir Brass!
      tone(164.81, 'sine', 0, 2.4, 0.30, 163.5);
      tone(329.63, 'triangle', 0, 1.7, 0.18);
      drum(0.35, 130, 28, 0.72, 0.52);
      brass(82.41, 0.42, 2.3, 0.26, 980);
      brass(123.47, 0.78, 2.0, 0.22, 1320);
      brass(130.81, 1.25, 1.8, 0.24, 1550);
      break;
    case 'zawarudo': // JoJo ZA WARUDO: Iconic Time-Stop Bass Drop Sweep + Tick Freeze!
      tone(520, 'sawtooth', 0, 0.85, 0.30, 28);
      tone(260, 'square', 0.04, 0.85, 0.18, 24);
      filteredNoise(0.05, 0.75, 1600, 0.28, 'lowpass');
      drum(0.86, 170, 24, 0.95, 0.58);
      [1.25, 1.55, 1.88].forEach(tOff => tone(1200, 'triangle', tOff, 0.04, 0.16, 480));
      break;
    case 'spiderverse': // Spider-Verse: Multiverse Glitch Scratch + Boom-Bap Drop!
      filteredNoise(0, 0.16, 4200, 0.28, 'bandpass');
      tone(740, 'sawtooth', 0.08, 0.14, 0.20, 180);
      tone(220, 'sawtooth', 0.26, 0.16, 0.22, 820);
      drum(0.45, 145, 34, 0.52, 0.54);
      drum(0.95, 135, 32, 0.55, 0.50);
      brass(196.0, 0.48, 0.55, 0.22, 2200);
      brass(293.66, 0.98, 1.15, 0.24, 2600);
      break;
    case 'silenthill': // Silent Hill: Haunting Descending Air-Raid Siren + Rusty Clang!
      tone(660, 'sawtooth', 0.0, 1.9, 0.22, 240);
      tone(664, 'triangle', 0.0, 1.9, 0.16, 238);
      filteredNoise(0.3, 1.5, 920, 0.20, 'bandpass');
      drum(1.25, 190, 32, 0.65, 0.52);
      break;
    case 'dune': // Dune: Shai-Hulud Seismic Rumble + Mystical Desert Choir Drone!
      tone(58, 'sawtooth', 0, 2.2, 0.32, 34);
      filteredNoise(0, 1.9, 460, 0.28, 'lowpass');
      drum(0.35, 110, 26, 0.95, 0.55);
      brass(146.83, 0.5, 2.2, 0.24, 1150);
      tone(293.66, 'sine', 0.9, 1.9, 0.18, 311.13);
      break;
    case 'samurai': // Samurai: Razor Katana Unsheathe + Iaido Slash + War Taiko!
      filteredNoise(0.05, 0.35, 5400, 0.32, 'highpass');
      tone(1980, 'sine', 0.05, 0.32, 0.18, 920);
      filteredNoise(0.55, 0.28, 2200, 0.34, 'bandpass');
      drum(0.75, 145, 34, 0.65, 0.55);
      drum(1.15, 130, 32, 0.60, 0.46);
      break;
    case 'cosmic': // Interstellar: Monumental Church Pipe Organ Chord Swell!
      [65.41, 130.81, 196.0, 246.94, 329.63].forEach((f, idx) => {
        brass(f, 0.08 + idx * 0.12, 2.6, 0.16, 1800);
        tone(f * 2, 'sine', 0.18 + idx * 0.12, 2.4, 0.10);
      });
      drum(0.95, 95, 24, 0.95, 0.48);
      break;
    case 'mgs': // Metal Gear Solid: Iconic [ ! ] Alert Chime + Codec Ring!
      tone(1567.98, 'square', 0.0, 0.14, 0.26);
      tone(2093.0, 'sawtooth', 0.04, 0.32, 0.24, 1396.9);
      drum(0.06, 160, 42, 0.35, 0.48);
      [0.75, 1.05, 1.35].forEach(tOff => {
        tone(987.77, 'sine', tOff, 0.14, 0.20);
        tone(1318.51, 'sine', tOff + 0.06, 0.14, 0.18);
      });
      break;
    default:
      tone(520, 'sine', 0, 0.15, 0.18);
  }
}

function toggleSfxMute() {
  _sfxMuted = !_sfxMuted;
  localStorage.setItem('kadavra_sfx_muted', _sfxMuted ? '1' : '0');
  showToast(_sfxMuted ? 'SİSTEM SESLERİ KAPATILDI' : 'SİSTEM SESLERİ AÇILDI');
  return _sfxMuted;
}

/* ==========================================================================
   TOAST & FLOATING KARMA FEEDBACK
   ========================================================================== */

let _toastTimer = null;
function showToast(msg, long = false) {
  const t = document.getElementById('toast');
  const m = document.getElementById('toast-msg');
  if (!t || !m) return;
  m.textContent = msg;
  t.classList.add('show');
  if (_toastTimer) clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => t.classList.remove('show'), long ? 3800 : 2400);
}

function showMojaveFloatingKarma(amount, targetId = 'mojave-karma-display') {
  const display = document.getElementById(targetId);
  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;
  if (display) {
    const rect = display.getBoundingClientRect();
    if (rect.width > 0 && rect.top > 0) {
      x = rect.left + rect.width / 2;
      y = rect.top;
    }
  }
  const el = document.createElement('div');
  const isWin = amount >= 0;
  el.className = 'mojave-float-text';
  el.textContent = isWin ? `+${amount.toLocaleString('tr-TR')}` : `${amount.toLocaleString('tr-TR')}`;
  el.style.color = isWin ? '#4ade80' : '#f87171';
  el.style.textShadow = isWin
    ? '0 0 18px rgba(74, 222, 128, 0.8), 0 2px 6px rgba(0, 0, 0, 0.9)'
    : '0 0 18px rgba(248, 113, 113, 0.8), 0 2px 6px rgba(0, 0, 0, 0.9)';
  el.style.fontSize = '2.4rem';
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1450);
}

/* ==========================================================================
   GLOBAL 60FPS CELEBRATION PARTICLE BURST ENGINE (CHEST / DAILY / CASINO / BUY)
   ========================================================================== */

function spawnConfettiBurst(originX, originY, colors = ['#facc15', '#4ade80', '#ffffff', '#f97316'], count = 65) {
  const cx = typeof originX === 'number' ? originX : window.innerWidth / 2;
  const cy = typeof originY === 'number' ? originY : window.innerHeight / 2;
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:12000;';
  document.body.appendChild(canvas);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth, h = window.innerHeight;
  canvas.width = w * dpr; canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const particles = Array.from({ length: count }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 3.2 + Math.random() * 11.5;
    return {
      x: cx, y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (2.8 + Math.random() * 4.5),
      size: 3.5 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.24,
      color: colors[Math.floor(Math.random() * colors.length)],
      shape: Math.random() > 0.45 ? 'rect' : 'coin',
      alpha: 1,
      decay: 0.011 + Math.random() * 0.012
    };
  });

  const tick = () => {
    ctx.clearRect(0, 0, w, h);
    let alive = 0;
    for (const p of particles) {
      if (p.alpha <= 0) continue;
      alive++;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.vx *= 0.985;
      p.rot += p.vr;
      p.alpha -= p.decay;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'coin') {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.72, p.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
      }
      ctx.restore();
    }
    if (alive > 0) requestAnimationFrame(tick);
    else canvas.remove();
  };
  tick();
}

/* ==========================================================================
   SHARED FIREBASE ACTIONS
   ========================================================================== */

function logKarmaEvent(type, amount, detail, targetUserOverride = null) {
  const user = targetUserOverride || getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);
  const iconMap = { izleme: '🎬', yorum: '💬', suku: '👍', admin: '👑', kasa: '🎁', market: '🛒', 'görev': '⚡' };
  database.ref(`kullanicilar/${safeNick}/karmaHistory`).push({
    type, icon: iconMap[type] || '⚡', amount, detail, timestamp: Date.now()
  });
}

function sendNotification(targetNick, type, message) {
  const myUser = getCurrentUser();
  if (!myUser || !targetNick || myUser.toLowerCase() === targetNick.toLowerCase()) return;
  const targetSafeNick = toSafeNick(targetNick);
  let icon = '🔔';
  if (type === 'follow') icon = '👤';
  if (type === 'like') icon = '👍';
  if (type === 'wall') icon = '✍️';
  database.ref(`kullanicilar/${targetSafeNick}/notifications`).push({
    message, icon, timestamp: Date.now(), read: false
  });
}

function progressTask(taskId, amount = 1) {
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);
  database.ref(`kullanicilar/${safeNick}`).once('value').then(snap => {
    const data = snap.val();
    if (!data || !data.dailyData || !Array.isArray(data.dailyData.tasks)) return;
    const tasks = data.dailyData.tasks;
    tasks.forEach((t, index) => {
      if (t && t.id === taskId && !t.done) {
        const target = (taskId === 't2' || taskId === 't4') ? 3 : 1;
        const current = (t.progress || 0) + amount;
        t.progress = current;
        if (current >= target) {
          t.done = true; t.progress = target;
          const updates = { [`dailyData/tasks/${index}`]: t };
          if (!data.infiniteKarma) updates.karma = (data.karma || 0) + t.karma;
          database.ref(`kullanicilar/${safeNick}`).update(updates);
          logKarmaEvent('görev', t.karma, `Görev Tamamlandı: ${t.desc}`);
          playSfx('win');
          spawnConfettiBurst(window.innerWidth / 2, window.innerHeight * 0.28, ['#facc15', '#38bdf8', '#4ade80', '#ffffff'], 42);
          showToast(`GÖREV TAMAMLANDI: +${t.karma} KARMA`, true);
        } else {
          database.ref(`kullanicilar/${safeNick}/dailyData/tasks/${index}`).set(t);
        }
      }
    });
  });
}

/* ==========================================================================
   RANKS, FACTIONS & 1M CAPSTONE ELIGIBILITY CHECK
   ========================================================================== */

const Ranks = {
  sw: { 0: 'Youngling', 500: 'Padawan', 1000: 'Jedi Şövalyesi', 5000: 'Jedi Ustası', 25000: 'Jedi Konseyi', 100000: 'Sith Lordu', 250000: 'Darth', 500000: 'Gücün Dengeleyicisi', 1000000: 'Gücün Ta Kendisi' },
  fo: { 0: 'Vault Dweller', 500: 'Wastelander', 1000: 'Brotherhood Şövalyesi', 5000: 'NCR Ranger', 25000: 'Çorak Efsanesi', 100000: 'Enclave Subayı', 250000: 'Brotherhood Paladin', 500000: 'Wasteland Warlord', 1000000: 'Overseer' },
  rap: { 0: 'Sokak Çocuğu', 500: 'Çaylak MC', 1000: 'Battle Rapçi', 5000: 'Underground Kralı', 25000: 'Rap God', 100000: 'Label Patronu', 250000: 'Altın Plak Sahibi', 500000: 'Hip-Hop Efsanesi', 1000000: 'Kültürün Sesi' },
  lotr: { 0: 'Shire Sakini', 500: 'Gondor Eri', 1000: 'Rohan Süvarisi', 5000: 'Kolcu', 25000: 'Elf Beyi', 100000: 'Yüzük Kardeşi', 250000: 'İstari', 500000: 'Sauron', 1000000: 'Eru Illuvatar' },
  got: { 0: 'Kuzeyli', 500: 'Yeminli Kılıç', 1000: 'Gece Nöbetçisi', 5000: 'Hanedan Şövalyesi', 25000: 'Yedi Krallık Lordu', 100000: 'Kralın Eli', 250000: 'Ejderha Süvarisi', 500000: 'Akgezen', 1000000: "Kuzey'in Kralı" },
  mafia: { 0: 'Sokak Faresi', 500: 'Tetikçi', 1000: 'Tahsildar', 5000: 'Capo', 25000: 'Consigliere', 100000: 'Underboss', 250000: 'Don', 500000: 'Capo dei capi', 1000000: 'Yeraltı Baronu' },
  jojo: { 0: 'Sıradan Biri', 500: 'Hamon Çaylağı', 1000: 'Stand Kullanıcısı', 5000: 'Stand Ustası', 25000: 'Ok Taşıyıcısı', 100000: 'Requiem Sahibi', 250000: 'Zaman Bükücü', 500000: 'Evren Sıfırlayıcı', 1000000: 'Wonder of U' },
  lejyon: { 0: 'Tiro (Acemi)', 500: 'Lejyoner', 1000: 'Optio', 5000: 'Centurion', 25000: 'Primus Pilus', 100000: 'Tribunus Laticlavius', 250000: 'Praefectus Castrorum', 500000: 'Legatus', 1000000: 'Caesar' },
  dune: { 0: 'Çöl Göçebesi', 500: 'Su Taşıyıcısı', 1000: 'Fedaykin', 5000: 'Fremen Savaşçısı', 25000: 'Sietch Naibi', 100000: 'Bene Gesserit', 250000: 'Mentat', 500000: "Muad'Dib", 1000000: 'Kwisatz Haderach' },
  samurai: { 0: 'Köylü', 500: 'Ashigaru', 1000: 'Çırak Ronin', 5000: 'Gezgin Kılıç', 25000: 'Dojo Ustası', 100000: 'Hatamoto', 250000: 'Kensei', 500000: "Shogun'un Gölgesi", 1000000: 'Musashi' },
  cosmic: { 0: 'Yıldız Gözlemcisi', 500: 'Kozmonot', 1000: 'Olay Ufku Yolcusu', 5000: 'Monolit Kaşifi', 25000: "R'lyeh Rahibi", 100000: 'Zaman Yolcusu', 250000: 'Yıldız Mimarı', 500000: 'Kadim Varlık', 1000000: 'Gargantua' },
  metalgear: { 0: 'Acemi Ajan', 500: 'Saha Gözcüsü', 1000: 'FOXHOUND Adayı', 5000: 'Sabotajcı', 25000: 'Hayalet Operatör', 100000: 'Solid', 250000: 'Venom', 500000: 'Naked Snake', 1000000: 'Big Boss' },
  none: { 0: 'Çaylak', 500: 'Müdavim', 1000: 'Sinefil', 5000: 'Kült İzleyici', 25000: 'Yeraltı Baronu', 100000: 'Sinema İlahı', 250000: 'Vizyoner', 500000: 'Başyapıt', 1000000: 'Kadavraflix Efsanesi' }
};

function getRawFactionRank(karma, yol) {
  const key = (yol && Ranks[yol]) ? yol : 'none';
  let rank = Ranks[key][0];
  const thresholds = [500, 1000, 5000, 25000, 100000, 250000, 500000, 1000000];
  for (const t of thresholds) {
    if ((karma || 0) >= t) rank = Ranks[key][t];
  }
  return rank;
}

function calculateFinalRank(data, targetNick) {
  const karma = data.karma || 0;
  const rawFactionRank = getRawFactionRank(karma, data.yol);
  const pref = data['rütbeTercihi'] || 'auto';
  const isAdm = isAdminUser(targetNick);

  if (pref === 'faction') return rawFactionRank;
  if (pref === 'market' && data.ozelRol) return data.ozelRol.toUpperCase();
  if (pref === 'adminCustom' && data.adminRol) return data.adminRol.toUpperCase();
  if (pref === 'admin' && isAdm) return 'LEJYON BARONU';

  if (data.adminRol) return data.adminRol.toUpperCase();
  if (isAdm) return 'LEJYON BARONU';
  if (data.ozelRol) return data.ozelRol.toUpperCase();
  if (data.infiniteKarma) return '∞ YERALTI İLAHI';
  return rawFactionRank;
}

function isCapstoneUnlocked(item, userData) {
  if (!item || !item.exclusiveFaction) return false;
  if (!userData) return false;
  const hasMaxKarma = !!userData.infiniteKarma || (Number(userData.karma) || 0) >= 1000000;
  return userData.yol === item.exclusiveFaction && hasMaxKarma;
}

function getNextRankProgress(karma, yol, isInfinite = false) {
  const key = (yol && Ranks[yol]) ? yol : 'none';
  const thresholds = [0, 500, 1000, 5000, 25000, 100000, 250000, 500000, 1000000];
  const val = Number(karma) || 0;
  if (isInfinite || val >= 1000000) {
    return {
      currentRank: Ranks[key][1000000],
      nextRank: null,
      nextThreshold: 1000000,
      pct: 100,
      remaining: 0,
      isMax: true
    };
  }
  let curIdx = 0;
  for (let i = 0; i < thresholds.length; i++) {
    if (val >= thresholds[i]) curIdx = i;
  }
  const prevThr = thresholds[curIdx];
  const nextThr = thresholds[curIdx + 1] || 1000000;
  const pct = Math.max(0, Math.min(100, Math.round(((val - prevThr) / Math.max(1, nextThr - prevThr)) * 100)));
  return {
    currentRank: Ranks[key][prevThr],
    nextRank: Ranks[key][nextThr],
    nextThreshold: nextThr,
    pct,
    remaining: Math.max(0, nextThr - val),
    isMax: false
  };
}

/* ==========================================================================
   BESPOKE ICONIC VECTOR ARTWORK HELPERS (VALVE TF2, ETC.)
   ========================================================================== */


// Authentic Valve TF2 4-Wedge Emblem drawn on HTML5 Canvas
function drawTf2EmblemCanvas(ctx, cx, cy, R, rotRad, fillStyle) {
  const innerR = R * 0.36;
  const gapAngle = 0.145;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotRad + 0.244);
  ctx.fillStyle = fillStyle;
  for (let i = 0; i < 4; i++) {
    const a0 = i * (Math.PI / 2) + gapAngle;
    const a1 = (i + 1) * (Math.PI / 2) - gapAngle;
    ctx.beginPath();
    ctx.arc(0, 0, R, a0, a1);
    ctx.arc(0, 0, innerR, a1, a0, true);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/* ==========================================================================
   36/36 UNIFIED CINEMATIC THEME BACKDROP REGISTRY (BESPOKE ART + VERIFIED TMDB)
   ========================================================================== */

const _T1280 = 'https://image.tmdb.org/t/p/w1280';

const KF_THEME_ART_MAP = {
  // 7 Bespoke Nano Banana Textures (assets/art/)
  'courier-6':             { img: 'assets/art/theme-courier-6.jpg',       opacity: 0.44, filter: 'contrast(1.08) saturate(0.95)', accent: '#22c55e', label: 'COURIER 6' },
  'fringe-observer':       { img: 'assets/art/theme-fringe-observer.jpg', opacity: 0.42, filter: 'contrast(1.08) saturate(0.82)', accent: '#38bdf8', label: 'OBSERVER' },
  'got-winter':            { img: 'assets/art/theme-got-winter.jpg',      opacity: 0.44, filter: 'contrast(1.06) saturate(0.88)', accent: '#38bdf8', label: 'THE NORTH' },
  'butcher-locker':        { img: 'assets/art/theme-butcher-locker.jpg',  opacity: 0.44, filter: 'contrast(1.12) saturate(0.95)', accent: '#dc2626', label: 'SLAUGHTERHOUSE' },
  'gyro-sbr':              { img: 'assets/art/theme-gyro-sbr.jpg',        opacity: 0.42, filter: 'contrast(1.06) saturate(0.96)', accent: '#10b981', label: 'GOLDEN SPIN' },
  'gotham-noir':           { img: 'assets/art/theme-gotham-noir.jpg',     opacity: 0.42, filter: 'contrast(1.12) saturate(0.75)', accent: '#eab308', label: 'ARKHAM NOIR' },
  'tf2-mannco':            { img: 'assets/art/theme-tf2-mannco.jpg',      opacity: 0.42, filter: 'contrast(1.08) saturate(0.92)', accent: '#ea580c', label: 'MANN CO.' },

  // 13 Kara Borsa Cinema/Anime/Game Themes (Verified TMDB w1280 Stills + Color Grade)
  'breaking-bad-lab':      { img: _T1280 + '/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg', opacity: 0.34, filter: 'contrast(1.15) saturate(0.78) hue-rotate(-14deg) brightness(0.72)', accent: '#38bdf8', label: 'HEISENBERG' },
  'blade-runner-2049':     { img: _T1280 + '/gNdLJU9TxrpGx4dkZidjys3fyy0.jpg', opacity: 0.36, filter: 'contrast(1.14) saturate(1.12) brightness(0.74)', accent: '#f43f5e', label: 'LA 2049' },
  'cyberpunk-edgerunners': { img: _T1280 + '/bknKZO7DWVYKeByuJMnGI46PFZg.jpg', opacity: 0.34, filter: 'contrast(1.18) saturate(1.18) brightness(0.70)', accent: '#facc15', label: 'NIGHT CITY' },
  'mf-doom-villain':       { img: _T1280 + '/8r9RoGfwGmn1pn0G3sbvHHemSWF.jpg', opacity: 0.32, filter: 'contrast(1.22) saturate(0.28) brightness(0.68)', accent: '#4ade80', label: 'MADVILLAINY' },
  'akira-neo-tokyo':       { img: _T1280 + '/fK40VGYIm7hmKrLJ26fgPQU0qRG.jpg', opacity: 0.34, filter: 'contrast(1.16) saturate(1.08) brightness(0.70)', accent: '#ef4444', label: 'NEO-TOKYO 2019' },
  'berserk-eclipse':       { img: _T1280 + '/mrVUkTJHY8MeZRvBDxxmnAhRcxa.jpg', opacity: 0.36, filter: 'contrast(1.22) saturate(1.15) brightness(0.68)', accent: '#dc2626', label: 'THE ECLIPSE' },
  'hotline-miami':         { img: _T1280 + '/1MH5dmUWHlIPvrlHdjoF7sYA2RC.jpg', opacity: 0.34, filter: 'contrast(1.18) saturate(1.25) brightness(0.72)', accent: '#ec4899', label: 'MIAMI 1989' },
  'drive-scorpion':        { img: _T1280 + '/hoyAALgfmjMEK7O1wZ4r8wT91RP.jpg', opacity: 0.36, filter: 'contrast(1.16) saturate(1.12) brightness(0.72)', accent: '#f472b6', label: 'NIGHTCALL LA' },
  'black-lodge':           { img: _T1280 + '/j5w04XEuFv85N3RIovXBJIHxjSb.jpg', opacity: 0.34, filter: 'contrast(1.22) saturate(0.92) sepia(0.22) hue-rotate(-22deg) brightness(0.66)', accent: '#dc2626', label: 'BLACK LODGE' },
  'bloodborne-yharnam':    { img: _T1280 + '/2gAStVyyv9C3BSEKhP0a1aM3Qy9.jpg', opacity: 0.36, filter: 'contrast(1.22) saturate(0.72) sepia(0.18) hue-rotate(-26deg) brightness(0.68)', accent: '#f43f5e', label: 'YHARNAM' },
  'silent-hill-fog':       { img: _T1280 + '/xQKUQC0e32rkbeiwz4UARJMx2Di.jpg', opacity: 0.36, filter: 'contrast(1.12) saturate(0.45) sepia(0.28) brightness(0.68)', accent: '#ea580c', label: 'OTHERWORLD' },
  'matrix-zion':           { img: _T1280 + '/tlm8UkiQsitc8rSuIAscQDCnP8d.jpg', opacity: 0.34, filter: 'contrast(1.18) saturate(0.88) hue-rotate(42deg) brightness(0.66)', accent: '#22c55e', label: 'THE MATRIX' },
  'spider-verse':          { img: _T1280 + '/kVd3a9YeLGkoeR50jGEXM6EqseS.jpg', opacity: 0.34, filter: 'contrast(1.16) saturate(1.18) brightness(0.70)', accent: '#38bdf8', label: 'EARTH-1610' },

  // 12 Faction 1M Capstone Exclusive Themes
  'cap-sw-theme':          { img: _T1280 + '/k9pshruhCpJAdH9RaGJO6jaWQ4X.jpg', opacity: 0.36, filter: 'contrast(1.16) saturate(0.95) brightness(0.70)', accent: '#38bdf8', label: 'MORTIS' },
  'cap-fo-theme':          { img: _T1280 + '/coaPCIqQBPUZsOnJcWZxhaORcDT.jpg', opacity: 0.36, filter: 'contrast(1.14) saturate(0.92) brightness(0.72)', accent: '#eab308', label: 'VAULT-TEC' },
  'cap-rap-theme':         { img: _T1280 + '/jNG7pl0DkN1nzxnbZj4MCGf2VEG.jpg', opacity: 0.34, filter: 'contrast(1.18) saturate(0.65) sepia(0.25) brightness(0.68)', accent: '#facc15', label: 'GOLD RECORD' },
  'cap-lotr-theme':        { img: _T1280 + '/ctiw6FZK4N36LmkjSklWEbuvlq9.jpg', opacity: 0.36, filter: 'contrast(1.18) saturate(1.05) brightness(0.70)', accent: '#f59e0b', label: 'VALINOR // MORDOR' },
  'cap-got-theme':         { img: _T1280 + '/zZqpAXxVSBtxV9qPBcscfXBcL2w.jpg', opacity: 0.36, filter: 'contrast(1.14) saturate(0.88) brightness(0.70)', accent: '#38bdf8', label: 'IRON THRONE' },
  'cap-mafia-theme':       { img: _T1280 + '/tSPT36ZKlP2WVHJLM4cQPLSzv3b.jpg', opacity: 0.36, filter: 'contrast(1.18) saturate(0.65) sepia(0.28) brightness(0.68)', accent: '#dc2626', label: 'CASA NOSTRA' },
  'cap-jojo-theme':        { img: _T1280 + '/l2gc2dPRUPe3bAfYCRTjc6uAMmB.jpg', opacity: 0.34, filter: 'contrast(1.16) saturate(1.12) brightness(0.70)', accent: '#d4b06a', label: 'REQUIEM' },
  'cap-lejyon-theme':      { img: _T1280 + '/hND7xAaxxBgaIspp9iMsaEXOSTz.jpg', opacity: 0.36, filter: 'contrast(1.16) saturate(0.88) sepia(0.22) brightness(0.70)', accent: '#eab308', label: 'SPQR FORUM' },
  'cap-dune-theme':        { img: _T1280 + '/24Ov8wnusgnzXwjV1eDm0Lzo5da.jpg', opacity: 0.38, filter: 'contrast(1.14) saturate(1.06) brightness(0.74)', accent: '#38bdf8', label: 'ARRAKIS' },
  'cap-samurai-theme':     { img: _T1280 + '/bwSmgmd90hCWwqOKQYTEraeOZhJ.jpg', opacity: 0.36, filter: 'contrast(1.18) saturate(0.72) brightness(0.70)', accent: '#f43f5e', label: 'TSUSHIMA' },
  'cap-cosmic-theme':      { img: _T1280 + '/8sNiAPPYU14PUepFNeSNGUTiHW.jpg', opacity: 0.38, filter: 'contrast(1.18) saturate(0.95) brightness(0.74)', accent: '#818cf8', label: 'GARGANTUA' },
  'cap-mgs-theme':         { img: _T1280 + '/49fzLedFVKgGgFChLMuulDJBY1c.jpg', opacity: 0.34, filter: 'contrast(1.18) saturate(0.68) hue-rotate(115deg) brightness(0.66)', accent: '#2dd4bf', label: 'OUTER HEAVEN' },

  // Platinum Achievement Theme + Top 3 Leaderboard Baron Themes
  'theme-ach-platinum':    { img: _T1280 + '/w5IDXtifKntw0ajv2co7jFlTQDM.jpg', opacity: 0.36, filter: 'contrast(1.16) saturate(0.85) brightness(0.74)', accent: '#e2e8f0', label: 'PLATINUM' },
  'top1-king-theme':       { img: _T1280 + '/jnwRlthXIgJB75Mt9GEl93Dczki.jpg', opacity: 0.36, filter: 'contrast(1.22) saturate(0.95) hue-rotate(-8deg) brightness(0.68)', accent: '#f43f5e', label: '#1 ONE-EYED KING' },
  'top2-honorable-theme':  { img: _T1280 + '/qpin8cASXEVtwhzNsprHYFiOAGk.jpg', opacity: 0.36, filter: 'contrast(1.16) saturate(1.06) brightness(0.72)', accent: '#c084fc', label: '#2 HONORABLE ONE' },
  'top3-prince-theme':     { img: _T1280 + '/fGuhbAlDpvmNuC0vkz1vsIzYwsq.jpg', opacity: 0.36, filter: 'contrast(1.22) saturate(0.85) brightness(0.68)', accent: '#a855f7', label: '#3 PRINCE OF DARKNESS' }
};

window.getThemeArt = function(themeId) {
  return KF_THEME_ART_MAP[themeId] || null;
};

window.getThemeArtUrl = function(themeId) {
  const m = KF_THEME_ART_MAP[themeId];
  return m ? m.img : '';
};

/* ==========================================================================
   ZERO-SVG LUXURY COLLECTOR AVATAR FRAME ENGINE (METALLIC FOIL + ENGRAVED PLATE)
   Replaces all 60 hand-drawn cartoon SVGs with crisp luxury metallic rims,
   animated conic foil glint, corner filigree brackets, and micro-engraved plates.
   ========================================================================== */

function renderLuxuryFrame(cfg) {
  const c1 = cfg.primary || '#d4b06a';
  const c2 = cfg.secondary || '#f4f4f5';
  const bg = cfg.bg || '#09090b';
  const label = escapeHtml(cfg.label || 'KADAVRAFLIX');
  const tag = cfg.tag ? escapeHtml(cfg.tag) : '';
  const tier = cfg.tier || 'standard';
  const isPrestige = tier === 'baron' || tier === 'capstone' || tier === 'milestone';
  return `
    <div class="kf-lux-frame kf-lux-${tier}" style="--lux-c1:${c1};--lux-c2:${c2};--lux-bg:${bg};">
      <div class="kf-lux-foil"></div>
      <span class="kf-lux-corner tl"></span>
      <span class="kf-lux-corner tr"></span>
      <span class="kf-lux-corner bl"></span>
      <span class="kf-lux-corner br"></span>
      ${tag ? `<div class="kf-lux-top-tag">${tag}</div>` : ''}
      <div class="kf-lux-plate ${isPrestige ? 'is-prestige' : ''}">
        <span class="kf-lux-dot"></span>
        <span>${label}</span>
        <span class="kf-lux-dot"></span>
      </div>
    </div>`;
}
window.renderLuxuryFrame = renderLuxuryFrame;

function getThemeAvatarOverlay(themeId) {
  const map = {
    'courier-6':             { label: 'COURIER 6',        tag: 'MOJAVE // WANTED', primary: '#22c55e', secondary: '#d4b06a', bg: '#06140b', tier: 'theme' },
    'got-winter':            { label: 'WINTER IS COMING', tag: 'THE NORTH',        primary: '#38bdf8', secondary: '#e0f2fe', bg: '#05121d', tier: 'theme' },
    'tf2-mannco':            { label: 'MANN CO.',         tag: 'UNUSUAL // RED',   primary: '#ea580c', secondary: '#4ade80', bg: '#1a0c06', tier: 'theme' },
    'gyro-sbr':              { label: 'GOLDEN SPIN',      tag: 'PART 7 // SBR',    primary: '#10b981', secondary: '#facc15', bg: '#051510', tier: 'theme' },
    'breaking-bad-lab':      { label: 'HEISENBERG',       tag: '99.1% PURE',       primary: '#38bdf8', secondary: '#4ade80', bg: '#05131c', tier: 'theme' },
    'gotham-noir':           { label: 'GOTHAM NOIR',      tag: 'ARKHAM FILE',      primary: '#eab308', secondary: '#94a3b8', bg: '#09090d', tier: 'theme' },
    'butcher-locker':        { label: 'SLAUGHTERHOUSE',   tag: '35MM GRIND',       primary: '#dc2626', secondary: '#fca5a5', bg: '#160506', tier: 'theme' },
    'blade-runner-2049':     { label: 'BASELINE 2049',    tag: 'LAPD // K',        primary: '#f43f5e', secondary: '#38bdf8', bg: '#130712', tier: 'theme' },
    'cyberpunk-edgerunners': { label: 'SANDEVISTAN',      tag: 'NIGHT CITY',       primary: '#facc15', secondary: '#38bdf8', bg: '#121004', tier: 'theme' },
    'mf-doom-villain':       { label: 'ALL CAPS',         tag: 'MADVILLAINY',      primary: '#4ade80', secondary: '#d4d4d8', bg: '#0a0c0b', tier: 'theme' },
    'akira-neo-tokyo':       { label: 'NEO-TOKYO 2019',   tag: 'KANEDA',           primary: '#ef4444', secondary: '#38bdf8', bg: '#160608', tier: 'theme' },
    'berserk-eclipse':       { label: 'THE ECLIPSE',      tag: 'SACRIFICE',        primary: '#dc2626', secondary: '#f59e0b', bg: '#140404', tier: 'theme' },
    'fringe-observer':       { label: 'OBSERVER',         tag: 'TIMELINE 01',      primary: '#38bdf8', secondary: '#e2e8f0', bg: '#050d17', tier: 'theme' },
    'hotline-miami':         { label: 'MIAMI 1989',       tag: 'OUTRUN',           primary: '#ec4899', secondary: '#22d3ee', bg: '#160613', tier: 'theme' },
    'drive-scorpion':        { label: 'NIGHTCALL',        tag: 'REAL HERO',        primary: '#f472b6', secondary: '#facc15', bg: '#140710', tier: 'theme' },
    'black-lodge':           { label: 'BLACK LODGE',      tag: 'RED ROOM',         primary: '#dc2626', secondary: '#f4f4f5', bg: '#140406', tier: 'theme' },
    'bloodborne-yharnam':    { label: 'YHARNAM',          tag: 'PALEBLOOD',        primary: '#f43f5e', secondary: '#cbd5e1', bg: '#140409', tier: 'theme' },
    'silent-hill-fog':       { label: 'OTHERWORLD',       tag: 'SILENT HILL',      primary: '#ea580c', secondary: '#a8a29e', bg: '#120a06', tier: 'theme' },
    'matrix-zion':           { label: 'SOURCE CODE',      tag: 'ZION // 01',       primary: '#22c55e', secondary: '#bbf7d0', bg: '#041208', tier: 'theme' },
    'spider-verse':          { label: 'EARTH-1610',       tag: 'MULTIVERSE',       primary: '#38bdf8', secondary: '#f43f5e', bg: '#07111a', tier: 'theme' },
    'cap-sw-theme':          { label: 'MORTIS',           tag: '1M // FORCE',      primary: '#38bdf8', secondary: '#ef4444', bg: '#060c18', tier: 'capstone' },
    'cap-fo-theme':          { label: 'OVERSEER',         tag: '1M // VAULT-TEC',  primary: '#eab308', secondary: '#38bdf8', bg: '#141005', tier: 'capstone' },
    'cap-rap-theme':         { label: 'GOLD RECORD',      tag: '1M // CULTURE',    primary: '#facc15', secondary: '#fef08a', bg: '#141005', tier: 'capstone' },
    'cap-lotr-theme':        { label: 'ERU ILLUVATAR',    tag: '1M // VALINOR',    primary: '#f59e0b', secondary: '#fef08a', bg: '#160c04', tier: 'capstone' },
    'cap-got-theme':         { label: 'KING IN THE NORTH',tag: '1M // THRONE',     primary: '#38bdf8', secondary: '#f97316', bg: '#07121b', tier: 'capstone' },
    'cap-mafia-theme':       { label: 'CASA NOSTRA',      tag: '1M // DON',        primary: '#dc2626', secondary: '#d4b06a', bg: '#150506', tier: 'capstone' },
    'cap-jojo-theme':        { label: 'REQUIEM',          tag: '1M // OVER HEAVEN',primary: '#d4b06a', secondary: '#e879f9', bg: '#120816', tier: 'capstone' },
    'cap-lejyon-theme':      { label: 'AVE CAESAR',       tag: '1M // SPQR',       primary: '#eab308', secondary: '#dc2626', bg: '#160a06', tier: 'capstone' },
    'cap-dune-theme':        { label: 'KWISATZ HADERACH', tag: '1M // ARRAKIS',    primary: '#38bdf8', secondary: '#d4b06a', bg: '#0c0c12', tier: 'capstone' },
    'cap-samurai-theme':     { label: 'KENSEI MUSASHI',   tag: '1M // IAIDO',      primary: '#f43f5e', secondary: '#e4e4e7', bg: '#140508', tier: 'capstone' },
    'cap-cosmic-theme':      { label: 'GARGANTUA',        tag: '1M // HORIZON',    primary: '#818cf8', secondary: '#e0e7ff', bg: '#070817', tier: 'capstone' },
    'cap-mgs-theme':         { label: '[ ! ] BIG BOSS',   tag: '1M // FOXHOUND',   primary: '#2dd4bf', secondary: '#f43f5e', bg: '#051414', tier: 'capstone' },
    'theme-ach-platinum':    { label: 'PLATINUM 62',      tag: 'HALL OF FAME',     primary: '#e2e8f0', secondary: '#d4b06a', bg: '#0c0d12', tier: 'milestone' },
    'top1-king-theme':       { label: '#1 ONE-EYED KING', tag: 'BARON #1',         primary: '#f43f5e', secondary: '#d4b06a', bg: '#160409', tier: 'baron' },
    'top2-honorable-theme':  { label: '#2 HONORABLE ONE', tag: 'BARON #2',         primary: '#c084fc', secondary: '#e2e8f0', bg: '#0d0718', tier: 'baron' },
    'top3-prince-theme':     { label: '#3 PRINCE OF DARKNESS', tag: 'BARON #3',    primary: '#a855f7', secondary: '#f43f5e', bg: '#100519', tier: 'baron' }
  };
  return map[themeId] ? renderLuxuryFrame(map[themeId]) : '';
}

function _renderMilestoneFrameSvg(kind) {
  if (kind === 'sovereign82') {
    return renderLuxuryFrame({ label: '82/82 SOVEREIGN', tag: '100% IMMORTAL', primary: '#d4b06a', secondary: '#c93b3b', bg: '#110c07', tier: 'milestone' });
  }
  return renderLuxuryFrame({ label: '30 TROPHY LAUREL', tag: 'COLLECTOR', primary: '#e879f9', secondary: '#d4b06a', bg: '#130818', tier: 'milestone' });
}

function _renderTop3FrameSvg(rank) {
  if (rank === 1) return renderLuxuryFrame({ label: '#1 ONE-EYED KING', tag: 'SOVEREIGN', primary: '#f43f5e', secondary: '#d4b06a', bg: '#160409', tier: 'baron' });
  if (rank === 2) return renderLuxuryFrame({ label: '#2 HONORABLE ONE', tag: 'ASCENDED', primary: '#c084fc', secondary: '#e2e8f0', bg: '#0d0718', tier: 'baron' });
  return renderLuxuryFrame({ label: '#3 PRINCE OF DARKNESS', tag: 'NOCTURNE', primary: '#a855f7', secondary: '#f43f5e', bg: '#100519', tier: 'baron' });
}

function _renderCapstoneFrameSvg(faction) {
  const map = {
    sw:        { label: 'BALANCE OF FORCE', tag: '1M // MORTIS',   primary: '#38bdf8', secondary: '#ef4444', bg: '#060c18', tier: 'capstone' },
    fo:        { label: 'VAULT 13 OVERSEER',tag: '1M // VAULT-TEC',primary: '#eab308', secondary: '#38bdf8', bg: '#141005', tier: 'capstone' },
    rap:       { label: 'NOTORIOUS CROWN',  tag: '1M // CULTURE',  primary: '#facc15', secondary: '#fef08a', bg: '#141005', tier: 'capstone' },
    lotr:      { label: 'ERU ILLUVATAR',    tag: '1M // SILMARIL', primary: '#f59e0b', secondary: '#fef08a', bg: '#160c04', tier: 'capstone' },
    got:       { label: 'KING IN THE NORTH',tag: '1M // VALYRIA',  primary: '#38bdf8', secondary: '#94a3b8', bg: '#07121b', tier: 'capstone' },
    mafia:     { label: 'CASA NOSTRA',      tag: '1M // BARON',    primary: '#dc2626', secondary: '#d4b06a', bg: '#150506', tier: 'capstone' },
    jojo:      { label: 'GOLD REQUIEM',     tag: '1M // STAND',    primary: '#facc15', secondary: '#c084fc', bg: '#120816', tier: 'capstone' },
    lejyon:    { label: 'AVE CAESAR',       tag: '1M // SPQR',     primary: '#eab308', secondary: '#dc2626', bg: '#160a06', tier: 'capstone' },
    dune:      { label: 'KWISATZ HADERACH', tag: '1M // ARRAKIS',  primary: '#38bdf8', secondary: '#d4b06a', bg: '#0c0c12', tier: 'capstone' },
    samurai:   { label: 'KENSEI MUSASHI',   tag: '1M // KATANA',   primary: '#f43f5e', secondary: '#e4e4e7', bg: '#140508', tier: 'capstone' },
    cosmic:    { label: 'EVENT HORIZON',    tag: '1M // MONOLITH', primary: '#818cf8', secondary: '#e0e7ff', bg: '#070817', tier: 'capstone' },
    metalgear: { label: '[ ! ] BIG BOSS',   tag: '1M // FOXHOUND', primary: '#2dd4bf', secondary: '#ef4444', bg: '#051414', tier: 'capstone' }
  };
  return map[faction] ? renderLuxuryFrame(map[faction]) : '';
}


/* ==========================================================================
   EXPANDED KARMA MARKET CATALOG + 8 EXCLUSIVE 1M CAPSTONE SETS
   ========================================================================== */

const karmaMarketItems = {
  themes: [
    {
      id: 'courier-6', name: 'Courier 6 (Fallout)', tag: 'ROBCO + NEW VEGAS', icon: '☢️', price: 500000,
      desc: 'New Vegas Lucky 38 ufku, canlı Pip-Boy radar tarayıcısı, RobCo hex akışı ve Mojave WANTED posteri.',
      chatColor: '#4ade80', chatPrefix: '☢️', previewGradient: 'radial-gradient(circle at 30% 30%, #064e3b 0%, #020d04 75%)', accentHex: '#22c55e'
    },
    {
      id: 'got-winter', name: 'Kış Rüzgarları', tag: 'NORTHERN AURORA', icon: '🐺', price: 1000000,
      desc: 'Kuzey Suru silüeti, Aurora Borealis ışıkları, 3 katmanlı tipi fırtınası ve Valyria Buz Tacı çerçevesi.',
      chatColor: '#38bdf8', chatPrefix: '🐺', previewGradient: 'radial-gradient(circle at 30% 30%, #075985 0%, #030916 75%)', accentHex: '#38bdf8'
    },
    {
      id: 'tf2-mannco', name: 'Mann Co. Karargahı (TF2)', tag: 'TEAM FORTRESS 2', icon: '🎯', price: 1250000,
      desc: '2Fort endüstriyel taslak ızgarası, dönen TF2 nişangâh çarkı, yükselen korlar ve yeşil alevli Unusual Bill\'s Hat çerçevesi!',
      chatColor: '#f97316', chatPrefix: '🎯', previewGradient: 'radial-gradient(circle at 30% 30%, #7c2d12 0%, #1c120d 75%)', accentHex: '#f97316'
    },
    {
      id: 'gyro-sbr', name: 'Gyro Zeppeli (Part 7 SBR)', tag: 'GOLDEN RATIO SPIN', icon: '🟢', price: 1500000,
      desc: 'Altın Dikdörtgen geometrisi, dönen Fibonacci spirali, yörüngeli Çelik Toplar, ゴゴゴ aurası ve Gyro Şapkalı çerçeve.',
      chatColor: '#34d399', chatPrefix: '🟢', previewGradient: 'radial-gradient(circle at 30% 30%, #065f46 0%, #1e1035 55%, #040c0a 95%)', accentHex: '#10b981'
    },
    {
      id: 'breaking-bad-lab', name: 'Heisenberg: Blue Crystal', tag: 'ALBUQUERQUE LAB', icon: '🧪', price: 1800000,
      desc: 'Albuquerque RV kimya buharı, parlayan mavi C10H15N kristal kafesleri, [Br][Ba] hologramları ve Heisenberg Şapkalı & Mavi Kristal çerçeve!',
      chatColor: '#38bdf8', chatPrefix: '🧪', previewGradient: 'radial-gradient(circle at 30% 30%, #065f46 0%, #075985 52%, #040b0e 95%)', accentHex: '#38bdf8'
    },
    {
      id: 'gotham-noir', name: 'Gotham Noir (Arkham)', tag: 'BAT-SIGNAL NOIR', icon: '🦇', price: 2000000,
      desc: 'Gotik Gotham silüeti, fırtına bulutlarında dönen Bat-Signal projektörü, şimşek çakmaları, sağanak yağmur ve Yarasa çerçevesi.',
      chatColor: '#facc15', chatPrefix: '🦇', previewGradient: 'radial-gradient(circle at 30% 30%, #422006 0%, #09090d 75%)', accentHex: '#facc15'
    },
    {
      id: 'butcher-locker', name: 'Kasabın Dolabı', tag: 'SLAUGHTERHOUSE', icon: '🔪', price: 2500000,
      desc: 'Fizik motorlu sallanan et kancaları ve zincirler, titreyen kızıl floresan spot, soğuk hava sisi ve kanlı satır çerçevesi.',
      chatColor: '#dc2626', chatPrefix: '🔪', previewGradient: 'radial-gradient(circle at 30% 30%, #7f1d1d 0%, #090202 75%)', accentHex: '#ef4444'
    },
    {
      id: 'blade-runner-2049', name: 'Blade Runner 2049: Neon Rain', tag: 'CYBERPUNK LA 2049', icon: '🌆', price: 2800000,
      desc: 'Uçan Spinner polis araçları, neon pembe-camgöbeği sağanak yağmur, holografik gökdelenler ve Voight-Kampff İris Tarayıcı çerçevesi!',
      chatColor: '#f472b6', chatPrefix: '🌆', previewGradient: 'linear-gradient(135deg, #083344 0%, #4c0519 55%, #07040a 100%)', accentHex: '#f43f5e'
    },
    {
      id: 'cyberpunk-edgerunners', name: 'Night City: Sandevistan', tag: 'CYBERPUNK 2077', icon: '⚡', price: 2700000,
      desc: 'Siber neon sarı-camgöbeği şebeke, kromatik Sandevistan hız yayları, Arasaka silüeti ve Nöral Omurga HUD çerçevesi!',
      chatColor: '#facc15', chatPrefix: '⚡', previewGradient: 'linear-gradient(135deg, #422006 0%, #083344 55%, #09070d 100%)', accentHex: '#facc15'
    },
    {
      id: 'mf-doom-villain', name: 'MF DOOM: Madvillainy', tag: 'ALL CAPS // VILLAIN', icon: '🎭', price: 2900000,
      desc: 'Çizgi roman halftone dokusu, dönen Madvillainy vinil plak halkaları, zümrüt pelerin + demir MF DOOM maskesi çerçevesi!',
      chatColor: '#4ade80', chatPrefix: '🎭', previewGradient: 'radial-gradient(circle at 30% 30%, #065f46 0%, #18181b 58%, #050706 100%)', accentHex: '#22c55e'
    },
    {
      id: 'akira-neo-tokyo', name: 'Akira: Neo-Tokyo 2019', tag: 'NEO-TOKYO HIGHWAY', icon: '🏍️', price: 3100000,
      desc: 'Neo-Tokyo otoyolunda süzülen kızıl Kaneda motor ışık izleri, psişik dalgalar ve ikonik Kapsül Hap çerçevesi!',
      chatColor: '#ef4444', chatPrefix: '🏍️', previewGradient: 'linear-gradient(135deg, #7f1d1d 0%, #0c4a6e 55%, #07040a 100%)', accentHex: '#ef4444'
    },
    {
      id: 'berserk-eclipse', name: 'Berserk: The Eclipse', tag: 'BRAND OF SACRIFICE', icon: '🌑', price: 3500000,
      desc: 'Kıpkırmızı Güneş Tutulması korona alevleri, kanayan Kurban Mührü rünleri, uçuşan küller ve Eclipse Mühür çerçevesi!',
      chatColor: '#ef4444', chatPrefix: '🌑', previewGradient: 'radial-gradient(circle at 50% 30%, #991b1b 0%, #1c0305 60%, #050102 100%)', accentHex: '#dc2626'
    },
    {
      id: 'fringe-observer', name: 'Fringe Gözcüsü', tag: 'QUANTUM TIMELINE', icon: '👁️', price: 4000000,
      desc: 'Parlayan Fringe sembolleri (El, Elma, Denizatı, Yaprak), paralel evren frekans dalgaları ve Kuantum Observer Fedora çerçevesi.',
      chatColor: '#94a3b8', chatPrefix: '👁️', previewGradient: 'radial-gradient(circle at 30% 30%, #1e293b 0%, #030712 75%)', accentHex: '#38bdf8'
    },
    {
      id: 'hotline-miami', name: 'Hotline Miami: 1989 Synthwave', tag: 'OUTRUN 1989', icon: '🌴', price: 1450000,
      desc: 'Kayan 3D synthwave neon ızgara, 1989 Miami gün batımı, palmiye silüetleri ve yerleşik Neon Gün Batımı çerçevesi!',
      chatColor: '#22d3ee', chatPrefix: '🌴', previewGradient: 'linear-gradient(135deg, #be185d 0%, #4c1d95 52%, #0891b2 100%)', accentHex: '#ec4899'
    },
    {
      id: 'drive-scorpion', name: 'Drive: Midnight Scorpion', tag: 'NIGHTCALL LA', icon: '🦂', price: 1550000,
      desc: 'Gece Los Angeles otoyol ışık izleri, neon pembe-kehribar bokeh atmosferi ve Altın Akrep ceket çerçevesi!',
      chatColor: '#facc15', chatPrefix: '🦂', previewGradient: 'linear-gradient(135deg, #4c0519 0%, #1c1026 55%, #422006 100%)', accentHex: '#f43f5e'
    },
    {
      id: 'black-lodge', name: 'Twin Peaks: The Black Lodge', tag: 'RED ROOM // LYNCH', icon: '🦉', price: 1650000,
      desc: 'Hipnotik siyah-beyaz zikzak zemin dalgaları, kızıl kadife perdeler ve Baykuş Mağarası mühür çerçevesi!',
      chatColor: '#ef4444', chatPrefix: '🦉', previewGradient: 'radial-gradient(circle at 50% 25%, #991b1b 0%, #1c0406 60%, #050102 100%)', accentHex: '#dc2626'
    },
    {
      id: 'bloodborne-yharnam', name: 'Bloodborne: Yharnam Blood Moon', tag: 'PALEBLOOD SKY', icon: '🩸', price: 2600000,
      desc: 'Dev kızıl Kan Ayı, gotik Yharnam katedral silüeti, süzülen kan külleri ve Avcı Şapkası çerçevesi!',
      chatColor: '#f43f5e', chatPrefix: '🩸', previewGradient: 'radial-gradient(circle at 50% 28%, #881337 0%, #1c040b 58%, #070204 100%)', accentHex: '#e11d48'
    },
    {
      id: 'silent-hill-fog', name: 'Silent Hill: Otherworld Fog', tag: 'OTHERWORLD SIREN', icon: '🌫️', price: 2200000,
      desc: 'Katmanlı sis bulutları, yağan kül taneleri, paslı sanayi parıltısı ve dönen Halo of the Sun çerçevesi!',
      chatColor: '#fb923c', chatPrefix: '🌫️', previewGradient: 'linear-gradient(135deg, #292524 0%, #431407 52%, #0c0a09 100%)', accentHex: '#ea580c'
    },
    {
      id: 'matrix-zion', name: 'The Matrix: Source Code', tag: 'DIGITAL RAIN', icon: '🟩', price: 2400000,
      desc: 'Derinlikli 3 katmanlı gerçek zamanlı Matrix kod yağmuru ve Neo Gözlüğü + Kırmızı/Mavi Hap çerçevesi!',
      chatColor: '#4ade80', chatPrefix: '🟩', previewGradient: 'radial-gradient(circle at 30% 30%, #064e3b 0%, #021409 65%, #010602 100%)', accentHex: '#22c55e'
    },
    {
      id: 'spider-verse', name: 'Spider-Verse: Multiverse Glitch', tag: 'EARTH-1610', icon: '🕷️', price: 2950000,
      desc: 'Ben-Day çizgi roman dokusu, mor-pembe-camgöbeği boyut yarıkları ve Çoklu Evren Glitch çerçevesi!',
      chatColor: '#38bdf8', chatPrefix: '🕷️', previewGradient: 'linear-gradient(135deg, #be185d 0%, #4c1d95 50%, #0369a1 100%)', accentHex: '#ec4899'
    },
    /* --- 8 FACTION 1M CAPSTONE EXCLUSIVE THEMES (NOT FOR SALE!) --- */
    {
      id: 'cap-sw-theme', name: 'Mortis: Kozmik Denge', tag: 'GÜCÜN YOLU 1M', icon: '✨', price: null,
      exclusiveFaction: 'sw', exclusiveRankLabel: "Gücün Ta Kendisi'ne Özel",
      desc: 'Hiperuzay yıldız akışı, Aydınlık/Karanlık Güç bulutsusu ve ikiz Işın Kılıcı çerçevesi.',
      chatColor: '#38bdf8', chatPrefix: '✨', previewGradient: 'linear-gradient(135deg,#0c4a6e,#09090b 50%,#7f1d1d)', accentHex: '#38bdf8'
    },
    {
      id: 'cap-fo-theme', name: 'Vault-Tec Ana Komuta', tag: 'ÇORAK TOPRAKLAR 1M', icon: '⚙️', price: null,
      exclusiveFaction: 'fo', exclusiveRankLabel: "Overseer'a Özel",
      desc: 'Dönen Vault 13 çelik kapı dişlileri, Vault-Tec mavi-altın telemetri ve Overseer dişli çerçevesi.',
      chatColor: '#facc15', chatPrefix: '⚙️', previewGradient: 'radial-gradient(circle at 30% 30%,#1e3a8a,#071024 75%)', accentHex: '#eab308'
    },
    {
      id: 'cap-rap-theme', name: 'Altın Plak Stüdyo', tag: 'YERALTI KÜLTÜRÜ 1M', icon: '💿', price: null,
      exclusiveFaction: 'rap', exclusiveRankLabel: "Kültürün Sesi'ne Özel",
      desc: 'Canlı 32-bant 808 ekolayzer dalgaları, dönen altın plak ve Altın Taç çerçevesi.',
      chatColor: '#facc15', chatPrefix: '💿', previewGradient: 'radial-gradient(circle at 30% 30%,#713f12,#090704 75%)', accentHex: '#facc15'
    },
    {
      id: 'cap-lotr-theme', name: 'Valinor & Barad-dûr (Eru)', tag: 'ORTA DÜNYA 1M', icon: '💍', price: null,
      exclusiveFaction: 'lotr', exclusiveRankLabel: "Eru Illuvatar'a Özel",
      desc: 'Valinor yıldız haritası, Barad-dûr silüetinde etrafı tarayan Sauron Gözü, Hüküm Dağı korları ve Silmaril çerçevesi!',
      chatColor: '#f59e0b', chatPrefix: '💍', previewGradient: 'radial-gradient(circle at 50% 25%,#b45309 0%,#451a03 45%,#090402 90%)', accentHex: '#f59e0b'
    },
    {
      id: 'cap-got-theme', name: 'Buz ve Ateşin Şarkısı', tag: 'DEMİR TAHT 1M', icon: '🐉', price: null,
      exclusiveFaction: 'got', exclusiveRankLabel: "Kuzey'in Kralı'na Özel",
      desc: 'Ejderha korları ile Kuzey karlarının çarpıştığı çift katmanlı fırtına ve Demir Taht tacı.',
      chatColor: '#60a5fa', chatPrefix: '🐉', previewGradient: 'linear-gradient(135deg,#0c4a6e,#09090d 50%,#7f1d1d)', accentHex: '#38bdf8'
    },
    {
      id: 'cap-mafia-theme', name: 'Godfather Malikanesi', tag: 'CASA NOSTRA 1M', icon: '🌹', price: null,
      exclusiveFaction: 'mafia', exclusiveRankLabel: "Yeraltı Baronu'na Özel",
      desc: 'Kadife bordo karanlık, yükselen puro dumanı katmanları, jaluzi gölgeleri ve Kukla İpleri çerçevesi.',
      chatColor: '#f87171', chatPrefix: '🌹', previewGradient: 'radial-gradient(circle at 30% 30%,#4c0519,#090305 75%)', accentHex: '#e11d48'
    },
    {
      id: 'cap-jojo-theme', name: 'Requiem Over Heaven', tag: 'TUHAF MACERA 1M', icon: '🏹', price: null,
      exclusiveFaction: 'jojo', exclusiveRankLabel: "Wonder of U'ya Özel",
      desc: 'Zaman kırılması saat çarkı, mor-altın Stand aurası, ゴゴゴ dalgaları ve Requiem Oku çerçevesi.',
      chatColor: '#c084fc', chatPrefix: '🏹', previewGradient: 'radial-gradient(circle at 30% 30%,#581c87,#090312 75%)', accentHex: '#c084fc'
    },
    {
      id: 'cap-lejyon-theme', name: 'SPQR İmparatorluk Forumu', tag: 'ROMA LEJYONU 1M', icon: '🏛️', price: null,
      exclusiveFaction: 'lejyon', exclusiveRankLabel: "Caesar'a Özel",
      desc: 'İmparatorluk kızıl-altın sütun silüetleri, Kolezyum kıvılcımları ve Sezar Altın Defne Tacı.',
      chatColor: '#ef4444', chatPrefix: '🏛️', previewGradient: 'radial-gradient(circle at 30% 30%,#7f1d1d,#110505 75%)', accentHex: '#eab308'
    },
    {
      id: 'cap-dune-theme', name: 'Arrakis: Baharat Fırtınası', tag: 'ARRAKIS KUMULLARI 1M', icon: '🏜️', price: null,
      exclusiveFaction: 'dune', exclusiveRankLabel: "Kwisatz Haderach'a Özel",
      desc: 'İkiz çöl ayları, savrulan mavi baharat tozu, Arrakis kumulları ve Ibad\'ın Mavi Gözleri çerçevesi!',
      chatColor: '#38bdf8', chatPrefix: '🏜️', previewGradient: 'linear-gradient(135deg,#78350f 0%,#0c4a6e 58%,#0b0602 100%)', accentHex: '#38bdf8'
    },
    {
      id: 'cap-samurai-theme', name: 'Tsushima: Mürekkep & Kanlı Ay', tag: 'RONİNİN KILICI 1M', icon: '⚔️', price: null,
      exclusiveFaction: 'samurai', exclusiveRankLabel: "Musashi'ye Özel",
      desc: 'Sumi-e Japon mürekkebi, süzülen kızıl akçaağaç yaprakları ve Kensei Kabuto & Çift Katana çerçevesi!',
      chatColor: '#f43f5e', chatPrefix: '⚔️', previewGradient: 'radial-gradient(circle at 50% 30%,#881337 0%,#140709 62%,#060405 100%)', accentHex: '#f43f5e'
    },
    {
      id: 'cap-cosmic-theme', name: 'Gargantua: Olay Ufku', tag: 'KOZMİK HİÇLİK 1M', icon: '🕳️', price: null,
      exclusiveFaction: 'cosmic', exclusiveRankLabel: "Gargantua'ya Özel",
      desc: 'Dönen kara delik yığılma diski, bükülen yıldız ışığı, 2001 Monolit ve Olay Ufku Halkası çerçevesi!',
      chatColor: '#a5b4fc', chatPrefix: '🕳️', previewGradient: 'radial-gradient(circle at 50% 35%,#312e81 0%,#090516 58%,#020206 100%)', accentHex: '#818cf8'
    },
    {
      id: 'cap-mgs-theme', name: 'Outer Heaven: Codec Tactical', tag: 'GÖLGE OPERASYON 1M', icon: '❗', price: null,
      exclusiveFaction: 'metalgear', exclusiveRankLabel: "Big Boss'a Özel",
      desc: 'Canlı yeşil Codec frekans barları, Soliton radar taraması ve Big Boss Bandana & [ ! ] çerçevesi!',
      chatColor: '#2dd4bf', chatPrefix: '❗', previewGradient: 'radial-gradient(circle at 30% 30%,#115e59 0%,#041414 70%)', accentHex: '#2dd4bf'
    },
    {
      id: 'theme-ach-platinum', name: 'Platin Kadavra (%100 Tamamlama)', tag: '62/62 KUPA ÖDÜLÜ', icon: '🏆', price: null,
      milestoneReq: 62, exclusiveMilestoneLabel: '🏆 62/62 TÜM BAŞARIM ÖDÜLÜ',
      desc: 'Satın alınamaz! Tüm 62 başarımı açan efsanelere özel: Holografik platin yıldız haritası, prizmatik aurora şeritleri ve %100 Platin Taç çerçevesi!',
      chatColor: '#f8fafc', chatPrefix: '🏆', previewGradient: 'linear-gradient(135deg,#082f49 0%,#581c87 50%,#881337 100%)', accentHex: '#e879f9'
    }
  ],
  frames: [
    {
      id: 'gibi-kokorec', name: 'Gibi Kokariç', icon: 'flame', price: 50000,
      desc: 'Kızarmış pirinç-bakır metalik hatlar ve ince kazınmış "GİBİ // KOKARİÇ" mührü.',
      accentHex: '#d97706', borderStyle: '2px solid #d97706', shadowStyle: '0 0 22px rgba(217,119,6,0.38)',
      renderOverlay: () => renderLuxuryFrame({ label: 'GİBİ // KOKARİÇ', primary: '#d97706', secondary: '#fef3c7', bg: '#140c04' })
    },
    {
      id: 'fight-club-soap', name: 'Paper Street Sabunu', icon: 'sparkles', price: 90000,
      desc: 'Mat pembe-obsidyen lüks kenarlık ve "PAPER STREET // 1. KURAL" plakası.',
      accentHex: '#f472b6', borderStyle: '2px solid #f472b6', shadowStyle: '0 0 24px rgba(244,114,182,0.4)',
      renderOverlay: () => renderLuxuryFrame({ label: 'PAPER STREET', primary: '#f472b6', secondary: '#fbcfe8', bg: '#160710' })
    },
    {
      id: 'observer-fedora', name: 'Gözcü Protokol Çerçevesi', icon: 'eye', price: 100000,
      desc: 'Soğuk kuantum gümüş-mavi kenarlık ve "OBSERVER // TIMELINE" mührü.',
      accentHex: '#38bdf8', borderStyle: '2px solid #94a3b8', shadowStyle: '0 0 22px rgba(56,189,248,0.35)',
      renderOverlay: () => renderLuxuryFrame({ label: 'OBSERVER', primary: '#94a3b8', secondary: '#38bdf8', bg: '#080c12' })
    },
    {
      id: 'tf2-merc', name: 'TF2 Ghastly Gibus', icon: 'crosshair', price: 120000,
      desc: 'Eskitilmiş Mann Co. çelik kenarlık ve klasik "GHASTLY GIBUS" plakası.',
      accentHex: '#a1a1aa', borderStyle: '2px solid #71717a', shadowStyle: '0 0 20px rgba(161,161,170,0.35)',
      renderOverlay: () => renderLuxuryFrame({ label: 'GHASTLY GIBUS', primary: '#a1a1aa', secondary: '#e4e4e7', bg: '#0d0d10' })
    },
    {
      id: 'clayface-mud', name: 'Clayface: Arkham #014', icon: 'layers', price: 150000,
      desc: 'Koyu kehribar-kil metalik kenarlık ve "ARKHAM CASE #014" damgası.',
      accentHex: '#b45309', borderStyle: '2px solid #b45309', shadowStyle: '0 0 24px rgba(180,83,9,0.45)',
      renderOverlay: () => renderLuxuryFrame({ label: 'ARKHAM #014', primary: '#d97706', secondary: '#92400e', bg: '#140b04' })
    },
    {
      id: 'mace-windu', name: 'Mor Işın Kılıcı (Electrum)', icon: 'swords', price: 150000,
      desc: 'Altın-elektrium ve ametist plazma rim ışığı + "ELECTRUM" mührü.',
      accentHex: '#a855f7', borderStyle: '2px solid #a855f7', shadowStyle: '0 0 26px rgba(168,85,247,0.5)',
      renderOverlay: () => renderLuxuryFrame({ label: 'ELECTRUM', primary: '#c084fc', secondary: '#d4b06a', bg: '#11071a' })
    },
    {
      id: 'sith-lord', name: 'Sith Lordu (Vader)', icon: 'flame', price: 150000,
      desc: 'Obsidyen zırh çerçeve, kyber kızıl ışın kenarlığı ve "DARTH VADER" plakası.',
      accentHex: '#dc2626', borderStyle: '2px solid #dc2626', shadowStyle: '0 0 28px rgba(220,38,38,0.55)',
      renderOverlay: () => renderLuxuryFrame({ label: 'SITH LORD', primary: '#ef4444', secondary: '#7f1d1d', bg: '#140405' })
    },
    {
      id: 'ncr-ranger', name: 'NCR Veteran Ranger', icon: 'shield', price: 180000,
      desc: 'Mojave çöl çeliği, kızıl vizör ışıması ve "NCR RANGER" plakası.',
      accentHex: '#ef4444', borderStyle: '2px solid #b91c1c', shadowStyle: '0 0 26px rgba(220,38,38,0.45)',
      renderOverlay: () => renderLuxuryFrame({ label: 'NCR RANGER', primary: '#ef4444', secondary: '#d4b06a', bg: '#140806' })
    },
    {
      id: 'steel-balls', name: 'Altın Oran (Spin)', icon: 'orbit', price: 200000,
      desc: 'Zümrüt-altın dönen ışık halkası ve "STEEL BALL RUN" mührü.',
      accentHex: '#10b981', borderStyle: '2px solid #10b981', shadowStyle: '0 0 26px rgba(16,185,129,0.5)',
      renderOverlay: () => renderLuxuryFrame({ label: 'GOLDEN SPIN', primary: '#10b981', secondary: '#facc15', bg: '#05140e' })
    },
    {
      id: 'heisenberg-hat', name: 'Heisenberg: 99.1% Pure', icon: 'flask-conical', price: 240000,
      desc: 'Kristal mavi-obsidyen kenarlık ve "[Br][Ba] HEISENBERG" plakası.',
      accentHex: '#38bdf8', borderStyle: '2px solid #38bdf8', shadowStyle: '0 0 26px rgba(56,189,248,0.48)',
      renderOverlay: () => renderLuxuryFrame({ label: 'HEISENBERG', primary: '#38bdf8', secondary: '#4ade80', bg: '#06121b' })
    },
    {
      id: 'tf2-spy-balaclava', name: 'TF2: Dead Ringer', icon: 'watch', price: 260000,
      desc: 'Altın cep saati parıltısı, koyu kızıl-çelik çerçeve ve "DEAD RINGER" plakası.',
      accentHex: '#d4b06a', borderStyle: '2px solid #b91c1c', shadowStyle: '0 0 26px rgba(212,176,106,0.45)',
      renderOverlay: () => renderLuxuryFrame({ label: 'DEAD RINGER', primary: '#d4b06a', secondary: '#ef4444', bg: '#140707' })
    },
    {
      id: 'mf-doom-mask', name: 'MF DOOM: Metal Face', icon: 'disc-3', price: 270000,
      desc: 'Fırçalanmış titanyum-zümrüt kenarlık ve "ALL CAPS" kazınmış plaka.',
      accentHex: '#4ade80', borderStyle: '2px solid #a1a1aa', shadowStyle: '0 0 26px rgba(74,222,128,0.42)',
      renderOverlay: () => renderLuxuryFrame({ label: 'ALL CAPS', primary: '#d4d4d8', secondary: '#4ade80', bg: '#0b0d0c' })
    },
    {
      id: 'hollow-knight-vessel', name: 'Hollow Knight: Shade Vessel', icon: 'moon', price: 280000,
      desc: 'Kemik-beyaz ve hiçlik siyahı çerçeve + "HALLOWNEST" mührü.',
      accentHex: '#e2e8f0', borderStyle: '2px solid #e2e8f0', shadowStyle: '0 0 26px rgba(226,232,240,0.45)',
      renderOverlay: () => renderLuxuryFrame({ label: 'SHADE VESSEL', primary: '#f8fafc', secondary: '#94a3b8', bg: '#09090d' })
    },
    {
      id: 'doom-slayer-helmet', name: 'DOOM Slayer: Praetor', icon: 'flame', price: 290000,
      desc: 'Praetor zırh yeşili, cehennem koru parıltısı ve "RIP & TEAR" plakası.',
      accentHex: '#f97316', borderStyle: '2px solid #f97316', shadowStyle: '0 0 28px rgba(249,115,22,0.52)',
      renderOverlay: () => renderLuxuryFrame({ label: 'DOOM SLAYER', primary: '#f97316', secondary: '#4ade80', bg: '#140a05' })
    },
    {
      id: 'akira-pill-frame', name: 'Akira: Neo-Tokyo 2019', icon: 'zap', price: 295000,
      desc: 'Kaneda kızılı, elektrik mavisi kenarlık ve "GOOD FOR HEALTH" plakası.',
      accentHex: '#ef4444', borderStyle: '2px solid #ef4444', shadowStyle: '0 0 28px rgba(239,68,68,0.52)',
      renderOverlay: () => renderLuxuryFrame({ label: 'NEO-TOKYO 2019', primary: '#ef4444', secondary: '#38bdf8', bg: '#160507' })
    },
    {
      id: 'sandevistan-optic-frame', name: 'Cyberpunk: Sandevistan', icon: 'cpu', price: 300000,
      desc: 'Siber sarı-cyan kromatik kenarlık ve "SANDEVISTAN // MK.5" plakası.',
      accentHex: '#facc15', borderStyle: '2px solid #facc15', shadowStyle: '0 0 28px rgba(250,204,21,0.5)',
      renderOverlay: () => renderLuxuryFrame({ label: 'SANDEVISTAN', primary: '#facc15', secondary: '#22d3ee', bg: '#121004' })
    },
    {
      id: 'hotline-richard-frame', name: 'Hotline Miami: 1989', icon: 'sun', price: 250000,
      desc: 'Synthwave neon pembe-turkuaz kenarlık ve "MIAMI // 1989" plakası.',
      accentHex: '#ec4899', borderStyle: '2px solid #ec4899', shadowStyle: '0 0 28px rgba(236,72,153,0.52)',
      renderOverlay: () => renderLuxuryFrame({ label: 'HOTLINE 1989', primary: '#ec4899', secondary: '#22d3ee', bg: '#160613' })
    },
    {
      id: 'bloodborne-hunter-frame', name: 'Yharnam Avcısı', icon: 'moon-star', price: 285000,
      desc: 'Gotik gümüş-kan kırmızısı kenarlık ve "PALEBLOOD HUNTER" plakası.',
      accentHex: '#f43f5e', borderStyle: '2px solid #f43f5e', shadowStyle: '0 0 28px rgba(244,63,94,0.52)',
      renderOverlay: () => renderLuxuryFrame({ label: 'YHARNAM HUNTER', primary: '#f43f5e', secondary: '#cbd5e1', bg: '#140409' })
    },
    {
      id: 'pyramid-head-frame', name: 'Silent Hill: Otherworld', icon: 'triangle', price: 275000,
      desc: 'Paslı demir-kül kenarlık ve "OTHERWORLD // SIREN" plakası.',
      accentHex: '#ea580c', borderStyle: '2px solid #9a3412', shadowStyle: '0 0 26px rgba(234,88,12,0.48)',
      renderOverlay: () => renderLuxuryFrame({ label: 'SILENT HILL', primary: '#ea580c', secondary: '#a8a29e', bg: '#120905' })
    },
    {
      id: 'dio-stone-mask-frame', name: 'JoJo: Stone Mask', icon: 'clock', price: 320000,
      desc: 'Altın-ametist vampir kenarlığı ve "WRYYYYY!!" plakası.',
      accentHex: '#e879f9', borderStyle: '2px solid #d4b06a', shadowStyle: '0 0 28px rgba(232,121,249,0.52)',
      renderOverlay: () => renderLuxuryFrame({ label: 'WRYYYYY!!', primary: '#facc15', secondary: '#e879f9', bg: '#140718' })
    },
    {
      id: 'eva-unit01-frame', name: 'Evangelion: Unit-01 Berserk', icon: 'shield-alert', price: 310000,
      desc: 'NERV mor-zümrüt zırh kenarlığı ve "EVA-01 // 400%" plakası.',
      accentHex: '#4ade80', borderStyle: '2px solid #4ade80', shadowStyle: '0 0 28px rgba(74,222,128,0.48)',
      renderOverlay: () => renderLuxuryFrame({ label: 'EVA-01 // 400%', primary: '#4ade80', secondary: '#a855f7', bg: '#0c0716' })
    },

    /* --- 8 FACTION 1M CAPSTONE EXCLUSIVE FRAMES (NOT FOR SALE!) --- */
    { id: 'cap-sw-frame', name: 'Denge İkili Işın Kılıcı', icon: '✨', price: null, exclusiveFaction: 'sw', exclusiveRankLabel: "Gücün Ta Kendisi'ne Özel", desc: 'Aydınlık ve Karanlık tarafın çapraz ışın kılıçları.', accentHex: '#38bdf8', borderStyle: '2px solid #38bdf8', shadowStyle: '0 0 26px rgba(56,189,248,0.5)', renderOverlay: () => _renderCapstoneFrameSvg('sw') },
    { id: 'cap-fo-frame', name: 'Vault 13 Dişli Kapı', icon: '⚙️', price: null, exclusiveFaction: 'fo', exclusiveRankLabel: "Overseer'a Özel", desc: 'Dönen Vault-Tec çelik dişli çemberi ve Overseer plakası.', accentHex: '#eab308', borderStyle: '2px solid #eab308', shadowStyle: '0 0 26px rgba(234,179,8,0.45)', renderOverlay: () => _renderCapstoneFrameSvg('fo') },
    { id: 'cap-rap-frame', name: 'Altın Taç (Notorious)', icon: '👑', price: null, exclusiveFaction: 'rap', exclusiveRankLabel: "Kültürün Sesi'ne Özel", desc: 'Yeraltı hip-hop kültürünün simgesi eğik altın kral tacı.', accentHex: '#facc15', borderStyle: '2px solid #facc15', shadowStyle: '0 0 26px rgba(250,204,21,0.5)', renderOverlay: () => _renderCapstoneFrameSvg('rap') },
    { id: 'cap-lotr-frame', name: 'Barad-dûr & Silmaril Tacı', icon: '💍', price: null, exclusiveFaction: 'lotr', exclusiveRankLabel: "Eru Illuvatar'a Özel", desc: 'Barad-dûr ikiz kuleleri, alevli Sauron Gözü, Valinor Silmaril yıldızları ve Tek Yüzük çerçevesi!', accentHex: '#f59e0b', borderStyle: '2px solid #f59e0b', shadowStyle: '0 0 30px rgba(245,158,11,0.7)', renderOverlay: () => _renderCapstoneFrameSvg('lotr') },
    { id: 'cap-got-frame', name: 'Kuzeyin Demir Tacı', icon: '🐉', price: null, exclusiveFaction: 'got', exclusiveRankLabel: "Kuzey'in Kralı'na Özel", desc: 'Buz taşı işli Kuzeyin Kralı demir tacı.', accentHex: '#38bdf8', borderStyle: '2px solid #94a3b8', shadowStyle: '0 0 26px rgba(56,189,248,0.45)', renderOverlay: () => _renderCapstoneFrameSvg('got') },
    { id: 'cap-mafia-frame', name: 'Don\'un Kukla İpleri', icon: '🌹', price: null, exclusiveFaction: 'mafia', exclusiveRankLabel: "Yeraltı Baronu'na Özel", desc: 'İkonik Godfather kukla çubuğu ve kırmızı gül mührü.', accentHex: '#dc2626', borderStyle: '2px solid #b91c1c', shadowStyle: '0 0 26px rgba(220,38,38,0.45)', renderOverlay: () => _renderCapstoneFrameSvg('mafia') },
    { id: 'cap-jojo-frame', name: 'Requiem Oku Çerçevesi', icon: '🏹', price: null, exclusiveFaction: 'jojo', exclusiveRankLabel: "Wonder of U'ya Özel", desc: 'Altın Stand Oku ve parlayan Requiem çerçevesi.', accentHex: '#c084fc', borderStyle: '2px solid #facc15', shadowStyle: '0 0 28px rgba(192,132,252,0.55)', renderOverlay: () => _renderCapstoneFrameSvg('jojo') },
    { id: 'cap-lejyon-frame', name: 'Sezar\'ın Defne Tacı', icon: '🏛️', price: null, exclusiveFaction: 'lejyon', exclusiveRankLabel: "Caesar'a Özel", desc: 'Roma İmparatoru altın defne çelengi ve SPQR bandı.', accentHex: '#eab308', borderStyle: '2px solid #eab308', shadowStyle: '0 0 28px rgba(234,179,8,0.55)', renderOverlay: () => _renderCapstoneFrameSvg('lejyon') },
    { id: 'cap-dune-frame', name: 'Ibad\'ın Mavi Gözleri & Crysknife', icon: '🏜️', price: null, exclusiveFaction: 'dune', exclusiveRankLabel: "Kwisatz Haderach'a Özel", desc: 'Parlayan baharat mavisi Ibad gözleri ve çapraz Fremen Crysknife bıçakları.', accentHex: '#38bdf8', borderStyle: '2px solid #38bdf8', shadowStyle: '0 0 28px rgba(56,189,248,0.58)', renderOverlay: () => _renderCapstoneFrameSvg('dune') },
    { id: 'cap-samurai-frame', name: 'Kensei Kabuto & Çift Katana', icon: '⚔️', price: null, exclusiveFaction: 'samurai', exclusiveRankLabel: "Musashi'ye Özel", desc: 'Hilal işlemli Kensei miğferi ve çapraz dövme çelik katanalar.', accentHex: '#f43f5e', borderStyle: '2px solid #e11d48', shadowStyle: '0 0 28px rgba(225,29,72,0.58)', renderOverlay: () => _renderCapstoneFrameSvg('samurai') },
    { id: 'cap-cosmic-frame', name: 'Gargantua Olay Ufku Halkası', icon: '🕳️', price: null, exclusiveFaction: 'cosmic', exclusiveRankLabel: "Gargantua'ya Özel", desc: 'Işığı büken Gargantua kara delik halkası ve 2001 Monolit.', accentHex: '#818cf8', borderStyle: '2px solid #818cf8', shadowStyle: '0 0 28px rgba(129,140,248,0.6)', renderOverlay: () => _renderCapstoneFrameSvg('cosmic') },
    { id: 'cap-mgs-frame', name: 'Big Boss Bandana & [ ! ]', icon: '❗', price: null, exclusiveFaction: 'metalgear', exclusiveRankLabel: "Big Boss'a Özel", desc: 'Taktik bandana, Codec uyarı [ ! ] işareti ve FOXHOUND zırh hattı.', accentHex: '#2dd4bf', borderStyle: '2px solid #2dd4bf', shadowStyle: '0 0 28px rgba(45,212,191,0.55)', renderOverlay: () => _renderCapstoneFrameSvg('metalgear') },
    { id: 'frame-ach-30', name: 'Defne & Ametist Kupa Tacı', icon: '🏆', price: null, milestoneReq: 30, exclusiveMilestoneLabel: '30 BAŞARIM ÖDÜLÜ', desc: 'Satın alınamaz! 30 başarım eşiğine ulaşanlara özel altın kupa ve ametist defne çelengi.', accentHex: '#e879f9', borderStyle: '2px solid #e879f9', shadowStyle: '0 0 28px rgba(232,121,249,0.6)', renderOverlay: () => _renderMilestoneFrameSvg('laurel30') },
    { id: 'frame-ach-82', name: 'Obsidyen Hükümdar (%100)', icon: '👑', price: null, milestoneReq: 82, exclusiveMilestoneLabel: '82/82 %100 TAMAMLAMA', desc: 'Satın alınamaz! Tüm 82 başarımı (gizliler dahil) tamamlayan ölümsüz efsanelere özel obsidyen-altın hükümdar çerçevesi.', accentHex: '#d4b06a', borderStyle: '2px solid #d4b06a', shadowStyle: '0 0 36px rgba(212,176,106,0.75)', renderOverlay: () => _renderMilestoneFrameSvg('sovereign82') }
  ],
  entrances: [
    { id: 'kan-yagmuru', name: 'Kan Yağmuru', icon: '🩸', price: 2000000, desc: 'Yüksek çözünürlüklü kızıl yağmur ve sinematik bıçak kesisi.', displayColor: '#ef4444' },
    { id: 'clayface-morph', name: 'Clayface: Arkham Case #014', icon: '🫠', price: 2200000, desc: 'Eriyen Arkham dosyası, ekranı saran kil/çamur uzantıları ve Clayface canavar silüeti!', displayColor: '#d97706' },
    { id: 'tf2-ubercharge', name: 'TF2: MEET THE [SEN]', icon: '⚡', price: 2400000, desc: 'Medic ÜberCharge %100 barı + dönen TF2 nişangâh logosu + ikonik "MEET THE" tanıtım kartı!', displayColor: '#f97316' },
    { id: 'void-domain', name: 'Infinite Void (Gojo)', icon: '🌌', price: 2500000, desc: 'Genişleyen sonsuz boşluk irisi, kozmik kırılma ve Domain Expansion!', displayColor: '#a855f7' },
    { id: 'breaking-bad-ent', name: 'Heisenberg: SAY MY NAME', icon: '🧪', price: 2600000, desc: 'Yeşil kimyasal duman, [Br][Ba] periyodik tablo kutuları, patlayan mavi kristaller ve çöl gitarı!', displayColor: '#38bdf8' },
    { id: 'nuke-drop', name: 'Fallout: EAS Nuke Drop', icon: '☢️', price: 3000000, desc: 'Vault-Tec Acil Yayın uyarısı, mantar bulutu silüeti, kör edici flaş ve şok dalgası.', displayColor: '#22c55e' },
    { id: 'blade-runner-ent', name: 'Blade Runner 2049: BASELINE', icon: '🌆', price: 3100000, desc: 'Yağmurlu neon hologram, Voight-Kampff altın iris retina taraması ve Vangelis CS-80 synth dalgası!', displayColor: '#f43f5e' },
    { id: 'sandevistan-ent', name: 'Cyberpunk: SANDEVISTAN', icon: '⚡', price: 3000000, desc: 'Zaman yavaşlar! 6 kromatik Sandevistan hız gölgesi ekranı yarar ve nöral patlama çakar!', displayColor: '#facc15' },
    { id: 'tusk-act4', name: 'Tusk Act 4: CHUMIMIN~', icon: '🌀', price: 3200000, desc: 'Love Train altın duvarı ikiye yarılır! Tusk Act 4 elleriyle ekranı açar ve CHUMIMIN~ patlar!', displayColor: '#ec4899' },
    { id: 'akira-slide-ent', name: 'Akira: NEO-TOKYO SLIDE', icon: '🏍️', price: 3300000, desc: 'Kaneda motorunun kızıl arka far izleri, mavi asfalt kıvılcımları ve ikonik kapsül arması!', displayColor: '#ef4444' },
    { id: 'mf-doom-ent', name: 'MF DOOM: ALL CAPS', icon: '🎭', price: 3400000, desc: 'Retro çizgi roman halftone, boom-bap vinil beat, demir maske ve "ALL CAPS WHEN YOU SPELL THE MAN NAME"!', displayColor: '#4ade80' },
    { id: 'wonder-of-u', name: 'Wonder of U: Calamity', icon: '🎩', price: 3500000, desc: 'Şapkalı & bastonlu silüet, camı çatlatan ölümcül felaket yağmuru ve ゴゴゴ dalgası!', displayColor: '#e11d48' },
    { id: 'berserk-eclipse-ent', name: 'Berserk: THE ECLIPSE', icon: '🌑', price: 3800000, desc: 'Kıpkırmızı Güneş Tutulması, Dragonslayer metalik CLANG darbesi ve alevli Kurban Mührü!', displayColor: '#dc2626' },
    { id: 'hotline-miami-ent', name: 'Hotline Miami: DO YOU LIKE...?', icon: '🌴', price: 3150000, desc: 'VHS takip paraziti, 1989 synthwave bas vuruşu, neon gün batımı ve "DO YOU LIKE HURTING OTHER PEOPLE?" şovu!', displayColor: '#ec4899' },
    { id: 'evangelion-ent', name: 'Evangelion: NERV ALERT', icon: '⚠️', price: 3450000, desc: 'Altıgen turuncu A.T. Field barikatları, PATTERN BLUE NERV alarm panelleri ve dev Evangelion başlık kartı!', displayColor: '#f97316' },
    { id: 'bloodborne-ent', name: 'Bloodborne: PREY SLAUGHTERED', icon: '🩸', price: 3600000, desc: 'Yharnam kızıl Kan Ayı doğar, katedral çanı yankılanır ve ekranı yaran kanlı NIGHTMARE SLAIN şovu!', displayColor: '#f43f5e' },
    { id: 'dio-zawarudo-ent', name: 'JoJo: ZA WARUDO (TIME STOP)', icon: '⏱️', price: 3900000, desc: 'İkonik bas zaman durdurma dalgası! Ekran negatife döner, altın saatler durur ve TOKI YO TOMARE patlar!', displayColor: '#facc15' },
    { id: 'spiderverse-ent', name: 'Spider-Verse: LEAP OF FAITH', icon: '🕷️', price: 3500000, desc: 'Çizgi roman Ben-Day kareleri, mor-cyan-pembe çoklu evren kırılması ve EARTH-1610 boyut sıçraması!', displayColor: '#38bdf8' },
    { id: 'silent-hill-ent', name: 'Silent Hill: OTHERWORLD SIREN', icon: '🌫️', price: 3350000, desc: 'Tüyler ürperten hava saldırısı sireni, pas ve kül fırtınası ve parlayan Halo of the Sun mührü!', displayColor: '#ea580c' },
    /* --- 8 FACTION 1M CAPSTONE EXCLUSIVE ENTRANCES (NOT FOR SALE!) --- */
    { id: 'cap-sw-entrance', name: 'Hyperspace Jump', icon: '✨', price: null, exclusiveFaction: 'sw', exclusiveRankLabel: "Gücün Ta Kendisi'ne Özel", desc: 'Işık hızına sıçrayan yıldız çizgileri ve Gücün Ta Kendisi sahnesi.', displayColor: '#38bdf8' },
    { id: 'cap-fo-entrance', name: 'Vault 13 Kapı Açılışı', icon: '⚙️', price: null, exclusiveFaction: 'fo', exclusiveRankLabel: "Overseer'a Özel", desc: 'Devasa çelik Vault kapısı dönerek açılır: WELCOME HOME, OVERSEER.', displayColor: '#eab308' },
    { id: 'cap-rap-entrance', name: 'Platinum 808 Drop', icon: '💿', price: null, exclusiveFaction: 'rap', exclusiveRankLabel: "Kültürün Sesi'ne Özel", desc: '808 bas dalgası, dönen altın plak ve sahne spotları.', displayColor: '#facc15' },
    { id: 'cap-lotr-entrance', name: 'Eye of Sauron & Ring', icon: '💍', price: null, exclusiveFaction: 'lotr', exclusiveRankLabel: "Eru Illuvatar'a Özel", desc: 'Alevli Sauron Gözü ve ateşten Elfçe Tek Yüzük halkası.', displayColor: '#f59e0b' },
    { id: 'cap-got-entrance', name: 'Ice & Fire Çarpışması', icon: '🐉', price: null, exclusiveFaction: 'got', exclusiveRankLabel: "Kuzey'in Kralı'na Özel", desc: 'Ejderha ateşi ve Kuzey buz fırtınasının ekran ortasında çarpışması.', displayColor: '#38bdf8' },
    { id: 'cap-mafia-entrance', name: 'The Godfather Strings', icon: '🌹', price: null, exclusiveFaction: 'mafia', exclusiveRankLabel: "Yeraltı Baronu'na Özel", desc: 'Yukarıdan inen kukla ipleri, dökülen gül yaprakları ve Casa Nostra mührü.', displayColor: '#dc2626' },
    { id: 'cap-jojo-entrance', name: 'Gold Experience Requiem', icon: '🏹', price: null, exclusiveFaction: 'jojo', exclusiveRankLabel: "Wonder of U'ya Özel", desc: 'Zaman kırılması katmanları ve Altın Requiem Oku: RETURN TO ZERO.', displayColor: '#c084fc' },
    { id: 'cap-lejyon-entrance', name: 'Ave Caesar (SPQR)', icon: '🏛️', price: null, exclusiveFaction: 'lejyon', exclusiveRankLabel: "Caesar'a Özel", desc: 'İmparatorluk kızıl sancakları ve altın kartal: VENI · VIDI · VICI.', displayColor: '#eab308' },
    { id: 'cap-dune-entrance', name: 'Dune: SHAI-HULUD & THE VOICE', icon: '🏜️', price: null, exclusiveFaction: 'dune', exclusiveRankLabel: "Kwisatz Haderach'a Özel", desc: 'Sismik kumul fırtınası, mavi baharat tutulması ve "FEAR IS THE MIND-KILLER"!', displayColor: '#38bdf8' },
    { id: 'cap-samurai-entrance', name: 'Kensei: INK SLASH (IAIDO)', icon: '⚔️', price: null, exclusiveFaction: 'samurai', exclusiveRankLabel: "Musashi'ye Özel", desc: 'Ekranı çapraz yaran Kurosawa siyah-beyaz katana darbesi ve uçuşan kızıl yapraklar!', displayColor: '#f43f5e' },
    { id: 'cap-cosmic-entrance', name: 'Interstellar: EVENT HORIZON', icon: '🕳️', price: null, exclusiveFaction: 'cosmic', exclusiveRankLabel: "Gargantua'ya Özel", desc: 'Bükülen Gargantua kara deliği, kilise orgu yükselişi ve olay ufku geçişi!', displayColor: '#818cf8' },
    { id: 'cap-mgs-entrance', name: 'MGS: CODEC CALL [ ! ]', icon: '❗', price: null, exclusiveFaction: 'metalgear', exclusiveRankLabel: "Big Boss'a Özel", desc: 'İkonik Metal Gear [ ! ] alarm çanı, yeşil Codec sinyali ve "KEPT YOU WAITING, HUH?"', displayColor: '#2dd4bf' },
    { id: 'ent-ach-platinum', name: 'Giriş: Platin Plaket (%100)', icon: '🏆', price: null, milestoneReq: 62, exclusiveMilestoneLabel: '🏆 62/62 TÜM BAŞARIM ÖDÜLÜ', desc: 'Satın alınamaz! 62/62 tüm başarımları açanlara özel: Prizmatik platin plaket patlaması ve konfeti seli!', displayColor: '#e879f9' }
  ],
  /* --- DEDICATED TOP 3 LEADERBOARD BARONLAR PRESTIGE CATEGORY (NOT FOR SALE!) --- */
  top3: [
    // 🥇 #1 — THE ONE-EYED KING
    {
      id: 'top1-king-theme', slot: 'themes', exclusiveTopRank: 1, exclusiveRankLabel: '🥇 #1 THE ONE-EYED KING',
      name: 'Taht: The One-Eyed King', tag: 'BARON #1 TEMA', icon: '👑', price: null,
      desc: 'Sıralama 1.\'sine özel: Kızıl örümcek zambakları, kırık cam tutulması, kızıl tek göz ve kraliyet çerçevesi!',
      chatColor: '#f43f5e', chatPrefix: '👑', previewGradient: 'radial-gradient(circle at 50% 30%,#881337 0%,#140409 62%,#050204 100%)', accentHex: '#f43f5e'
    },
    {
      id: 'top1-king-frame', slot: 'frames', exclusiveTopRank: 1, exclusiveRankLabel: '🥇 #1 THE ONE-EYED KING',
      name: 'Tek Gözlü Kral Tacı', icon: '👑', price: null,
      desc: 'Sıralama 1.\'sine özel: Obsidyen-altın imparator tacı, parlayan kızıl Kakugan gözü ve yakut halo.',
      accentHex: '#f43f5e', borderStyle: '2px solid #f43f5e', shadowStyle: '0 0 30px rgba(225,29,72,0.65)',
      renderOverlay: () => _renderTop3FrameSvg(1)
    },
    {
      id: 'top1-king-ent', slot: 'entrances', exclusiveTopRank: 1, exclusiveRankLabel: '🥇 #1 THE ONE-EYED KING',
      name: 'Giriş: The One-Eyed King', icon: '👁️', price: null,
      desc: 'Sıralama 1.\'sine özel: Kırılan kızıl cam parçaları, açılan Tek Gözlü Kral irisi ve düşen örümcek zambakları!',
      displayColor: '#f43f5e'
    },
    // 🥈 #2 — THE HONORABLE ONE
    {
      id: 'top2-honorable-theme', slot: 'themes', exclusiveTopRank: 2, exclusiveRankLabel: '🥈 #2 THE HONORABLE ONE',
      name: 'Gökler: The Honorable One', tag: 'BARON #2 TEMA', icon: '🪽', price: null,
      desc: 'İlk 2\'ye özel: Platin gök bulutları, kutsal geometri halkaları, kırmızı-mavi enerji küreleri ve melek kanatlı halo!',
      chatColor: '#e2e8f0', chatPrefix: '🪽', previewGradient: 'linear-gradient(135deg,#082f49 0%,#3b0764 52%,#4c0519 100%)', accentHex: '#c084fc'
    },
    {
      id: 'top2-honorable-frame', slot: 'frames', exclusiveTopRank: 2, exclusiveRankLabel: '🥈 #2 THE HONORABLE ONE',
      name: 'Onurlu Platin Halo', icon: '🪽', price: null,
      desc: 'İlk 2\'ye özel: Kanatlı platin halo tacı ve etrafında dönen kırmızı-mavi tekillik küreleri.',
      accentHex: '#c084fc', borderStyle: '2px solid #e2e8f0', shadowStyle: '0 0 28px rgba(192,132,252,0.6)',
      renderOverlay: () => _renderTop3FrameSvg(2)
    },
    {
      id: 'top2-honorable-ent', slot: 'entrances', exclusiveTopRank: 2, exclusiveRankLabel: '🥈 #2 THE HONORABLE ONE',
      name: 'Giriş: The Honorable One', icon: '✨', price: null,
      desc: 'İlk 2\'ye özel: Mavi ve kırmızı kürelerin çarpışıp mor-platin tekilliğe dönüşmesi — "Göklerde ve Yeryüzünde!"',
      displayColor: '#c084fc'
    },
    // 🥉 #3 — PRINCE OF DARKNESS
    {
      id: 'top3-prince-theme', slot: 'themes', exclusiveTopRank: 3, exclusiveRankLabel: '🥉 #3 PRINCE OF DARKNESS',
      name: 'Katedral: Prince of Darkness', tag: 'BARON #3 TEMA', icon: '🦇', price: null,
      desc: 'İlk 3\'e özel: Gotik katedral vitray ay ışığı, süzülen gölge kuzgunları, mor uçurum sisi ve yarasa tacı!',
      chatColor: '#c084fc', chatPrefix: '🦇', previewGradient: 'radial-gradient(circle at 50% 25%,#4c1d95 0%,#140524 58%,#06020a 100%)', accentHex: '#a855f7'
    },
    {
      id: 'top3-prince-frame', slot: 'frames', exclusiveTopRank: 3, exclusiveRankLabel: '🥉 #3 PRINCE OF DARKNESS',
      name: 'Karanlıklar Prensi Diademi', icon: '🦇', price: null,
      desc: 'İlk 3\'e özel: Gotik obsidyen yarasa kanatlı taç ve kan kırmızısı ametist taşı.',
      accentHex: '#a855f7', borderStyle: '2px solid #a855f7', shadowStyle: '0 0 28px rgba(200,169,110,0.32)',
      renderOverlay: () => _renderTop3FrameSvg(3)
    },
    {
      id: 'top3-prince-ent', slot: 'entrances', exclusiveTopRank: 3, exclusiveRankLabel: '🥉 #3 PRINCE OF DARKNESS',
      name: 'Giriş: Prince of Darkness', icon: '🌑', price: null,
      desc: 'İlk 3\'e özel: Katedral çanı, kanlı ay vitray penceresi ve ekrandan fırlayan karanlık kuzgun sürüsü!',
      displayColor: '#a855f7'
    }
  ],
  /* --- NEW STORE PRODUCT TYPE 1: ANIMATED NAMEPLATE AURAS (PROFILE, CHAT, CARDS, TOP 10) --- */
  nameEffects: [
    {
      id: 'aura-liquid-gold', name: 'Altın Sıvı Parıltı', icon: '✨', price: 450000,
      cssClass: 'name-aura-liquid-gold', accentHex: '#facc15',
      desc: 'Profilinde, kulüp sohbetinde ve üye kartlarında kod adının üzerinden sıvı altın ışıltısı akar.'
    },
    {
      id: 'aura-cyber-glitch', name: 'Cyberpunk RGB Glitch', icon: '⚡', price: 550000,
      cssClass: 'name-aura-cyber-glitch', accentHex: '#38bdf8',
      desc: 'Kod adını elektrik camgöbeği ve neon pembe kromatik glitch sarsıntısıyla parlatır.'
    },
    {
      id: 'aura-inferno', name: 'Cehennem Koru (Inferno)', icon: '🔥', price: 650000,
      cssClass: 'name-aura-inferno', accentHex: '#f97316',
      desc: 'Kod adın ateş kırmızısı ve kor sarısı alevlerle titreşerek karanlıkta parlar.'
    },
    {
      id: 'aura-vaporwave', name: 'Vaporwave Neon Tüp', icon: '🌴', price: 500000,
      cssClass: 'name-aura-vaporwave', accentHex: '#ec4899',
      desc: '1989 Miami synthwave camgöbeği-pembe neon geçişi ve ritmik parıltı.'
    },
    {
      id: 'aura-astral', name: 'Kozmik Yıldız Tozu', icon: '🌌', price: 850000,
      cssClass: 'name-aura-astral', accentHex: '#c084fc',
      desc: 'Mor-platin-buz mavisi yıldız tozu geçişli elit sinema ilahı tipografisi.'
    },
    {
      id: 'aura-blood-moon', name: 'Kan Ayı Nabzı', icon: '🩸', price: 520000,
      cssClass: 'name-aura-blood-moon', accentHex: '#f43f5e',
      desc: 'Yharnam gecelerinden koyu yakut kızılı nabız atışı ve kan parıltısı.'
    },
    {
      id: 'aura-emerald-matrix', name: 'Matrix Terminal Fosforu', icon: '🟩', price: 480000,
      cssClass: 'name-aura-emerald-matrix', accentHex: '#4ade80',
      desc: 'CRT fosfor yeşili tarama parlaması ve siber glitch titreşimi.'
    },
    {
      id: 'aura-royal-amethyst', name: 'Kraliyet Ametist', icon: '🔮', price: 620000,
      cssClass: 'name-aura-royal-amethyst', accentHex: '#e879f9',
      desc: 'Kadavraflix\'in mor-kadife kızıl imzasına özel akışkan ametist parıltısı.'
    },
    {
      id: 'aura-frost-valyria', name: 'Valyria Buz Kristali', icon: '❄️', price: 580000,
      cssClass: 'name-aura-frost-valyria', accentHex: '#38bdf8',
      desc: 'Kuzeyin donmuş buz mavisi-beyaz kristal geçişi ve soğuk hale.'
    },
    {
      id: 'aura-ach-25', name: 'Şövalye Prizma Aurası', icon: '💎', price: null,
      milestoneReq: 25, exclusiveMilestoneLabel: '25 BAŞARIM ÖDÜLÜ',
      cssClass: 'name-aura-prism-diamond', accentHex: '#e879f9',
      desc: 'Satın alınamaz! 25 başarım eşiğine ulaşanlara özel holografik elmas prizma isim parıltısı.'
    },
    {
      id: 'aura-ach-72', name: 'Obsidyen Güneş Aurası', icon: '☀️', price: null,
      milestoneReq: 72, exclusiveMilestoneLabel: '72 BAŞARIM ÖDÜLÜ',
      cssClass: 'name-aura-liquid-gold', accentHex: '#d4b06a',
      desc: 'Satın alınamaz! 72 başarım eşiğine ulaşan gölge koleksiyonerlere özel saf altın sıvı güneş parıltısı.'
    }
  ],
  /* --- NEW STORE PRODUCT TYPE 2: DESKTOP CLICK & MOBILE TAP MICRO-VFX --- */
  clickFx: [
    {
      id: 'click-menacing', name: 'JoJo: ゴゴゴ Menacing', icon: '🟣', price: 350000,
      accentHex: '#c084fc',
      desc: 'Bilgisayarda tıkladığın veya telefonda dokunduğun her noktada mor-pembe ゴゴゴ manga glifleri yükselir!'
    },
    {
      id: 'click-matrix', name: 'Matrix: Kod Kıvılcımı', icon: '🟩', price: 300000,
      accentHex: '#4ade80',
      desc: 'Her dokunuşta zümrüt yeşili 0/1 ve katakana dijital kod kıvılcımları saçılır!'
    },
    {
      id: 'click-crimson', name: 'Tarantino: Kızıl Sıçrama', icon: '🩸', price: 380000,
      accentHex: '#ef4444',
      desc: 'Her tık ve dokunuşta sinematik keskin kızıl sıçrama halkası ve damlacıkları patlar!'
    },
    {
      id: 'click-sandevistan', name: 'Sandevistan: Kromatik Şok', icon: '⚡', price: 480000,
      accentHex: '#facc15',
      desc: 'Sarı, camgöbeği ve pembe 3 katmanlı yüksek hızlı nöral şok halkaları yayılır!'
    },
    {
      id: 'click-starlight', name: 'Kozmik Süpernova', icon: '✦', price: 340000,
      accentHex: '#e879f9',
      desc: 'Her dokunuşta mor, gül ve beyaz 4 köşeli süpernova yıldızları parlar!'
    },
    {
      id: 'click-void', name: 'Gojo: Sınırsız Boşluk', icon: '🌌', price: 460000,
      accentHex: '#a855f7',
      desc: 'Dokunduğun yerde mor-siyah boyut kırılması halkaları ve kozmik enerji kıvılcımları açılır!'
    },
    {
      id: 'click-sakura', name: 'Örümcek Zambağı', icon: '🌺', price: 390000,
      accentHex: '#f43f5e',
      desc: 'Her dokunuşta havaya süzülen kızıl-pembe örümcek zambağı yaprakları dağılır!'
    },
    {
      id: 'click-cyber-hex', name: 'NERV: A.T. Field Kalkanı', icon: '🔶', price: 440000,
      accentHex: '#f97316',
      desc: 'Dokunduğun noktada Evangelion turuncu-kızıl enerji kalkanı ve uyarı glifleri çakar!'
    },
    {
      id: 'click-ach-45', name: 'Altın Kupa Kıvılcımı', icon: '🏆', price: null,
      milestoneReq: 45, exclusiveMilestoneLabel: '🏆 45 BAŞARIM ÖDÜLÜ',
      accentHex: '#facc15',
      desc: 'Satın alınamaz! 45 başarım eşiğine ulaşanlara özel: her tık/dokunuşta altın kupa ve elmas yıldızları patlar!'
    }
  ],
  /* --- NEW STORE PRODUCT TYPE 3: COLLECTIBLE PROFILE & CHAT SEALS (MÜHÜRLER) --- */
  badges: [
    {
      id: 'badge-35mm', name: '35mm Kült Sinefil', icon: '🎞️', label: '35MM', price: 180000,
      bg: 'rgba(200,169,110,0.12)', border: '#c084fc', color: '#f3e8ff',
      desc: 'Profilinde, sohbet odasında ve üye vitrininde adının yanında 35mm sinema mührü taşır.'
    },
    {
      id: 'badge-nightowl', name: 'Gece Seansı Müdavimi', icon: '🌙', label: 'GECE SEANSI', price: 220000,
      bg: 'rgba(56,189,248,0.18)', border: '#38bdf8', color: '#e0f2fe',
      desc: 'Gece yarısı filmlerinin vazgeçilmez müdavimleri için ay ışığı mührü.'
    },
    {
      id: 'badge-villain', name: 'Yeraltı Kötüsü (MF)', icon: '🎭', label: 'VILLAIN', price: 320000,
      bg: 'rgba(34,197,94,0.18)', border: '#4ade80', color: '#dcfce7',
      desc: 'ALL CAPS ruhunu taşıyanlar için zümrüt çelik süper-kötü rozeti.'
    },
    {
      id: 'badge-bloodhunter', name: 'Yharnam Avcısı', icon: '🩸', label: 'HUNTER', price: 360000,
      bg: 'rgba(225,29,72,0.22)', border: '#f43f5e', color: '#ffe4e6',
      desc: 'Kan Ayı altında avlananlar için kızıl Avcı Mührü.'
    },
    {
      id: 'badge-phantom', name: 'Hayalet Gözcü', icon: '👁️', label: 'OBSERVER', price: 420000,
      bg: 'rgba(148,163,184,0.2)', border: '#cbd5e1', color: '#f8fafc',
      desc: 'Paralel evrenleri sessizce izleyenler için gizli Gözcü kimlik mührü.'
    },
    {
      id: 'badge-abyss', name: 'Geceyarısı Ametisti', icon: '🔮', label: 'ABYSS', price: 500000,
      bg: 'linear-gradient(90deg,rgba(200,169,110,0.19),rgba(217,27,92,0.35))', border: '#e879f9', color: '#fdf4ff',
      desc: 'Kadavraflix\'in mor-kadife kızıl gece kulübü imzasını taşıyan en nadir mühür.'
    },
    {
      id: 'badge-ach-10', name: 'Kupa Koleksiyoneri', icon: '🏅', label: 'KOLEKSİYONER', price: null,
      milestoneReq: 10, exclusiveMilestoneLabel: '🏆 10 BAŞARIM ÖDÜLÜ',
      bg: 'rgba(56,189,248,0.2)', border: '#38bdf8', color: '#e0f2fe',
      desc: 'Satın alınamaz! 10 başarım eşiğine ulaşanlara özel koleksiyoner mührü.'
    },
    {
      id: 'badge-ach-45', name: 'Ölümsüz Arşiv Lordu', icon: '👑', label: 'ARŞİV LORDU', price: null,
      milestoneReq: 45, exclusiveMilestoneLabel: '🏆 45 BAŞARIM ÖDÜLÜ',
      bg: 'linear-gradient(90deg,rgba(244,63,94,0.3),rgba(200,169,110,0.19))', border: '#f43f5e', color: '#ffe4e6',
      desc: 'Satın alınamaz! 45 başarım eşiğine ulaşanlara özel Arşiv Lordu tacı mührü.'
    },
    {
      id: 'badge-ach-62', name: 'Platin Arşiv Üstadı', icon: '🏆', label: 'PLATİN 62', price: null,
      milestoneReq: 62, exclusiveMilestoneLabel: '62 BAŞARIM ÖDÜLÜ',
      bg: 'linear-gradient(90deg,rgba(56,189,248,0.32),rgba(232,121,249,0.42),rgba(250,204,21,0.32))', border: '#ffffff', color: '#ffffff',
      desc: 'Satın alınamaz! 62 başarım eşiğine ulaşan efsanelere özel Platin mühür.'
    },
    {
      id: 'badge-ach-82', name: 'Ölümsüz %100 Efsane', icon: '👑', label: '%100 EFSANE', price: null,
      milestoneReq: 82, exclusiveMilestoneLabel: '82/82 %100 TAMAMLAMA',
      bg: 'linear-gradient(90deg,rgba(212,176,106,0.38),rgba(201,59,59,0.42),rgba(212,176,106,0.38))', border: '#d4b06a', color: '#fef3c7',
      desc: 'Satın alınamaz! 82/82 tüm başarımları (20 gizli dahil) tamamlayan ölümsüz sinema efsanelerine özel mühür.'
    }
  ],
  /* --- NEW STORE PRODUCT TYPE 4: CHAT MESSAGE BUBBLE SKINS (SOHBET BALONLARI) --- */
  chatBubbles: [
    { id: 'bubble-vhs-tape', name: 'VHS Kaset Bandı', icon: '📼', price: 240000, cssClass: 'chat-bubble-vhs-tape', desc: '80\'ler VHS tarama çizgileri ve camgöbeği-pembe kromatik kenarlı sohbet balonu.' },
    { id: 'bubble-crimson-parchment', name: 'Kanlı Parşömen', icon: '🩸', price: 260000, cssClass: 'chat-bubble-crimson-parchment', desc: 'Gotik koyu kızıl kadife arka plan ve parlak yakut çerçeveli sohbet balonu.' },
    { id: 'bubble-neon-terminal', name: 'Matrix Terminal', icon: '🟩', price: 220000, cssClass: 'chat-bubble-neon-terminal', desc: 'Zümrüt fosfor yeşili monospace hacker konsolu mesaj kutusu.' },
    { id: 'bubble-velvet-violet', name: 'Geceyarısı Ametisti', icon: '🔮', price: 320000, cssClass: 'chat-bubble-velvet-violet', desc: 'Kadavraflix\'in mor-kadife kızıl geçişli lüks cam sohbet balonu.' },
    { id: 'bubble-comic-halftone', name: 'Çizgi Roman Halftone', icon: '🕷️', price: 290000, cssClass: 'chat-bubble-comic-halftone', desc: 'Keskin pembe kenarlı ve camgöbeği gölgeli Spider-Verse çizgi roman balonu.' },
    { id: 'bubble-gilded-baron', name: 'İmparatorluk Mermeri', icon: '🏛️', price: 380000, cssClass: 'chat-bubble-gilded-baron', desc: 'Platin üst ışık kırılmalı obsidyen mermer elit sohbet balonu.' },
    { id: 'bubble-ach-20', name: 'Platin Kupa Balonu', icon: '🏆', price: null, milestoneReq: 20, exclusiveMilestoneLabel: '🏆 20 BAŞARIM ÖDÜLÜ', cssClass: 'chat-bubble-platinum-trophy', desc: 'Satın alınamaz! 20 başarım eşiğine ulaşanlara özel prizmatik platin kenarlı sohbet balonu.' }
  ]
};

function getChatBubbleClass(bubbleId) {
  if (!bubbleId) return '';
  const b = (karmaMarketItems.chatBubbles || []).find(i => i.id === bubbleId);
  return b ? b.cssClass : '';
}

function renderUserBadgeHtml(badgeId, vipCustomTag = '') {
  const parts = [];
  if (vipCustomTag && String(vipCustomTag).trim()) {
    parts.push(`<span class="kf-user-badge" title="Kadavra VIP Özel Mührü" style="background:linear-gradient(90deg,rgba(192,38,211,0.35),rgba(217,27,92,0.35));border:1px solid #e879f9;color:#fdf4ff;">💎 ${escapeHtml(String(vipCustomTag).trim().slice(0, 16))}</span>`);
  }
  if (badgeId) {
    const b = (karmaMarketItems.badges || []).find(i => i.id === badgeId);
    if (b) parts.push(`<span class="kf-user-badge" title="${escapeAttr(b.name)}" style="background:${b.bg};border:1px solid ${b.border};color:${b.color};">${b.icon} ${escapeHtml(b.label)}</span>`);
  }
  return parts.join(' ');
}

function getNameAuraClass(auraId) {
  if (!auraId) return '';
  const item = (karmaMarketItems.nameEffects || []).find(i => i.id === auraId);
  return item ? item.cssClass : '';
}

let _activeClickVfxId = localStorage.getItem('kadavra_my_clickfx') || null;
let _clickVfxBound = false;

function triggerClickVfxAt(x, y, overrideFxId = null) {
  const fxId = overrideFxId || _activeClickVfxId;
  if (!fxId || document.body.classList.contains('watching-movie')) return;
  const cx = typeof x === 'number' ? x : window.innerWidth / 2;
  const cy = typeof y === 'number' ? y : window.innerHeight / 2;

  if (fxId === 'click-sandevistan') {
    ['#facc15', '#38bdf8', '#f43f5e'].forEach((col, i) => {
      const r = document.createElement('div');
      r.className = 'kf-click-vfx-ring';
      const sz = 28 + i * 10;
      r.style.cssText = `left:${cx + (i - 1) * 6}px;top:${cy}px;width:${sz}px;height:${sz}px;border:2.5px solid ${col};box-shadow:0 0 12px ${col};animation-delay:${i * 40}ms;`;
      document.body.appendChild(r);
      setTimeout(() => r.remove(), 660);
    });
    return;
  }

  const presets = {
    'click-menacing': { glyphs: ['ゴ', 'ゴ', 'ド', '★'], colors: ['#c084fc', '#f472b6', '#facc15'], count: 5, font: "'Noto Serif JP', serif", size: '18px' },
    'click-matrix': { glyphs: ['0', '1', 'ｱ', 'ｶ', 'ﾃ', '9'], colors: ['#4ade80', '#22c55e', '#dcfce7'], count: 6, font: "'JetBrains Mono', monospace", size: '13px' },
    'click-crimson': { glyphs: ['●', '◆', '✦', '●'], colors: ['#ef4444', '#dc2626', '#fca5a5'], count: 6, font: 'sans-serif', size: '11px' },
    'click-starlight': { glyphs: ['✦', '✧', '⋆', '★'], colors: ['#e879f9', '#ffffff', '#7dd3fc', '#c084fc'], count: 7, font: 'sans-serif', size: '15px' },
    'click-void': { glyphs: ['◉', '∞', '◈', '✦'], colors: ['#a855f7', '#38bdf8', '#f5d0fe'], count: 6, font: "'JetBrains Mono', monospace", size: '14px' },
    'click-sakura': { glyphs: ['❀', '✿', '❁', '✦'], colors: ['#f43f5e', '#fb7185', '#fda4af'], count: 6, font: 'sans-serif', size: '15px' },
    'click-cyber-hex': { glyphs: ['⬡', '⬢', '▲', '◆'], colors: ['#f97316', '#ef4444', '#fef08a'], count: 6, font: 'sans-serif', size: '14px' },
    'click-ach-45': { glyphs: ['🏆', '✦', '👑', '💎'], colors: ['#facc15', '#e879f9', '#38bdf8', '#ffffff'], count: 7, font: 'sans-serif', size: '15px' }
  };
  const cfg = presets[fxId];
  if (!cfg) return;

  const ring = document.createElement('div');
  ring.className = 'kf-click-vfx-ring';
  ring.style.cssText = `left:${cx}px;top:${cy}px;width:24px;height:24px;border:2px solid ${cfg.colors[0]};box-shadow:0 0 10px ${cfg.colors[0]};`;
  document.body.appendChild(ring);
  setTimeout(() => ring.remove(), 620);

  for (let i = 0; i < cfg.count; i++) {
    const g = document.createElement('span');
    g.className = 'kf-click-vfx-glyph';
    const ang = (Math.PI * 2 * i) / cfg.count + (Math.random() - 0.5) * 0.6;
    const dist = 24 + Math.random() * 28;
    const col = cfg.colors[i % cfg.colors.length];
    g.textContent = cfg.glyphs[Math.floor(Math.random() * cfg.glyphs.length)];
    g.style.left = `${cx}px`;
    g.style.top = `${cy}px`;
    g.style.color = col;
    g.style.fontFamily = cfg.font;
    g.style.fontSize = cfg.size;
    g.style.textShadow = `0 0 10px ${col}`;
    g.style.setProperty('--dx', `${(Math.cos(ang) * dist).toFixed(1)}px`);
    g.style.setProperty('--dy', `${(Math.sin(ang) * dist - 14).toFixed(1)}px`);
    g.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 38)}deg`);
    document.body.appendChild(g);
    setTimeout(() => g.remove(), 750);
  }
}

function setActiveClickVfx(fxId, persist = true) {
  _activeClickVfxId = fxId || null;
  if (persist) {
    if (fxId) localStorage.setItem('kadavra_my_clickfx', fxId);
    else localStorage.removeItem('kadavra_my_clickfx');
  }
  if (!_clickVfxBound) {
    _clickVfxBound = true;
    window.addEventListener('pointerdown', e => {
      if (_activeClickVfxId) triggerClickVfxAt(e.clientX, e.clientY);
    }, { passive: true });
  }
}
if (_activeClickVfxId) setActiveClickVfx(_activeClickVfxId, false);

function findMarketItemById(slotOrTab, itemId) {
  if (!itemId) return null;
  const direct = (karmaMarketItems[slotOrTab] || []).find(i => i.id === itemId);
  if (direct) return direct;
  return (karmaMarketItems.top3 || []).find(i => i.id === itemId) || null;
}

const TOP3_MIN_KARMA = { 1: 100000, 2: 50000, 3: 25000 };

function isTop3Unlocked(item, userRank, userData = null) {
  if (!item || !item.exclusiveTopRank) return false;
  // Her baron YALNIZCA kendi tam sırasının kozmetiğini kullanır (#1 sadece #1, #2 sadece #2, #3 sadece #3)
  if (typeof userRank !== 'number' || userRank !== item.exclusiveTopRank) return false;
  const minKarma = TOP3_MIN_KARMA[item.exclusiveTopRank] || 25000;
  if (!userData) return true;
  return !!userData.infiniteKarma || (Number(userData.karma) || 0) >= minKarma;
}

function isMilestoneCosmeticUnlocked(item, userData) {
  if (!item || !item.milestoneReq) return false;
  const d = userData || {};
  const count = Object.keys(d.achievements || {}).length;
  return count >= item.milestoneReq;
}

function applyAvatarFrame(frameId, ppEl, overlayEl, activeThemeId = null, allowDualLayer = false) {
  if (ppEl) {
    ppEl.style.border = '';
    ppEl.style.boxShadow = '';
    ppEl.style.filter = '';
  }
  if (overlayEl) overlayEl.innerHTML = '';

  if (activeThemeId && !(allowDualLayer && frameId)) {
    const themeOverlay = getThemeAvatarOverlay(activeThemeId);
    if (overlayEl && themeOverlay) overlayEl.innerHTML = themeOverlay;
    return;
  }

  if (!frameId) return;
  const frame = findMarketItemById('frames', frameId);
  if (!frame) return;
  if (ppEl) {
    ppEl.style.border = frame.borderStyle;
    ppEl.style.boxShadow = frame.shadowStyle;
  }
  if (overlayEl && frame.renderOverlay) overlayEl.innerHTML = frame.renderOverlay();
}

/* ==========================================================================
   MULTI-LAYER AAA PROCEDURAL THEME BACKGROUNDS ($2M FEEL!)
   ========================================================================== */

let _themeAnimFrame = null;
let _themeResizeHandler = null;

function stopAmbientThemeCanvas() {
  if (_themeAnimFrame) { cancelAnimationFrame(_themeAnimFrame); _themeAnimFrame = null; }
  if (_themeResizeHandler) { window.removeEventListener('resize', _themeResizeHandler); _themeResizeHandler = null; }
  document.getElementById('theme-ambient-canvas')?.remove();
}

const VALID_THEMES = [
  'courier-6', 'fringe-observer', 'got-winter', 'butcher-locker',
  'gyro-sbr', 'gotham-noir', 'tf2-mannco',
  'breaking-bad-lab', 'blade-runner-2049', 'berserk-eclipse',
  'mf-doom-villain', 'akira-neo-tokyo', 'cyberpunk-edgerunners',
  'hotline-miami', 'drive-scorpion', 'black-lodge',
  'bloodborne-yharnam', 'silent-hill-fog', 'matrix-zion', 'spider-verse',
  'cap-sw-theme', 'cap-fo-theme', 'cap-rap-theme', 'cap-lotr-theme',
  'cap-got-theme', 'cap-mafia-theme', 'cap-jojo-theme', 'cap-lejyon-theme',
  'cap-dune-theme', 'cap-samurai-theme', 'cap-cosmic-theme', 'cap-mgs-theme',
  'top1-king-theme', 'top2-honorable-theme', 'top3-prince-theme',
  'theme-ach-platinum'
];

function applyBodyTheme(themeId, isTemporary = false) {
  if (!isTemporary) {
    if (themeId) localStorage.setItem('kadavra_my_theme', themeId);
    else localStorage.removeItem('kadavra_my_theme');
  }
  stopAmbientThemeCanvas();
  const overlay = document.getElementById('body-theme-overlay');
  if (overlay) overlay.innerHTML = '';

  if (!themeId || !VALID_THEMES.includes(themeId)) {
    delete document.body.dataset.theme;
    if (overlay) {
      overlay.style.removeProperty('--kf-theme-bg-img');
      overlay.style.removeProperty('--kf-theme-bg-filter');
      overlay.style.removeProperty('--kf-theme-bg-opacity');
    }
    return;
  }

  document.body.dataset.theme = themeId;
  if (overlay) {
    const art = typeof window.getThemeArt === 'function' ? window.getThemeArt(themeId) : null;
    if (art && art.img) {
      overlay.style.setProperty('--kf-theme-bg-img', `url("${art.img}")`);
      overlay.style.setProperty('--kf-theme-bg-filter', art.filter || 'contrast(1.1) saturate(0.9)');
      overlay.style.setProperty('--kf-theme-bg-opacity', String(art.opacity || 0.36));
    } else {
      overlay.style.removeProperty('--kf-theme-bg-img');
      overlay.style.removeProperty('--kf-theme-bg-filter');
      overlay.style.removeProperty('--kf-theme-bg-opacity');
    }
    if (themeId === 'courier-6') overlay.innerHTML = `<div class="theme-scanline-beam"></div><div class="theme-crt-vignette"></div>`;
    else if (themeId === 'butcher-locker') overlay.innerHTML = `<div class="butcher-spotlight"></div>`;
    else if (themeId === 'gotham-noir') overlay.innerHTML = `<div class="gotham-searchlight"></div>`;
  }
  startAmbientThemeCanvas(themeId);
}

function startAmbientThemeCanvas(themeId) {
  const canvas = document.createElement('canvas');
  canvas.id = 'theme-ambient-canvas';
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');
  let w = 0, h = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  _themeResizeHandler = resize;
  window.addEventListener('resize', resize);

  if (themeId === 'courier-6') {
    // AAA Fallout New Vegas: Pip-Boy Radar + Lucky 38 Skyline + RobCo Hex Stream + Dust Motes
    const words = ['OVERSEER', 'VAULT_TEC', 'GECK', 'ENCLAVE', 'PLATINUM_CHIP', 'MR_HOUSE', 'LUCKY_38', 'NEW_VEGAS', 'ROBCO_OS'];
    const lines = Array.from({ length: 38 }, (_, i) => `${'0x' + (0xA100 + i * 173).toString(16).toUpperCase()}  ::  ${words[i % words.length]}  [OK]`);
    const motes = Array.from({ length: 45 }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: 0.25 + Math.random() * 0.4, vy: -0.15 + Math.random() * 0.3, r: Math.random() * 1.8 + 0.5 }));
    const blips = Array.from({ length: 6 }, () => ({ a: Math.random() * Math.PI * 2, d: 28 + Math.random() * 64 }));
    let scrollY = 0, sweep = 0;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      scrollY = (scrollY + 0.32) % (lines.length * 26);
      sweep += 0.018;

      // Subtle Lucky 38 Tower Silhouette on bottom-right horizon
      const tx = w * 0.85, baseY = h;
      ctx.fillStyle = 'rgba(20, 83, 45, 0.14)';
      ctx.beginPath();
      ctx.moveTo(tx - 12, baseY); ctx.lineTo(tx - 6, baseY - 210); ctx.lineTo(tx + 6, baseY - 210); ctx.lineTo(tx + 12, baseY);
      ctx.fill();
      ctx.beginPath(); ctx.ellipse(tx, baseY - 215, 42, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(tx - 2, baseY - 260, 4, 45);
      // Glowing spire beacon
      ctx.beginPath(); ctx.arc(tx, baseY - 262, 3 + Math.sin(sweep * 3) * 1.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(74, 222, 128, 0.5)'; ctx.fill();

      // Pip-Boy Radar (Bottom Left)
      const rx = 110, ry = h - 110, rr = 82;
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.16)';
      ctx.lineWidth = 1;
      [rr, rr * 0.66, rr * 0.33].forEach(rad => { ctx.beginPath(); ctx.arc(rx, ry, rad, 0, Math.PI * 2); ctx.stroke(); });
      ctx.beginPath(); ctx.moveTo(rx - rr, ry); ctx.lineTo(rx + rr, ry); ctx.moveTo(rx, ry - rr); ctx.lineTo(rx, ry + rr); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.arc(rx, ry, rr, sweep - 0.55, sweep); ctx.closePath();
      ctx.fillStyle = 'rgba(34, 197, 94, 0.14)'; ctx.fill();
      blips.forEach(b => {
        const diff = ((sweep - b.a) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const alpha = Math.max(0.05, 0.7 - diff * 0.45);
        ctx.beginPath(); ctx.arc(rx + Math.cos(b.a) * b.d, ry + Math.sin(b.a) * b.d, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(74, 222, 128, ${alpha})`; ctx.fill();
      });

      // Scrolling RobCo Terminal Stream
      ctx.font = '12px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(74, 222, 128, 0.08)';
      for (let rep = 0; rep < 2; rep++) {
        lines.forEach((ln, i) => {
          const y = i * 26 - scrollY + rep * lines.length * 26;
          if (y > -20 && y < h + 20) ctx.fillText(ln, 24, y);
        });
      }

      // Rad Dust Motes
      for (const m of motes) {
        m.x += m.vx; m.y += m.vy;
        if (m.x > w) m.x = 0; if (m.y < 0) m.y = h; if (m.y > h) m.y = 0;
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(74, 222, 128, 0.22)'; ctx.fill();
      }
      _themeAnimFrame = requestAnimationFrame(draw);
    };
    draw();
  } else if (themeId === 'got-winter') {
    // AAA GoT: Aurora Borealis Ribbons + The Wall Ice Silhouette + 3-Layer Blizzard
    const flakes = Array.from({ length: 160 }, () => {
      const depth = Math.random();
      return { x: Math.random() * w, y: Math.random() * h, r: 0.6 + depth * 2.6, vy: 0.4 + depth * 1.9, vx: -0.4 + depth * 1.1, alpha: 0.12 + depth * 0.55 };
    });
    let t = 0;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      t += 0.008;

      // Northern Aurora Ribbons
      for (let band = 0; band < 3; band++) {
        const grad = ctx.createLinearGradient(0, h * 0.05, 0, h * 0.45);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        grad.addColorStop(0.5, band === 1 ? 'rgba(45, 212, 191, 0.07)' : 'rgba(56, 189, 248, 0.08)');
        grad.addColorStop(1, 'rgba(2, 132, 199, 0)');
        ctx.beginPath();
        ctx.moveTo(0, h * 0.22);
        for (let x = 0; x <= w; x += 60) {
          const y = h * (0.14 + band * 0.06) + Math.sin(x * 0.004 + t + band * 1.6) * 42;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h * 0.45); ctx.lineTo(0, h * 0.45); ctx.closePath();
        ctx.fillStyle = grad; ctx.fill();
      }

      // Jagged Ice Mountains / The Wall Silhouette
      ctx.fillStyle = 'rgba(12, 34, 64, 0.26)';
      ctx.beginPath(); ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 80) {
        const peak = h - 75 - Math.abs(Math.sin(x * 0.007)) * 70 - Math.abs(Math.cos(x * 0.019)) * 35;
        ctx.lineTo(x, peak);
      }
      ctx.lineTo(w, h); ctx.closePath(); ctx.fill();

      // 3-Depth Blizzard Snowfall
      for (const f of flakes) {
        f.y += f.vy; f.x += f.vx + Math.sin(t * 2 + f.y * 0.01) * 0.55;
        if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
        if (f.x > w + 6) f.x = -6; if (f.x < -6) f.x = w + 6;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(224, 242, 254, ${f.alpha})`; ctx.fill();
      }
      _themeAnimFrame = requestAnimationFrame(draw);
    };
    draw();
  } else if (themeId === 'tf2-mannco') {
    // AAA Team Fortress 2: Blueprint Grid + Rotating TF2 Crosshair Wheel + Unusual Scorching Green Embers + RED/BLU Stripes
    const embers = Array.from({ length: 85 }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2.8 + 0.8,
      vy: -(0.6 + Math.random() * 1.4), vx: (Math.random() - 0.5) * 0.7,
      green: Math.random() > 0.42, alpha: 0.2 + Math.random() * 0.45
    }));
    let rot = 0;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      rot += 0.004;

      // Industrial Blueprint Grid
      ctx.strokeStyle = 'rgba(245, 230, 200, 0.04)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

      // Giant Iconic TF2 Authentic 4-Wedge Crosshair Logo Watermark
      drawTf2EmblemCanvas(ctx, w * 0.84, h * 0.52, 185, rot, 'rgba(234, 88, 12, 0.14)');

      // Rising Unusual Scorching Flames & Industrial Sparks
      for (const e of embers) {
        e.y += e.vy; e.x += e.vx + Math.sin(e.y * 0.02) * 0.4;
        if (e.y < -10) { e.y = h + 10; e.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fillStyle = e.green ? `rgba(74, 222, 128, ${e.alpha})` : `rgba(249, 115, 22, ${e.alpha})`;
        ctx.fill();
      }
      _themeAnimFrame = requestAnimationFrame(draw);
    };
    draw();
  } else if (themeId === 'gyro-sbr') {
    // AAA JoJo Part 7 Gyro Zeppeli: Full Golden Rectangle Construction + Logarithmic Spiral + Orbiting Steel Balls + ゴゴゴ
    const sparks = Array.from({ length: 90 }, () => ({
      angle: Math.random() * Math.PI * 2, dist: 35 + Math.random() * Math.max(w, h) * 0.55,
      speed: 0.005 + Math.random() * 0.008, r: Math.random() * 2.4 + 0.7, gold: Math.random() > 0.55
    }));
    const menacing = Array.from({ length: 16 }, (_, i) => ({
      x: Math.random() * w, y: Math.random() * h, vy: -(0.3 + Math.random() * 0.45),
      size: 20 + Math.random() * 20, ch: i % 3 === 0 ? 'ド' : 'ゴ', alpha: 0.06 + Math.random() * 0.1
    }));
    let rot = 0;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      rot += 0.005;
      const cx = w * 0.76, cy = h * 0.56;

      // Golden Rectangle Geometric Grid + Rotating Fibonacci Spiral
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.14)'; ctx.lineWidth = 1.3;
      [60, 97, 157, 254, 411].forEach(sz => { ctx.strokeRect(-sz * 0.5, -sz * 0.31, sz, sz * 0.618); });

      ctx.beginPath();
      for (let t = 0; t < 40; t += 0.12) {
        const r = 3.5 * Math.pow(1.16, t);
        if (r > Math.max(w, h) * 0.85) break;
        const x = Math.cos(t) * r, y = Math.sin(t) * r;
        if (t === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.25)'; ctx.lineWidth = 2.2; ctx.stroke();

      // Twin Orbiting Steel Balls with Spin Trails
      for (let b = 0; b < 2; b++) {
        const a = rot * 4 + b * Math.PI;
        const bx = Math.cos(a) * 145, by = Math.sin(a) * 145;
        ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(16, 185, 129, 0.24)'; ctx.fill();
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
      }
      ctx.restore();

      for (const s of sparks) {
        s.angle += s.speed;
        const x = cx + Math.cos(s.angle) * s.dist, y = cy + Math.sin(s.angle) * s.dist;
        ctx.beginPath(); ctx.arc(x, y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.gold ? 'rgba(250, 204, 21, 0.35)' : 'rgba(52, 211, 153, 0.38)'; ctx.fill();
      }

      for (const m of menacing) {
        m.y += m.vy; if (m.y < -40) { m.y = h + 40; m.x = Math.random() * w; }
        ctx.font = `900 ${m.size}px sans-serif`;
        ctx.fillStyle = `rgba(192, 132, 252, ${m.alpha})`;
        ctx.fillText(m.ch, m.x, m.y);
      }
      _themeAnimFrame = requestAnimationFrame(draw);
    };
    draw();
  } else if (themeId === 'gotham-noir') {
    // AAA Gotham Noir: Gothic Skyline with Lit Windows + Bat-Signal Projection Beam + Lightning + Rain
    const buildings = Array.from({ length: 24 }, (_, i) => ({
      xRatio: i / 24, wRatio: 1 / 22, h: 90 + ((i * 67) % 165), spire: i % 4 === 0
    }));
    const rain = Array.from({ length: 145 }, () => ({
      x: Math.random() * w * 1.2, y: Math.random() * h, len: 14 + Math.random() * 24, vy: 8 + Math.random() * 8, alpha: 0.08 + Math.random() * 0.22
    }));
    let t = 0, flash = 0;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      t += 0.01;
      if (Math.random() < 0.004) flash = 0.22;
      if (flash > 0) {
        ctx.fillStyle = `rgba(254, 249, 195, ${flash})`;
        ctx.fillRect(0, 0, w, h);
        flash = Math.max(0, flash - 0.025);
      }

      // Bat-Signal Spotlight Cone & Cloud Projection
      const sx = w * 0.78 + Math.sin(t * 0.6) * 55, sy = h * 0.22 + Math.cos(t * 0.5) * 18;
      const cone = ctx.createLinearGradient(w * 0.52, h, sx, sy);
      cone.addColorStop(0, 'rgba(250, 204, 21, 0.14)');
      cone.addColorStop(1, 'rgba(250, 204, 21, 0.02)');
      ctx.fillStyle = cone;
      ctx.beginPath(); ctx.moveTo(w * 0.52, h); ctx.lineTo(sx - 56, sy); ctx.lineTo(sx + 56, sy); ctx.closePath(); ctx.fill();

      ctx.beginPath(); ctx.arc(sx, sy, 56, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(250, 204, 21, 0.14)'; ctx.fill();
      // Bat Emblem inside Searchlight
      ctx.save(); ctx.translate(sx, sy); ctx.fillStyle = 'rgba(6, 6, 9, 0.72)';
      ctx.beginPath();
      ctx.moveTo(-36, 4); ctx.quadraticCurveTo(-22, -16, -8, -4); ctx.lineTo(-4, -15); ctx.lineTo(0, -8); ctx.lineTo(4, -15); ctx.lineTo(8, -4);
      ctx.quadraticCurveTo(22, -16, 36, 4); ctx.quadraticCurveTo(18, 2, 10, 12); ctx.quadraticCurveTo(4, 5, 0, 16); ctx.quadraticCurveTo(-4, 5, -10, 12); ctx.quadraticCurveTo(-18, 2, -36, 4);
      ctx.fill(); ctx.restore();

      // Gothic Gotham Skyline
      ctx.fillStyle = 'rgba(8, 8, 13, 0.62)';
      buildings.forEach(b => {
        const bx = b.xRatio * w, bw = b.wRatio * w + 6, by = h - b.h;
        ctx.fillRect(bx, by, bw, b.h);
        if (b.spire) { ctx.beginPath(); ctx.moveTo(bx + bw / 2, by - 40); ctx.lineTo(bx + bw * 0.25, by); ctx.lineTo(bx + bw * 0.75, by); ctx.fill(); }
      });

      // Heavy Diagonal Noir Rain
      ctx.lineWidth = 1;
      for (const r of rain) {
        r.y += r.vy; r.x -= 1.8;
        if (r.y > h + 20) { r.y = -20; r.x = Math.random() * w * 1.25; }
        ctx.strokeStyle = `rgba(250, 204, 21, ${r.alpha})`;
        ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - 4, r.y + r.len); ctx.stroke();
      }
      _themeAnimFrame = requestAnimationFrame(draw);
    };
    draw();
  } else if (themeId === 'butcher-locker') {
    // AAA Slaughterhouse: Pendulum-Swinging Hanging Chains & Meat Hooks + Crimson Mist + Embers
    const chains = Array.from({ length: 7 }, (_, i) => ({
      x: (i + 0.5) * (w / 7), len: 140 + (i % 3) * 85, phase: i * 1.1, amp: 0.08 + (i % 2) * 0.05
    }));
    const embers = Array.from({ length: 70 }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2.2 + 0.6, vy: -(0.4 + Math.random() * 0.9), alpha: 0.15 + Math.random() * 0.4
    }));
    let t = 0;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      t += 0.016;
      chains.forEach((c, idx) => {
        const cx = (idx + 0.5) * (w / chains.length);
        const angle = Math.sin(t + c.phase) * c.amp;
        const endX = cx + Math.sin(angle) * c.len, endY = Math.cos(angle) * c.len;
        ctx.strokeStyle = 'rgba(127, 29, 29, 0.38)';
        ctx.lineWidth = 3;
        ctx.setLineDash([7, 5]);
        ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(endX, endY); ctx.stroke();
        ctx.setLineDash([]);
        // Hook curve
        ctx.strokeStyle = 'rgba(185, 28, 28, 0.45)';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(endX, endY + 14, 14, -Math.PI * 0.4, Math.PI * 1.1); ctx.stroke();
      });
      for (const e of embers) {
        e.y += e.vy; if (e.y < -10) { e.y = h + 10; e.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(220, 38, 38, ${e.alpha})`; ctx.fill();
      }
      _themeAnimFrame = requestAnimationFrame(draw);
    };
    draw();
  } else if (themeId === 'fringe-observer') {
    // AAA Fringe Division: Dual-Universe Oscillating Sine Waves + Quantum Glyphs + Telemetry Coordinates
    const glyphs = ['Ψ', 'Ω', 'Δ', 'φ', '42.36°N', '71.05°W', 'PRIME', 'ALT-UNIVERSE', 'AMBER_311', 'OBSERVER'];
    const nodes = Array.from({ length: 42 }, () => ({
      x: Math.random() * w, y: Math.random() * h, vy: -(0.18 + Math.random() * 0.35),
      text: glyphs[Math.floor(Math.random() * glyphs.length)], alpha: 0.07 + Math.random() * 0.14
    }));
    let t = 0;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      t += 0.015;

      // Dual Parallel Universe Interference Waves (Blue Prime vs Red Alternate)
      for (let u = 0; u < 2; u++) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 24) {
          const y = h * 0.5 + Math.sin(x * 0.008 + t * (u === 0 ? 1 : -1.2) + u) * 58 + Math.cos(x * 0.003 - t) * 24;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = u === 0 ? 'rgba(56, 189, 248, 0.13)' : 'rgba(239, 68, 68, 0.09)';
        ctx.lineWidth = 1.6; ctx.stroke();
      }

      // Giant Stylized Fringe Glyph Watermark (Glowing Concentric Amber Ring & Dots)
      const gx = w * 0.84, gy = h * 0.5;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(gx, gy, 110, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(gx, gy, 72 + Math.sin(t) * 6, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = t * 0.3 + (i * Math.PI) / 3;
        ctx.beginPath(); ctx.arc(gx + Math.cos(a) * 110, gy + Math.sin(a) * 110, 4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)'; ctx.fill();
      }

      ctx.font = '11px "JetBrains Mono", monospace';
      for (const n of nodes) {
        n.y += n.vy; if (n.y < -20) { n.y = h + 20; n.x = Math.random() * w; }
        ctx.fillStyle = `rgba(148, 163, 184, ${n.alpha})`; ctx.fillText(n.text, n.x, n.y);
      }
      _themeAnimFrame = requestAnimationFrame(draw);
    };
    draw();
  } else if (themeId === 'breaking-bad-lab') {
    // AAA Heisenberg: Albuquerque Desert Chemical Fumes + Crystalline Blue C10H15N Hex Lattices + Floating [Br][Ba] Periodic Cards
    const crystals = Array.from({ length: 34 }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 10 + Math.random() * 24,
      vy: -(0.2 + Math.random() * 0.5), vx: (Math.random() - 0.5) * 0.3, rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.008
    }));
    const fumes = Array.from({ length: 16 }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 90 + Math.random() * 140, vy: -(0.22 + Math.random() * 0.35), green: Math.random() > 0.45
    }));
    let t = 0;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      t += 0.012;

      // Rising Chemical Vapor Clouds (Emerald & Sky Blue)
      for (const f of fumes) {
        f.y += f.vy; if (f.y < -f.r) { f.y = h + f.r; f.x = Math.random() * w; }
        const g = ctx.createRadialGradient(f.x, f.y, 6, f.x, f.y, f.r);
        g.addColorStop(0, f.green ? 'rgba(34, 197, 94, 0.075)' : 'rgba(56, 189, 248, 0.075)');
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      }

      // Giant Periodic Table [Br] / [Ba] Holographic Watermarks (Right Side)
      const drawTile = (tx, ty, sym, num) => {
        ctx.save(); ctx.translate(tx, ty);
        ctx.fillStyle = 'rgba(20, 83, 45, 0.16)'; ctx.strokeStyle = 'rgba(74, 222, 128, 0.28)'; ctx.lineWidth = 2;
        ctx.fillRect(0, 0, 86, 86); ctx.strokeRect(0, 0, 86, 86);
        ctx.font = '700 12px "JetBrains Mono", monospace'; ctx.fillStyle = 'rgba(134, 239, 172, 0.4)'; ctx.fillText(num, 8, 18);
        ctx.font = '900 40px "Outfit", sans-serif'; ctx.fillStyle = 'rgba(240, 253, 244, 0.25)'; ctx.fillText(sym, 16, 66);
        ctx.restore();
      };
      drawTile(w * 0.82, h * 0.28 + Math.sin(t) * 8, 'Br', '35');
      drawTile(w * 0.85, h * 0.43 + Math.cos(t) * 8, 'Ba', '56');

      // Drifting 99.1% Pure Blue Crystalline Hexagons
      for (const c of crystals) {
        c.y += c.vy; c.x += c.vx; c.rot += c.vr;
        if (c.y < -40) { c.y = h + 40; c.x = Math.random() * w; }
        ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.34)'; ctx.fillStyle = 'rgba(14, 165, 233, 0.09)'; ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          const px = Math.cos(a) * c.r, py = Math.sin(a) * c.r;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      _themeAnimFrame = requestAnimationFrame(draw);
    };
    draw();
  } else if (themeId === 'blade-runner-2049') {
    // AAA Blade Runner 2049: Cyberpunk LA Skyline + Flying Spinner Hovercars + Volumetric Neon Fog Beams + Heavy Neon Rain
    const rain = Array.from({ length: 165 }, () => ({
      x: Math.random() * w * 1.2, y: Math.random() * h, len: 16 + Math.random() * 28,
      vy: 10 + Math.random() * 10, pink: Math.random() > 0.52, a: 0.12 + Math.random() * 0.24
    }));
    const spinners = Array.from({ length: 6 }, (_, i) => ({
      x: Math.random() * w, y: h * (0.18 + i * 0.09), vx: (i % 2 === 0 ? 1 : -1) * (1.2 + Math.random() * 2.2), size: 3 + (i % 3)
    }));
    const towers = Array.from({ length: 22 }, (_, i) => ({
      xRatio: i / 22, wRatio: 1 / 20, h: 110 + ((i * 83) % 210), neon: i % 3 === 0 ? '#f43f5e' : (i % 3 === 1 ? '#38bdf8' : '#fb923c')
    }));
    let t = 0;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      t += 0.012;

      // Sweeping Cyberpunk Searchlight Fog Cones (Cyan & Magenta)
      for (let b = 0; b < 2; b++) {
        const bx = b === 0 ? w * 0.2 : w * 0.8;
        const tx = bx + Math.sin(t * (b === 0 ? 0.5 : -0.45) + b) * 260;
        const cg = ctx.createLinearGradient(bx, h, tx, 0);
        cg.addColorStop(0, b === 0 ? 'rgba(56, 189, 248, 0.14)' : 'rgba(244, 63, 94, 0.14)');
        cg.addColorStop(1, 'transparent');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.moveTo(bx - 16, h); ctx.lineTo(tx - 110, 0); ctx.lineTo(tx + 110, 0); ctx.lineTo(bx + 16, h); ctx.closePath(); ctx.fill();
      }

      // Dystopian Mega-Skyscrapers with Glowing Neon Edge Strips
      towers.forEach(tw => {
        const bx = tw.xRatio * w, bw = tw.wRatio * w + 4, by = h - tw.h;
        ctx.fillStyle = 'rgba(7, 5, 14, 0.65)';
        ctx.fillRect(bx, by, bw, tw.h);
        ctx.fillStyle = tw.neon; ctx.globalAlpha = 0.22;
        ctx.fillRect(bx + 4, by + 10, 2, tw.h * 0.55);
        ctx.globalAlpha = 1;
      });

      // Flying Spinner Police Traffic Trails
      for (const sp of spinners) {
        sp.x += sp.vx;
        if (sp.x > w + 80) sp.x = -80; if (sp.x < -80) sp.x = w + 80;
        const tail = sp.vx > 0 ? -42 : 42;
        const lg = ctx.createLinearGradient(sp.x, sp.y, sp.x + tail, sp.y);
        lg.addColorStop(0, sp.vx > 0 ? 'rgba(56, 189, 248, 0.8)' : 'rgba(244, 63, 94, 0.85)');
        lg.addColorStop(1, 'transparent');
        ctx.strokeStyle = lg; ctx.lineWidth = sp.size * 0.7;
        ctx.beginPath(); ctx.moveTo(sp.x, sp.y); ctx.lineTo(sp.x + tail, sp.y); ctx.stroke();
      }

      // Neon Rain Slashing Diagonally
      ctx.lineWidth = 1.1;
      for (const r of rain) {
        r.y += r.vy; r.x -= 2.4;
        if (r.y > h + 20) { r.y = -20; r.x = Math.random() * w * 1.25; }
        ctx.strokeStyle = r.pink ? `rgba(244, 63, 94, ${r.a})` : `rgba(56, 189, 248, ${r.a})`;
        ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - 5, r.y + r.len); ctx.stroke();
      }
      _themeAnimFrame = requestAnimationFrame(draw);
    };
    draw();
  } else if (themeId === 'berserk-eclipse') {
    // AAA Berserk: Blazing Blood-Red Solar Eclipse in Sky + Writhing Corona Tendrils + Sacrificial Ash + Crimson Horizon
    const ash = Array.from({ length: 110 }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 0.9 + Math.random() * 2.6,
      vy: -(0.5 + Math.random() * 1.4), vx: (Math.random() - 0.5) * 0.9, a: 0.2 + Math.random() * 0.5
    }));
    let t = 0;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      t += 0.016;

      // Giant Ominous Blood Solar Eclipse (Top Right Sky)
      const ex = w * 0.80, ey = h * 0.28, er = 72;
      const corona = ctx.createRadialGradient(ex, ey, er * 0.85, ex, ey, er * 3.1 + Math.sin(t * 2) * 14);
      corona.addColorStop(0, 'rgba(254, 202, 202, 0.55)');
      corona.addColorStop(0.22, 'rgba(220, 38, 38, 0.36)');
      corona.addColorStop(0.55, 'rgba(127, 29, 29, 0.14)');
      corona.addColorStop(1, 'transparent');
      ctx.fillStyle = corona; ctx.beginPath(); ctx.arc(ex, ey, er * 3.2, 0, Math.PI * 2); ctx.fill();

      // Writhing Eclipse Corona Arcs
      ctx.save(); ctx.translate(ex, ey);
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8 + t * 0.12;
        const len = er + 22 + Math.sin(t * 3 + i * 1.7) * 16;
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.25)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * er, Math.sin(a) * er); ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len); ctx.stroke();
      }
      // Pitch-Black Sun Core
      ctx.beginPath(); ctx.arc(0, 0, er, 0, Math.PI * 2);
      ctx.fillStyle = '#040101'; ctx.fill();
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.65)'; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.restore();

      // Blood Mist Rising from Bottom Horizon
      const mist = ctx.createLinearGradient(0, h, 0, h * 0.65);
      mist.addColorStop(0, 'rgba(127, 29, 29, 0.28)'); mist.addColorStop(1, 'transparent');
      ctx.fillStyle = mist; ctx.fillRect(0, h * 0.65, w, h * 0.35);

      // Rising Sacrificial Embers & Ash
      for (const p of ash) {
        p.y += p.vy; p.x += p.vx + Math.sin(t + p.y * 0.015) * 0.4;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(239, 68, 68, ${p.a})`; ctx.fill();
      }
      _themeAnimFrame = requestAnimationFrame(draw);
    };
    draw();
  } else {
    // ALL 8 CAPSTONE 1M WORLDS — SUPERCHARGED MULTI-LAYER AAA PROCEDURAL BACKGROUNDS!
    startCapstoneThemeCanvas(ctx, () => ({ w, h }), themeId);
  }
}

function startCapstoneThemeCanvas(ctx, getDims, themeId) {
  let t = 0;
  const pts = Array.from({ length: 140 }, () => ({
    x: Math.random() * 1920, y: Math.random() * 1080,
    z: Math.random() * 1 + 0.08, a: Math.random() * Math.PI * 2,
    r: Math.random() * 2.8 + 0.7, side: Math.random() > 0.5,
    rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.04, flip: Math.random() * Math.PI
  }));
  const romanNums = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

  const draw = () => {
    if (document.body.classList.contains('watching-movie')) {
      _themeAnimFrame = requestAnimationFrame(draw);
      return;
    }
    const { w, h } = getDims();
    ctx.clearRect(0, 0, w, h);
    t += 0.015;

    if (themeId === 'cap-sw-theme') {
      // AAA Star Wars: Dual Jedi/Sith Force Nebula Aurora + 3D Hyperspace Parallax Streaks
      const nebL = ctx.createRadialGradient(w * 0.15, h * 0.3, 20, w * 0.15, h * 0.3, w * 0.45);
      nebL.addColorStop(0, 'rgba(56, 189, 248, 0.14)'); nebL.addColorStop(1, 'transparent');
      ctx.fillStyle = nebL; ctx.fillRect(0, 0, w, h);
      const nebR = ctx.createRadialGradient(w * 0.85, h * 0.7, 20, w * 0.85, h * 0.7, w * 0.45);
      nebR.addColorStop(0, 'rgba(239, 68, 68, 0.14)'); nebR.addColorStop(1, 'transparent');
      ctx.fillStyle = nebR; ctx.fillRect(0, 0, w, h);

      const cx = w / 2, cy = h / 2;
      for (const p of pts) {
        p.z -= 0.009; if (p.z <= 0.04) { p.z = 1; p.a = Math.random() * Math.PI * 2; }
        const r = (1 - p.z) * Math.max(w, h) * 0.72;
        const x1 = cx + Math.cos(p.a) * r, y1 = cy + Math.sin(p.a) * r;
        const x2 = cx + Math.cos(p.a) * (r + 28 * (1 - p.z)), y2 = cy + Math.sin(p.a) * (r + 28 * (1 - p.z));
        ctx.strokeStyle = p.side ? 'rgba(56, 189, 248, 0.42)' : 'rgba(239, 68, 68, 0.38)';
        ctx.lineWidth = 1.6 * (1 - p.z) + 0.4;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      }
    } else if (themeId === 'cap-fo-theme') {
      // AAA Vault 13 Overseer: Counter-Rotating Armored Vault-Tec Steel Gears + Blueprint Telemetry + Dust
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.06)'; ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 56) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += 56) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

      const cx = w * 0.82, cy = h * 0.54;
      ctx.save(); ctx.translate(cx, cy);
      ctx.save(); ctx.rotate(t * 0.22);
      ctx.strokeStyle = 'rgba(234, 179, 8, 0.18)'; ctx.lineWidth = 26; ctx.setLineDash([32, 20]);
      ctx.beginPath(); ctx.arc(0, 0, 185, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]); ctx.restore();
      ctx.save(); ctx.rotate(-t * 0.35);
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.24)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, 138, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.22)'; ctx.lineWidth = 2; ctx.setLineDash([10, 10]);
      ctx.beginPath(); ctx.arc(0, 0, 118, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      ctx.font = '900 72px "Black Ops One", sans-serif'; ctx.fillStyle = 'rgba(250, 204, 21, 0.12)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('13', 0, 4);
      ctx.restore();
      for (const p of pts.slice(0, 50)) {
        p.y -= 0.4; if (p.y < 0) p.y = h;
        ctx.fillStyle = 'rgba(250, 204, 21, 0.22)'; ctx.fillRect(p.x % w, p.y, 2, 2);
      }
    } else if (themeId === 'cap-rap-theme') {
      // AAA Hip-Hop Gold Vinyl: Sweeping Concert Spotlights + Spinning Gold Record Watermark + 48-Band 808 Spectrum
      for (let s = 0; s < 2; s++) {
        const sx = s === 0 ? w * 0.18 : w * 0.82;
        const tx = w * 0.5 + Math.sin(t * 0.8 + s * 2) * (w * 0.3);
        const sg = ctx.createLinearGradient(sx, 0, tx, h);
        sg.addColorStop(0, 'rgba(250, 204, 21, 0.14)'); sg.addColorStop(1, 'transparent');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(sx - 12, 0); ctx.lineTo(sx + 12, 0); ctx.lineTo(tx + 120, h); ctx.lineTo(tx - 120, h); ctx.closePath(); ctx.fill();
      }
      // Spinning Gold Vinyl Watermark
      const vx = w * 0.82, vy = h * 0.42;
      ctx.save(); ctx.translate(vx, vy); ctx.rotate(t * 0.5);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.12)'; ctx.lineWidth = 3;
      [150, 125, 100, 75].forEach(rad => { ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke(); });
      ctx.fillStyle = 'rgba(234, 179, 8, 0.16)'; ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      const bars = 48, bw = w / bars;
      for (let i = 0; i < bars; i++) {
        const bh = 24 + Math.abs(Math.sin(t * 2.8 + i * 0.42)) * 125 + Math.abs(Math.cos(t * 1.4 - i * 0.25)) * 45;
        const grad = ctx.createLinearGradient(0, h, 0, h - bh);
        grad.addColorStop(0, 'rgba(234, 179, 8, 0.26)'); grad.addColorStop(1, 'rgba(254, 240, 138, 0.02)');
        ctx.fillStyle = grad; ctx.fillRect(i * bw + 2, h - bh, bw - 4, bh);
      }
    } else if (themeId === 'cap-lotr-theme') {
      // COMPLETELY REBUILT ERU ILÚVATAR / MIDDLE-EARTH WORLD:
      // Valinor Ainulindalë Celestial Starfield + Mount Doom Horizon + Barad-dûr Dark Tower + Scanning Volumetric Eye of Sauron!
      // 1. Upper Valinor Celestial Starfield & Golden Harmonic Rings (Eru Ilúvatar's Creation)
      const valGlow = ctx.createRadialGradient(w * 0.25, h * 0.12, 10, w * 0.25, h * 0.12, w * 0.55);
      valGlow.addColorStop(0, 'rgba(254, 240, 138, 0.12)'); valGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = valGlow; ctx.fillRect(0, 0, w, h * 0.55);
      for (let i = 0; i < 42; i++) {
        const s = pts[i];
        const tw = 0.25 + Math.abs(Math.sin(t * 2 + i)) * 0.55;
        ctx.fillStyle = `rgba(254, 249, 195, ${tw})`;
        ctx.beginPath(); ctx.arc(s.x % w, (s.y % (h * 0.48)), (i % 3 === 0 ? 1.8 : 1.0), 0, Math.PI * 2); ctx.fill();
      }

      // 2. Jagged Mordor / Mount Doom Silhouette Horizon
      ctx.fillStyle = 'rgba(12, 5, 2, 0.72)';
      ctx.beginPath(); ctx.moveTo(0, h);
      ctx.lineTo(0, h - 75); ctx.lineTo(w * 0.18, h - 130); ctx.lineTo(w * 0.34, h - 85);
      ctx.lineTo(w * 0.54, h - 165); ctx.lineTo(w * 0.64, h - 165); // Mount Doom caldera
      ctx.lineTo(w * 0.78, h - 78); ctx.lineTo(w, h - 110); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
      // Mount Doom Caldera Lava Glow
      const lava = ctx.createRadialGradient(w * 0.59, h - 165, 4, w * 0.59, h - 165, 130);
      lava.addColorStop(0, 'rgba(249, 115, 22, 0.35)'); lava.addColorStop(1, 'transparent');
      ctx.fillStyle = lava; ctx.fillRect(w * 0.42, h - 300, w * 0.36, 200);

      // 3. Barad-dûr Twin Horned Obsidian Dark Tower (Right Side) + Scanning Volumetric Eye Searchlight!
      const tx = w * 0.83, ty = h * 0.34;
      ctx.fillStyle = 'rgba(10, 4, 2, 0.85)';
      ctx.beginPath();
      ctx.moveTo(tx - 58, h); ctx.lineTo(tx - 34, ty + 48); ctx.lineTo(tx - 46, ty - 28); ctx.lineTo(tx - 24, ty + 16);
      ctx.lineTo(tx, ty + 32); ctx.lineTo(tx + 24, ty + 16); ctx.lineTo(tx + 46, ty - 28); ctx.lineTo(tx + 34, ty + 48);
      ctx.lineTo(tx + 58, h); ctx.closePath(); ctx.fill();

      // Volumetric Eye Searchlight Beam Slowly Sweeping Across Mordor!
      const sweepAngle = Math.PI * 0.88 + Math.sin(t * 0.55) * 0.32;
      const beamLen = Math.max(w, h) * 0.75;
      const bx2 = tx + Math.cos(sweepAngle) * beamLen, by2 = ty + Math.sin(sweepAngle) * beamLen;
      const beamG = ctx.createLinearGradient(tx, ty, bx2, by2);
      beamG.addColorStop(0, 'rgba(249, 115, 22, 0.28)'); beamG.addColorStop(0.5, 'rgba(234, 88, 12, 0.08)'); beamG.addColorStop(1, 'transparent');
      ctx.fillStyle = beamG;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(bx2 - 80, by2 - 80); ctx.lineTo(bx2 + 80, by2 + 80); ctx.closePath(); ctx.fill();

      // Blazing Eye of Sauron Hovering Between the Horns
      const eGlow = ctx.createRadialGradient(tx, ty, 3, tx, ty, 66);
      eGlow.addColorStop(0, 'rgba(254, 240, 138, 0.85)'); eGlow.addColorStop(0.35, 'rgba(249, 115, 22, 0.45)'); eGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = eGlow; ctx.beginPath(); ctx.arc(tx, ty, 66, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(tx, ty);
      ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(0, -16, 26, 0); ctx.quadraticCurveTo(0, 16, -26, 0); ctx.fill();
      ctx.fillStyle = '#050201'; ctx.beginPath(); ctx.moveTo(0, -13); ctx.quadraticCurveTo(4.5, 0, 0, 13); ctx.quadraticCurveTo(-4.5, 0, 0, -13); ctx.fill();
      ctx.restore();

      // 4. Rising Volcanic Embers & Golden Ash
      for (const p of pts.slice(42)) {
        p.y -= 1.15; p.x += Math.sin(t + p.y * 0.015) * 0.55;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(((p.x % w) + w) % w, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.side ? 'rgba(253, 224, 71, 0.42)' : 'rgba(249, 115, 22, 0.45)'; ctx.fill();
      }
    } else if (themeId === 'cap-got-theme') {
      // AAA GoT Ice & Fire: Rotating HBO Clockwork Astrolabe + Dragonfire (Left) Colliding with Arctic Frost (Right)
      const lg = ctx.createRadialGradient(w * 0.12, h * 0.65, 10, w * 0.12, h * 0.65, w * 0.42);
      lg.addColorStop(0, 'rgba(234, 88, 12, 0.16)'); lg.addColorStop(1, 'transparent');
      ctx.fillStyle = lg; ctx.fillRect(0, 0, w * 0.55, h);
      const rg = ctx.createRadialGradient(w * 0.88, h * 0.32, 10, w * 0.88, h * 0.32, w * 0.42);
      rg.addColorStop(0, 'rgba(56, 189, 248, 0.16)'); rg.addColorStop(1, 'transparent');
      ctx.fillStyle = rg; ctx.fillRect(w * 0.45, 0, w * 0.55, h);

      // Rotating Clockwork Astrolabe
      ctx.save(); ctx.translate(w * 0.5, h * 0.5);
      ctx.save(); ctx.rotate(t * 0.18);
      ctx.strokeStyle = 'rgba(217, 160, 82, 0.12)'; ctx.lineWidth = 10; ctx.setLineDash([14, 18]);
      ctx.beginPath(); ctx.arc(0, 0, Math.min(w, h) * 0.4, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      ctx.save(); ctx.rotate(-t * 0.25);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, Math.min(w, h) * 0.3, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      ctx.restore();

      for (const p of pts) {
        if (p.side) { p.y += 1.3; p.x -= 0.7; if (p.y > h) { p.y = 0; p.x = w * 0.5 + Math.random() * w * 0.5; } }
        else { p.y -= 1.25; p.x += 0.7; if (p.y < 0) { p.y = h; p.x = Math.random() * w * 0.5; } }
        ctx.beginPath(); ctx.arc(((p.x % w) + w) % w, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.side ? 'rgba(186, 230, 253, 0.42)' : 'rgba(249, 115, 22, 0.44)'; ctx.fill();
      }
    } else if (themeId === 'cap-mafia-theme') {
      // AAA Godfather: Chiaroscuro Study Spotlight + Diagonal Venetian Blinds + Curling Cigar Smoke + Tumbling Crimson Rose Petals
      const sp = ctx.createRadialGradient(w * 0.5, h * 0.2, 20, w * 0.5, h * 0.45, Math.max(w, h) * 0.6);
      sp.addColorStop(0, 'rgba(255, 240, 235, 0.055)'); sp.addColorStop(1, 'transparent');
      ctx.fillStyle = sp; ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = 'rgba(255, 245, 230, 0.025)';
      for (let i = -2; i < 14; i++) {
        ctx.beginPath(); ctx.moveTo(0, i * 68); ctx.lineTo(w, i * 68 - 105); ctx.lineTo(w, i * 68 - 82); ctx.lineTo(0, i * 68 + 23); ctx.closePath(); ctx.fill();
      }
      // Smoke clouds
      for (let i = 0; i < 16; i++) {
        const p = pts[i];
        p.y -= 0.45; if (p.y < -100) { p.y = h + 100; p.x = Math.random() * w; }
        const rad = 60 + (i % 4) * 32;
        const g = ctx.createRadialGradient(p.x % w, p.y, 4, p.x % w, p.y, rad);
        g.addColorStop(0, 'rgba(225, 29, 72, 0.065)'); g.addColorStop(1, 'transparent');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x % w, p.y, rad, 0, Math.PI * 2); ctx.fill();
      }
      // Tumbling 3D Crimson Rose Petals
      for (let i = 16; i < 48; i++) {
        const p = pts[i];
        p.y += 1.05; p.x += Math.sin(t * 1.6 + p.flip) * 0.55; p.rot += p.vr; p.flip += 0.03;
        if (p.y > h + 20) { p.y = -20; p.x = Math.random() * w; }
        const sz = 5 + (i % 5) * 1.4;
        ctx.save(); ctx.translate(((p.x % w) + w) % w, p.y); ctx.rotate(p.rot); ctx.scale(1, 0.45 + Math.abs(Math.cos(p.flip)) * 0.55);
        ctx.fillStyle = 'rgba(190, 18, 60, 0.55)';
        ctx.beginPath(); ctx.moveTo(0, -sz); ctx.bezierCurveTo(sz, -sz * 0.7, sz, sz * 0.6, 0, sz); ctx.bezierCurveTo(-sz, sz * 0.6, -sz, -sz * 0.7, 0, -sz); ctx.fill();
        ctx.restore();
      }
    } else if (themeId === 'cap-jojo-theme') {
      // AAA GER: Counter-Rotating Roman Numeral Requiem Clock + Golden Divine Light Rays + Floating Time Shards + ゴゴゴ
      const cx = w * 0.80, cy = h * 0.5;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-t * 0.25);
      for (let i = 0; i < 8; i++) {
        ctx.rotate(Math.PI / 4);
        const rg = ctx.createLinearGradient(0, 0, 260, 0);
        rg.addColorStop(0, 'rgba(250, 204, 21, 0.11)'); rg.addColorStop(1, 'transparent');
        ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(260, -18); ctx.lineTo(260, 18); ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.24)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, 0, 155, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 128, 0, Math.PI * 2); ctx.stroke();
      ctx.font = '700 13px "Cinzel", serif'; ctx.fillStyle = 'rgba(254, 240, 138, 0.36)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      romanNums.forEach((rn, i) => {
        const a = (i * Math.PI) / 6 - Math.PI / 2;
        ctx.fillText(rn, Math.cos(a) * 141, Math.sin(a) * 141);
      });
      ctx.restore();

      ctx.font = '900 28px "Noto Serif JP", serif';
      for (let i = 0; i < 24; i++) {
        const p = pts[i]; p.y -= 0.75; if (p.y < -30) { p.y = h + 30; p.x = Math.random() * w; }
        ctx.fillStyle = p.side ? 'rgba(192, 132, 252, 0.16)' : 'rgba(250, 204, 21, 0.14)';
        ctx.fillText(p.side ? 'ゴ' : 'ド', p.x % w, p.y);
      }
    } else if (themeId === 'cap-lejyon-theme') {
      // AAA Caesar SPQR: Golden Sunlight God-Rays + Corner Colosseum Brazier Torch Glows + Rising Gold/Crimson Embers
      for (let i = -2; i <= 2; i++) {
        const rx = w * 0.5 + i * (w * 0.18) + Math.sin(t * 0.6 + i) * 30;
        const rg = ctx.createLinearGradient(w * 0.5, 0, rx, h);
        rg.addColorStop(0, 'rgba(250, 204, 21, 0.09)'); rg.addColorStop(1, 'transparent');
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.moveTo(w * 0.5 - 16, 0); ctx.lineTo(w * 0.5 + 16, 0); ctx.lineTo(rx + 90, h); ctx.lineTo(rx - 90, h); ctx.closePath(); ctx.fill();
      }
      [w * 0.1, w * 0.9].forEach(bx => {
        const bg = ctx.createRadialGradient(bx, h, 8, bx, h, 240 + Math.sin(t * 4) * 16);
        bg.addColorStop(0, 'rgba(251, 191, 36, 0.25)'); bg.addColorStop(0.5, 'rgba(220, 38, 38, 0.12)'); bg.addColorStop(1, 'transparent');
        ctx.fillStyle = bg; ctx.fillRect(bx - 260, h - 260, 520, 260);
      });
      // Imperial SPQR Laurel Ring Watermark
      ctx.save(); ctx.translate(w * 0.82, h * 0.52);
      ctx.strokeStyle = 'rgba(234, 179, 8, 0.16)'; ctx.lineWidth = 10; ctx.setLineDash([14, 10]);
      ctx.beginPath(); ctx.arc(0, 0, 128, 0.35, Math.PI * 2 - 0.35); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '900 42px "Cinzel", serif'; ctx.fillStyle = 'rgba(250, 204, 21, 0.12)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('SPQR', 0, 4);
      ctx.restore();

      for (const p of pts) {
        p.y -= 1.0; p.x += Math.sin(t + p.y * 0.015) * 0.45;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(((p.x % w) + w) % w, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.side ? 'rgba(234, 179, 8, 0.42)' : 'rgba(220, 38, 38, 0.38)'; ctx.fill();
      }
    } else if (themeId === 'mf-doom-villain') {
      // AAA MF DOOM: Vintage Comic Halftone Dots + Spinning Madvillainy Vinyl + Floating "ALL CAPS" & Emerald Cloak Mist
      ctx.fillStyle = 'rgba(34, 197, 94, 0.05)';
      for (let gx = 20; gx < w; gx += 44) {
        for (let gy = 20; gy < h; gy += 44) {
          ctx.beginPath(); ctx.arc(gx, gy, 1.4, 0, Math.PI * 2); ctx.fill();
        }
      }
      const vx = w * 0.82, vy = h * 0.48;
      ctx.save(); ctx.translate(vx, vy); ctx.rotate(t * 0.55);
      [160, 134, 108, 82].forEach(rad => {
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.12)'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke();
      });
      ctx.fillStyle = 'rgba(22, 163, 74, 0.22)'; ctx.beginPath(); ctx.arc(0, 0, 50, 0, Math.PI * 2); ctx.fill();
      ctx.font = '900 18px "Anton", sans-serif'; ctx.fillStyle = 'rgba(254, 240, 138, 0.35)'; ctx.textAlign = 'center';
      ctx.fillText('ALL CAPS', 0, 6);
      ctx.restore();
      for (const p of pts.slice(0, 48)) {
        p.y -= 0.7; if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        ctx.fillStyle = p.side ? 'rgba(74, 222, 128, 0.3)' : 'rgba(226, 232, 240, 0.25)';
        ctx.fillRect(p.x % w, p.y, p.r * 1.4, p.r * 1.4);
      }
    } else if (themeId === 'akira-neo-tokyo') {
      // AAA Akira: Curved Neo-Tokyo Highway Crimson Tail-Light Streaks + Electric Cyan Sparks + Skyline
      for (let l = 0; l < 6; l++) {
        const ly = h * (0.58 + l * 0.065);
        const offset = (t * (160 + l * 45)) % (w + 420);
        const lg = ctx.createLinearGradient(offset - 360, ly, offset, ly);
        lg.addColorStop(0, 'transparent'); lg.addColorStop(0.7, l % 2 === 0 ? 'rgba(239, 68, 68, 0.42)' : 'rgba(56, 189, 248, 0.32)'); lg.addColorStop(1, '#ffffff');
        ctx.strokeStyle = lg; ctx.lineWidth = l % 2 === 0 ? 4 : 2.2;
        ctx.beginPath(); ctx.moveTo(offset - 360, ly); ctx.lineTo(offset, ly); ctx.stroke();
      }
      for (const p of pts.slice(0, 55)) {
        p.x += 2.2; if (p.x > w + 20) { p.x = -20; p.y = Math.random() * h; }
        ctx.fillStyle = p.side ? 'rgba(239, 68, 68, 0.38)' : 'rgba(56, 189, 248, 0.32)';
        ctx.fillRect(p.x % w, p.y % h, 14, 1.5);
      }
    } else if (themeId === 'cyberpunk-edgerunners') {
      // AAA Night City Sandevistan: Perspective Neon Grid Floor + Chromatic Speed Arcs + Yellow Data Rain
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.1)'; ctx.lineWidth = 1;
      for (let y = h * 0.62; y < h; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      for (let i = -8; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(w / 2 + i * 35, h * 0.62); ctx.lineTo(w / 2 + i * 240, h); ctx.stroke(); }
      const cols = ['#22c55e', '#38bdf8', '#a855f7', '#f43f5e', '#facc15'];
      for (let c = 0; c < 5; c++) {
        ctx.strokeStyle = cols[c]; ctx.globalAlpha = 0.18; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(w * 0.8 - c * 18, h * 0.42, 120 + c * 14, t + c * 0.3, t + c * 0.3 + 1.8);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (themeId === 'top1-king-theme') {
      // 🥇 #1 THE ONE-EYED KING: Crimson Kakugan Eye Halo + Fractured Glass Shards + Drifting Red Spider-Lilies!
      const cx = w * 0.82, cy = h * 0.42;
      const kg = ctx.createRadialGradient(cx, cy, 8, cx, cy, 210);
      kg.addColorStop(0, 'rgba(225, 29, 72, 0.32)'); kg.addColorStop(1, 'transparent');
      ctx.fillStyle = kg; ctx.beginPath(); ctx.arc(cx, cy, 210, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(cx, cy);
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.3)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 0, 110, 56, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(220, 38, 38, 0.25)'; ctx.beginPath(); ctx.arc(0, 0, 36 + Math.sin(t * 2) * 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(254, 240, 138, 0.45)'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      for (const p of pts.slice(0, 65)) {
        p.y -= 0.85; p.rot += p.vr;
        if (p.y < -20) { p.y = h + 20; p.x = Math.random() * w; }
        ctx.save(); ctx.translate(p.x % w, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.side ? 'rgba(244, 63, 94, 0.42)' : 'rgba(250, 204, 21, 0.32)';
        ctx.beginPath(); ctx.moveTo(0, -p.r * 2.4); ctx.lineTo(p.r, 0); ctx.lineTo(0, p.r * 2.4); ctx.lineTo(-p.r, 0); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    } else if (themeId === 'top2-honorable-theme') {
      // 🥈 #2 THE HONORABLE ONE: Celestial Platinum Halo Rings + Orbiting Blue/Red Singularity Orbs + Starlight
      const cx = w * 0.8, cy = h * 0.45;
      ctx.save(); ctx.translate(cx, cy);
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.16)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 140, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 95, 0, Math.PI * 2); ctx.stroke();
      // Orbiting Blue & Red Orbs
      const bx = Math.cos(t * 1.1) * 140, by = Math.sin(t * 1.1) * 140;
      const rx = Math.cos(t * 1.1 + Math.PI) * 140, ry = Math.sin(t * 1.1 + Math.PI) * 140;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.55)'; ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(244, 63, 94, 0.55)'; ctx.beginPath(); ctx.arc(rx, ry, 12, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      for (const p of pts.slice(0, 70)) {
        p.y -= 0.55; if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        ctx.fillStyle = p.side ? 'rgba(192, 132, 252, 0.36)' : 'rgba(248, 250, 252, 0.38)';
        ctx.beginPath(); ctx.arc(p.x % w, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (themeId === 'top3-prince-theme') {
      // 🥉 #3 PRINCE OF DARKNESS: Gothic Cathedral Rose-Window Moonlight + Shadow Ravens + Violet Abyss Mist
      const cx = w * 0.82, cy = h * 0.36;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.08);
      ctx.strokeStyle = 'rgba(200,169,110,0.11)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, 0, 145, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 145, Math.sin(a) * 145); ctx.stroke();
      }
      ctx.restore();
      for (const p of pts.slice(0, 60)) {
        p.y -= 0.8; p.x += Math.sin(t + p.a) * 0.7;
        if (p.y < -20) { p.y = h + 20; p.x = Math.random() * w; }
        ctx.fillStyle = p.side ? 'rgba(200,169,110,0.19)' : 'rgba(225, 29, 72, 0.3)';
        ctx.beginPath(); ctx.arc(((p.x % w) + w) % w, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (themeId === 'hotline-miami') {
      // AAA HOTLINE MIAMI 1989: Striped Retro Outrun Sun + Scrolling 3D Perspective Neon Grid + Synth Sparks
      const hy = h * 0.58;
      const sunGrad = ctx.createLinearGradient(0, hy - 140, 0, hy);
      sunGrad.addColorStop(0, 'rgba(254, 240, 138, 0.28)');
      sunGrad.addColorStop(0.5, 'rgba(236, 72, 153, 0.25)');
      sunGrad.addColorStop(1, 'rgba(34, 211, 238, 0.14)');
      ctx.save();
      ctx.beginPath(); ctx.arc(w * 0.5, hy, 118, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = sunGrad; ctx.fill();
      // Sunset slice lines
      ctx.fillStyle = 'rgba(9, 3, 20, 0.75)';
      for (let s = 1; s <= 5; s++) ctx.fillRect(w * 0.5 - 125, hy - s * 19, 250, 2 + s * 0.7);
      ctx.restore();

      // Scrolling 3D Neon Cyan/Pink Outrun Floor Grid
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.24)'; ctx.lineWidth = 1.2;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath(); ctx.moveTo(w * 0.5 + i * 28, hy); ctx.lineTo(w * 0.5 + i * 190, h); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.22)';
      for (let row = 0; row < 10; row++) {
        const prog = ((row / 10) + (t * 0.18) % 0.1);
        const ry = hy + Math.pow(prog, 2.2) * (h - hy);
        ctx.beginPath(); ctx.moveTo(0, ry); ctx.lineTo(w, ry); ctx.stroke();
      }
    } else if (themeId === 'drive-scorpion') {
      // AAA DRIVE: Midnight LA Highway Light Streaks + Amber/Magenta Neon Bokeh
      const bgGlow = ctx.createRadialGradient(w * 0.8, h * 0.22, 10, w * 0.8, h * 0.22, w * 0.45);
      bgGlow.addColorStop(0, 'rgba(244, 63, 94, 0.14)'); bgGlow.addColorStop(0.5, 'rgba(250, 204, 21, 0.06)'); bgGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = bgGlow; ctx.fillRect(0, 0, w, h);

      for (const p of pts.slice(0, 55)) {
        p.x -= (p.side ? 4.2 : 2.6);
        if (p.x < -120) { p.x = w + 120; p.y = h * 0.45 + Math.random() * h * 0.5; }
        const len = p.side ? 85 : 50;
        const lg = ctx.createLinearGradient(p.x, p.y, p.x + len, p.y);
        lg.addColorStop(0, p.side ? 'rgba(244, 63, 94, 0.32)' : 'rgba(250, 204, 21, 0.26)');
        lg.addColorStop(1, 'transparent');
        ctx.strokeStyle = lg; ctx.lineWidth = p.side ? 2.5 : 1.8;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + len, p.y); ctx.stroke();
      }
    } else if (themeId === 'black-lodge') {
      // AAA TWIN PEAKS BLACK LODGE: Crimson Velvet Curtain Shafts + Hypnotic Chevron Floor + Golden Lodge Dust
      for (let cx = 0; cx < w; cx += 64) {
        const sway = Math.sin(t * 0.8 + cx * 0.03) * 8;
        const cg = ctx.createLinearGradient(cx, 0, cx + 64, 0);
        cg.addColorStop(0, 'rgba(127, 29, 29, 0.16)'); cg.addColorStop(0.5, 'rgba(220, 38, 38, 0.04)'); cg.addColorStop(1, 'rgba(10, 2, 3, 0.22)');
        ctx.fillStyle = cg; ctx.fillRect(cx + sway * 0.3, 0, 64, h * 0.72);
      }
      // Subtle Bottom Chevron Zigzag Floor Watermark
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)'; ctx.lineWidth = 6;
      for (let row = 0; row < 4; row++) {
        const by = h - 24 - row * 34;
        ctx.beginPath();
        for (let x = -40; x <= w + 60; x += 44) {
          const offset = ((x / 44) % 2 === 0) ? -12 : 12;
          if (x === -40) ctx.moveTo(x, by + offset);
          else ctx.lineTo(x, by + offset);
        }
        ctx.stroke();
      }
      for (const p of pts.slice(0, 45)) {
        p.y -= 0.4; p.x += Math.sin(t + p.a) * 0.4;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
        ctx.beginPath(); ctx.arc(((p.x % w) + w) % w, p.y, p.r * 0.8, 0, Math.PI * 2); ctx.fill();
      }
    } else if (themeId === 'bloodborne-yharnam') {
      // AAA BLOODBORNE: Colossal Crimson Blood Moon + Gothic Yharnam Cathedral Spires + Drifting Blood Ash
      const mx = w * 0.78, my = h * 0.28;
      const mg = ctx.createRadialGradient(mx, my, 18, mx, my, 210);
      mg.addColorStop(0, 'rgba(244, 63, 94, 0.34)'); mg.addColorStop(0.45, 'rgba(136, 19, 55, 0.16)'); mg.addColorStop(1, 'transparent');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 210, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(190, 18, 60, 0.28)'; ctx.beginPath(); ctx.arc(mx, my, 76, 0, Math.PI * 2); ctx.fill();
      // Gothic Spires
      ctx.fillStyle = 'rgba(14, 4, 9, 0.78)';
      [0.12, 0.25, 0.72, 0.86].forEach((xr, idx) => {
        const sx = w * xr, sh = 140 + (idx % 2) * 85;
        ctx.beginPath(); ctx.moveTo(sx - 24, h); ctx.lineTo(sx, h - sh); ctx.lineTo(sx + 24, h); ctx.closePath(); ctx.fill();
      });
      for (const p of pts.slice(0, 65)) {
        p.y -= 0.75; p.x += Math.sin(t + p.a) * 0.5;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        ctx.fillStyle = p.side ? 'rgba(244, 63, 94, 0.38)' : 'rgba(226, 232, 240, 0.22)';
        ctx.beginPath(); ctx.arc(((p.x % w) + w) % w, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (themeId === 'silent-hill-fog') {
      // AAA SILENT HILL: Layered Drifting Fog Banks + Falling Pale Ash + Distant Rusty Otherworld Glow
      for (let i = 0; i < 6; i++) {
        const fx = ((t * 18 * (i % 2 ? 1 : -0.7) + i * 320) % (w + 480)) - 240;
        const fy = h * (0.25 + (i % 3) * 0.26);
        const fg = ctx.createRadialGradient(fx, fy, 20, fx, fy, 260);
        fg.addColorStop(0, 'rgba(214, 211, 209, 0.08)'); fg.addColorStop(1, 'transparent');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(fx, fy, 260, 0, Math.PI * 2); ctx.fill();
      }
      for (const p of pts.slice(0, 75)) {
        p.y += 0.65; p.x += Math.sin(t * 0.8 + p.a) * 0.6;
        if (p.y > h + 10) { p.y = -10; p.x = Math.random() * w; }
        ctx.fillStyle = p.side ? 'rgba(231, 229, 228, 0.26)' : 'rgba(234, 88, 12, 0.22)';
        ctx.beginPath(); ctx.arc(((p.x % w) + w) % w, p.y, p.r * 0.9, 0, Math.PI * 2); ctx.fill();
      }
    } else if (themeId === 'matrix-zion') {
      // AAA MATRIX: Multi-Depth Green Source Code Rain
      ctx.font = '700 14px "JetBrains Mono", monospace';
      const glyphs = '01ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿ';
      for (let i = 0; i < 65; i++) {
        const p = pts[i];
        p.y += 1.8 + (i % 3) * 0.8;
        if (p.y > h + 30) { p.y = -20; p.x = Math.floor(Math.random() * (w / 22)) * 22; }
        ctx.fillStyle = i % 5 === 0 ? 'rgba(220, 252, 231, 0.42)' : 'rgba(34, 197, 94, 0.24)';
        ctx.fillText(glyphs[(i + Math.floor(t * 8)) % glyphs.length], p.x % w, p.y);
      }
    } else if (themeId === 'spider-verse') {
      // AAA SPIDER-VERSE: Ben-Day Halftone Dots + Chromatic Multiverse Glitch Rects + Neon Portal Rings
      ctx.fillStyle = 'rgba(236, 72, 153, 0.055)';
      for (let gx = 24; gx < w; gx += 46) {
        for (let gy = 24; gy < h; gy += 46) {
          ctx.beginPath(); ctx.arc(gx, gy, 1.5, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.save(); ctx.translate(w * 0.82, h * 0.44); ctx.rotate(t * 0.35);
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.22)'; ctx.lineWidth = 3; ctx.setLineDash([22, 12]);
      ctx.beginPath(); ctx.arc(-4, -2, 118, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.beginPath(); ctx.arc(4, 2, 118, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]); ctx.restore();
      for (const p of pts.slice(0, 40)) {
        p.y -= 0.7; if (p.y < -20) { p.y = h + 20; p.x = Math.random() * w; }
        ctx.fillStyle = p.side ? 'rgba(56, 189, 248, 0.32)' : 'rgba(236, 72, 153, 0.32)';
        ctx.fillRect(p.x % w, p.y, p.r * 2.8, p.r * 0.9);
      }
    } else if (themeId === 'cap-dune-theme') {
      // AAA DUNE 1M: Twin Arrakis Moons + Rolling Desert Dunes + Swirling Blue Spice Dust
      const sg = ctx.createRadialGradient(w * 0.75, h * 0.25, 16, w * 0.75, h * 0.25, 220);
      sg.addColorStop(0, 'rgba(251, 191, 36, 0.25)'); sg.addColorStop(0.55, 'rgba(180, 83, 9, 0.12)'); sg.addColorStop(1, 'transparent');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(w * 0.75, h * 0.25, 220, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(20, 10, 4, 0.72)';
      ctx.beginPath(); ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 60) ctx.lineTo(x, h - 75 + Math.sin(x * 0.006 + t * 0.25) * 32);
      ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
      for (const p of pts.slice(0, 75)) {
        p.x += 1.6; p.y += Math.sin(t + p.a) * 0.35;
        if (p.x > w + 10) { p.x = -10; p.y = Math.random() * h; }
        ctx.fillStyle = p.side ? 'rgba(56, 189, 248, 0.44)' : 'rgba(245, 158, 11, 0.28)';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (themeId === 'cap-samurai-theme') {
      // AAA SAMURAI 1M: Sumi-e Crimson Moon + Drifting Autumn Maple Leaves + Ink Mist
      ctx.fillStyle = 'rgba(225, 29, 72, 0.22)'; ctx.beginPath(); ctx.arc(w * 0.8, h * 0.26, 86, 0, Math.PI * 2); ctx.fill();
      for (const p of pts.slice(0, 52)) {
        p.y += 1.1; p.x -= 0.75 + Math.sin(t + p.flip) * 0.5; p.rot += p.vr;
        if (p.y > h + 20 || p.x < -20) { p.y = -15; p.x = Math.random() * w * 1.2; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.side ? 'rgba(244, 63, 94, 0.52)' : 'rgba(255, 255, 255, 0.22)';
        ctx.beginPath(); ctx.moveTo(0, -p.r * 2.5); ctx.lineTo(p.r * 1.4, 0); ctx.lineTo(0, p.r * 2.5); ctx.lineTo(-p.r * 1.4, 0); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    } else if (themeId === 'cap-cosmic-theme') {
      // AAA COSMIC 1M: Rotating Gargantua Event Horizon Accretion Disk + Starfield
      const cx = w * 0.78, cy = h * 0.44;
      ctx.save(); ctx.translate(cx, cy);
      const gg = ctx.createRadialGradient(0, 0, 26, 0, 0, 175);
      gg.addColorStop(0, 'rgba(251, 146, 60, 0.32)'); gg.addColorStop(0.5, 'rgba(99, 102, 241, 0.14)'); gg.addColorStop(1, 'transparent');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, 0, 175, 0, Math.PI * 2); ctx.fill();
      ctx.rotate(-0.24);
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.42)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(0, 0, 155, 34, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#020206'; ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(254, 215, 170, 0.75)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
      for (const p of pts.slice(0, 70)) {
        const a = p.a + t * 0.2;
        const rad = 75 + (p.z * 260);
        ctx.fillStyle = p.side ? 'rgba(165, 180, 252, 0.42)' : 'rgba(254, 215, 170, 0.35)';
        ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * 0.55, p.r * 0.75, 0, Math.PI * 2); ctx.fill();
      }
    } else if (themeId === 'cap-mgs-theme') {
      // AAA METAL GEAR 1M: Live Codec Green Waveform Bars + Soliton Radar Cone
      const bx = w * 0.68, by = h * 0.78;
      for (let i = 0; i < 18; i++) {
        const bh = 8 + Math.abs(Math.sin(t * 4.5 + i * 0.55)) * 42;
        ctx.fillStyle = 'rgba(45, 212, 191, 0.26)';
        ctx.fillRect(bx + i * 11, by - bh, 7, bh);
      }
      ctx.save(); ctx.translate(w * 0.85, h * 0.25);
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.2)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, 88, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(45, 212, 191, 0.14)';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 88, t * 1.4 - 0.55, t * 1.4); ctx.closePath(); ctx.fill();
      ctx.restore();
    } else if (themeId === 'theme-ach-platinum') {
      // AAA 62/62 PLATINUM COMPLETION WORLD: Prismatic Aurora Ribbons + Holographic Constellation + Diamond Stardust
      for (let band = 0; band < 3; band++) {
        const g = ctx.createLinearGradient(0, h * 0.08, w, h * 0.52);
        g.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
        g.addColorStop(0.5, 'rgba(232, 121, 249, 0.1)');
        g.addColorStop(1, 'rgba(250, 204, 21, 0.06)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(0, h * (0.18 + band * 0.08));
        for (let x = 0; x <= w; x += 70) {
          ctx.lineTo(x, h * (0.16 + band * 0.09) + Math.sin(x * 0.004 + t + band * 1.8) * 38);
        }
        ctx.lineTo(w, h * 0.55); ctx.lineTo(0, h * 0.55); ctx.closePath(); ctx.fill();
      }
      ctx.save(); ctx.translate(w * 0.82, h * 0.48); ctx.rotate(t * 0.2);
      ctx.strokeStyle = 'rgba(232, 121, 249, 0.24)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 124, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)'; ctx.setLineDash([12, 10]);
      ctx.beginPath(); ctx.arc(0, 0, 96, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]); ctx.restore();
      for (const p of pts.slice(0, 80)) {
        p.y -= 0.55; if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        ctx.fillStyle = p.side ? 'rgba(232, 121, 249, 0.45)' : 'rgba(186, 230, 253, 0.48)';
        ctx.beginPath(); ctx.arc(p.x % w, p.y, p.r * 0.85, 0, Math.PI * 2); ctx.fill();
      }
    }
    _themeAnimFrame = requestAnimationFrame(draw);
  };
  draw();
}

/* ==========================================================================
   AAA MULTI-ACT CINEMATIC ENTRANCE ENGINE (GSAP + PROCEDURAL CANVAS + BESPOKE SVG)
   ========================================================================== */

let _entranceAnimFrame = null;
let _entranceTimeout = null;
let _entranceGsapTl = null;

function stopEntranceShow() {
  if (_entranceAnimFrame) { cancelAnimationFrame(_entranceAnimFrame); _entranceAnimFrame = null; }
  if (_entranceTimeout) { clearTimeout(_entranceTimeout); _entranceTimeout = null; }
  if (_entranceGsapTl) { try { _entranceGsapTl.kill(); } catch (e) {} _entranceGsapTl = null; }
  const overlay = document.getElementById('custom-entrance-overlay');
  if (overlay) {
    overlay.style.opacity = '0';
    setTimeout(() => { overlay.classList.add('hidden'); overlay.innerHTML = ''; overlay.style.background = ''; }, 380);
  }
}

/* ==========================================================================
   AAA 35/35 CINEMA TITLE SEQUENCE ENGINE (ZERO AMATEUR SVGs)
   2.39:1 Anamorphic Letterbox + Verified w1280 Cinema Backdrop + Ken Burns +
   14 Procedural Canvas 2D Physics Modes + GSAP 3 Choreography + WebAudio SFX
   ========================================================================== */

const KF_ENTRANCE_SHOWS = {
  'kan-yagmuru':        { img: _T1280 + '/iffzIhuLAO38Po6sh1s6ZEVwlNL.jpg', accent: '#ef4444', accent2: '#fca5a5', eyebrow: 'CRIMSON PROTOCOL // 35MM', subtitle: 'PERDE KIZILA BOYANDI.', font: 'display', fx: 'rain-crimson', sfx: 'blood', duration: 4800 },
  'clayface-morph':     { img: _T1280 + '/rvtdN5XkWAfGX6xDuPL6yYS2seK.jpg', accent: '#d97706', accent2: '#fde68a', eyebrow: 'ARKHAM ASYLUM // CASE #014', subtitle: 'CLAYFACE — HİÇBİR YÜZ GERÇEK DEĞİL.', font: 'display', fx: 'ash-fog', sfx: 'clay', duration: 4900 },
  'tf2-ubercharge':     { img: 'assets/art/theme-tf2-mannco.jpg',           accent: '#f97316', accent2: '#fef08a', eyebrow: 'MANN CO. // ÜBERCHARGE 100%', subtitle: 'MEET THE LEGEND — CRITICAL HIT.', font: 'display', fx: 'embers-tf2', sfx: 'uber', duration: 5000 },
  'void-domain':        { img: _T1280 + '/qpin8cASXEVtwhzNsprHYFiOAGk.jpg', accent: '#a855f7', accent2: '#38bdf8', eyebrow: 'DOMAIN EXPANSION // MURYŌKŪSHO', subtitle: 'INFINITE VOID — SONSUZ BOŞLUK.', font: 'cinzel', fx: 'void-rings', sfx: 'void', duration: 5000 },
  'breaking-bad-ent':   { img: _T1280 + '/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg', accent: '#38bdf8', accent2: '#4ade80', eyebrow: '[Br] 35 · [Ba] 56 // 99.1% PURE', subtitle: '“SAY MY NAME.” — YOU’RE GODDAMN RIGHT.', font: 'display', fx: 'crystal-mist', sfx: 'heisenberg', duration: 5000 },
  'nuke-drop':          { img: _T1280 + '/coaPCIqQBPUZsOnJcWZxhaORcDT.jpg', accent: '#22c55e', accent2: '#fde047', eyebrow: 'VAULT-TEC // EMERGENCY BROADCAST', subtitle: 'WAR. WAR NEVER CHANGES.', font: 'display', fx: 'nuke-shock', sfx: 'nuke', duration: 5200 },
  'blade-runner-ent':   { img: _T1280 + '/gNdLJU9TxrpGx4dkZidjys3fyy0.jpg', accent: '#f43f5e', accent2: '#38bdf8', eyebrow: 'LAPD 2049 // VOIGHT-KAMPFF BASELINE', subtitle: 'CELLS INTERLINKED WITHIN CELLS INTERLINKED.', font: 'editorial', fx: 'neon-rain', sfx: 'bladerunner', duration: 5100 },
  'sandevistan-ent':    { img: _T1280 + '/bknKZO7DWVYKeByuJMnGI46PFZg.jpg', accent: '#facc15', accent2: '#22d3ee', eyebrow: 'NIGHT CITY // MILITECH SANDEVISTAN MK.5', subtitle: 'TIME DILATED — NEURAL OVERDRIVE.', font: 'display', fx: 'sandevistan', sfx: 'sandevistan', duration: 4900 },
  'tusk-act4':          { img: 'assets/art/theme-gyro-sbr.jpg',             accent: '#ec4899', accent2: '#facc15', eyebrow: 'STEEL BALL RUN // INFINITE ROTATION', subtitle: 'CHUMIMIN~!! LOVE TRAIN PARÇALANDI.', font: 'cinzel', fx: 'golden-spin', sfx: 'tusk', duration: 5100 },
  'akira-slide-ent':    { img: _T1280 + '/fK40VGYIm7hmKrLJ26fgPQU0qRG.jpg', accent: '#ef4444', accent2: '#38bdf8', eyebrow: 'NEO-TOKYO // 2019 AD', subtitle: 'KANEDA’S HIGHWAY — LIGHT TRAIL OVERDRIVE.', font: 'display', fx: 'light-trails', sfx: 'akira', duration: 4900 },
  'mf-doom-ent':        { img: _T1280 + '/8r9RoGfwGmn1pn0G3sbvHHemSWF.jpg', accent: '#4ade80', accent2: '#f4f4f5', eyebrow: 'MADVILLAINY // METAL FACE PROTOCOL', subtitle: 'ALL CAPS WHEN YOU SPELL THE MAN NAME.', font: 'display', fx: 'halftone', sfx: 'mfdoom', duration: 4900 },
  'wonder-of-u':        { img: _T1280 + '/l2gc2dPRUPe3bAfYCRTjc6uAMmB.jpg', accent: '#e11d48', accent2: '#f4f4f5', eyebrow: 'WONDER OF U // FLOW OF CALAMITY', subtitle: '“TAKİP ETME. FELAKET YAKLAŞIYOR...”', font: 'editorial', fx: 'rain-crimson', sfx: 'calamity', duration: 5100 },
  'berserk-eclipse-ent':{ img: _T1280 + '/mrVUkTJHY8MeZRvBDxxmnAhRcxa.jpg', accent: '#dc2626', accent2: '#f59e0b', eyebrow: 'BAND OF THE HAWK // THE ECLIPSE', subtitle: 'KURBAN MÜHRÜ UYANDI.', font: 'cinzel', fx: 'eclipse', sfx: 'berserk', duration: 5200 },
  'hotline-miami-ent':  { img: _T1280 + '/1MH5dmUWHlIPvrlHdjoF7sYA2RC.jpg', accent: '#ec4899', accent2: '#22d3ee', eyebrow: 'VHS // APRIL 3, 1989 — MIAMI', subtitle: '“DO YOU LIKE HURTING OTHER PEOPLE?”', font: 'display', fx: 'neon-rain', sfx: 'hotline', duration: 4900 },
  'evangelion-ent':     { img: _T1280 + '/AfyuI3glMCBDFmNPj9PY6DwbgGp.jpg', accent: '#f97316', accent2: '#4ade80', eyebrow: 'NERV HQ // PATTERN BLUE — A.T. FIELD', subtitle: 'GOD’S IN HIS HEAVEN. ALL’S RIGHT WITH THE WORLD.', font: 'cinzel', fx: 'codec-scan', sfx: 'eva', duration: 5100 },
  'bloodborne-ent':     { img: _T1280 + '/2gAStVyyv9C3BSEKhP0a1aM3Qy9.jpg', accent: '#f43f5e', accent2: '#e2e8f0', eyebrow: 'YHARNAM // PALEBLOOD NIGHT', subtitle: 'PREY SLAUGHTERED — FEAR THE OLD BLOOD.', font: 'cinzel', fx: 'eclipse', sfx: 'bloodborne', duration: 5200 },
  'dio-zawarudo-ent':   { img: _T1280 + '/l2gc2dPRUPe3bAfYCRTjc6uAMmB.jpg', accent: '#facc15', accent2: '#c084fc', eyebrow: 'THE WORLD // TIME STOP PROTOCOL', subtitle: 'ZA WARUDO! TOKI YO TOMARE!!', font: 'cinzel', fx: 'time-stop', sfx: 'zawarudo', duration: 5200 },
  'spiderverse-ent':    { img: _T1280 + '/kVd3a9YeLGkoeR50jGEXM6EqseS.jpg', accent: '#38bdf8', accent2: '#f43f5e', eyebrow: 'EARTH-1610 // MULTIVERSE RIFT', subtitle: 'THAT’S ALL IT IS. A LEAP OF FAITH.', font: 'display', fx: 'halftone', sfx: 'spiderverse', duration: 4900 },
  'silent-hill-ent':    { img: _T1280 + '/xQKUQC0e32rkbeiwz4UARJMx2Di.jpg', accent: '#ea580c', accent2: '#d6d3d1', eyebrow: 'SILENT HILL // OTHERWORLD SIREN', subtitle: '“IN MY RESTLESS DREAMS, I SEE THAT TOWN.”', font: 'editorial', fx: 'ash-fog', sfx: 'silenthill', duration: 5100 },

  // 12 Faction 1M Capstone Entrances
  'cap-sw-entrance':    { img: _T1280 + '/k9pshruhCpJAdH9RaGJO6jaWQ4X.jpg', accent: '#38bdf8', accent2: '#ef4444', eyebrow: 'HYPERSPACE JUMP // FORCE SOVEREIGN', subtitle: 'THE FORCE WILL BE WITH YOU. ALWAYS.', font: 'cinzel', fx: 'hyperspace', sfx: 'saber', duration: 5000 },
  'cap-fo-entrance':    { img: _T1280 + '/coaPCIqQBPUZsOnJcWZxhaORcDT.jpg', accent: '#eab308', accent2: '#38bdf8', eyebrow: 'VAULT 13 // BLAST DOOR UNSEALED', subtitle: 'WELCOME HOME, OVERSEER.', font: 'display', fx: 'codec-scan', sfx: 'vault', duration: 5000 },
  'cap-rap-entrance':   { img: _T1280 + '/jNG7pl0DkN1nzxnbZj4MCGf2VEG.jpg', accent: '#facc15', accent2: '#fef08a', eyebrow: 'PLATINUM 808 // UNDERGROUND CULTURE', subtitle: 'THE VOICE OF THE UNDERGROUND.', font: 'display', fx: 'embers', sfx: 'fanfare', duration: 4900 },
  'cap-lotr-entrance':  { img: _T1280 + '/ctiw6FZK4N36LmkjSklWEbuvlq9.jpg', accent: '#f59e0b', accent2: '#fef08a', eyebrow: 'ERU ILLUVATAR // ONE RING TO RULE THEM ALL', subtitle: 'ASH NAZG DURBATULÛK.', font: 'cinzel', fx: 'eclipse', sfx: 'ring', duration: 5200 },
  'cap-got-entrance':   { img: _T1280 + '/zZqpAXxVSBtxV9qPBcscfXBcL2w.jpg', accent: '#38bdf8', accent2: '#f97316', eyebrow: 'A SONG OF ICE AND FIRE // THE NORTH', subtitle: 'WINTER HAS ARRIVED.', font: 'cinzel', fx: 'blizzard', sfx: 'icefire', duration: 5100 },
  'cap-mafia-entrance': { img: _T1280 + '/tSPT36ZKlP2WVHJLM4cQPLSzv3b.jpg', accent: '#dc2626', accent2: '#d4b06a', eyebrow: 'CASA NOSTRA // DON PROTOCOL', subtitle: '“I’M GONNA MAKE HIM AN OFFER HE CAN’T REFUSE.”', font: 'editorial', fx: 'petals-slash', sfx: 'godfather', duration: 5100 },
  'cap-jojo-entrance':  { img: _T1280 + '/l2gc2dPRUPe3bAfYCRTjc6uAMmB.jpg', accent: '#d4b06a', accent2: '#c084fc', eyebrow: 'GOLD EXPERIENCE REQUIEM', subtitle: 'YOU WILL NEVER REACH THE TRUTH — RETURN TO ZERO.', font: 'cinzel', fx: 'golden-spin', sfx: 'requiem', duration: 5100 },
  'cap-lejyon-entrance':{ img: _T1280 + '/hND7xAaxxBgaIspp9iMsaEXOSTz.jpg', accent: '#eab308', accent2: '#dc2626', eyebrow: 'SENATUS POPULUSQUE ROMANUS // SPQR', subtitle: 'VENI · VIDI · VICI.', font: 'cinzel', fx: 'embers', sfx: 'caesar', duration: 5000 },
  'cap-dune-entrance':  { img: _T1280 + '/24Ov8wnusgnzXwjV1eDm0Lzo5da.jpg', accent: '#38bdf8', accent2: '#d4b06a', eyebrow: 'ARRAKIS // SHAI-HULUD & THE VOICE', subtitle: '“FEAR IS THE MIND-KILLER.”', font: 'cinzel', fx: 'ash-fog', sfx: 'dune', duration: 5200 },
  'cap-samurai-entrance':{img: _T1280 + '/bwSmgmd90hCWwqOKQYTEraeOZhJ.jpg', accent: '#f43f5e', accent2: '#f4f4f5', eyebrow: 'KENSEI // IAIDO INK SLASH', subtitle: 'TEK DARBE. MUTLAK SESSİZLİK.', font: 'cinzel', fx: 'petals-slash', sfx: 'samurai', duration: 5000 },
  'cap-cosmic-entrance':{ img: _T1280 + '/8sNiAPPYU14PUepFNeSNGUTiHW.jpg', accent: '#818cf8', accent2: '#f8fafc', eyebrow: 'GARGANTUA // EVENT HORIZON', subtitle: 'DO NOT GO GENTLE INTO THAT GOOD NIGHT.', font: 'cinzel', fx: 'gargantua', sfx: 'cosmic', duration: 5200 },
  'cap-mgs-entrance':   { img: _T1280 + '/49fzLedFVKgGgFChLMuulDJBY1c.jpg', accent: '#2dd4bf', accent2: '#ef4444', eyebrow: 'CODEC 140.85 // FOXHOUND [ ! ]', subtitle: '“KEPT YOU WAITING, HUH?”', font: 'display', fx: 'codec-scan', sfx: 'mgs', duration: 5000 },

  // Platinum + Top 3 Barons + Legacy Defaults
  'ent-ach-platinum':   { img: _T1280 + '/w5IDXtifKntw0ajv2co7jFlTQDM.jpg', accent: '#e2e8f0', accent2: '#d4b06a', eyebrow: 'HALL OF FAME // PLATINUM COLLECTOR', subtitle: 'ÖLÜMSÜZ ARŞİV MÜHRÜ AÇILDI.', font: 'cinzel', fx: 'platinum-prism', sfx: 'fanfare', duration: 5200 },
  'top1-king-ent':      { img: _T1280 + '/jnwRlthXIgJB75Mt9GEl93Dczki.jpg', accent: '#f43f5e', accent2: '#d4b06a', eyebrow: 'LEADERBOARD #1 // THE ONE-EYED KING', subtitle: 'TAHTIN TEK SAHİBİ MEKANA GİRDİ.', font: 'cinzel', fx: 'petals-slash', sfx: 'top1', duration: 5200 },
  'top2-honorable-ent': { img: _T1280 + '/qpin8cASXEVtwhzNsprHYFiOAGk.jpg', accent: '#c084fc', accent2: '#e2e8f0', eyebrow: 'LEADERBOARD #2 // THE HONORABLE ONE', subtitle: 'GÖKLERDE VE YERYÜZÜNDE YALNIZCA BEN.', font: 'cinzel', fx: 'void-rings', sfx: 'top2', duration: 5200 },
  'top3-prince-ent':    { img: _T1280 + '/fGuhbAlDpvmNuC0vkz1vsIzYwsq.jpg', accent: '#a855f7', accent2: '#f43f5e', eyebrow: 'LEADERBOARD #3 // PRINCE OF DARKNESS', subtitle: 'GECENİN PRENSİ GÖLGELERDEN DOĞDU.', font: 'cinzel', fx: 'eclipse', sfx: 'top3', duration: 5200 },
  'matrix':             { img: _T1280 + '/tlm8UkiQsitc8rSuIAscQDCnP8d.jpg', accent: '#22c55e', accent2: '#bbf7d0', eyebrow: 'ROOT SYSTEM OVERRIDE // ZION', subtitle: 'FOLLOW THE WHITE RABBIT.', font: 'display', fx: 'matrix-rain', sfx: 'void', duration: 4800 },
  'batman':             { img: _T1280 + '/rvtdN5XkWAfGX6xDuPL6yYS2seK.jpg', accent: '#eab308', accent2: '#e2e8f0', eyebrow: 'GOTHAM CITY // BAT-SIGNAL ACTIVE', subtitle: '“I AM VENGEANCE. I AM THE NIGHT.”', font: 'cinzel', fx: 'neon-rain', sfx: 'batman', duration: 4900 }
};

window.getEntranceArtUrl = function(entranceId) {
  const c = KF_ENTRANCE_SHOWS[entranceId];
  return c ? c.img : 'assets/art/banner-arsiv.jpg';
};

function _startEntranceCanvasFx(ctx, w, h, fx, accent, accent2) {
  const startTs = performance.now();
  const count = fx === 'hyperspace' ? 140 : (fx === 'matrix-rain' ? Math.ceil(w / 22) : 78);
  const items = Array.from({ length: count }, (_, i) => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * 2.2,
    vy: 1.4 + Math.random() * 4.5,
    r: 1 + Math.random() * 2.8,
    a: 0.25 + Math.random() * 0.65,
    angle: Math.random() * Math.PI * 2,
    dist: 40 + Math.random() * Math.max(w, h) * 0.55,
    dropY: -Math.random() * 28
  }));
  let rot = 0;

  const draw = () => {
    const elapsed = (performance.now() - startTs) / 1000;
    rot += 0.018;
    ctx.clearRect(0, 0, w, h);

    if (fx === 'matrix-rain') {
      ctx.font = '700 15px "JetBrains Mono", monospace';
      const chars = '01KADAVRAFLIX937X';
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        it.dropY += 0.42;
        const x = i * 22;
        const y = it.dropY * 20;
        ctx.fillStyle = 'rgba(187, 247, 208, 0.85)';
        ctx.fillText(chars[(i + Math.floor(elapsed * 12)) % chars.length], x, y);
        for (let t = 1; t < 10; t++) {
          ctx.fillStyle = `rgba(34, 197, 94, ${Math.max(0, 0.55 - t * 0.055)})`;
          ctx.fillText(chars[(i + t * 3) % chars.length], x, y - t * 18);
        }
        if (y > h + 180) it.dropY = -Math.random() * 14;
      }
    } else if (fx === 'hyperspace') {
      const cx = w / 2, cy = h / 2;
      for (const s of items) {
        s.dist *= 1.045;
        if (s.dist > Math.max(w, h)) s.dist = 18 + Math.random() * 60;
        const x1 = cx + Math.cos(s.angle) * s.dist;
        const y1 = cy + Math.sin(s.angle) * s.dist;
        const x2 = cx + Math.cos(s.angle) * (s.dist * 1.18);
        const y2 = cy + Math.sin(s.angle) * (s.dist * 1.18);
        ctx.strokeStyle = s.r > 2.2 ? accent2 : accent;
        ctx.globalAlpha = Math.min(0.85, s.dist / 340);
        ctx.lineWidth = s.r * 0.7;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (fx === 'rain-crimson' || fx === 'neon-rain') {
      ctx.lineWidth = 1.4;
      for (const p of items) {
        p.y += p.vy * 4.5; p.x -= 1.4;
        if (p.y > h + 30) { p.y = -30; p.x = Math.random() * (w + 120); }
        ctx.strokeStyle = p.r > 2.2 ? accent2 : accent;
        ctx.globalAlpha = p.a * 0.65;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 4, p.y + 24); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (fx === 'blizzard') {
      for (const p of items) {
        p.y += p.vy * 0.9; p.x += p.vx + Math.sin(elapsed * 2 + p.y * 0.01) * 1.1;
        if (p.y > h + 10) { p.y = -10; p.x = Math.random() * w; }
        if (p.x > w + 10) p.x = -10; if (p.x < -10) p.x = w + 10;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(224, 242, 254, ${p.a})`; ctx.fill();
      }
    } else if (fx === 'eclipse' || fx === 'gargantua' || fx === 'void-rings') {
      const cx = w / 2, cy = h / 2;
      const baseR = Math.min(w, h) * (fx === 'gargantua' ? 0.28 : 0.25);
      for (let ring = 0; ring < 3; ring++) {
        ctx.save(); ctx.translate(cx, cy);
        if (fx === 'gargantua') ctx.scale(1.65, 0.42);
        ctx.rotate(rot * (ring % 2 === 0 ? 1 : -1.3) + ring);
        ctx.beginPath();
        ctx.arc(0, 0, baseR + ring * 26 + Math.sin(elapsed * 2.5 + ring) * 6, 0, Math.PI * 1.6);
        ctx.strokeStyle = ring === 1 ? accent2 : accent;
        ctx.globalAlpha = 0.42 - ring * 0.1;
        ctx.lineWidth = 3 - ring * 0.6;
        ctx.stroke();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      for (const p of items) {
        p.y -= p.vy * 0.45; p.x += Math.sin(elapsed + p.angle) * 0.5;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.85, 0, Math.PI * 2);
        ctx.fillStyle = p.r > 2.2 ? accent2 : accent;
        ctx.globalAlpha = p.a * 0.6; ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else if (fx === 'golden-spin') {
      const cx = w / 2, cy = h / 2;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot * 1.8);
      for (let arm = 0; arm < 3; arm++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath();
        for (let t = 0; t < 26; t += 0.18) {
          const r = 4 * Math.pow(1.19, t); if (r > Math.max(w, h) * 0.65) break;
          const x = Math.cos(t) * r, y = Math.sin(t) * r;
          if (t === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = arm % 2 === 0 ? accent : accent2;
        ctx.globalAlpha = 0.45; ctx.lineWidth = 2.2; ctx.stroke();
      }
      ctx.restore(); ctx.globalAlpha = 1;
    } else if (fx === 'time-stop' || fx === 'nuke-shock') {
      const cx = w / 2, cy = h / 2;
      const waveR = Math.min(Math.max(w, h) * 1.1, elapsed * Math.max(w, h) * 1.35);
      ctx.beginPath(); ctx.arc(cx, cy, waveR, 0, Math.PI * 2);
      ctx.strokeStyle = accent; ctx.lineWidth = Math.max(2, 18 - elapsed * 10);
      ctx.globalAlpha = Math.max(0, 0.85 - elapsed * 0.45); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, Math.max(0, waveR - 45), 0, Math.PI * 2);
      ctx.strokeStyle = accent2; ctx.lineWidth = 2; ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (fx === 'sandevistan' || fx === 'light-trails') {
      for (let i = 0; i < 14; i++) {
        const y = (h / 14) * i + Math.sin(elapsed * 4 + i) * 14;
        const x = ((elapsed * (700 + i * 75)) % (w + 480)) - 240;
        const grad = ctx.createLinearGradient(x - 220, y, x, y);
        grad.addColorStop(0, 'transparent');
        grad.addColorStop(1, i % 2 === 0 ? accent : accent2);
        ctx.strokeStyle = grad; ctx.globalAlpha = 0.55; ctx.lineWidth = i % 3 === 0 ? 4 : 2;
        ctx.beginPath(); ctx.moveTo(x - 220, y); ctx.lineTo(x, y); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (fx === 'codec-scan') {
      const scanY = (elapsed * 320) % h;
      const grad = ctx.createLinearGradient(0, scanY - 60, 0, scanY + 60);
      grad.addColorStop(0, 'transparent'); grad.addColorStop(0.5, accent); grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad; ctx.globalAlpha = 0.18; ctx.fillRect(0, scanY - 60, w, 120);
      ctx.globalAlpha = 0.08; ctx.strokeStyle = accent; ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      ctx.globalAlpha = 1;
    } else {
      // embers, embers-tf2, petals-slash, ash-fog, crystal-mist, halftone, platinum-prism
      if (fx === 'embers-tf2') {
        drawTf2EmblemCanvas(ctx, w / 2, h / 2, Math.min(w, h) * 0.36, rot * 0.45, 'rgba(249, 115, 22, 0.14)');
      }
      for (const p of items) {
        p.y += (fx === 'petals-slash' || fx === 'platinum-prism') ? p.vy * 0.8 : -p.vy * 0.7;
        p.x += Math.sin(elapsed * 2 + p.angle) * 1.1;
        if (p.y < -12) { p.y = h + 12; p.x = Math.random() * w; }
        if (p.y > h + 12) { p.y = -12; p.x = Math.random() * w; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(elapsed + p.angle);
        ctx.fillStyle = p.r > 2.2 ? accent2 : accent;
        ctx.globalAlpha = p.a * 0.75;
        if (fx === 'petals-slash' || fx === 'platinum-prism') {
          ctx.fillRect(-p.r * 1.4, -p.r * 0.6, p.r * 2.8, p.r * 1.2);
        } else {
          ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
    _entranceAnimFrame = requestAnimationFrame(draw);
  };
  draw();
}

function playEntranceShow(entranceId, rawUserName) {
  const overlay = document.getElementById('custom-entrance-overlay');
  if (!overlay) return;
  if (_entranceAnimFrame) cancelAnimationFrame(_entranceAnimFrame);
  if (_entranceTimeout) clearTimeout(_entranceTimeout);
  if (_entranceGsapTl) { try { _entranceGsapTl.kill(); } catch (e) {} _entranceGsapTl = null; }

  const cfg = KF_ENTRANCE_SHOWS[entranceId] || KF_ENTRANCE_SHOWS['matrix'];
  const displayName = escapeHtml(String(rawUserName || getCurrentUser() || 'LEJYONER').toUpperCase());
  const duration = cfg.duration || 4900;

  overlay.innerHTML = '';
  overlay.classList.remove('hidden');
  overlay.style.opacity = '1';
  overlay.style.background = '#050507';

  const fontCls = cfg.font === 'cinzel'
    ? 'ent-font-cinzel font-black'
    : (cfg.font === 'editorial' ? 'font-editorial italic' : 'font-display');

  const stage = document.createElement('div');
  stage.className = 'kf-ent-stage';
  stage.style.setProperty('--ent-accent', cfg.accent);
  stage.style.setProperty('--ent-accent2', cfg.accent2);
  stage.innerHTML = `
    <img src="${cfg.img}" alt="" class="kf-ent-bg" onerror="this.style.display='none'" />
    <div class="kf-ent-scrim"></div>
    <div class="kf-ent-grain"></div>
    <canvas class="kf-ent-canvas"></canvas>
    <div class="kf-ent-bar-top"></div>
    <div class="kf-ent-bar-bot"></div>
    <div class="kf-ent-center">
      <div class="kf-ent-eyebrow">
        <span class="kf-ent-dot"></span>
        <span>${escapeHtml(cfg.eyebrow)}</span>
        <span class="kf-ent-dot"></span>
      </div>
      <div class="kf-ent-flare"></div>
      <h1 class="kf-ent-title ${fontCls}">${displayName}</h1>
      <div class="kf-ent-rule"></div>
      <p class="kf-ent-sub">${escapeHtml(cfg.subtitle)}</p>
    </div>
  `;
  overlay.appendChild(stage);

  const canvas = stage.querySelector('.kf-ent-canvas');
  if (canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth, h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    _startEntranceCanvasFx(ctx, w, h, cfg.fx, cfg.accent, cfg.accent2);
  }

  if (window.gsap) {
    const mm = gsap.matchMedia();
    mm.add({ reduce: '(prefers-reduced-motion: reduce)' }, (context) => {
      const reduced = context.conditions.reduce;
      _entranceGsapTl = gsap.timeline();
      if (reduced) {
        _entranceGsapTl.from(stage.querySelector('.kf-ent-center'), { opacity: 0, duration: 0.3 });
      } else {
        _entranceGsapTl
          .from(stage.querySelector('.kf-ent-bar-top'), { y: '-100%', duration: 0.55, ease: 'power3.out' }, 0)
          .from(stage.querySelector('.kf-ent-bar-bot'), { y: '100%', duration: 0.55, ease: 'power3.out' }, 0)
          .fromTo(stage.querySelector('.kf-ent-bg'), { scale: 1.18, opacity: 0 }, { scale: 1.04, opacity: 0.46, duration: 2.8, ease: 'power2.out' }, 0)
          .from(stage.querySelector('.kf-ent-eyebrow'), { y: -16, opacity: 0, duration: 0.45, ease: 'power3.out' }, 0.25)
          .fromTo(stage.querySelector('.kf-ent-flare'), { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 0.9, duration: 0.65, ease: 'expo.out' }, 0.35)
          .from(stage.querySelector('.kf-ent-title'), { y: 26, scale: 0.92, letterSpacing: '0.32em', opacity: 0, duration: 0.72, ease: 'expo.out' }, 0.42)
          .from(stage.querySelector('.kf-ent-rule'), { scaleX: 0, opacity: 0, duration: 0.5, ease: 'power3.out' }, 0.72)
          .from(stage.querySelector('.kf-ent-sub'), { y: 14, opacity: 0, duration: 0.5, ease: 'power2.out' }, 0.85);
        if (cfg.fx === 'time-stop') {
          _entranceGsapTl
            .to(stage, { filter: 'invert(1) hue-rotate(180deg)', duration: 0.16, ease: 'power2.in' }, 0.38)
            .to(stage, { filter: 'none', duration: 0.55, ease: 'power2.out' }, 0.62);
        } else if (cfg.fx === 'nuke-shock') {
          _entranceGsapTl
            .to(stage, { filter: 'brightness(2.2)', duration: 0.14 }, 0.32)
            .to(stage, { filter: 'none', duration: 0.75, ease: 'power2.out' }, 0.48);
        }
      }
    });
  }

  try { playSfx(cfg.sfx || 'observer'); } catch (e) {}
  _entranceTimeout = setTimeout(stopEntranceShow, duration);
}


window.testEntrance = function(code, customName) {
  if (!isAdminUser(getCurrentUser())) {
    showToast('VFX TEST KOMUTLARI SADECE ADMİNLERE ÖZELDİR.', true);
    return false;
  }
  const aliases = {
    'wonder': 'wonder-of-u', 'wou': 'wonder-of-u', 'wonder-of-u': 'wonder-of-u',
    'clayface': 'clayface-morph', 'clay': 'clayface-morph', 'clayface-morph': 'clayface-morph',
    'uber': 'tf2-ubercharge', 'tf2': 'tf2-ubercharge', 'tf2-ubercharge': 'tf2-ubercharge',
    'tusk': 'tusk-act4', 'spin': 'tusk-act4', 'tusk-act4': 'tusk-act4',
    'kan': 'kan-yagmuru', 'kan-yagmuru': 'kan-yagmuru',
    'void': 'void-domain', 'void-domain': 'void-domain',
    'nuke': 'nuke-drop', 'nuke-drop': 'nuke-drop',
    'batman': 'batman', 'matrix': 'matrix',
    'sw': 'cap-sw-entrance', 'hyperspace': 'cap-sw-entrance',
    'overseer': 'cap-fo-entrance', 'vault': 'cap-fo-entrance',
    'rap': 'cap-rap-entrance', '808': 'cap-rap-entrance',
    'lotr': 'cap-lotr-entrance', 'ring': 'cap-lotr-entrance',
    'got': 'cap-got-entrance', 'north': 'cap-got-entrance',
    'mafia': 'cap-mafia-entrance', 'godfather': 'cap-mafia-entrance',
    'requiem': 'cap-jojo-entrance', 'ger': 'cap-jojo-entrance',
    'caesar': 'cap-lejyon-entrance', 'spqr': 'cap-lejyon-entrance',
    'heisenberg': 'breaking-bad-ent', 'bb': 'breaking-bad-ent', 'breakingbad': 'breaking-bad-ent',
    'bladerunner': 'blade-runner-ent', '2049': 'blade-runner-ent', 'baseline': 'blade-runner-ent',
    'berserk': 'berserk-eclipse-ent', 'eclipse': 'berserk-eclipse-ent', 'guts': 'berserk-eclipse-ent',
    'doom': 'mf-doom-ent', 'mfdoom': 'mf-doom-ent', 'allcaps': 'mf-doom-ent',
    'akira': 'akira-slide-ent', 'kaneda': 'akira-slide-ent',
    'sandevistan': 'sandevistan-ent', 'cyberpunk': 'sandevistan-ent',
    'top1': 'top1-king-ent', 'king': 'top1-king-ent', 'oneeyed': 'top1-king-ent',
    'top2': 'top2-honorable-ent', 'honorable': 'top2-honorable-ent',
    'top3': 'top3-prince-ent', 'prince': 'top3-prince-ent',
    'hotline': 'hotline-miami-ent', 'miami': 'hotline-miami-ent', 'richard': 'hotline-miami-ent',
    'eva': 'evangelion-ent', 'nerv': 'evangelion-ent', 'evangelion': 'evangelion-ent',
    'bloodborne': 'bloodborne-ent', 'yharnam': 'bloodborne-ent', 'hunter': 'bloodborne-ent',
    'dio': 'dio-zawarudo-ent', 'zawarudo': 'dio-zawarudo-ent', 'theworld': 'dio-zawarudo-ent',
    'spider': 'spiderverse-ent', 'spiderverse': 'spiderverse-ent', 'miles': 'spiderverse-ent',
    'silenthill': 'silent-hill-ent', 'siren': 'silent-hill-ent', 'pyramid': 'silent-hill-ent',
    'dune': 'cap-dune-entrance', 'arrakis': 'cap-dune-entrance',
    'samurai': 'cap-samurai-entrance', 'musashi': 'cap-samurai-entrance', 'kensei': 'cap-samurai-entrance',
    'cosmic': 'cap-cosmic-entrance', 'gargantua': 'cap-cosmic-entrance', 'interstellar': 'cap-cosmic-entrance',
    'mgs': 'cap-mgs-entrance', 'snake': 'cap-mgs-entrance', 'bigboss': 'cap-mgs-entrance',
    'platin': 'ent-ach-platinum', 'platinum': 'ent-ach-platinum', 'kupa': 'ent-ach-platinum'
  };
  const key = String(code || '').toLowerCase().trim();

  // Interactive UI Animation Sandbox Commands (/test zula, /test gorev, /test yazitura, /test menu)!
  if (['zula', 'kasa', 'chest', 'vaulttest'].includes(key)) {
    if (typeof window.runDemoKasaTest === 'function') { window.runDemoKasaTest(); return true; }
  }
  if (['gorev', 'görev', 'gunluk', 'günlük', 'daily', 'odul', 'ödül'].includes(key)) {
    if (typeof window.runDemoDailyTest === 'function') { window.runDemoDailyTest(); return true; }
  }
  if (['yazitura', 'yazıtura', 'flip', 'coin', 'duello', 'düello'].includes(key)) {
    if (typeof window.runDemoCoinFlipTest === 'function') { window.runDemoCoinFlipTest(); return true; }
  }
  if (['film', 'projector', 'sinema', 'player'].includes(key)) {
    if (typeof window.runDemoFilmIntroTest === 'function') { window.runDemoFilmIntroTest(); return true; }
  }
  if (['', 'menu', 'menü', 'help', 'yardim', 'yardım', 'list', 'liste'].includes(key)) {
    if (typeof window.openTestStudioModal === 'function') { window.openTestStudioModal(); return true; }
  }

  const resolved = aliases[key];
  if (!resolved) {
    showToast('Geçersiz kod. Tüm kodlar için /test menu yaz (Örn: /test zula, /test gorev, /test yazitura, /test doom)', true);
    return false;
  }
  playEntranceShow(resolved, customName || getCurrentUser() || 'LEJYONER');
  return true;
};

const SEARCH_EASTER_EGG_ALIASES = {
  'enclave': 'enclave',
  'wonder of u': 'wonder of u',
  'fight club': 'fight club',
  'matrix': 'matrix',
  'kırmızı hap': 'matrix',
  'kirmizi hap': 'matrix',
  'red pill': 'matrix',
  'order 66': 'order 66',
  'emir 66': 'order 66',
  'hello there': 'hello there',
  'do a barrel roll': 'do a barrel roll',
  'absolute cinema': 'absolute cinema',
  'scorsese': 'absolute cinema',
  'say my name': 'heisenberg',
  'heisenberg': 'heisenberg'
};

function resolveSearchEasterEgg(rawQuery) {
  const q = String(rawQuery || '').trim().toLowerCase();
  return SEARCH_EASTER_EGG_ALIASES[q] || null;
}

function triggerEasterEgg(rawCode) {
  const code = resolveSearchEasterEgg(rawCode) || String(rawCode || '').trim().toLowerCase();
  const eggAchMap = {
    'enclave': 'sec_enclave',
    'wonder of u': 'sec_wou',
    'fight club': 'sec_fightclub',
    'matrix': 'sec_matrix',
    'order 66': 'sec_order66',
    'hello there': 'sec_hellothere',
    'do a barrel roll': 'sec_barrelroll',
    'absolute cinema': 'sec_scorsese',
    'heisenberg': 'sec_heisenberg'
  };
  if (eggAchMap[code]) {
    setTimeout(() => unlockSecretAchievement(eggAchMap[code]), 650);
  }

  if (code === 'do a barrel roll') {
    playSfx('konami', 0.75);
    document.body.classList.remove('kf-barrel-roll');
    void document.body.offsetWidth;
    document.body.classList.add('kf-barrel-roll');
    setTimeout(() => document.body.classList.remove('kf-barrel-roll'), 1350);
    return;
  }

  if (code === 'wonder of u') { playEntranceShow('wonder-of-u', getCurrentUser() || 'TORU'); return; }
  const overlay = document.getElementById('custom-entrance-overlay');
  if (!overlay) return;
  if (_entranceAnimFrame) cancelAnimationFrame(_entranceAnimFrame);
  if (_entranceTimeout) clearTimeout(_entranceTimeout);
  overlay.innerHTML = ''; overlay.classList.remove('hidden'); overlay.style.opacity = '1';

  if (code === 'enclave') {
    overlay.style.background = 'radial-gradient(circle, #021d08 0%, #010802 100%)';
    overlay.innerHTML = `<div class="max-w-3xl mx-auto px-8 text-left font-mono text-green-400"><p class="text-xs text-green-600 tracking-[0.4em] mb-4">ENCLAVE COMM-LINK // FREQUENCY 104.5</p><p class="text-2xl md:text-4xl font-bold mb-4">&gt; SECURE UPLINK ESTABLISHED...</p><p class="text-lg md:text-2xl text-green-300/80">"God Bless America. God Bless the Enclave."</p></div>`;
    playSfx('observer');
  } else if (code === 'fight club') {
    overlay.style.background = '#080203';
    overlay.innerHTML = `<div class="text-center px-6" style="animation:entranceTitleReveal 3.9s ease forwards;"><h1 class="font-display text-7xl md:text-9xl text-red-600 tracking-[0.2em]" style="text-shadow:0 0 40px rgba(229,9,20,0.65);">1. KURAL</h1><p class="font-mono text-base md:text-2xl text-white mt-4 uppercase tracking-[0.22em] border border-red-600/60 bg-red-950/30 px-6 py-3 inline-block">Kadavraflix hakkında konuşma.</p></div>`;
    playSfx('blood');
  } else if (code === 'matrix') {
    overlay.style.background = 'radial-gradient(circle, #021c08 0%, #000602 100%)';
    overlay.innerHTML = `<div class="text-center px-6 font-mono text-emerald-400"><p class="text-xs tracking-[0.45em] text-emerald-600 mb-3">WAKE UP, ${escapeHtml((getCurrentUser() || 'NEO').toUpperCase())}...</p><h1 class="font-display text-6xl md:text-8xl tracking-[0.18em] text-emerald-300" style="text-shadow:0 0 36px rgba(16,185,129,0.65);">THE MATRIX HAS YOU</h1><p class="text-sm md:text-lg text-emerald-200/80 mt-4">💊 Kırmızı hapı seçtin. Tavşan deliğine hoş geldin.</p></div>`;
    playSfx('void');
  } else if (code === 'order 66') {
    overlay.style.background = 'radial-gradient(circle, #2a0408 0%, #050102 100%)';
    overlay.innerHTML = `<div class="text-center px-6"><p class="font-mono text-xs tracking-[0.48em] text-red-400 mb-3 uppercase">CORUSCANT HOLOGRAM // PRIORITY ALPHA</p><h1 class="font-display text-7xl md:text-9xl text-red-500 tracking-[0.18em]" style="text-shadow:0 0 44px rgba(239,68,68,0.75);">EXECUTE ORDER 66</h1><p class="font-mono text-sm md:text-xl text-zinc-200 mt-4 italic">“It will be done, my Lord.”</p></div>`;
    playSfx('saber');
  } else if (code === 'hello there') {
    overlay.style.background = 'radial-gradient(circle, #07192c 0%, #03060c 100%)';
    overlay.innerHTML = `<div class="text-center px-6"><p class="font-mono text-xs tracking-[0.42em] text-sky-400 mb-3 uppercase">UTAPAU // HIGH GROUND PROTOCOL</p><h1 class="font-display text-6xl md:text-9xl text-white tracking-[0.16em]" style="text-shadow:0 0 36px rgba(56,189,248,0.75);">GENERAL KENOBI!</h1><p class="font-mono text-sm md:text-lg text-emerald-300 mt-4">⚔️⚔️ You are a bold one.</p></div>`;
    playSfx('saber');
  } else if (code === 'absolute cinema') {
    overlay.style.background = 'radial-gradient(circle, #18181b 0%, #050506 100%)';
    overlay.innerHTML = `<div class="text-center px-6"><div class="text-7xl md:text-8xl mb-3 grayscale">🙌</div><h1 class="font-editorial italic text-6xl md:text-9xl text-white tracking-wider">Absolute Cinema.</h1><p class="font-mono text-xs tracking-[0.45em] text-zinc-400 mt-4 uppercase">MARTIN SCORSESE ONAYLI · 35MM</p></div>`;
    playSfx('fanfare');
  } else if (code === 'heisenberg') {
    overlay.style.background = 'radial-gradient(circle, #062134 0%, #03070d 100%)';
    overlay.innerHTML = `<div class="text-center px-6"><p class="font-mono text-xs tracking-[0.45em] text-sky-400 mb-3 uppercase">ALBUQUERQUE // 99.1% PURE</p><h1 class="font-display text-7xl md:text-9xl text-sky-300 tracking-[0.2em]" style="text-shadow:0 0 42px rgba(56,189,248,0.75);">HEISENBERG</h1><p class="font-mono text-base md:text-2xl text-white mt-4">“You’re goddamn right.”</p></div>`;
    playSfx('heisenberg');
  }
  _entranceTimeout = setTimeout(stopEntranceShow, 3900);
}

/* ==========================================================================
   💎 KADAVRA VIP ENGINE (ÜCRETSİZ, EMEĞE DAYALI — 3 ŞARTIN TAMAMI GEREKLİ!)
   ========================================================================== */

function getVipStatus(userData, nick = '') {
  const d = userData || {};
  const stats = d.stats || {};
  const reviews = Number(stats.reviewCount) || 0;
  const streak = Math.max(Number(stats.maxStreak) || 0, Number((d.dailyData && d.dailyData.totalStreak) || 0), Number((d.dailyData && d.dailyData.streak) || 0));
  const votes = Number(stats.sessionVotes) || 0;

  const byReviews = reviews >= 20;
  const byStreak = streak >= 30;
  const byVotes = votes >= 20;
  const byAdmin = !!d.vipGranted;
  const revoked = !!d.vipRevoked;
  const allThreeDone = byReviews && byStreak && byVotes;
  const completedCount = (byReviews ? 1 : 0) + (byStreak ? 1 : 0) + (byVotes ? 1 : 0);

  return {
    isVip: !revoked && (allThreeDone || byAdmin),
    allThreeDone,
    revoked,
    completedCount,
    reviews, reviewsGoal: 20,
    streak, streakGoal: 30,
    votes, votesGoal: 20,
    byReviews, byStreak, byVotes, byAdmin
  };
}

function getKarmaMultiplier(userData, nick = '', isMovieNightBonus = false) {
  const vip = getVipStatus(userData, nick);
  return (vip.isVip ? 1.2 : 1.0) * (isMovieNightBonus ? 2.0 : 1.0);
}

/* ==========================================================================
   🏆 62-TROPHY PERMANENT ACHIEVEMENT & MILESTONE REWARD ENGINE
   ========================================================================== */

const TROPHY_KARMA_REWARDS = {
  common: 250,
  rare: 750,
  epic: 2000,
  legendary: 5000,
  mythic: 12000
};

const ACHIEVEMENT_MILESTONES = [
  {
    id: 'ms_10', count: 10, icon: '🏅', title: 'Yeraltı Koleksiyoneri',
    karma: 15000,
    cosmetics: [{ slot: 'badges', id: 'badge-ach-10', label: '🏅 KOLEKSİYONER Mührü' }]
  },
  {
    id: 'ms_20', count: 20, icon: '💬', title: 'Kült Avcısı',
    karma: 40000,
    cosmetics: [{ slot: 'chatBubbles', id: 'bubble-ach-20', label: '🏆 Platin Kupa Sohbet Balonu' }]
  },
  {
    id: 'ms_25', count: 25, icon: '💎', title: 'Gümüş Sinema Şövalyesi',
    karma: 75000,
    cosmetics: [{ slot: 'nameEffects', id: 'aura-ach-25', label: '💎 Şövalye Prizma İsim Aurası' }]
  },
  {
    id: 'ms_30', count: 30, icon: '👑', title: 'Kadavra Efsanesi (Yarı Yol)',
    karma: 150000,
    cosmetics: [{ slot: 'frames', id: 'frame-ach-30', label: '🏆 Defne & Ametist Kupa Tacı Çerçevesi' }]
  },
  {
    id: 'ms_45', count: 45, icon: '💥', title: 'Ölümsüz Arşiv Lordu',
    karma: 350000,
    cosmetics: [
      { slot: 'clickFx', id: 'click-ach-45', label: '🏆 Altın Kupa Dokunma VFX' },
      { slot: 'badges', id: 'badge-ach-45', label: '👑 ARŞİV LORDU Mührü' }
    ]
  },
  {
    id: 'ms_62', count: 62, icon: '🏆', title: 'Platin Kadavra (62 Kupa)',
    karma: 1000000,
    cosmetics: [
      { slot: 'themes', id: 'theme-ach-platinum', label: 'Platin Kadavra Mega Teması' },
      { slot: 'entrances', id: 'ent-ach-platinum', label: 'Platin Plaket Giriş Şovu' },
      { slot: 'badges', id: 'badge-ach-62', label: 'PLATİN 62 Mührü' }
    ]
  },
  {
    id: 'ms_72', count: 72, icon: '☀️', title: 'Gölge Koleksiyoner (72)',
    karma: 1500000,
    cosmetics: [
      { slot: 'nameEffects', id: 'aura-ach-72', label: 'Obsidyen Güneş İsim Aurası' }
    ]
  },
  {
    id: 'ms_82', count: 82, icon: '👑', title: 'ÖLÜMSÜZ KÜLT EFSANESİ (%100)',
    karma: 3000000,
    cosmetics: [
      { slot: 'frames', id: 'frame-ach-82', label: 'Obsidyen Hükümdar (%100) Çerçevesi' },
      { slot: 'badges', id: 'badge-ach-82', label: '%100 EFSANE Mührü' }
    ]
  }
];

const ACHIEVEMENT_CATEGORIES = [
  { id: 'all', label: 'TÜMÜ' },
  { id: 'sinefil', label: '🎬 SİNEFİL' },
  { id: 'elestirmen', label: '✍️ ELEŞTİRMEN' },
  { id: 'ekonomi', label: '⚡ EKONOMİ' },
  { id: 'mojave', label: '🎰 MOJAVE' },
  { id: 'sosyal', label: '🤝 SOSYAL' },
  { id: 'sadakat', label: '👑 SADAKAT' },
  { id: 'gizli', label: '🕵️ GİZLİ' }
];

const ACHIEVEMENTS_CATALOG = [
  // 🎬 SİNEFİL & ARŞİV (10)
  { id: 'ach_watch_1', cat: 'sinefil', tier: 'common', icon: '🎞️', name: 'İlk Gösterim', desc: 'Kadavraflix\'te ilk film veya dizini aç.', check: c => c.histCount >= 1 },
  { id: 'ach_watch_5', cat: 'sinefil', tier: 'common', icon: '🍿', name: 'Gece Müdavimi', desc: 'En az 5 farklı yapım izle.', check: c => c.histCount >= 5 },
  { id: 'ach_watch_15', cat: 'sinefil', tier: 'rare', icon: '🎥', name: 'Arşiv Kurdu', desc: 'En az 15 farklı yapım izle.', check: c => c.histCount >= 15 },
  { id: 'ach_watch_30', cat: 'sinefil', tier: 'epic', icon: '📽️', name: '35mm Koleksiyoneri', desc: 'En az 30 farklı yapım izle.', check: c => c.histCount >= 30 },
  { id: 'ach_watch_50', cat: 'sinefil', tier: 'legendary', icon: '🎬', name: 'Kült Sinema Üstadı', desc: 'En az 50 farklı yapım izle.', check: c => c.histCount >= 50 },
  { id: 'ach_watch_100', cat: 'sinefil', tier: 'mythic', icon: '👑', name: 'Yüzüncü Makara', desc: '100 farklı yapım izleyerek ölümsüzleş.', check: c => c.histCount >= 100 },
  { id: 'ach_ep_10', cat: 'sinefil', tier: 'rare', icon: '📺', name: 'Dizi Maratoncusu', desc: '10 farklı dizi bölümünü izlendi işaretle.', check: c => c.watchedEpCount >= 10 },
  { id: 'ach_watch_list_5', cat: 'sinefil', tier: 'common', icon: '🎯', name: 'Hedef Avcısı', desc: 'Hedef listene en az 5 yapım ekle.', check: c => c.watchCount >= 5 },
  { id: 'ach_watch_list_15', cat: 'sinefil', tier: 'rare', icon: '📌', name: 'Bitmeyen Liste', desc: 'Hedef listende 15+ yapım biriktir.', check: c => c.watchCount >= 15 },
  { id: 'ach_midnight', cat: 'sinefil', tier: 'epic', icon: '🌙', name: 'Gece 03:00 Seansı', desc: 'Gece 00:00 ile 05:00 arasında bir yapım aç.', check: c => c.stats.midnightWatch >= 1 },
  { id: 'ach_dice_1', cat: 'sinefil', tier: 'common', icon: '🎲', name: 'Şanslı Makinist', desc: 'Zar At özelliğiyle rastgele bir film aç.', check: c => c.stats.randomRolls >= 1 },

  // ✍️ ELEŞTİRMEN & NOTLAR (10)
  { id: 'ach_rev_1', cat: 'elestirmen', tier: 'common', icon: '✍️', name: 'İlk Kalem', desc: 'Yeraltından Notlar\'a ilk incelemeni yaz.', check: c => c.stats.reviewCount >= 1 },
  { id: 'ach_rev_3', cat: 'elestirmen', tier: 'common', icon: '📝', name: 'Söz Sahibi', desc: 'Toplam 3 film/dizi incelemesi yaz.', check: c => c.stats.reviewCount >= 3 },
  { id: 'ach_rev_5', cat: 'elestirmen', tier: 'rare', icon: '📖', name: 'Kült Eleştirmen', desc: 'Toplam 5 inceleme yayınla.', check: c => c.stats.reviewCount >= 5 },
  { id: 'ach_rev_10', cat: 'elestirmen', tier: 'epic', icon: '🖋️', name: 'Başyazar', desc: 'Toplam 10 inceleme yayınla.', check: c => c.stats.reviewCount >= 10 },
  { id: 'ach_rev_20', cat: 'elestirmen', tier: 'legendary', icon: '💎', name: 'VIP Kalem (20 Not)', desc: '20 incelemeye ulaşarak VIP Kalem şartını tamamla!', check: c => c.stats.reviewCount >= 20 },
  { id: 'ach_rev_long', cat: 'elestirmen', tier: 'rare', icon: '📜', name: 'Manifesto Yazarı', desc: 'Tek seferde 50+ kelimelik derin inceleme yaz.', check: c => c.stats.longReviews >= 1 },
  { id: 'ach_revlike_1', cat: 'elestirmen', tier: 'common', icon: '👍', name: 'İlk Alkış', desc: 'İncelemelerinden biri ilk kez şukulansın.', check: c => c.stats.reviewLikesReceived >= 1 },
  { id: 'ach_revlike_10', cat: 'elestirmen', tier: 'rare', icon: '🔥', name: 'Kafa Dengi', desc: 'İncelemelerin toplam 10 şuku alsın.', check: c => c.stats.reviewLikesReceived >= 10 },
  { id: 'ach_revlike_25', cat: 'elestirmen', tier: 'epic', icon: '🌟', name: 'Kulübün Sesi', desc: 'İncelemelerin toplam 25 şuku alsın.', check: c => c.stats.reviewLikesReceived >= 25 },
  { id: 'ach_revlike_50', cat: 'elestirmen', tier: 'mythic', icon: '🏛️', name: 'Altın Palmiye', desc: 'İncelemelerin toplam 50 şuku alsın.', check: c => c.stats.reviewLikesReceived >= 50 },

  // ⚡ KARMA & KARA BORSA (11)
  { id: 'ach_k_1k', cat: 'ekonomi', tier: 'common', icon: '⚡', name: 'İlk Binlik', desc: '1.000 Karma barajını geç.', check: c => c.karma >= 1000 },
  { id: 'ach_k_10k', cat: 'ekonomi', tier: 'common', icon: '💵', name: 'Yeraltı Sermayesi', desc: '10.000 Karma biriktir.', check: c => c.karma >= 10000 },
  { id: 'ach_k_100k', cat: 'ekonomi', tier: 'rare', icon: '💰', name: 'Yüz Binlik Kasa', desc: '100.000 Karma barajına ulaş.', check: c => c.karma >= 100000 },
  { id: 'ach_k_500k', cat: 'ekonomi', tier: 'epic', icon: '💎', name: 'Yarım Milyoner', desc: '500.000 Karma servetine eriş.', check: c => c.karma >= 500000 },
  { id: 'ach_k_1m', cat: 'ekonomi', tier: 'legendary', icon: '👑', name: '1 Milyon Efsanesi', desc: '1.000.000 Karma zirvesini fethet!', check: c => c.karma >= 1000000 },
  { id: 'ach_buy_1', cat: 'ekonomi', tier: 'common', icon: '🛒', name: 'İlk Alışveriş', desc: 'Kara Borsa\'dan ilk kozmetik ürününü al.', check: c => c.ownedTotal >= 1 },
  { id: 'ach_buy_5', cat: 'ekonomi', tier: 'rare', icon: '🛍️', name: 'Stil İkonu', desc: 'Kara Borsa\'dan toplam 5 ürün sahiplen.', check: c => c.ownedTotal >= 5 },
  { id: 'ach_buy_12', cat: 'ekonomi', tier: 'epic', icon: '💼', name: 'Kara Borsa Müşterisi', desc: 'Kara Borsa\'dan toplam 12 ürün sahiplen.', check: c => c.ownedTotal >= 12 },
  { id: 'ach_themes_3', cat: 'ekonomi', tier: 'epic', icon: '🎨', name: 'Evren Koleksiyoneri', desc: 'En az 3 farklı Mega Tema satın al.', check: c => c.ownedThemes >= 3 },
  { id: 'ach_frames_3', cat: 'ekonomi', tier: 'rare', icon: '🖼️', name: 'Çerçeve Ustası', desc: 'En az 3 farklı Avatar Çerçevesi sahiplen.', check: c => c.ownedFrames >= 3 },
  { id: 'ach_full_kit', cat: 'ekonomi', tier: 'mythic', icon: '🔮', name: 'Tam Donanımlı Baron', desc: 'Aynı anda Tema, Aura, Vuruş VFX, Mühür ve Sohbet Balonu kuşan!', check: c => !!(c.active.themes && c.active.nameEffects && c.active.clickFx && c.active.badges && c.active.chatBubbles) },

  // 🎰 MOJAVE & ZULA (10)
  { id: 'ach_kasa_1', cat: 'mojave', tier: 'common', icon: '🧰', name: 'İlk Zula', desc: 'İlk Yeraltı Zulası sandığını patlat.', check: c => c.stats.kasaOpens >= 1 },
  { id: 'ach_kasa_5', cat: 'mojave', tier: 'rare', icon: '🔓', name: 'Kasa Hırsızı', desc: '5 kez Yeraltı Zulası aç.', check: c => c.stats.kasaOpens >= 5 },
  { id: 'ach_kasa_10k', cat: 'mojave', tier: 'epic', icon: '💎', name: 'Baronun Zulası', desc: 'Zuladan tek seferde 10.000+ Karma çek.', check: c => c.stats.kasaMaxWin >= 10000 },
  { id: 'ach_kasa_50k', cat: 'mojave', tier: 'mythic', icon: '👑', name: 'Kadavra Hazinesi', desc: 'Zuladan 50.000 Karmalık efsane büyük ödülü tuttur!', check: c => c.stats.kasaMaxWin >= 50000 },
  { id: 'ach_green_14x', cat: 'mojave', tier: 'legendary', icon: '🍀', name: 'Lucky 38 Yeşil 14X', desc: 'Lucky 38 çarkında Yeşil (14X) vur!', check: c => c.stats.luckyGreenWins >= 1 },
  { id: 'ach_dice_7', cat: 'mojave', tier: 'epic', icon: '🎲', name: 'Şeytanın 7\'lisi', desc: 'Şeytanın Zarı\'nda TAM 7 (5X) tuttur.', check: c => c.stats.diceSevenWins >= 1 },
  { id: 'ach_rus_1', cat: 'mojave', tier: 'rare', icon: '🛡️', name: 'Soğukkanlı', desc: 'Rus Ruleti\'nden sağ çık.', check: c => c.stats.rusSurvives >= 1 },
  { id: 'ach_rus_3', cat: 'mojave', tier: 'legendary', icon: '☠️', name: 'Ölümsüz Lejyoner', desc: 'Rus Ruleti\'nden toplam 3 kez sağ çık.', check: c => c.stats.rusSurvives >= 3 },
  { id: 'ach_pvp_1', cat: 'mojave', tier: 'rare', icon: '🪙', name: 'İlk Düello Zaferi', desc: 'Mojave Yazı Tura PvP düellosu kazan.', check: c => c.stats.pvpWins >= 1 },
  { id: 'ach_pvp_5', cat: 'mojave', tier: 'legendary', icon: '⚔️', name: 'Mojave Gladyatörü', desc: '5 PvP düellosundan galip çık.', check: c => c.stats.pvpWins >= 5 },

  // 🤝 SOSYAL & TOPLULUK (10)
  { id: 'ach_chat_1', cat: 'sosyal', tier: 'common', icon: '💬', name: 'Terminale İlk Mesaj', desc: 'Kulüp sohbetine ilk mesajını gönder.', check: c => c.stats.chatCount >= 1 },
  { id: 'ach_chat_25', cat: 'sosyal', tier: 'rare', icon: '📡', name: 'Telsiz Operatörü', desc: 'Kulüp sohbetinde 25 mesaj gönder.', check: c => c.stats.chatCount >= 25 },
  { id: 'ach_wall_1', cat: 'sosyal', tier: 'common', icon: '✍️', name: 'Duvar Raconsuyu', desc: 'Bir üyenin Yeraltı Duvarı\'na not bırak.', check: c => c.stats.wallPosts >= 1 },
  { id: 'ach_suku_1', cat: 'sosyal', tier: 'common', icon: '👍', name: 'Cömert El', desc: 'Tayfa akışında veya incelemede şuku ver.', check: c => c.stats.sukusGiven >= 1 },
  { id: 'ach_fol_1', cat: 'sosyal', tier: 'common', icon: '👤', name: 'İlk Yoldaş', desc: 'İlk takipçini kazan.', check: c => c.followersCount >= 1 },
  { id: 'ach_fol_5', cat: 'sosyal', tier: 'rare', icon: '👥', name: 'Tanınan Yüz', desc: '5 takipçiye ulaş.', check: c => c.followersCount >= 5 },
  { id: 'ach_fol_15', cat: 'sosyal', tier: 'epic', icon: '🌟', name: 'Yeraltı Fenomeni', desc: '15 takipçiye ulaş.', check: c => c.followersCount >= 15 },
  { id: 'ach_vote_1', cat: 'sosyal', tier: 'common', icon: '🗳️', name: 'İlk Seans Oyu', desc: 'Gecenin Seansı oylamasına ilk kez katıl.', check: c => c.stats.sessionVotes >= 1 },
  { id: 'ach_vote_5', cat: 'sosyal', tier: 'rare', icon: '🎟️', name: 'Seans Jürisi', desc: '5 farklı Gecenin Seansı oylamasına katıl.', check: c => c.stats.sessionVotes >= 5 },
  { id: 'ach_vote_20', cat: 'sosyal', tier: 'legendary', icon: '💎', name: 'VIP Seçmen (20 Oy)', desc: '20 Gecenin Filmi oylamasına katılarak VIP Seçmen şartını tamamla!', check: c => c.stats.sessionVotes >= 20 },

  // 👑 SADAKAT, SEZON & GİZLİ (10)
  { id: 'ach_streak_3', cat: 'sadakat', tier: 'common', icon: '🔥', name: '3 Günlük Seri', desc: 'Üst üste 3 gün kulübe uğra.', check: c => c.maxStreak >= 3 },
  { id: 'ach_streak_7', cat: 'sadakat', tier: 'rare', icon: '🎁', name: 'Haftalık Disiplin', desc: '7 günlük giriş serisini tamamla.', check: c => c.maxStreak >= 7 },
  { id: 'ach_streak_14', cat: 'sadakat', tier: 'epic', icon: '🗓️', name: 'İki Haftalık Sadakat', desc: '14 günlük giriş serisine ulaş.', check: c => c.maxStreak >= 14 },
  { id: 'ach_streak_30', cat: 'sadakat', tier: 'mythic', icon: '💎', name: 'VIP Sadakat (30 Gün)', desc: '30 günlük giriş serisine ulaşarak VIP Sadakat şartını tamamla!', check: c => c.maxStreak >= 30 },
  { id: 'ach_vip', cat: 'sadakat', tier: 'mythic', icon: '💎', name: 'Kadavra VIP Üyesi', desc: '3 VIP şartının tamamını bitirerek Kadavra VIP statüsünü aç.', check: c => c.isVip },
  { id: 'ach_faction', cat: 'sadakat', tier: 'common', icon: '🧭', name: 'Yolunu Seçen', desc: '500 Karma barajında fraksiyon yolunu seç.', check: c => !!c.yol },
  { id: 'ach_music', cat: 'sadakat', tier: 'common', icon: '🎵', name: 'Müzikli Sicil', desc: 'Profiline arka plan müziği ekle.', check: c => !!c.hasMusic },
  { id: 'ach_wp_host', cat: 'sadakat', tier: 'epic', icon: '🍿', name: 'Seans Ev Sahibi', desc: 'Birlikte İzle senkron odası aç veya katıl.', check: c => c.stats.watchPartyJoined >= 1 },
  { id: 'ach_easter', cat: 'sadakat', tier: 'legendary', icon: '🥚', name: 'Gizli Protokol Avcısı', desc: 'Sitedeki gizli Easter Egg\'lerden birini keşfet.', check: c => c.stats.easterEggs >= 1 },
  { id: 'ach_season1', cat: 'sadakat', tier: 'mythic', icon: '🏛️', name: 'Sezon 1 Kurucu Mirası', desc: 'Kadavraflix Sezon 1 kurucu üyelerine özel kalıcı miras kupası (Admin tarafından verilir).', adminOnly: true, check: () => false },

  // 🕵️ 20 GİZLİ BAŞARIM (KİLİTLİYKEN ??? + İNCE RİDDLE GÖSTERİR; BAŞKASININ PROFİLİNDE TAMAMEN GİZLİ!)
  { id: 'sec_enclave', cat: 'gizli', tier: 'epic', secret: true, icon: '🦅', name: 'Enclave Frekansı 104.5', desc: 'Arama kutusundan Enclave gizli yayınını yakaladın.', hint: 'Çorak topraklardan gelen eski bir radyo frekansı...', check: () => false },
  { id: 'sec_wou', cat: 'gizli', tier: 'legendary', secret: true, icon: '🎩', name: 'Felaketin Akışı', desc: 'Arama kutusunda Wonder of U felaketini uyandırdın.', hint: 'Arkasından bakma, takip etme; felaket yaklaşır...', check: () => false },
  { id: 'sec_fightclub', cat: 'gizli', tier: 'rare', secret: true, icon: '🧼', name: 'İlk Kural İhlali', desc: 'Kadavraflix hakkında konuşmama kuralını arama kutusunda bozdun.', hint: 'Birinci kuralı bozmanın bir bedeli var...', check: () => false },
  { id: 'sec_matrix', cat: 'gizli', tier: 'epic', secret: true, icon: '💊', name: 'Kırmızı Hap', desc: 'Matrix simülasyonundan uyanıp tavşan deliğine indin.', hint: 'Mavi mi, kırmızı mı? Beyaz tavşanı takip et...', check: () => false },
  { id: 'sec_order66', cat: 'gizli', tier: 'epic', secret: true, icon: '⚔️', name: 'Emir 66', desc: 'Coruscant hologramından gizli 66 numaralı emri verdin.', hint: 'Cumhuriyetin karanlık gecesinde verilen o emir...', check: () => false },
  { id: 'sec_hellothere', cat: 'gizli', tier: 'rare', secret: true, icon: '🌌', name: 'General Kenobi!', desc: 'Yüksek zemin protokolünü iki kelimelik selamla tetikledin.', hint: 'Yüksek zeminden gelen centilmen bir selam...', check: () => false },
  { id: 'sec_barrelroll', cat: 'gizli', tier: 'rare', secret: true, icon: '🌀', name: 'Do A Barrel Roll!', desc: 'Tüm Kadavraflix ekranına 360 derece takla attırdın.', hint: 'Dünya bazen kendi etrafında tam tur döner...', check: () => false },
  { id: 'sec_scorsese', cat: 'gizli', tier: 'epic', secret: true, icon: '🙌', name: 'Hakiki Sinema', desc: 'Arama kutusunda Martin Scorsese onaylı 35mm mührünü açtın.', hint: 'İki el havada, siyah-beyaz bir sinema onayı...', check: () => false },
  { id: 'sec_heisenberg', cat: 'gizli', tier: 'epic', secret: true, icon: '🧪', name: 'Adımı Söyle', desc: '%99.1 saflıktaki Albuquerque sırrını arama kutusunda çözdün.', hint: 'Çölün ortasında %99.1 saflıkta bir soru...', check: () => false },
  { id: 'sec_konami', cat: 'gizli', tier: 'mythic', secret: true, icon: '🕹️', name: 'Konami Efsanesi', desc: '1986\'dan kalma ↑↑↓↓←→←→BA şifresini klavyede kusursuz tuşladın!', hint: '1986 atari salonlarından kalma ölümsüz sekans...', check: () => false },
  { id: 'sec_press_f', cat: 'gizli', tier: 'rare', secret: true, icon: '🫡', name: 'Saygı Duruşu [F]', desc: 'Kadavra Mezarlığı\'nda fişi çekilen bir ruh için F bıraktın.', hint: 'Gidenlerin ardından sessiz bir saygı duruşu...', check: () => false },
  { id: 'sec_candle', cat: 'gizli', tier: 'common', secret: true, icon: '🕯️', name: 'Mezarlık Bekçisi', desc: 'Yeraltı Mezarlığı\'nda bir taşın başına mum yaktın.', hint: 'Karanlık taşların başında titrek bir alev...', check: () => false },
  { id: 'sec_wasted', cat: 'gizli', tier: 'epic', secret: true, icon: '💀', name: 'WASTED / YOU DIED', desc: 'Mojave masalarında kırmızı ekranla yüzleştin.', hint: 'Şansını fazla zorlarsan ekran kararır...', check: () => false },
  { id: 'sec_absolute_5', cat: 'gizli', tier: 'rare', secret: true, icon: '🎞️', name: 'Başyapıt Mührü (5★)', desc: 'Bir yapıma eksiksiz 5 yıldız verip Absolute Cinema damgasını patlattın.', hint: 'Kusursuzluk nadirdir ama ödüllendirilir...', check: () => false },
  { id: 'sec_weide_1', cat: 'gizli', tier: 'rare', secret: true, icon: '🎺', name: 'Robert B. Weide', desc: 'Bir yapıma acımadan 1 yıldız basıp jenerik müziğini çaldırdın.', hint: 'Bazen tek bir yıldız bile fazla gelir...', check: () => false },
  { id: 'sec_cmd_palette', cat: 'gizli', tier: 'common', secret: true, icon: '⌨️', name: 'Terminal Korsanı', desc: 'Ctrl+K hızlı komut çubuğunu kullanarak arayüze hükmettin.', hint: 'Klavye kısayollarını sevenlerin gizli geçidi...', check: () => false },
  { id: 'sec_chat_sticker', cat: 'gizli', tier: 'common', secret: true, icon: '🎭', name: 'Meme Efendisi', desc: 'Kulüp sohbetine ilk sinema meme sticker\'ını bıraktın.', hint: 'Sohbette söz yetmediğinde sahne konuşur...', check: () => false },
  { id: 'sec_spoiler_ninja', cat: 'gizli', tier: 'common', secret: true, icon: '🕵️', name: 'Spoiler Ninjası', desc: 'Kulüp sohbetinde ilk kez ||spoiler perdesi|| kullandın.', hint: 'Büyük sürprizler perdenin arkasında saklanır...', check: () => false },
  { id: 'sec_3am_demon', cat: 'gizli', tier: 'legendary', secret: true, icon: '🩸', name: '03:00 Şeytan Saati', desc: 'Gece 03:00–03:59 arasında yeraltına sızdın.', hint: 'Herkes uyurken, gecenin en karanlık saatinde...', check: () => false },
  { id: 'sec_logo_spam', cat: 'gizli', tier: 'epic', secret: true, icon: '👁️', name: 'Kadavra\'nın Nabzı', desc: 'Sol üstteki K amblemine arka arkaya 7 kez basıp nabzını uyandırdın.', hint: 'Kulübün simgesinin de bir sabrı var...', check: () => false }
];

function buildAchievementContext(userData, nick = '') {
  const d = userData || {};
  const stats = d.stats || {};
  const buys = d.marketSatinAlimlar || {};
  const ownedThemes = Object.keys(buys.themes || {}).length;
  const ownedFrames = Object.keys(buys.frames || {}).length;
  const ownedTotal = Object.values(buys).reduce((sum, map) => sum + Object.keys(map || {}).length, 0);
  let watchedEpCount = 0;
  Object.values(d.watchedEpisodes || {}).forEach(showMap => { watchedEpCount += Object.keys(showMap || {}).length; });
  const vip = getVipStatus(d, nick);

  return {
    karma: d.infiniteKarma ? 10000000 : (Number(d.karma) || 0),
    histCount: Object.keys(d.history || {}).length,
    watchCount: Object.keys(d.watchlist || {}).length,
    watchedEpCount,
    followersCount: Object.keys(d.followers || {}).length,
    ownedThemes, ownedFrames, ownedTotal,
    active: d.marketAktif || {},
    yol: d.yol || null,
    hasMusic: !!(d.musicUrl && d.musicUrl.trim()),
    maxStreak: vip.streak,
    isVip: vip.isVip,
    stats: {
      reviewCount: Number(stats.reviewCount) || 0,
      longReviews: Number(stats.longReviews) || 0,
      reviewLikesReceived: Number(stats.reviewLikesReceived) || 0,
      midnightWatch: Number(stats.midnightWatch) || 0,
      randomRolls: Number(stats.randomRolls) || 0,
      kasaOpens: Number(stats.kasaOpens) || 0,
      kasaMaxWin: Number(stats.kasaMaxWin) || 0,
      luckyGreenWins: Number(stats.luckyGreenWins) || 0,
      diceSevenWins: Number(stats.diceSevenWins) || 0,
      rusSurvives: Number(stats.rusSurvives) || 0,
      pvpWins: Number(stats.pvpWins) || 0,
      chatCount: Number(stats.chatCount) || 0,
      wallPosts: Number(stats.wallPosts) || 0,
      sukusGiven: Number(stats.sukusGiven) || 0,
      sessionVotes: Number(stats.sessionVotes) || 0,
      watchPartyJoined: Number(stats.watchPartyJoined) || 0,
      easterEggs: Number(stats.easterEggs) || 0
    }
  };
}

function evaluateAndUnlockAchievements(userData, nick = null, silent = false) {
  const user = nick || getCurrentUser();
  if (!user || !userData) return [];
  const safeNick = toSafeNick(user);
  const existing = userData.achievements || {};
  const revoked = userData.revokedAchievements || {};
  const ctx = buildAchievementContext(userData, user);
  const newlyUnlocked = [];
  const updates = {};

  for (const ach of ACHIEVEMENTS_CATALOG) {
    if (!existing[ach.id] && !revoked[ach.id] && !ach.adminOnly && ach.check(ctx)) {
      newlyUnlocked.push(ach);
      updates[`achievements/${ach.id}`] = { unlockedAt: Date.now() };
    }
  }
  if (newlyUnlocked.length) {
    let totalBonusKarma = 0;
    const mult = getKarmaMultiplier(userData, user);
    newlyUnlocked.forEach(a => {
      totalBonusKarma += Math.round((TROPHY_KARMA_REWARDS[a.tier] || 250) * mult);
    });
    if (!silent && totalBonusKarma > 0 && !userData.infiniteKarma) {
      updates.karma = (Number(userData.karma) || 0) + totalBonusKarma;
    }
    database.ref(`kullanicilar/${safeNick}`).update(updates);
    if (!silent) {
      const top = newlyUnlocked[0];
      playSfx('chest_open', 0.75);
      spawnConfettiBurst(window.innerWidth / 2, window.innerHeight * 0.25, ['#c084fc', '#f43f5e', '#ffffff', '#38bdf8'], 55);
      if (totalBonusKarma > 0 && !userData.infiniteKarma) {
        logKarmaEvent('görev', totalBonusKarma, `Başarım Ödülü: ${top.name}${newlyUnlocked.length > 1 ? ` (+${newlyUnlocked.length - 1})` : ''}`);
        showMojaveFloatingKarma(totalBonusKarma);
      }
      const kTxt = totalBonusKarma > 0 ? ` (+${totalBonusKarma.toLocaleString('tr-TR')} KARMA)` : '';
      showToast(`🏆 YENİ KUPA AÇILDI: ${top.icon} ${top.name.toUpperCase()}${newlyUnlocked.length > 1 ? ` (+${newlyUnlocked.length - 1})` : ''}${kTxt}`, true);
    }
  }
  return newlyUnlocked;
}

window.unlockSecretAchievement = function(achId, targetNickOverride = null) {
  const user = targetNickOverride || getCurrentUser();
  if (!user || !achId) return;
  const ach = ACHIEVEMENTS_CATALOG.find(a => a.id === achId);
  if (!ach) return;
  const safeNick = toSafeNick(user);
  database.ref(`kullanicilar/${safeNick}`).once('value').then(snap => {
    const d = snap.exists() ? snap.val() : {};
    if ((d.achievements && d.achievements[achId]) || (d.revokedAchievements && d.revokedAchievements[achId])) return;

    const mult = getKarmaMultiplier(d, user);
    const bonus = Math.round((TROPHY_KARMA_REWARDS[ach.tier] || 750) * mult);
    const updates = { [`achievements/${achId}`]: { unlockedAt: Date.now() } };
    if (bonus > 0 && !d.infiniteKarma) {
      updates.karma = (Number(d.karma) || 0) + bonus;
    }
    database.ref(`kullanicilar/${safeNick}`).update(updates).then(() => {
      if (bonus > 0 && !d.infiniteKarma) {
        logKarmaEvent('görev', bonus, `Gizli Başarım: ${ach.name}`, user);
        if (typeof showMojaveFloatingKarma === 'function') showMojaveFloatingKarma(bonus);
      }
      playSfx('chest_open', 0.8);
      if (typeof spawnConfettiBurst === 'function') {
        spawnConfettiBurst(window.innerWidth / 2, window.innerHeight * 0.25, ['#facc15', '#c084fc', '#38bdf8', '#ffffff'], 60);
      }
      const kTxt = bonus > 0 ? ` (+${bonus.toLocaleString('tr-TR')} ⚡)` : '';
      if (typeof showCinematicAlert === 'function') {
        showCinematicAlert({
          kind: 'marathon',
          tag: '🕵️ GİZLİ BAŞARIM KEŞFEDİLDİ',
          title: `${ach.icon} ${ach.name}`,
          body: `${ach.desc}${kTxt}`,
          actionLabel: 'KUPALARI AÇ →',
          onAction: () => { if (typeof openAchievementsModal === 'function') openAchievementsModal(); },
          duration: 8200
        });
      } else {
        showToast(`🕵️ GİZLİ KUPA AÇILDI: ${ach.icon} ${ach.name}${kTxt}`, true);
      }
    });
  }).catch(() => {});
};

function incrementUserStat(statKey, delta = 1, setMaxVal = null, targetNickOverride = null) {
  const user = targetNickOverride || getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);
  database.ref(`kullanicilar/${safeNick}`).once('value').then(snap => {
    const d = snap.exists() ? snap.val() : {};
    const stats = d.stats || {};
    const prev = Number(stats[statKey]) || 0;
    const next = setMaxVal !== null ? Math.max(prev, setMaxVal) : (prev + delta);
    const updates = { [`stats/${statKey}`]: next };
    database.ref(`kullanicilar/${safeNick}`).update(updates).then(() => {
      if (!targetNickOverride) {
        const merged = { ...d, stats: { ...stats, [statKey]: next } };
        evaluateAndUnlockAchievements(merged, user, false);
      }
    });
  });
}

/* ==========================================================================
   MODERN, EXPLANATORY YERALTI SİCİL REHBERİ (SHARED BY index.html & profile.html)
   ========================================================================== */

let _ranksGuideFilter = 'all';
let _ranksGuideUserCtx = { data: {}, nick: '' };

const FACTION_GUIDE_META = {
  none: { name: 'TEMEL YOL', universe: 'Başlangıç (0 – 499 Karma)', color: '#a1a1aa', icon: '🎞️', blurb: 'Kulübe ilk adım. 500 Karma barajını geçtiğinde 12 efsanevi yoldan birini seçersin.' },
  sw: { name: 'GÜCÜN YOLU', universe: 'Star Wars Evreni', color: '#60a5fa', icon: '✨', blurb: 'Padawan’dan Galaktik İmparatorluğa — Aydınlık ve Karanlık tarafın kadim rütbeleri.' },
  fo: { name: 'ÇORAK TOPRAKLAR', universe: 'Fallout / New Vegas', color: '#4ade80', icon: '☢️', blurb: 'Vault 13’ten Mojave Çölü’ne; nükleer enkazın kurtarıcısı veya Mr. House’un vârisi.' },
  rap: { name: 'YERALTI KÜLTÜRÜ', universe: 'Old-School Hip-Hop', color: '#facc15', icon: '💿', blurb: 'Sokak şairliğinden platin plaklı yeraltı efsanesine uzanan ritim yolu.' },
  lotr: { name: 'ORTA DÜNYA', universe: 'Lord of the Rings', color: '#f59e0b', icon: '💍', blurb: 'Shire’dan Mordor’a; Yüzük Kardeşliği ve Orta Dünya krallıklarının kroniği.' },
  got: { name: 'DEMİR TAHT', universe: 'Game of Thrones', color: '#38bdf8', icon: '🐉', blurb: 'Kış geliyor — Westeros hanelerinden Yedi Krallığın mutlak tahtına tırmanış.' },
  mafia: { name: 'CASA NOSTRA', universe: 'Godfather & Suç Klasikleri', color: '#fb923c', icon: '🌹', blurb: 'Aileye sadakat her şeydir. Sokak adamlığından Capo di Tutti Capi zirvesine.' },
  jojo: { name: 'TUHAF MACERA', universe: 'JoJo’s Bizarre Adventure', color: '#c084fc', icon: '🏹', blurb: 'Hamon ve Stand gücüyle kaderi bükenler — Requiem uyanışına kadar.' },
  lejyon: { name: 'ROMA LEJYONU', universe: 'Antik Roma / SPQR', color: '#f87171', icon: '🏛️', blurb: 'Disiplin, zafer ve demir irade. Lejyonerden Sezar’ın tahtına yürüyüş.' },
  dune: { name: 'ARRAKİS KUMULLARI', universe: 'Dune Evreni', color: '#f59e0b', icon: '🏜️', blurb: 'Baharat akmalı. Fremen savaşçılarından Kwisatz Haderach kehanetine.' },
  samurai: { name: 'RONİNİN KILICI', universe: 'Kurosawa & Samuray Yolu', color: '#fb7185', icon: '⚔️', blurb: 'Onur, sessizlik ve tek kesik. Efendisiz roninden efsanevi Kensei ustalığına.' },
  cosmic: { name: 'KOZMİK HİÇLİK', universe: 'Interstellar & Uzay Epikleri', color: '#818cf8', icon: '🕳️', blurb: 'Olay ufkunun ötesinde zaman ve uzayı aşan sinema kaşiflerinin yolu.' },
  metalgear: { name: 'GÖLGE OPERASYON', universe: 'Metal Gear Solid', color: '#2dd4bf', icon: '🐍', blurb: 'Görünmez sızma, taktiksel casusluk ve Big Boss efsanesinin mirası.' }
};

window.setRanksGuideFilter = function(f) {
  _ranksGuideFilter = f || 'all';
  ['all', 'mine', 'capstones'].forEach(k => {
    const b = document.getElementById('ranks-filter-' + k);
    if (b) b.classList.toggle('active', k === _ranksGuideFilter);
  });
  window.renderModernRanksGuide(_ranksGuideUserCtx.data, _ranksGuideUserCtx.nick);
};

window.renderModernRanksGuide = function(userData = {}, userNick = '') {
  _ranksGuideUserCtx = { data: userData || {}, nick: userNick || getCurrentUser() || '' };
  const hero = document.getElementById('ranks-hero-summary');
  const grid = document.getElementById('ranks-guide-grid');
  if (!grid) return;

  const myYol = (userData && userData.yol && Ranks[userData.yol]) ? userData.yol : 'none';
  const myKarma = Number(userData && userData.karma) || 0;
  const isInf = !!(userData && userData.infiniteKarma);
  const effectiveKarma = isInf ? 999999999 : myKarma;
  const prog = getNextRankProgress(myKarma, myYol, isInf);
  const myMeta = FACTION_GUIDE_META[myYol] || FACTION_GUIDE_META.none;
  const finalRank = typeof calculateFinalRank === 'function' ? calculateFinalRank(userData || {}, userNick || '') : prog.currentRank;

  if (hero) {
    const remainTxt = prog.isMax
      ? '👑 Yolunun 1.000.000 Karma zirvesine ulaştın!'
      : `${prog.nextRank} için ${(Math.max(0, prog.nextThreshold - myKarma)).toLocaleString('tr-TR')} ⚡ kaldı`;
    hero.innerHTML = `
      <div class="rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-zinc-800/90 to-zinc-900/95 border border-[#c8a96e]/45 space-y-4">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center gap-3.5 min-w-0">
            <div class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 border" style="background:${myMeta.color}20;border-color:${myMeta.color}65;">${myMeta.icon}</div>
            <div class="min-w-0">
              <p class="font-mono text-[10px] tracking-[0.26em] uppercase" style="color:${myMeta.color};">AKTİF YOLUN · ${escapeHtml(myMeta.name)}</p>
              <h3 class="font-display text-3xl text-white tracking-wider leading-none truncate mt-0.5">${escapeHtml(finalRank)}</h3>
              <p class="font-mono text-[10px] text-zinc-400 mt-1">${escapeHtml(remainTxt)}</p>
            </div>
          </div>
          <div class="w-full md:w-64 shrink-0">
            <div class="flex items-center justify-between font-mono text-[10px] mb-1.5">
              <span class="text-amber-300 font-bold">⚡ ${formatKarma(myKarma, isInf)} KARMA</span>
              <span class="text-[#e2caa0] font-bold">%${prog.pct}</span>
            </div>
            <div class="h-2 w-full bg-white/10 rounded-full overflow-hidden">
              <div class="h-full rounded-full bg-gradient-to-r from-[#c8a96e] via-[#c8a96e] to-amber-400 transition-all duration-500" style="width:${prog.pct}%;"></div>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-2 pt-3 border-t border-white/10 font-mono text-[10px]">
          <div class="rounded-xl p-2.5 bg-black/40 border border-white/[0.07]">
            <span class="text-[#e2caa0] font-bold block">🎬 İZLEME & SEANS</span>
            <span class="text-zinc-400">Her 5 dk izlemede artan karma + Gecenin Seansı 2x</span>
          </div>
          <div class="rounded-xl p-2.5 bg-black/40 border border-white/[0.07]">
            <span class="text-amber-300 font-bold block">✍️ İNCELEME & PUAN</span>
            <span class="text-zinc-400">Not yaz +150 ⚡ · Şuku +75 ⚡ · Hızlı Puan +25 ⚡</span>
          </div>
          <div class="rounded-xl p-2.5 bg-black/40 border border-white/[0.07]">
            <span class="text-sky-300 font-bold block">🧩 ETKİNLİK & KASA</span>
            <span class="text-zinc-400">Kareden Bil +3.5K · Arena +5K · Zula +50K ⚡</span>
          </div>
          <div class="rounded-xl p-2.5 bg-black/40 border border-white/[0.07]">
            <span class="text-emerald-300 font-bold block">🔓 500 ⚡ BARAJI</span>
            <span class="text-zinc-400">500 Karmada 12 yoldan birini seç · 1M’de özel set açılır!</span>
          </div>
        </div>
      </div>`;
  }

  const q = (document.getElementById('ranks-search-input')?.value || '').trim().toLowerCase();
  const labels = { 0: '0', 500: '500', 1000: '1K', 5000: '5K', 25000: '25K', 100000: '100K', 250000: '250K', 500000: '500K', 1000000: '1M' };

  // Collect 1M capstone items per faction from karmaMarketItems
  const capstonesByFaction = {};
  if (typeof karmaMarketItems !== 'undefined') {
    ['themes', 'frames', 'entrances'].forEach(slot => {
      (karmaMarketItems[slot] || []).forEach(it => {
        if (it && it.exclusiveFaction) {
          if (!capstonesByFaction[it.exclusiveFaction]) capstonesByFaction[it.exclusiveFaction] = [];
          capstonesByFaction[it.exclusiveFaction].push(it.name);
        }
      });
    });
  }

  let keys = Object.keys(FACTION_GUIDE_META);
  // Put user's own faction first for instant clarity
  keys.sort((a, b) => (a === myYol ? -1 : b === myYol ? 1 : 0));

  if (_ranksGuideFilter === 'mine') {
    keys = keys.filter(k => k === myYol);
  } else if (_ranksGuideFilter === 'capstones') {
    keys = keys.filter(k => !!(capstonesByFaction[k] && capstonesByFaction[k].length));
  }

  if (q) {
    keys = keys.filter(k => {
      const m = FACTION_GUIDE_META[k];
      const rankNames = Object.values(Ranks[k] || {}).join(' ').toLowerCase();
      const capNames = (capstonesByFaction[k] || []).join(' ').toLowerCase();
      return m.name.toLowerCase().includes(q)
        || m.universe.toLowerCase().includes(q)
        || m.blurb.toLowerCase().includes(q)
        || rankNames.includes(q)
        || capNames.includes(q);
    });
  }

  if (!keys.length) {
    grid.innerHTML = `<p class="col-span-full text-center font-mono text-xs text-zinc-500 py-10 rounded-2xl border border-dashed border-white/10 bg-black/25">“${escapeHtml(q)}” ile eşleşen yol veya rütbe bulunamadı.</p>`;
    return;
  }

  grid.innerHTML = keys.map(key => {
    const meta = FACTION_GUIDE_META[key];
    const isMyFaction = key === myYol;
    const entries = Object.entries(Ranks[key] || {}).map(([thr, rName]) => [Number(thr), rName]).sort((a, b) => a[0] - b[0]);
    let myCurrentThr = -1;
    if (isMyFaction) {
      entries.forEach(([thr]) => { if (effectiveKarma >= thr) myCurrentThr = thr; });
    }
    const caps = capstonesByFaction[key] || [];

    const rowsHtml = entries.map(([thr, rName]) => {
      const reached = isMyFaction && effectiveKarma >= thr;
      const isActiveStep = isMyFaction && thr === myCurrentThr;
      const hitSearch = q && rName.toLowerCase().includes(q);
      return `
        <li class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${
          isActiveStep
            ? 'bg-white/[0.08] border border-[#c8a96e]/45'
            : hitSearch
              ? 'bg-amber-500/15 border border-amber-400/45'
              : reached
                ? 'bg-emerald-950/20 border border-emerald-500/20'
                : 'bg-white/[0.02] border border-transparent'
        }">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-10 font-bold text-[10px] shrink-0" style="color:${meta.color};">${labels[thr] || thr}</span>
            <span class="text-xs truncate ${isActiveStep ? 'text-white font-bold' : reached ? 'text-zinc-200' : 'text-zinc-400'}">${escapeHtml(rName)}</span>
          </div>
          ${isActiveStep
            ? '<span class="font-mono text-[8px] font-black px-1.5 py-0.5 rounded bg-white text-black shrink-0">ŞU AN</span>'
            : reached
              ? '<span class="font-mono text-[10px] text-emerald-400 shrink-0">✓</span>'
              : (thr === 1000000 ? '<span class="font-mono text-[9px] text-amber-300 shrink-0">👑</span>' : '')}
        </li>`;
    }).join('');

    return `
      <article class="kf-boutique-card !p-4 ${isMyFaction ? 'is-equipped' : ''}" style="border-top:2px solid ${meta.color};">
        <div class="flex items-start justify-between gap-2 mb-2">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-9 h-9 rounded-lg flex items-center justify-center text-lg shrink-0 border" style="background:${meta.color}1c;border-color:${meta.color}55;">${meta.icon}</span>
            <div class="min-w-0">
              <h3 class="font-display text-2xl tracking-wider leading-none truncate" style="color:${meta.color};">${escapeHtml(meta.name)}</h3>
              <p class="font-mono text-[9px] text-zinc-400 uppercase tracking-wider mt-0.5 truncate">${escapeHtml(meta.universe)}</p>
            </div>
          </div>
          ${isMyFaction ? '<span class="px-2 py-0.5 rounded-full bg-emerald-500 text-black font-mono text-[9px] font-black shrink-0">SENİN YOLUN</span>' : ''}
        </div>
        <p class="text-[11px] text-zinc-400 leading-relaxed mb-3">${escapeHtml(meta.blurb)}</p>
        <ul class="space-y-1 font-mono flex-1">${rowsHtml}</ul>
        ${caps.length ? `
          <div class="mt-3 pt-2.5 border-t border-white/10">
            <p class="font-mono text-[9px] text-amber-300 uppercase tracking-widest mb-1">👑 1.000.000 KARMA ÖZEL SETİ</p>
            <p class="text-[10px] text-zinc-300 leading-snug">${caps.map(escapeHtml).join(' · ')}</p>
          </div>` : ''}
      </article>`;
  }).join('');
};
