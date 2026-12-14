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
  window.location.href = `profile.html?u=${encodeURIComponent(nick)}&v=2026w34`;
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

let _svgUidCounter = 0;
function _nextSvgId(prefix) { return `${prefix}-${++_svgUidCounter}`; }

// 100% Authentic Team Fortress 2 Emblem (4 chunky tilted circular wedges around clean center ring)
function renderTf2LogoSvg(className = 'w-12 h-12', variant = 'red') {
  const mid = _nextSvgId('tf2m');
  const gid = _nextSvgId('tf2g');
  const palette = variant === 'orange'
    ? ['#f59e0b', '#cf6a32', '#9a3412']
    : variant === 'cream'
      ? ['#fff7ed', '#e8d8b9', '#b89f78']
      : ['#ef4444', '#b8383b', '#7f1d1d'];
  return `
    <svg viewBox="0 0 100 100" class="${className}" aria-hidden="true">
      <defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${palette[0]}"/>
          <stop offset="52%" stop-color="${palette[1]}"/>
          <stop offset="100%" stop-color="${palette[2]}"/>
        </linearGradient>
        <mask id="${mid}">
          <rect width="100" height="100" fill="black"/>
          <circle cx="50" cy="50" r="45" fill="white"/>
          <circle cx="50" cy="50" r="16.5" fill="black"/>
          <g transform="rotate(14 50 50)">
            <rect x="44.8" y="0" width="10.4" height="100" fill="black"/>
            <rect x="0" y="44.8" width="100" height="10.4" fill="black"/>
          </g>
        </mask>
      </defs>
      <circle cx="50" cy="50" r="47" fill="#1c120d" opacity="0.35" mask="url(#${mid})" transform="translate(1.8,2.2)"/>
      <circle cx="50" cy="50" r="45" fill="url(#${gid})" mask="url(#${mid})"/>
      <circle cx="50" cy="50" r="44.2" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.5" mask="url(#${mid})"/>
      <circle cx="50" cy="50" r="24" fill="none" stroke="rgba(0,0,0,0.22)" stroke-width="1.4" mask="url(#${mid})"/>
    </svg>`;
}

// Authentic Valve TF2 4-Wedge Emblem drawn on HTML5 Canvas
function drawTf2EmblemCanvas(ctx, cx, cy, R, rotRad, fillStyle) {
  const innerR = R * 0.36;
  const gapAngle = 0.145;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotRad + 0.244); // iconic ~14 deg tilt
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
   MEGA THEME & CAPSTONE BUILT-IN PREMIUM AVATAR FRAMES
   (100% DISTINCT & MORE PREMIUM THAN STANDALONE STORE FRAMES!)
   ========================================================================== */

function getThemeAvatarOverlay(themeId) {
  switch (themeId) {
    case 'tf2-mannco': {
      // PREMIUM: Green Unusual Scorching Flames + Sculpted Bill's Hat Military Beret
      const gWool = _nextSvgId('billw');
      const gBand = _nextSvgId('billb');
      return `
        <div style="position:absolute; top:-46px; left:50%; transform:translateX(-50%); width:132px; height:52px; pointer-events:none; z-index:24; display:flex; justify-content:center; gap:3px; align-items:flex-end;">
          <span style="width:16px;height:32px;background:radial-gradient(circle at 50% 75%,#ecfccb 8%,#4ade80 48%,transparent 82%);border-radius:55% 45% 25% 25%;filter:blur(0.7px);animation:tfFlame 0.52s infinite alternate;"></span>
          <span style="width:24px;height:44px;background:radial-gradient(circle at 50% 78%,#ffffff 6%,#4ade80 42%,#15803d 75%,transparent);border-radius:50% 50% 25% 25%;filter:blur(0.5px);animation:tfFlame 0.38s infinite alternate-reverse;"></span>
          <span style="width:30px;height:52px;background:radial-gradient(circle at 50% 80%,#ffffff 10%,#22c55e 45%,#14532d 78%,transparent);border-radius:50% 50% 25% 25%;filter:blur(0.45px);animation:tfFlame 0.44s infinite alternate;"></span>
          <span style="width:20px;height:38px;background:radial-gradient(circle at 50% 75%,#bbf7d0 10%,#10b981 52%,transparent 82%);border-radius:45% 55% 25% 25%;filter:blur(0.6px);animation:tfFlame 0.48s infinite alternate-reverse;"></span>
        </div>
        <svg viewBox="0 0 140 68" style="position:absolute; top:-28px; left:50%; transform:translateX(-50%) rotate(-5deg); width:134px; pointer-events:none; z-index:26; filter:drop-shadow(0 8px 12px rgba(0,0,0,0.92));">
          <defs>
            <linearGradient id="${gWool}" x1="0" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stop-color="#6b7f5a"/><stop offset="52%" stop-color="#47573c"/><stop offset="100%" stop-color="#273121"/>
            </linearGradient>
            <linearGradient id="${gBand}" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#18181b"/><stop offset="50%" stop-color="#3f3f46"/><stop offset="100%" stop-color="#18181b"/>
            </linearGradient>
          </defs>
          <!-- Slouched Special Forces Beret Crown with fabric folds -->
          <path d="M 14 44 C 12 18, 42 5, 84 9 C 114 12, 128 24, 124 44 C 121 54, 108 52, 104 46 C 84 50, 38 50, 14 44 Z" fill="url(#${gWool})" stroke="#1f281a" stroke-width="2"/>
          <path d="M 32 16 C 54 12, 86 15, 110 26" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M 96 18 C 110 24, 118 34, 114 44" fill="none" stroke="rgba(0,0,0,0.38)" stroke-width="2.5" stroke-linecap="round"/>
          <!-- Leather Trim Sweatband -->
          <path d="M 18 43 C 42 48, 86 48, 110 43 L 108 53 C 84 58, 44 58, 20 53 Z" fill="url(#${gBand})" stroke="#09090b" stroke-width="1.2"/>
          <path d="M 22 48 C 46 52, 84 52, 106 48" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1" stroke-dasharray="3 3"/>
          <!-- Special Forces Shield Flash & Gold Pin -->
          <path d="M 80 21 L 96 23 L 94 37 L 87 42 L 80 36 Z" fill="#14532d" stroke="#facc15" stroke-width="1.3"/>
          <path d="M 87.5 25 L 89.2 29.5 L 93.5 29.8 L 90.2 32.5 L 91.2 36.8 L 87.5 34.3 L 83.8 36.8 L 84.8 32.5 L 81.5 29.8 L 85.8 29.5 Z" fill="#fef08a"/>
        </svg>
        <div style="position:absolute; bottom:-13px; left:50%; transform:translateX(-50%); background:linear-gradient(90deg,#052e16,#166534,#052e16); border:1.5px solid #4ade80; color:#dcfce7; font-family:'JetBrains Mono',monospace; font-size:9px; font-weight:800; letter-spacing:0.16em; padding:2px 9px; z-index:27; white-space:nowrap; box-shadow:0 0 14px rgba(34,197,94,0.65);">★ UNUSUAL BILL'S HAT</div>`;
    }

    case 'fringe-observer': {
      // PREMIUM: Quantum Sculpted Observer Fedora + Biometric Scanner Halo
      const gHat = _nextSvgId('obsh');
      return `
        <svg viewBox="0 0 150 112" style="position:absolute; top:-54px; left:50%; transform:translateX(-50%) rotate(-4deg); width:144px; pointer-events:none; z-index:26; filter:drop-shadow(0 10px 16px rgba(0,0,0,0.95));">
          <defs>
            <linearGradient id="${gHat}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#334155"/><stop offset="48%" stop-color="#0f172a"/><stop offset="100%" stop-color="#020617"/>
            </linearGradient>
          </defs>
          <ellipse cx="75" cy="82" rx="66" ry="14" fill="#020617" stroke="#38bdf8" stroke-width="1"/>
          <ellipse cx="75" cy="79" rx="61" ry="11.5" fill="url(#${gHat})"/>
          <path d="M 38 76 C 38 28, 50 14, 75 18 C 100 14, 112 28, 112 76 Z" fill="url(#${gHat})" stroke="#64748b" stroke-width="1"/>
          <path d="M 54 20 Q 75 30 96 20" fill="none" stroke="#020617" stroke-width="3.5"/>
          <path d="M 39 60 L 111 60 L 112 76 L 38 76 Z" fill="#020617"/>
          <line x1="40" y1="67" x2="110" y2="67" stroke="#38bdf8" stroke-width="1.8" opacity="0.88"/>
          <circle cx="96" cy="67" r="2.8" fill="#e0f2fe"/>
        </svg>
        <div style="position:absolute; inset:-6px; border:1px dashed rgba(56,189,248,0.48); border-radius:14px; pointer-events:none; z-index:24;"></div>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:#020617; border:1px solid #38bdf8; color:#e0f2fe; font-family:'JetBrains Mono',monospace; font-size:9px; font-weight:700; letter-spacing:0.2em; padding:2px 9px; white-space:nowrap; z-index:26; box-shadow:0 0 16px rgba(56,189,248,0.45);">OBSERVER // QUANTUM Ω</div>`;
    }

    case 'gyro-sbr': {
      // PREMIUM: Gyro Zeppeli Western Hat + Dual Orbiting Golden Ratio Steel Balls
      const gGyro = _nextSvgId('gyroh');
      return `
        <svg viewBox="0 0 156 94" style="position:absolute; top:-50px; left:50%; transform:translateX(-50%) rotate(-4deg); width:154px; pointer-events:none; z-index:26; filter:drop-shadow(0 8px 14px rgba(0,0,0,0.92));">
          <defs>
            <linearGradient id="${gGyro}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#2a6b54"/><stop offset="55%" stop-color="#14332a"/><stop offset="100%" stop-color="#0a1c17"/>
            </linearGradient>
          </defs>
          <path d="M 6 70 Q 78 90 150 70 Q 124 54 106 54 L 50 54 Q 32 54 6 70 Z" fill="url(#${gGyro})" stroke="#eab308" stroke-width="1.6"/>
          <path d="M 42 58 C 44 18, 58 10, 78 19 C 98 10, 112 18, 114 58 Z" fill="url(#${gGyro})" stroke="#eab308" stroke-width="1.5"/>
          <path d="M 56 18 Q 78 30 100 18" fill="none" stroke="#081612" stroke-width="3"/>
          <rect x="42" y="45" width="72" height="12" rx="1" fill="#581c87" stroke="#eab308" stroke-width="1.3"/>
          <polygon points="56,47 58,51 62,51 59,53 60,57 56,55 52,57 53,53 50,51 54,51" fill="#facc15"/>
          <polygon points="78,46 80.5,50.5 85,51 81.5,53.5 82.5,58 78,55.5 73.5,58 74.5,53.5 71,51 75.5,50.5" fill="#fef08a"/>
          <polygon points="100,47 102,51 106,51 103,53 104,57 100,55 96,57 97,53 94,51 98,51" fill="#facc15"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:-16px; width:40px; height:40px; border-radius:50%; background:radial-gradient(circle at 30% 30%, #a7f3d0, #059669 55%, #022c22); border:2px solid #facc15; box-shadow:0 0 20px rgba(16,185,129,0.9); animation:steelBallSpin 1.5s linear infinite; z-index:26; display:flex; align-items:center; justify-content:center;">
          <div style="width:20px; height:20px; border:2px dashed #fde047; border-radius:50%;"></div>
        </div>
        <div style="position:absolute; bottom:-14px; right:-16px; width:40px; height:40px; border-radius:50%; background:radial-gradient(circle at 30% 30%, #a7f3d0, #059669 55%, #022c22); border:2px solid #facc15; box-shadow:0 0 20px rgba(16,185,129,0.9); animation:steelBallSpin 1.5s linear infinite reverse; z-index:26; display:flex; align-items:center; justify-content:center;">
          <div style="width:20px; height:20px; border:2px dashed #fde047; border-radius:50%;"></div>
        </div>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:#3b0764; border:1px solid #facc15; color:#fef08a; font-family:'Bebas Neue',sans-serif; font-size:12px; letter-spacing:0.2em; padding:1px 9px; z-index:27;">NYO-HO // SPIN</div>`;
    }

    case 'got-winter': {
      const gIce = _nextSvgId('icec');
      return `
        <svg viewBox="0 0 132 76" style="position:absolute; top:-40px; left:50%; transform:translateX(-50%); width:124px; pointer-events:none; z-index:26; filter:drop-shadow(0 0 16px rgba(56,189,248,0.85));">
          <defs><linearGradient id="${gIce}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="45%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#0369a1"/></linearGradient></defs>
          <path d="M 14 66 L 22 24 L 38 48 L 48 16 L 60 44 L 66 6 L 72 44 L 84 16 L 94 48 L 110 24 L 118 66 Z" fill="url(#${gIce})" stroke="#e0f2fe" stroke-width="1.5"/>
          <path d="M 16 60 L 116 60 L 118 68 L 14 68 Z" fill="#0c4a6e" stroke="#bae6fd" stroke-width="1.2"/>
        </svg>`;
    }

    case 'butcher-locker': {
      const gSteel = _nextSvgId('clvs');
      return `
        <svg viewBox="0 0 100 100" style="position:absolute; top:-22px; right:-24px; width:70px; height:70px; transform:rotate(24deg); pointer-events:none; z-index:26; filter:drop-shadow(0 8px 14px rgba(0,0,0,0.95));">
          <defs><linearGradient id="${gSteel}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="55%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#334155"/></linearGradient></defs>
          <rect x="42" y="52" width="12" height="42" rx="3" fill="#451a03" stroke="#1c0a00" stroke-width="1.5"/>
          <circle cx="48" cy="63" r="2" fill="#d4d4d8"/><circle cx="48" cy="79" r="2" fill="#d4d4d8"/>
          <path d="M 34 53 L 76 53 C 86 53 90 46 90 30 L 90 9 L 34 9 Z" fill="url(#${gSteel})" stroke="#1e293b" stroke-width="1.5"/>
          <circle cx="78" cy="19" r="4" fill="#090202" stroke="#475569" stroke-width="1"/>
          <path d="M 34 53 L 76 53 C 86 53 90 46 90 30 L 90 25 C 82 36 62 40 34 45 Z" fill="#b91c1c"/>
          <path d="M 60 44 Q 63 54 66 44 M 75 39 Q 79 51 82 37" stroke="#dc2626" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        </svg>`;
    }

    case 'gotham-noir': {
      const gBat = _nextSvgId('batg');
      return `
        <svg viewBox="0 0 156 64" style="position:absolute; top:-30px; left:50%; transform:translateX(-50%); width:136px; pointer-events:none; z-index:26; filter:drop-shadow(0 0 16px rgba(250,204,21,0.7));">
          <defs><linearGradient id="${gBat}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#27272a"/><stop offset="100%" stop-color="#050507"/></linearGradient></defs>
          <path d="M 8 34 C 24 14, 46 16, 62 28 L 69 9 L 74 22 L 82 22 L 87 9 L 94 28 C 110 16, 132 14, 148 34 C 122 30, 108 42, 98 50 C 90 38, 82 40, 78 56 C 74 40, 66 38, 58 50 C 48 42, 34 30, 8 34 Z" fill="url(#${gBat})" stroke="#facc15" stroke-width="2"/>
        </svg>
        <div style="position:absolute; bottom:-13px; left:50%; transform:translateX(-50%); background:#09090b; border:1px solid #facc15; color:#facc15; font-family:'Bebas Neue',sans-serif; font-size:13px; letter-spacing:0.22em; padding:1px 10px; z-index:26;">ARKHAM // NOIR</div>`;
    }

    case 'breaking-bad-lab': {
      const gHz = _nextSvgId('bbhz');
      const gCr = _nextSvgId('bbcr');
      return `
        <svg viewBox="0 0 150 76" style="position:absolute; top:-42px; left:50%; transform:translateX(-50%) rotate(-3deg); width:142px; pointer-events:none; z-index:26; filter:drop-shadow(0 8px 14px rgba(0,0,0,0.92));">
          <defs>
            <linearGradient id="${gHz}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3f3f46"/><stop offset="55%" stop-color="#18181b"/><stop offset="100%" stop-color="#09090b"/></linearGradient>
            <linearGradient id="${gCr}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="45%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0369a1"/></linearGradient>
          </defs>
          <ellipse cx="75" cy="56" rx="64" ry="12" fill="#09090b" stroke="#22c55e" stroke-width="1"/>
          <path d="M 38 54 L 42 22 C 56 16, 94 16, 108 22 L 112 54 Z" fill="url(#${gHz})" stroke="#52525b" stroke-width="1.2"/>
          <ellipse cx="75" cy="22" rx="33" ry="6" fill="#18181b" stroke="#3f3f46" stroke-width="1"/>
          <rect x="40" y="42" width="70" height="10" fill="#14532d" stroke="#4ade80" stroke-width="0.8"/>
          <polygon points="16,44 26,22 33,42 24,52" fill="url(#${gCr})" style="filter:drop-shadow(0 0 8px #38bdf8);"/>
          <polygon points="134,44 124,20 117,40 126,52" fill="url(#${gCr})" style="filter:drop-shadow(0 0 8px #38bdf8);"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:linear-gradient(90deg,#14532d,#052e16); border:1.5px solid #4ade80; color:#e0f2fe; font-family:'JetBrains Mono',monospace; font-size:9px; font-weight:800; letter-spacing:0.16em; padding:2px 10px; white-space:nowrap; z-index:27; box-shadow:0 0 16px rgba(56,189,248,0.55);">[Br][Ba] 99.1% PURE</div>`;
    }

    case 'blade-runner-2049': {
      const gVk = _nextSvgId('vkir');
      return `
        <svg viewBox="0 0 150 150" style="position:absolute; inset:-14px; width:calc(100% + 28px); height:calc(100% + 28px); pointer-events:none; z-index:25; filter:drop-shadow(0 0 12px rgba(244,63,94,0.65));">
          <defs><linearGradient id="${gVk}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="50%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#fb923c"/></linearGradient></defs>
          <path d="M 10 34 L 10 10 L 34 10 M 116 10 L 140 10 L 140 34 M 140 116 L 140 140 L 116 140 M 34 140 L 10 140 L 10 116" fill="none" stroke="url(#${gVk})" stroke-width="3.2" stroke-linecap="square"/>
          <circle cx="75" cy="75" r="64" fill="none" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="18 10 4 10" opacity="0.7" style="transform-origin:75px 75px;animation:steelBallSpin 16s linear infinite;"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:linear-gradient(90deg,#082f49,#4c0519); border:1.5px solid #38bdf8; color:#fbcfe8; font-family:'JetBrains Mono',monospace; font-size:9px; font-weight:800; letter-spacing:0.2em; padding:2px 10px; white-space:nowrap; z-index:27; box-shadow:0 0 16px rgba(56,189,248,0.6);">2049 // INTERLINKED</div>`;
    }

    case 'berserk-eclipse': {
      const gBld = _nextSvgId('bskb');
      return `
        <svg viewBox="0 0 130 96" style="position:absolute; top:-46px; left:50%; transform:translateX(-50%); width:108px; pointer-events:none; z-index:26; filter:drop-shadow(0 0 16px rgba(220,38,38,0.9));">
          <defs><linearGradient id="${gBld}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="35%" stop-color="#ef4444"/><stop offset="100%" stop-color="#7f1d1d"/></linearGradient></defs>
          <circle cx="65" cy="48" r="32" fill="#050102" stroke="#dc2626" stroke-width="2.5"/>
          <circle cx="65" cy="48" r="36" fill="none" stroke="rgba(239,68,68,0.45)" stroke-width="1.5" stroke-dasharray="6 5"/>
          <path d="M 65 14 L 65 86 M 65 20 L 42 40 L 65 56 L 88 40 L 65 20 M 44 52 L 65 70 L 86 52 M 54 14 L 65 24 L 76 14" fill="none" stroke="url(#${gBld})" stroke-width="4" stroke-linejoin="miter" stroke-linecap="round"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:#180203; border:1.5px solid #dc2626; color:#fca5a5; font-family:'Cinzel',serif; font-size:10px; font-weight:900; letter-spacing:0.22em; padding:2px 10px; white-space:nowrap; z-index:27; box-shadow:0 0 16px rgba(220,38,38,0.75);">STRUGGLER // ECLIPSE</div>`;
    }

    case 'mf-doom-villain': {
      // PREMIUM MF DOOM THEME FRAME: Emerald Supervillain Hooded Cloak + Brushed-Steel Mask + Glowing Ruby + Golden Vinyl Aura!
      const gDmT = _nextSvgId('dmtm');
      const gCloak = _nextSvgId('dmcl');
      return `
        <svg viewBox="0 0 160 110" style="position:absolute; top:-54px; left:50%; transform:translateX(-50%); width:146px; pointer-events:none; z-index:26; filter:drop-shadow(0 10px 18px rgba(16,185,129,0.5));">
          <defs>
            <linearGradient id="${gCloak}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#15803d"/><stop offset="55%" stop-color="#064e3b"/><stop offset="100%" stop-color="#022c22"/></linearGradient>
            <linearGradient id="${gDmT}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="48%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#475569"/></linearGradient>
          </defs>
          <!-- Emerald Supervillain Cloak Hood -->
          <path d="M 18 96 C 14 40, 42 6, 80 6 C 118 6, 146 40, 142 96 L 122 86 C 122 44, 106 24, 80 24 C 54 24, 38 44, 38 86 Z" fill="url(#${gCloak})" stroke="#4ade80" stroke-width="1.6"/>
          <!-- Iconic MF DOOM Brushed-Steel Mask inside Hood -->
          <path d="M 46 34 C 60 22, 100 22, 114 34 L 118 64 L 103 96 L 90 82 L 88 60 L 72 60 L 70 82 L 57 96 L 42 64 Z" fill="url(#${gDmT})" stroke="#0f172a" stroke-width="2"/>
          <path d="M 80 26 L 80 64" stroke="#ffffff" stroke-width="2" opacity="0.75"/>
          <path d="M 50 48 L 73 52 L 69 58 L 52 55 Z" fill="#050507"/>
          <path d="M 110 48 L 87 52 L 91 58 L 108 55 Z" fill="#050507"/>
          <polygon points="80,28 86,36 80,44 74,36" fill="#ef4444" stroke="#fef08a" stroke-width="1.4" style="filter:drop-shadow(0 0 10px #ef4444);"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:linear-gradient(90deg,#022c22,#14532d,#022c22); border:1.5px solid #4ade80; color:#fef08a; font-family:'Anton',sans-serif; font-size:11px; letter-spacing:0.24em; padding:1px 11px; white-space:nowrap; z-index:27; box-shadow:0 0 16px rgba(34,197,94,0.6);">MF DOOM // ALL CAPS</div>`;
    }

    case 'akira-neo-tokyo': {
      // PREMIUM AKIRA THEME FRAME: Kaneda Iconic Red/Blue Pill Crest + Cyber Visor Light Streaks
      const gAk = _nextSvgId('akrg');
      return `
        <svg viewBox="0 0 150 74" style="position:absolute; top:-36px; left:50%; transform:translateX(-50%); width:136px; pointer-events:none; z-index:26; filter:drop-shadow(0 0 16px rgba(239,68,68,0.75));">
          <defs><linearGradient id="${gAk}" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ef4444"/><stop offset="50%" stop-color="#ef4444"/><stop offset="50.1%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0284c7"/></linearGradient></defs>
          <!-- Kaneda Iconic Capsule Pill Emblem -->
          <rect x="36" y="18" width="78" height="34" rx="17" fill="url(#${gAk})" stroke="#ffffff" stroke-width="2.6"/>
          <path d="M 48 26 H 102" stroke="rgba(255,255,255,0.45)" stroke-width="3" stroke-linecap="round"/>
          <!-- High-Speed Crimson Tail-Light Streaks -->
          <line x1="2" y1="58" x2="148" y2="58" stroke="#ef4444" stroke-width="3"/>
          <line x1="18" y1="64" x2="132" y2="64" stroke="#38bdf8" stroke-width="1.8"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:#450a0a; border:1.5px solid #ef4444; color:#fef2f2; font-family:'Anton',sans-serif; font-size:11px; letter-spacing:0.22em; padding:1px 11px; white-space:nowrap; z-index:27; box-shadow:0 0 16px rgba(239,68,68,0.65);">NEO-TOKYO // 2019</div>`;
    }

    case 'cyberpunk-edgerunners': {
      // PREMIUM NIGHT CITY SANDEVISTAN FRAME: Glowing Neon Yellow/Cyan Cyberware Brackets + Spine Nodes!
      return `
        <svg viewBox="0 0 156 156" style="position:absolute; inset:-14px; width:calc(100% + 28px); height:calc(100% + 28px); pointer-events:none; z-index:25; filter:drop-shadow(0 0 14px rgba(250,204,21,0.7));">
          <path d="M 8 42 L 8 8 L 42 8 M 114 8 L 148 8 L 148 42 M 148 114 L 148 148 L 114 148 M 42 148 L 8 148 L 8 114" fill="none" stroke="#facc15" stroke-width="3.6"/>
          <path d="M 14 36 L 14 14 L 36 14 M 120 14 L 142 14 L 142 36" fill="none" stroke="#38bdf8" stroke-width="1.6"/>
          <!-- Sandevistan Neural Spine Nodes on Right Edge -->
          <rect x="143" y="48" width="9" height="10" rx="2" fill="#22c55e"/><rect x="143" y="64" width="9" height="10" rx="2" fill="#38bdf8"/>
          <rect x="143" y="80" width="9" height="10" rx="2" fill="#a855f7"/><rect x="143" y="96" width="9" height="10" rx="2" fill="#f43f5e"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:#facc15; border:1.5px solid #09090b; color:#09090b; font-family:'JetBrains Mono',monospace; font-size:9px; font-weight:900; letter-spacing:0.2em; padding:2px 10px; white-space:nowrap; z-index:27; box-shadow:0 0 16px rgba(250,204,21,0.75);">⚡ SANDEVISTAN</div>`;
    }

    case 'hotline-miami': {
      // PREMIUM HOTLINE MIAMI 1989 FRAME: Neon Sunset Sun Crest + Palm Silhouettes + VHS Tag!
      const gHm = _nextSvgId('hmf');
      return `
        <svg viewBox="0 0 164 88" style="position:absolute; top:-44px; left:50%; transform:translateX(-50%); width:146px; pointer-events:none; z-index:26; filter:drop-shadow(0 0 16px rgba(236,72,153,0.8));">
          <defs><linearGradient id="${gHm}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#ec4899"/><stop offset="100%" stop-color="#22d3ee"/></linearGradient></defs>
          <path d="M 38 74 A 44 44 0 0 1 126 74 Z" fill="url(#${gHm})" opacity="0.92"/>
          <line x1="36" y1="54" x2="128" y2="54" stroke="#090314" stroke-width="3"/>
          <line x1="36" y1="64" x2="128" y2="64" stroke="#090314" stroke-width="4"/>
          <path d="M 22 76 Q 32 46 24 26 M 24 26 Q 10 22 4 32 M 24 26 Q 38 18 46 28" stroke="#090314" stroke-width="3.2" fill="none" stroke-linecap="round"/>
          <path d="M 142 76 Q 132 46 140 26 M 140 26 Q 154 22 160 32 M 140 26 Q 126 18 118 28" stroke="#090314" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:linear-gradient(90deg,#be185d,#0891b2); border:1.5px solid #22d3ee; color:#ffffff; font-family:'Bebas Neue',sans-serif; font-size:12px; letter-spacing:0.24em; padding:1px 11px; white-space:nowrap; z-index:27; box-shadow:0 0 16px rgba(236,72,153,0.75);">🌴 MIAMI 1989</div>`;
    }

    case 'drive-scorpion': {
      // PREMIUM DRIVE SCORPION FRAME: Embroidered Golden Satin Scorpion Crest + Midnight LA Neon Rim!
      return `
        <svg viewBox="0 0 140 80" style="position:absolute; top:-40px; left:50%; transform:translateX(-50%); width:124px; pointer-events:none; z-index:26; filter:drop-shadow(0 0 14px rgba(250,204,21,0.75));">
          <path d="M 70 68 C 70 46, 56 32, 70 12 C 80 18, 76 30, 68 32" fill="none" stroke="#facc15" stroke-width="4.5" stroke-linecap="round"/>
          <ellipse cx="70" cy="52" rx="12" ry="16" fill="#eab308" stroke="#fef08a" stroke-width="1.5"/>
          <path d="M 58 46 C 36 38, 28 24, 42 18 M 82 46 C 104 38, 112 24, 98 18" fill="none" stroke="#facc15" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M 56 54 L 38 62 M 84 54 L 102 62 M 58 62 L 42 72 M 82 62 L 98 72" stroke="#ca8a04" stroke-width="2.5" stroke-linecap="round"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:#180914; border:1.5px solid #f43f5e; color:#facc15; font-family:'Playfair Display',serif; font-style:italic; font-size:10px; font-weight:900; letter-spacing:0.22em; padding:2px 12px; white-space:nowrap; z-index:27; box-shadow:0 0 16px rgba(244,63,94,0.65);">REAL HUMAN BEAN</div>`;
    }

    case 'black-lodge': {
      // PREMIUM TWIN PEAKS BLACK LODGE FRAME: Crimson Velvet Drapes + Golden Owl Cave Diamond + Chevron Band!
      return `
        <svg viewBox="0 0 160 80" style="position:absolute; top:-38px; left:50%; transform:translateX(-50%); width:146px; pointer-events:none; z-index:26; filter:drop-shadow(0 8px 16px rgba(185,28,28,0.8));">
          <path d="M 10 74 Q 26 24 80 14 Q 134 24 150 74 L 132 74 Q 120 36 80 30 Q 40 36 28 74 Z" fill="#991b1b" stroke="#dc2626" stroke-width="2"/>
          <!-- Iconic Twin Peaks Owl Cave Glyph -->
          <polygon points="80,8 96,26 80,44 64,26" fill="none" stroke="#fef08a" stroke-width="2.4"/>
          <path d="M 52 26 L 64 26 M 96 26 L 108 26 M 62 12 L 71 19 M 98 12 L 89 19" stroke="#fef08a" stroke-width="2"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:repeating-linear-gradient(135deg,#09090b 0 6px,#f8fafc 6px 12px); border:2px solid #dc2626; padding:2px 10px; white-space:nowrap; z-index:27;"><span style="background:#090203;color:#fef2f2;font-family:'Cinzel',serif;font-size:9px;font-weight:900;letter-spacing:0.2em;padding:1px 6px;">BLACK LODGE</span></div>`;
    }

    case 'bloodborne-yharnam': {
      // PREMIUM BLOODBORNE FRAME: Gothic Hunter Tricorne + Blazing Crimson Hunter's Mark!
      return `
        <svg viewBox="0 0 160 88" style="position:absolute; top:-44px; left:50%; transform:translateX(-50%); width:146px; pointer-events:none; z-index:26; filter:drop-shadow(0 8px 16px rgba(190,18,60,0.75));">
          <path d="M 10 64 Q 44 20 80 12 Q 116 20 150 64 Q 112 52 80 62 Q 48 52 10 64 Z" fill="#181216" stroke="#9f1239" stroke-width="2.2"/>
          <path d="M 80 22 L 80 56 M 68 32 L 80 22 L 92 32 M 72 44 L 80 36 L 88 44" stroke="#f43f5e" stroke-width="2.6" fill="none" style="filter:drop-shadow(0 0 8px #f43f5e);"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:#19040a; border:1.5px solid #f43f5e; color:#ffe4e6; font-family:'Cinzel',serif; font-size:9px; font-weight:900; letter-spacing:0.2em; padding:2px 10px; white-space:nowrap; z-index:27;">FEAR THE OLD BLOOD</div>`;
    }

    case 'silent-hill-fog': {
      // PREMIUM SILENT HILL FRAME: Glowing Halo of the Sun Occult Ring + Rusty Steel Corners!
      return `
        <svg viewBox="0 0 160 160" style="position:absolute; inset:-16px; width:calc(100% + 32px); height:calc(100% + 32px); pointer-events:none; z-index:25; animation:steelBallSpin 28s linear infinite; filter:drop-shadow(0 0 10px rgba(234,88,12,0.75));">
          <circle cx="80" cy="80" r="70" fill="none" stroke="#c2410c" stroke-width="2.5" stroke-dasharray="10 6"/>
          <circle cx="80" cy="80" r="61" fill="none" stroke="#f97316" stroke-width="1.4" opacity="0.7"/>
          <circle cx="80" cy="18" r="7" fill="none" stroke="#f97316" stroke-width="2"/>
          <circle cx="28" cy="112" r="7" fill="none" stroke="#f97316" stroke-width="2"/>
          <circle cx="132" cy="112" r="7" fill="none" stroke="#f97316" stroke-width="2"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:#1c1917; border:1.5px solid #ea580c; color:#fdba74; font-family:'JetBrains Mono',monospace; font-size:8.5px; font-weight:800; letter-spacing:0.18em; padding:2px 9px; white-space:nowrap; z-index:27;">OTHERWORLD</div>`;
    }

    case 'matrix-zion': {
      // PREMIUM MATRIX SOURCE CODE FRAME: Neo Rimless Shades + Red/Blue Pill Crest!
      return `
        <svg viewBox="0 0 144 58" style="position:absolute; top:-30px; left:50%; transform:translateX(-50%); width:126px; pointer-events:none; z-index:26; filter:drop-shadow(0 0 12px rgba(34,197,94,0.85));">
          <path d="M 16 26 Q 42 14 66 26 Q 44 40 16 26 Z" fill="#020804" stroke="#4ade80" stroke-width="2"/>
          <path d="M 128 26 Q 102 14 78 26 Q 100 40 128 26 Z" fill="#020804" stroke="#4ade80" stroke-width="2"/>
          <path d="M 65 26 Q 72 20 79 26" stroke="#4ade80" stroke-width="2" fill="none"/>
          <rect x="34" y="42" width="18" height="8" rx="4" fill="#ef4444" stroke="#ffffff" stroke-width="1"/>
          <rect x="92" y="42" width="18" height="8" rx="4" fill="#3b82f6" stroke="#ffffff" stroke-width="1"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:#020804; border:1.5px solid #22c55e; color:#4ade80; font-family:'JetBrains Mono',monospace; font-size:9px; font-weight:800; letter-spacing:0.22em; padding:2px 10px; white-space:nowrap; z-index:27;">THERE IS NO SPOON</div>`;
    }

    case 'spider-verse': {
      // PREMIUM SPIDER-VERSE FRAME: Chromatic Glitch Multiverse Portal + Comic Halftone Corner!
      return `
        <svg viewBox="0 0 160 160" style="position:absolute; inset:-15px; width:calc(100% + 30px); height:calc(100% + 30px); pointer-events:none; z-index:25;">
          <rect x="8" y="8" width="144" height="144" rx="16" fill="none" stroke="#ec4899" stroke-width="2.5" stroke-dasharray="18 8" transform="translate(-3,-2)"/>
          <rect x="8" y="8" width="144" height="144" rx="16" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="18 8" transform="translate(3,2)"/>
          <polygon points="80,2 90,14 70,14" fill="#facc15" stroke="#09090b" stroke-width="1.5"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:linear-gradient(90deg,#be185d,#4c1d95,#0284c7); border:1.5px solid #38bdf8; color:#ffffff; font-family:'Bebas Neue',sans-serif; font-size:12px; letter-spacing:0.22em; padding:1px 11px; white-space:nowrap; z-index:27;">EARTH-1610 // GLITCH</div>`;
    }

    /* --- 8 FACTION 1M CAPSTONE BUILT-IN FRAMES --- */
    case 'cap-sw-theme': return _renderCapstoneFrameSvg('sw');
    case 'cap-fo-theme': return _renderCapstoneFrameSvg('fo');
    case 'cap-rap-theme': return _renderCapstoneFrameSvg('rap');
    case 'cap-lotr-theme': return _renderCapstoneFrameSvg('lotr');
    case 'cap-got-theme': return _renderCapstoneFrameSvg('got');
    case 'cap-mafia-theme': return _renderCapstoneFrameSvg('mafia');
    case 'cap-jojo-theme': return _renderCapstoneFrameSvg('jojo');
    case 'cap-lejyon-theme': return _renderCapstoneFrameSvg('lejyon');
    case 'cap-dune-theme': return _renderCapstoneFrameSvg('dune');
    case 'cap-samurai-theme': return _renderCapstoneFrameSvg('samurai');
    case 'cap-cosmic-theme': return _renderCapstoneFrameSvg('cosmic');
    case 'cap-mgs-theme': return _renderCapstoneFrameSvg('metalgear');
    /* --- TOP 3 LEADERBOARD PRESTIGE BUILT-IN FRAMES --- */
    case 'top1-king-theme': return _renderTop3FrameSvg(1);
    case 'top2-honorable-theme': return _renderTop3FrameSvg(2);
    case 'top3-prince-theme': return _renderTop3FrameSvg(3);
    /* --- 62/62 ACHIEVEMENT PLATINUM COMPLETION BUILT-IN FRAME --- */
    case 'theme-ach-platinum': return _renderMilestoneFrameSvg('platinum62');
    default: return '';
  }
}

function _renderMilestoneFrameSvg(kind) {
  if (kind === 'sovereign82') {
    const gGold = _nextSvgId('sov82g');
    const gRub = _nextSvgId('sov82r');
    return `
      <svg viewBox="0 0 180 96" style="position:absolute; top:-50px; left:50%; transform:translateX(-50%); width:160px; pointer-events:none; z-index:26; filter:drop-shadow(0 0 18px rgba(212,176,106,0.75));">
        <defs>
          <linearGradient id="${gGold}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fef3c7"/><stop offset="48%" stop-color="#d4b06a"/><stop offset="100%" stop-color="#78531b"/>
          </linearGradient>
          <radialGradient id="${gRub}" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stop-color="#fda4af"/><stop offset="55%" stop-color="#c93b3b"/><stop offset="100%" stop-color="#450a0a"/>
          </radialGradient>
        </defs>
        <path d="M 24 72 L 16 32 L 50 52 L 68 18 L 90 42 L 112 18 L 130 52 L 164 32 L 156 72 Z" fill="#09090b" stroke="url(#${gGold})" stroke-width="3" stroke-linejoin="round"/>
        <path d="M 30 68 L 150 68" stroke="url(#${gGold})" stroke-width="2.5"/>
        <polygon points="90,8 97,24 90,34 83,24" fill="url(#${gRub})" stroke="#fef3c7" stroke-width="1.2"/>
        <circle cx="52" cy="57" r="4" fill="url(#${gGold})"/><circle cx="128" cy="57" r="4" fill="url(#${gGold})"/>
        <circle cx="90" cy="56" r="6" fill="url(#${gRub})" stroke="#fef3c7" stroke-width="1.2"/>
      </svg>
      <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:linear-gradient(90deg,#160b07,#2a160c,#160b07); border:1.5px solid #d4b06a; color:#fef3c7; font-family:'JetBrains Mono',monospace; font-size:8.5px; font-weight:900; letter-spacing:0.22em; padding:2px 10px; border-radius:4px; white-space:nowrap; z-index:27; box-shadow:0 0 18px rgba(212,176,106,0.5);">82/82 SOVEREIGN</div>`;
  }
  const gId = _nextSvgId('msf');
  if (kind === 'platinum62') {
    return `
      <svg viewBox="0 0 176 96" style="position:absolute; top:-48px; left:50%; transform:translateX(-50%); width:154px; pointer-events:none; z-index:26; filter:drop-shadow(0 0 20px rgba(232,121,249,0.9));">
        <defs><linearGradient id="${gId}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="35%" stop-color="#38bdf8"/><stop offset="70%" stop-color="#e879f9"/><stop offset="100%" stop-color="#facc15"/></linearGradient></defs>
        <ellipse cx="88" cy="24" rx="58" ry="12" fill="none" stroke="url(#${gId})" stroke-width="3"/>
        <path d="M 62 72 L 54 34 L 74 48 L 88 18 L 102 48 L 122 34 L 114 72 Z" fill="#0f071f" stroke="url(#${gId})" stroke-width="2.6"/>
        <polygon points="88,36 96,48 88,60 80,48" fill="url(#${gId})" stroke="#ffffff" stroke-width="1.2"/>
        <circle cx="30" cy="24" r="5" fill="#38bdf8"/><circle cx="146" cy="24" r="5" fill="#e879f9"/>
      </svg>
      <div style="position:absolute; inset:-7px; border-radius:14px; border:2px solid rgba(232,121,249,0.72); box-shadow:0 0 28px rgba(56,189,248,0.5), inset 0 0 18px rgba(232,121,249,0.35); pointer-events:none; z-index:24;"></div>
      <div style="position:absolute; bottom:-15px; left:50%; transform:translateX(-50%); background:linear-gradient(90deg,#082f49,#581c87,#881337); border:1.5px solid #f8fafc; color:#ffffff; font-family:'Cinzel',serif; font-size:9px; font-weight:900; letter-spacing:0.2em; padding:2px 11px; white-space:nowrap; z-index:27; box-shadow:0 0 20px rgba(232,121,249,0.85);">🏆 %100 PLATİN KADAVRA</div>`;
  }
  // 30-Achievement Milestone Crown Frame: Golden-Amethyst Laurel Trophy Crown
  return `
    <svg viewBox="0 0 168 88" style="position:absolute; top:-44px; left:50%; transform:translateX(-50%); width:148px; pointer-events:none; z-index:26; filter:drop-shadow(0 0 16px rgba(192,132,252,0.85));">
      <defs><linearGradient id="${gId}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#c084fc"/><stop offset="100%" stop-color="#f43f5e"/></linearGradient></defs>
      <path d="M 18 70 C 14 34, 42 16, 72 22 C 50 28, 36 44, 34 68 Z" fill="url(#${gId})" stroke="#3b0764" stroke-width="1.4"/>
      <path d="M 150 70 C 154 34, 126 16, 96 22 C 118 28, 132 44, 134 68 Z" fill="url(#${gId})" stroke="#3b0764" stroke-width="1.4"/>
      <path d="M 70 28 L 98 28 L 92 52 Q 84 60 76 52 Z" fill="#facc15" stroke="#713f12" stroke-width="1.6"/>
      <rect x="78" y="56" width="12" height="10" rx="2" fill="#eab308"/>
      <polygon points="84,8 87,16 95,16 89,21 91,28 84,24 77,28 79,21 73,16 81,16" fill="#fef08a"/>
    </svg>
    <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:linear-gradient(90deg,#3b0764,#881337,#3b0764); border:1.5px solid #e879f9; color:#fdf4ff; font-family:'Cinzel',serif; font-size:9px; font-weight:900; letter-spacing:0.2em; padding:2px 10px; white-space:nowrap; z-index:27;">🏆 30 KUPA EFSANESİ</div>`;
}

function _renderTop3FrameSvg(rankNum) {
  if (rankNum === 1) {
    // 🥇 #1 THE ONE-EYED KING: Imperial Obsidian-Gold Sovereign Crown + Blazing Crimson Kakugan Eye + Spider-Lily Crest!
    const gK1 = _nextSvgId('t1k');
    return `
      <svg viewBox="0 0 170 96" style="position:absolute; top:-50px; left:50%; transform:translateX(-50%); width:148px; pointer-events:none; z-index:26; filter:drop-shadow(0 0 18px rgba(225,29,72,0.85));">
        <defs><linearGradient id="${gK1}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="42%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#7f1d1d"/></linearGradient></defs>
        <!-- Imperial Sovereign Jagged Crown -->
        <path d="M 20 76 L 14 28 L 46 50 L 66 16 L 85 44 L 104 16 L 124 50 L 156 28 L 150 76 Z" fill="#09090d" stroke="url(#${gK1})" stroke-width="3"/>
        <rect x="18" y="68" width="134" height="12" rx="3" fill="url(#${gK1})" stroke="#450a0a" stroke-width="1.5"/>
        <!-- Glowing Crimson One-Eyed Sovereign Iris in Crown Center -->
        <ellipse cx="85" cy="48" rx="18" ry="10" fill="#050102" stroke="#f43f5e" stroke-width="1.6"/>
        <circle cx="85" cy="48" r="6.5" fill="#dc2626" style="filter:drop-shadow(0 0 10px #ef4444);"/>
        <circle cx="85" cy="48" r="2.5" fill="#fef08a"/>
        <!-- Floating Ruby Shards -->
        <polygon points="85,2 90,12 85,18 80,12" fill="#f43f5e" stroke="#fef08a" stroke-width="1"/>
      </svg>
      <div style="position:absolute; inset:-7px; border-radius:14px; border:2px solid rgba(244,63,94,0.65); box-shadow:0 0 26px rgba(225,29,72,0.6), inset 0 0 18px rgba(234,179,8,0.35); pointer-events:none; z-index:24;"></div>
      <div style="position:absolute; bottom:-15px; left:50%; transform:translateX(-50%); background:linear-gradient(90deg,#450a0a,#09090d,#450a0a); border:1.5px solid #facc15; color:#fef08a; font-family:'Cinzel',serif; font-size:9.5px; font-weight:900; letter-spacing:0.18em; padding:2px 11px; white-space:nowrap; z-index:27; box-shadow:0 0 18px rgba(225,29,72,0.8);">👑 #1 ONE-EYED KING</div>`;
  }
  if (rankNum === 2) {
    // 🥈 #2 THE HONORABLE ONE: Celestial Platinum Winged Halo + Orbiting Blue/Red Singularity Orbs!
    const gK2 = _nextSvgId('t2h');
    return `
      <svg viewBox="0 0 176 90" style="position:absolute; top:-46px; left:50%; transform:translateX(-50%); width:154px; pointer-events:none; z-index:26; filter:drop-shadow(0 0 16px rgba(192,132,252,0.85));">
        <defs><linearGradient id="${gK2}" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#38bdf8"/><stop offset="50%" stop-color="#ffffff"/><stop offset="100%" stop-color="#f43f5e"/></linearGradient></defs>
        <!-- Celestial Platinum Halo Ring -->
        <ellipse cx="88" cy="24" rx="54" ry="12" fill="none" stroke="url(#${gK2})" stroke-width="3.2"/>
        <!-- Seraphic Metallic Wings -->
        <path d="M 62 46 C 34 32, 12 40, 6 66 C 24 58, 42 58, 56 66 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/>
        <path d="M 114 46 C 142 32, 164 40, 170 66 C 152 58, 134 58, 120 66 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/>
        <!-- Orbiting Red & Blue Singularity Orbs -->
        <circle cx="34" cy="24" r="7" fill="#38bdf8" style="filter:drop-shadow(0 0 10px #38bdf8);"/>
        <circle cx="142" cy="24" r="7" fill="#f43f5e" style="filter:drop-shadow(0 0 10px #f43f5e);"/>
        <circle cx="88" cy="24" r="6" fill="#c084fc" stroke="#ffffff" stroke-width="1.5"/>
      </svg>
      <div style="position:absolute; bottom:-15px; left:50%; transform:translateX(-50%); background:linear-gradient(90deg,#082f49,#3b0764,#4c0519); border:1.5px solid #e2e8f0; color:#f8fafc; font-family:'Cinzel',serif; font-size:9.5px; font-weight:900; letter-spacing:0.18em; padding:2px 11px; white-space:nowrap; z-index:27; box-shadow:0 0 18px rgba(192,132,252,0.75);">🥈 #2 HONORABLE ONE</div>`;
  }
  // 🥉 #3 PRINCE OF DARKNESS: Gothic Obsidian Bat-Winged Diadem + Dripping Blood Amethyst Crest!
  const gK3 = _nextSvgId('t3p');
  return `
    <svg viewBox="0 0 176 86" style="position:absolute; top:-44px; left:50%; transform:translateX(-50%); width:152px; pointer-events:none; z-index:26; filter:drop-shadow(0 0 16px rgba(200,169,110,0.32));">
      <defs><linearGradient id="${gK3}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#c084fc"/><stop offset="50%" stop-color="#4c1d95"/><stop offset="100%" stop-color="#090512"/></linearGradient></defs>
      <path d="M 8 56 C 28 24, 52 24, 70 42 L 88 10 L 106 42 C 124 24, 148 24, 168 56 C 142 46, 124 58, 110 72 L 88 56 L 66 72 C 52 58, 34 46, 8 56 Z" fill="url(#${gK3})" stroke="#e9d5ff" stroke-width="1.8"/>
      <polygon points="88,24 96,42 88,54 80,42" fill="#e11d48" stroke="#fef08a" stroke-width="1.2" style="filter:drop-shadow(0 0 10px #e11d48);"/>
    </svg>
    <div style="position:absolute; bottom:-15px; left:50%; transform:translateX(-50%); background:linear-gradient(90deg,#1e0536,#09040e,#3b0764); border:1.5px solid #c084fc; color:#f3e8ff; font-family:'Cinzel',serif; font-size:9px; font-weight:900; letter-spacing:0.16em; padding:2px 10px; white-space:nowrap; z-index:27; box-shadow:0 0 18px rgba(200,169,110,0.32);">🥉 #3 PRINCE OF DARKNESS</div>`;
}

function _renderCapstoneFrameSvg(faction) {
  switch (faction) {
    case 'sw': {
      const gH1 = _nextSvgId('swh1');
      return `
        <svg viewBox="0 0 160 160" style="position:absolute; inset:-18px; width:calc(100% + 36px); height:calc(100% + 36px); pointer-events:none; z-index:25; overflow:visible;">
          <defs><linearGradient id="${gH1}" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#334155"/><stop offset="50%" stop-color="#f8fafc"/><stop offset="100%" stop-color="#1e293b"/></linearGradient></defs>
          <g transform="rotate(24 22 146)">
            <rect x="19" y="8" width="6" height="114" rx="3" fill="#ffffff" style="filter:drop-shadow(0 0 10px #38bdf8) drop-shadow(0 0 22px #0284c7);"/>
            <rect x="17" y="120" width="10" height="28" rx="1.5" fill="url(#${gH1})" stroke="#0f172a" stroke-width="1"/>
            <rect x="16" y="126" width="12" height="4" fill="#0284c7"/>
          </g>
          <g transform="rotate(-24 138 146)">
            <rect x="135" y="8" width="6" height="114" rx="3" fill="#ffffff" style="filter:drop-shadow(0 0 10px #ef4444) drop-shadow(0 0 22px #dc2626);"/>
            <rect x="133" y="120" width="10" height="28" rx="1.5" fill="#18181b" stroke="#71717a" stroke-width="1"/>
            <rect x="132" y="126" width="12" height="4" fill="#dc2626"/>
          </g>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:linear-gradient(90deg,#0369a1,#09090b,#b91c1c); border:1px solid #facc15; color:#fef9c3; font-family:'Cinzel',serif; font-size:10px; font-weight:900; letter-spacing:0.18em; padding:2px 10px; white-space:nowrap; z-index:27;">GÜCÜN TA KENDİSİ</div>`;
    }
    case 'fo': {
      const gGear = _nextSvgId('vgear');
      return `
        <svg viewBox="0 0 140 140" style="position:absolute; inset:-16px; width:calc(100% + 32px); height:calc(100% + 32px); pointer-events:none; z-index:24; animation:steelBallSpin 22s linear infinite; filter:drop-shadow(0 0 10px rgba(234,179,8,0.45));">
          <defs><linearGradient id="${gGear}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="50%" stop-color="#ca8a04"/><stop offset="100%" stop-color="#713f12"/></linearGradient></defs>
          <circle cx="70" cy="70" r="60" fill="none" stroke="url(#${gGear})" stroke-width="8" stroke-dasharray="16 11"/>
          <circle cx="70" cy="70" r="53" fill="none" stroke="#1e3a8a" stroke-width="3.5"/>
          <circle cx="70" cy="70" r="49" fill="none" stroke="#facc15" stroke-width="1.2" opacity="0.7"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:linear-gradient(90deg,#1e3a8a,#172554); border:1.5px solid #facc15; color:#fef08a; font-family:'JetBrains Mono',monospace; font-size:9px; font-weight:800; letter-spacing:0.18em; padding:2px 10px; white-space:nowrap; z-index:27;">⚙ VAULT OVERSEER</div>`;
    }
    case 'rap': {
      const gCrn = _nextSvgId('rapc');
      return `
        <svg viewBox="0 0 120 72" style="position:absolute; top:-38px; left:50%; transform:translateX(-50%) rotate(-7deg); width:96px; pointer-events:none; z-index:26; filter:drop-shadow(0 6px 14px rgba(250,204,21,0.65));">
          <defs><linearGradient id="${gCrn}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="#eab308"/><stop offset="100%" stop-color="#854d0e"/></linearGradient></defs>
          <path d="M 18 58 C 28 32, 92 32, 102 58 Z" fill="#7f1d1d"/>
          <path d="M 12 60 L 18 18 L 40 38 L 60 10 L 80 38 L 102 18 L 108 60 Z" fill="url(#${gCrn})" stroke="#713f12" stroke-width="2"/>
          <rect x="12" y="55" width="96" height="9" rx="2" fill="url(#${gCrn})" stroke="#713f12" stroke-width="1.5"/>
          <circle cx="18" cy="16" r="4.5" fill="#fef9c3" stroke="#a16207" stroke-width="1"/><circle cx="60" cy="9" r="5.5" fill="#fef9c3" stroke="#a16207" stroke-width="1"/><circle cx="102" cy="16" r="4.5" fill="#fef9c3" stroke="#a16207" stroke-width="1"/>
          <polygon points="60,44 65,50 60,55 55,50" fill="#dc2626" stroke="#fef08a" stroke-width="0.9"/>
          <circle cx="34" cy="59.5" r="2.2" fill="#38bdf8"/><circle cx="86" cy="59.5" r="2.2" fill="#38bdf8"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:#090704; border:1.5px solid #facc15; color:#facc15; font-family:'Bebas Neue',sans-serif; font-size:14px; letter-spacing:0.22em; padding:1px 12px; white-space:nowrap; z-index:27;">KÜLTÜRÜN SESİ</div>`;
    }
    case 'lotr': {
      // COMPLETELY REBUILT ERU ILÚVATAR / MIDDLE-EARTH MASTERPIECE:
      // Twin Obsidian Spires of Barad-dûr + Blazing Eye of Sauron + Valinor Silmarils + Engraved One Ring!
      const gRng = _nextSvgId('onerg');
      const gEyeF = _nextSvgId('eyef');
      return `
        <!-- Twin Obsidian Spires of Barad-dûr + Blazing Eye + Three Silmaril Stars of Valinor -->
        <svg viewBox="0 0 176 92" style="position:absolute; top:-52px; left:50%; transform:translateX(-50%); width:152px; pointer-events:none; z-index:26; filter:drop-shadow(0 0 18px rgba(245,158,11,0.85));">
          <defs>
            <linearGradient id="${gRng}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="48%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#9a3412"/></linearGradient>
            <radialGradient id="${gEyeF}" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="#f97316"/><stop offset="100%" stop-color="#b91c1c"/></radialGradient>
          </defs>
          <!-- Three Radiant Silmaril Stars of Valinor Arcing Overhead -->
          <polygon points="88,4 91,11 98,12 92,16 94,23 88,19 82,23 84,16 78,12 85,11" fill="#ffffff" style="filter:drop-shadow(0 0 8px #fef08a);"/>
          <polygon points="48,16 50,21 55,22 51,25 52,30 48,27 44,30 45,25 41,22 46,21" fill="#fef08a"/>
          <polygon points="128,16 130,21 135,22 131,25 132,30 128,27 124,30 125,25 121,22 126,21" fill="#fef08a"/>
          <!-- Forged Twin Obsidian Horns of Barad-dûr -->
          <path d="M 38 86 L 52 24 L 66 64 L 88 76 L 110 64 L 124 24 L 138 86 Z" fill="#110906" stroke="url(#${gRng})" stroke-width="2"/>
          <!-- Blazing Eye of Sauron suspended between the Horns -->
          <path d="M 58 50 Q 88 26 118 50 Q 88 74 58 50 Z" fill="url(#${gEyeF})" stroke="#fef08a" stroke-width="1.5"/>
          <path d="M 88 34 Q 93 50 88 66 Q 83 50 88 34 Z" fill="#050201"/>
        </svg>
        <!-- Engraved Gilded One Ring Corner Filigree -->
        <svg viewBox="0 0 156 156" style="position:absolute; inset:-12px; width:calc(100% + 24px); height:calc(100% + 24px); pointer-events:none; z-index:24;">
          <rect x="6" y="6" width="144" height="144" rx="18" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="22 8 6 8" opacity="0.85"/>
        </svg>
        <div style="position:absolute; bottom:-15px; left:50%; transform:translateX(-50%); background:linear-gradient(90deg,#1c0a00,#451a03,#1c0a00); border:1.5px solid #f59e0b; color:#fef08a; font-family:'Cinzel',serif; font-size:9.5px; font-weight:900; letter-spacing:0.2em; padding:2px 11px; white-space:nowrap; z-index:27; box-shadow:0 0 18px rgba(245,158,11,0.75);">✦ ERU ILÚVATAR ✦</div>`;
    }
    case 'got': {
      const gGot = _nextSvgId('gotc');
      return `
        <svg viewBox="0 0 156 72" style="position:absolute; top:-38px; left:50%; transform:translateX(-50%); width:136px; pointer-events:none; z-index:26; filter:drop-shadow(0 6px 16px rgba(56,189,248,0.6));">
          <defs><linearGradient id="${gGot}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e2e8f0"/><stop offset="48%" stop-color="#64748b"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs>
          <!-- Forged Dark Iron Sword-Spire Crown of the North -->
          <path d="M 18 62 L 22 28 L 36 46 L 46 18 L 60 44 L 78 6 L 96 44 L 110 18 L 120 46 L 134 28 L 138 62 Z" fill="url(#${gGot})" stroke="#94a3b8" stroke-width="1.6"/>
          <rect x="16" y="54" width="124" height="10" rx="2" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.4"/>
          <polygon points="78,16 84,36 78,44 72,36" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1"/>
          <polygon points="46,26 49,38 46,43 43,38" fill="#f97316"/>
          <polygon points="110,26 113,38 110,43 107,38" fill="#f97316"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:linear-gradient(90deg,#0c4a6e,#0f172a,#7f1d1d); border:1px solid #cbd5e1; color:#f8fafc; font-family:'Cinzel',serif; font-size:10px; font-weight:700; letter-spacing:0.18em; padding:2px 10px; white-space:nowrap; z-index:27;">KUZEY'İN KRALI</div>`;
    }
    case 'mafia':
      return `
        <svg viewBox="0 0 156 58" style="position:absolute; top:-34px; left:50%; transform:translateX(-50%); width:142px; pointer-events:none; z-index:26; filter:drop-shadow(0 6px 10px rgba(0,0,0,0.95));">
          <!-- Iconic Godfather Marionette Hand Silhouette + Tilted Crossbar + Taut Strings -->
          <path d="M 60 4 C 66 2, 84 2, 92 8 L 96 14 L 84 16 L 82 22 L 70 22 L 66 14 Z" fill="#f5f5f4"/>
          <line x1="16" y1="16" x2="140" y2="12" stroke="#f5f5f4" stroke-width="3.2" stroke-linecap="round"/>
          <line x1="78" y1="7" x2="78" y2="26" stroke="#d6d3d1" stroke-width="2.6" stroke-linecap="round"/>
          <line x1="26" y1="16" x2="26" y2="56" stroke="rgba(255,255,255,0.68)" stroke-width="1.1"/>
          <line x1="56" y1="15" x2="56" y2="56" stroke="rgba(255,255,255,0.68)" stroke-width="1.1"/>
          <line x1="100" y1="14" x2="100" y2="56" stroke="rgba(255,255,255,0.68)" stroke-width="1.1"/>
          <line x1="130" y1="13" x2="130" y2="56" stroke="rgba(255,255,255,0.68)" stroke-width="1.1"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:#140305; border:1px solid #dc2626; color:#fecaca; font-family:'Playfair Display',serif; font-size:10px; font-weight:700; letter-spacing:0.18em; padding:2px 12px; white-space:nowrap; z-index:27;">🌹 YERALTI BARONU</div>`;
    case 'jojo': {
      const gArr = _nextSvgId('reqa');
      return `
        <svg viewBox="0 0 110 92" style="position:absolute; top:-48px; left:50%; transform:translateX(-50%); width:84px; pointer-events:none; z-index:26; filter:drop-shadow(0 0 18px rgba(250,204,21,0.85));">
          <defs><linearGradient id="${gArr}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="48%" stop-color="#eab308"/><stop offset="100%" stop-color="#713f12"/></linearGradient></defs>
          <!-- Authentic Beetle Requiem Stand Arrow -->
          <path d="M 55 4 L 84 56 L 65 48 L 63 86 L 47 86 L 45 48 L 26 56 Z" fill="url(#${gArr})" stroke="#451a03" stroke-width="2"/>
          <!-- Carved Scarab Beetle Emblem on Arrowhead -->
          <ellipse cx="55" cy="40" rx="11" ry="15" fill="#ca8a04" stroke="#fef08a" stroke-width="1.4"/>
          <path d="M 44 38 Q 55 32 66 38 M 55 25 L 55 55" stroke="#451a03" stroke-width="1.6"/>
          <circle cx="55" cy="39" r="5" fill="#a855f7" stroke="#fef9c3" stroke-width="1.2"/>
          <path d="M 38 44 Q 44 32 49 34 M 72 44 Q 66 32 61 34" stroke="#fef08a" stroke-width="1.5" fill="none"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:#2e0652; border:1.5px solid #facc15; color:#fef08a; font-family:'Bebas Neue',sans-serif; font-size:13px; letter-spacing:0.2em; padding:1px 10px; white-space:nowrap; z-index:27;">ゴ REQUIEM ゴ</div>`;
    }
    case 'lejyon': {
      const gLaur = _nextSvgId('laur');
      return `
        <svg viewBox="0 0 160 160" style="position:absolute; inset:-16px; width:calc(100% + 32px); height:calc(100% + 32px); pointer-events:none; z-index:25; filter:drop-shadow(0 0 14px rgba(234,179,8,0.68));">
          <defs><linearGradient id="${gLaur}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#eab308"/><stop offset="100%" stop-color="#854d0e"/></linearGradient></defs>
          <!-- Sculpted Overlapping Roman Golden Laurel Wreath -->
          <g fill="url(#${gLaur})" stroke="#713f12" stroke-width="1">
            <!-- Left Branch Leaves -->
            <path d="M 34 128 C 14 114, 10 98, 22 92 C 26 104, 34 116, 42 124 Z"/>
            <path d="M 22 106 C 4 88, 6 68, 20 64 C 22 78, 26 92, 32 102 Z"/>
            <path d="M 18 80 C 6 58, 12 38, 28 38 C 24 52, 24 66, 28 78 Z"/>
            <path d="M 24 52 C 18 30, 32 14, 50 18 C 40 30, 34 42, 32 54 Z"/>
            <path d="M 40 30 C 44 12, 62 6, 74 16 C 60 22, 50 28, 44 36 Z"/>
            <!-- Right Branch Leaves -->
            <path d="M 126 128 C 146 114, 150 98, 138 92 C 134 104, 126 116, 118 124 Z"/>
            <path d="M 138 106 C 156 88, 154 68, 140 64 C 138 78, 134 92, 128 102 Z"/>
            <path d="M 142 80 C 154 58, 148 38, 132 38 C 136 52, 136 66, 132 78 Z"/>
            <path d="M 136 52 C 142 30, 128 14, 110 18 C 120 30, 126 42, 128 54 Z"/>
            <path d="M 120 30 C 116 12, 98 6, 86 16 C 100 22, 110 28, 116 36 Z"/>
          </g>
          <polygon points="80,6 83,13 90,13 84.5,17.5 86.5,24 80,20 73.5,24 75.5,17.5 70,13 77,13" fill="#fef08a" stroke="#713f12" stroke-width="1"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:linear-gradient(90deg,#7f1d1d,#991b1b,#7f1d1d); border:1.5px solid #facc15; color:#fef08a; font-family:'Cinzel',serif; font-size:10px; font-weight:900; letter-spacing:0.22em; padding:2px 12px; white-space:nowrap; z-index:27;">SPQR // CAESAR</div>`;
    }
    case 'dune': {
      return `
        <svg viewBox="0 0 160 88" style="position:absolute; top:-42px; left:50%; transform:translateX(-50%); width:146px; pointer-events:none; z-index:26; filter:drop-shadow(0 0 16px rgba(56,189,248,0.8));">
          <!-- Twin Desert Moons + Eyes of Ibad Blue Spice Visor + Crossed Crysknives -->
          <circle cx="80" cy="30" r="22" fill="#b45309" opacity="0.55" stroke="#fde68a" stroke-width="1.5"/>
          <path d="M 24 62 Q 52 38 74 56 Q 52 68 24 62 Z M 136 62 Q 108 38 86 56 Q 108 68 136 62 Z" fill="#0ea5e9" stroke="#e0f2fe" stroke-width="1.8" style="filter:drop-shadow(0 0 12px #38bdf8);"/>
          <path d="M 18 76 L 54 14 M 142 76 L 106 14" stroke="#fef3c7" stroke-width="3" stroke-linecap="round"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:linear-gradient(90deg,#451a03,#0c4a6e,#451a03); border:1.5px solid #38bdf8; color:#e0f2fe; font-family:'Cinzel',serif; font-size:9px; font-weight:900; letter-spacing:0.2em; padding:2px 11px; white-space:nowrap; z-index:27;">KWISATZ HADERACH</div>`;
    }
    case 'samurai': {
      return `
        <svg viewBox="0 0 164 92" style="position:absolute; top:-48px; left:50%; transform:translateX(-50%); width:150px; pointer-events:none; z-index:26; filter:drop-shadow(0 6px 16px rgba(225,29,72,0.75));">
          <!-- Kensei Kabuto Helmet + Golden Crescent Maedate + Crossed Katanas -->
          <path d="M 24 80 L 140 16 M 140 80 L 24 16" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round"/>
          <path d="M 38 72 C 44 36, 120 36, 126 72 Z" fill="#18181b" stroke="#e11d48" stroke-width="2.4"/>
          <path d="M 48 44 Q 82 6 116 44 Q 82 28 48 44 Z" fill="#facc15" stroke="#713f12" stroke-width="1.4"/>
          <circle cx="82" cy="54" r="7" fill="#e11d48"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:#140709; border:1.5px solid #f43f5e; color:#fafaf9; font-family:'Noto Serif JP',serif; font-size:10px; font-weight:900; letter-spacing:0.24em; padding:2px 11px; white-space:nowrap; z-index:27;">剣聖 // MUSASHI</div>`;
    }
    case 'cosmic': {
      return `
        <svg viewBox="0 0 176 96" style="position:absolute; top:-46px; left:50%; transform:translateX(-50%); width:158px; pointer-events:none; z-index:26; filter:drop-shadow(0 0 18px rgba(129,140,248,0.85));">
          <!-- Gargantua Glowing Black Hole Accretion Disk + 2001 Monolith -->
          <ellipse cx="88" cy="48" rx="76" ry="18" fill="none" stroke="#fb923c" stroke-width="4" opacity="0.85"/>
          <ellipse cx="88" cy="48" rx="64" ry="12" fill="none" stroke="#a5b4fc" stroke-width="2"/>
          <circle cx="88" cy="48" r="24" fill="#020206" stroke="#fed7aa" stroke-width="2.6"/>
          <rect x="83" y="14" width="10" height="24" fill="#09090b" stroke="#c7d2fe" stroke-width="1.2"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:linear-gradient(90deg,#1e1b4b,#020208,#431407); border:1.5px solid #818cf8; color:#eef2ff; font-family:'Cinzel',serif; font-size:9px; font-weight:900; letter-spacing:0.2em; padding:2px 11px; white-space:nowrap; z-index:27;">✦ GARGANTUA ✦</div>`;
    }
    case 'metalgear': {
      return `
        <svg viewBox="0 0 160 88" style="position:absolute; top:-42px; left:50%; transform:translateX(-50%); width:144px; pointer-events:none; z-index:26; filter:drop-shadow(0 0 14px rgba(45,212,191,0.75));">
          <!-- Big Boss Tactical Bandana + Alert Exclamation Emblem -->
          <path d="M 24 52 L 136 52 L 132 68 L 28 68 Z" fill="#1e293b" stroke="#2dd4bf" stroke-width="2"/>
          <path d="M 134 56 Q 152 68 156 86 M 132 64 Q 146 76 144 88" stroke="#0f766e" stroke-width="4" fill="none" stroke-linecap="round"/>
          <rect x="75" y="10" width="10" height="26" rx="3" fill="#ef4444" stroke="#fef08a" stroke-width="1.4" style="filter:drop-shadow(0 0 10px #ef4444);"/>
          <circle cx="80" cy="44" r="5" fill="#ef4444" stroke="#fef08a" stroke-width="1.4"/>
        </svg>
        <div style="position:absolute; bottom:-14px; left:50%; transform:translateX(-50%); background:#041414; border:1.5px solid #2dd4bf; color:#5eead4; font-family:'JetBrains Mono',monospace; font-size:9px; font-weight:900; letter-spacing:0.22em; padding:2px 10px; white-space:nowrap; z-index:27;">[ ! ] BIG BOSS</div>`;
    }
    default:
      return '';
  }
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
      id: 'gibi-kokorec', name: 'Gibi Kokariç', icon: '🌭', price: 50000,
      desc: "İlkkan'ın elinde tuttuğu o efsanevi ışıklı tabela. Metal çerçeveli retro vektör tasarım.",
      accentHex: '#ea580c', borderStyle: '2px solid #ea580c', shadowStyle: '0 0 22px rgba(234,88,12,0.45)',
      renderOverlay: () => {
        const gKok = _nextSvgId('kokg');
        return `
        <svg viewBox="0 0 150 56" style="position:absolute; bottom:-28px; left:50%; transform:translateX(-50%); width:122px; pointer-events:none; z-index:26; filter:drop-shadow(0 8px 14px rgba(0,0,0,0.92));">
          <defs><linearGradient id="${gKok}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fb923c"/><stop offset="50%" stop-color="#ea580c"/><stop offset="100%" stop-color="#9a3412"/></linearGradient></defs>
          <rect x="4" y="4" width="142" height="48" rx="7" fill="#f8fafc" stroke="#94a3b8" stroke-width="2.5"/>
          <rect x="10" y="17" width="130" height="30" rx="3" fill="url(#${gKok})" stroke="#7c2d12" stroke-width="2"/>
          <text x="75" y="14" text-anchor="middle" fill="#dc2626" font-size="9" letter-spacing="8">★★★★★</text>
          <text x="75" y="40" text-anchor="middle" fill="#ffffff" font-family="'Bebas Neue', sans-serif" font-size="25" letter-spacing="3">KOKARİÇ</text>
        </svg>`;
      }
    },
    {
      id: 'fight-club-soap', name: 'Paper Street Sabunu', icon: '🧼', price: 90000,
      desc: 'İkonik kabartmalı pembe sabun kalıbı ve parlayan sabun baloncukları.',
      accentHex: '#f472b6', borderStyle: '2px solid #f472b6', shadowStyle: '0 0 24px rgba(244,114,182,0.48)',
      renderOverlay: () => {
        const gSp = _nextSvgId('soapg');
        return `
        <svg viewBox="0 0 150 56" style="position:absolute; bottom:-24px; left:50%; transform:translateX(-50%) rotate(-3deg); width:120px; pointer-events:none; z-index:26; filter:drop-shadow(0 8px 16px rgba(236,72,153,0.45));">
          <defs><linearGradient id="${gSp}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fbcfe8"/><stop offset="48%" stop-color="#f472b6"/><stop offset="100%" stop-color="#be185d"/></linearGradient></defs>
          <rect x="10" y="8" width="130" height="40" rx="14" fill="url(#${gSp})" stroke="#9d174d" stroke-width="2.2"/>
          <rect x="18" y="14" width="114" height="28" rx="9" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="1.4"/>
          <text x="75" y="35" text-anchor="middle" fill="#831843" font-family="'Anton', 'Bebas Neue', sans-serif" font-size="18" letter-spacing="2">FIGHT CLUB</text>
          <circle cx="16" cy="10" r="5" fill="rgba(255,255,255,0.45)" stroke="#fbcfe8" stroke-width="1"/>
          <circle cx="136" cy="12" r="4" fill="rgba(255,255,255,0.4)" stroke="#fbcfe8" stroke-width="1"/>
        </svg>`;
      }
    },
    {
      id: 'loki-taci', name: "Loki'nin Tacı", icon: '👑', price: 100000,
      desc: 'Saf vektör altın boynuzlu taç. Profilinin tepesinde parlar.',
      accentHex: '#eab308', borderStyle: '2px solid #eab308', shadowStyle: '0 0 22px rgba(234,179,8,0.35)',
      renderOverlay: () => {
        const gLoki = _nextSvgId('lokig');
        return `
        <svg viewBox="0 0 120 100" style="position:absolute; top:-50px; left:50%; transform:translateX(-50%); width:110px; pointer-events:none; z-index:25; filter:drop-shadow(0px 8px 12px rgba(0,0,0,0.92));">
          <defs><linearGradient id="${gLoki}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="48%" stop-color="#eab308"/><stop offset="100%" stop-color="#854d0e"/></linearGradient></defs>
          <path d="M 32 74 C 14 48, 2 18, 12 4 C 24 22, 34 46, 44 62 Z" fill="url(#${gLoki})" stroke="#713f12" stroke-width="1.5"/>
          <path d="M 88 74 C 106 48, 118 18, 108 4 C 96 22, 86 46, 76 62 Z" fill="url(#${gLoki})" stroke="#713f12" stroke-width="1.5"/>
          <path d="M 28 74 L 46 58 L 60 68 L 74 58 L 92 74 C 76 88, 44 88, 28 74 Z" fill="url(#${gLoki})" stroke="#713f12" stroke-width="1.6"/>
          <path d="M 48 64 L 60 72 L 72 64" fill="none" stroke="#fef9c3" stroke-width="1.2" opacity="0.7"/>
          <polygon points="60,65 64,73 60,79 56,73" fill="#16a34a" stroke="#fef08a" stroke-width="1"/>
        </svg>`;
      }
    },
    {
      id: 'observer-fedora', name: 'Sade Gözcü Şapkası', icon: '🎩', price: 100000,
      desc: 'Klasik gölgelendirilmiş 1940\'lar siyah fedorası (Kuantum tarayıcı yalnızca Fringe Temasına özeldir).',
      accentHex: '#94a3b8', borderStyle: '2px solid #64748b', shadowStyle: '0 0 18px rgba(148,163,184,0.3)',
      renderOverlay: () => {
        const gFed = _nextSvgId('fedg');
        return `
        <svg viewBox="0 0 130 96" style="position:absolute; top:-44px; left:50%; transform:translateX(-50%) rotate(-5deg); width:118px; pointer-events:none; z-index:25; filter:drop-shadow(3px 8px 10px rgba(0,0,0,0.9));">
          <defs><linearGradient id="${gFed}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3f3f46"/><stop offset="55%" stop-color="#18181b"/><stop offset="100%" stop-color="#09090b"/></linearGradient></defs>
          <ellipse cx="65" cy="74" rx="56" ry="12" fill="#09090b" stroke="#3f3f46" stroke-width="1"/>
          <path d="M 32 70 C 32 24, 46 14, 65 18 C 84 14, 98 24, 98 70 Z" fill="url(#${gFed})" stroke="#52525b" stroke-width="1"/>
          <path d="M 48 19 Q 65 28 82 19" fill="none" stroke="#09090b" stroke-width="3"/>
          <path d="M 33 56 L 97 56 L 98 70 L 32 70 Z" fill="#09090b"/>
        </svg>`;
      }
    },
    {
      id: 'tf2-merc', name: 'TF2 Ghastly Gibus', icon: '👻', price: 120000,
      desc: 'Efsanevi F2P yamuk siyah silindir şapka! (Yeşil alevli Unusual Bill\'s Hat yalnızca Mann Co. Temasına özeldir).',
      accentHex: '#a1a1aa', borderStyle: '2px solid #52525b', shadowStyle: '0 0 20px rgba(161,161,170,0.3)',
      renderOverlay: () => {
        const gGib = _nextSvgId('gibusg');
        return `
        <svg viewBox="0 0 130 110" style="position:absolute; top:-56px; left:50%; transform:translateX(-50%) rotate(7deg); width:120px; pointer-events:none; z-index:25; filter:drop-shadow(0 9px 12px rgba(0,0,0,0.94));">
          <defs><linearGradient id="${gGib}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3f3f46"/><stop offset="55%" stop-color="#18181b"/><stop offset="100%" stop-color="#09090b"/></linearGradient></defs>
          <ellipse cx="62" cy="92" rx="54" ry="12" fill="#09090b" stroke="#3f3f46" stroke-width="1.5"/>
          <path d="M 28 90 L 20 40 Q 52 24 94 31 L 96 90 Z" fill="url(#${gGib})" stroke="#18181b" stroke-width="2"/>
          <path d="M 22 41 Q 56 17 94 31 L 88 14 Q 52 6 28 24 Z" fill="#18181b" stroke="#52525b" stroke-width="1.4"/>
          <path d="M 48 33 C 48 11, 70 11, 70 33 L 65 29 L 59 35 L 53 29 Z" fill="#f4f4f5" stroke="#a1a1aa" stroke-width="0.9"/>
          <circle cx="55" cy="21" r="2" fill="#09090b"/><circle cx="63" cy="21" r="2" fill="#09090b"/>
          <ellipse cx="59" cy="26" rx="2.4" ry="1.6" fill="#09090b"/>
          <path d="M 26 74 L 96 74 L 96 84 L 26 84 Z" fill="#1e1b24" stroke="#3f3f46" stroke-width="1"/>
          <rect x="34" y="50" width="16" height="12" rx="1" fill="#27272a" stroke="#71717a" stroke-width="1" stroke-dasharray="2.5 2"/>
        </svg>`;
      }
    },
    {
      id: 'clayface-mud', name: 'Clayface Kil Formu', icon: '🫠', price: 150000,
      desc: 'Gotham yeraltından yükselen eriyen kil çerçevesi ve parlayan kehribar gözler.',
      accentHex: '#b45309', borderStyle: '3px solid #78350f', shadowStyle: '0 0 26px rgba(180,83,9,0.55)',
      renderOverlay: () => {
        const gClay = _nextSvgId('clayf');
        return `
        <svg viewBox="0 0 120 120" style="position:absolute; inset:-6px; width:calc(100% + 12px); height:calc(100% + 12px); pointer-events:none; z-index:25; filter:drop-shadow(0 4px 8px rgba(0,0,0,0.85));" preserveAspectRatio="none">
          <defs><linearGradient id="${gClay}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#b45309"/><stop offset="55%" stop-color="#78350f"/><stop offset="100%" stop-color="#451a03"/></linearGradient></defs>
          <path d="M0,0 L120,0 L120,18 Q106,40 95,18 Q84,48 72,20 Q56,42 44,16 Q26,38 14,18 L0,28 Z" fill="url(#${gClay})"/>
          <path d="M12,6 Q22,12 32,6 M66,8 Q78,15 88,7" stroke="rgba(253,186,116,0.35)" stroke-width="2" fill="none" stroke-linecap="round"/>
          <path d="M0,120 L120,120 L120,102 Q102,86 88,105 Q70,80 54,108 Q36,90 18,108 L0,96 Z" fill="#451a03"/>
        </svg>
        <div style="position:absolute; top:-7px; right:10px; display:flex; gap:5px; z-index:26; pointer-events:none;">
          <span style="width:10px;height:5px;border-radius:50%;background:#fde047;box-shadow:0 0 12px #f59e0b;transform:rotate(12deg);"></span>
          <span style="width:10px;height:5px;border-radius:50%;background:#fde047;box-shadow:0 0 12px #f59e0b;transform:rotate(-12deg);"></span>
        </div>`;
      }
    },
    {
      id: 'mace-windu', name: 'Mor Işın Kılıcı (Electrum)', icon: '⚔️', price: 150000,
      desc: 'Altın Electrum işlemeli Mace Windu kabzası ve titreyen mor plazma bıçağı.',
      accentHex: '#a855f7', borderStyle: '2px solid #a855f7', shadowStyle: '0 0 26px rgba(200,169,110,0.28)',
      renderOverlay: () => {
        const gMw = _nextSvgId('mwg');
        return `
        <svg viewBox="0 0 40 160" style="position:absolute; bottom:-14px; left:-4px; width:36px; height:142%; transform:rotate(18deg); transform-origin:bottom center; pointer-events:none; z-index:25; overflow:visible;">
          <defs><linearGradient id="${gMw}" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#475569"/><stop offset="50%" stop-color="#f8fafc"/><stop offset="100%" stop-color="#1e293b"/></linearGradient></defs>
          <rect x="17" y="4" width="6" height="114" rx="3" fill="#ffffff" style="filter:drop-shadow(0 0 10px #c084fc) drop-shadow(0 0 24px #9333ea);"/>
          <rect x="14" y="116" width="12" height="38" rx="2" fill="url(#${gMw})" stroke="#0f172a" stroke-width="1"/>
          <rect x="13" y="121" width="14" height="5" fill="#eab308"/>
          <rect x="14" y="132" width="12" height="12" fill="#18181b"/>
          <rect x="13" y="148" width="14" height="4" fill="#eab308"/>
        </svg>`;
      }
    },
    {
      id: 'sith-lord', name: 'Sith Işın Kılıcı (Vader)', icon: '🩸', price: 150000,
      desc: 'Karanlık tarafın siyah emitterli Sith kabzası ve öfkeli kızıl plazma bıçağı.',
      accentHex: '#ef4444', borderStyle: '2px solid #ef4444', shadowStyle: '0 0 26px rgba(239,68,68,0.5)',
      renderOverlay: () => `
        <svg viewBox="0 0 40 160" style="position:absolute; bottom:-14px; right:-4px; width:36px; height:142%; transform:rotate(-18deg); transform-origin:bottom center; pointer-events:none; z-index:25; overflow:visible;">
          <rect x="17" y="4" width="6" height="114" rx="3" fill="#ffffff" style="filter:drop-shadow(0 0 10px #ef4444) drop-shadow(0 0 24px #dc2626);"/>
          <path d="M 13 112 L 27 118 L 26 154 L 14 154 Z" fill="#18181b" stroke="#71717a" stroke-width="1.2"/>
          <rect x="13" y="124" width="14" height="4" fill="#dc2626"/>
          <rect x="14" y="134" width="12" height="14" fill="#27272a" stroke="#52525b" stroke-width="0.8"/>
        </svg>`
    },
    {
      id: 'ncr-ranger', name: 'NCR Veteran Ranger', icon: '🪖', price: 180000,
      desc: 'New Vegas ikonik zırhlı kask, parlayan kızıl optik vizörler ve maske filtreleri.',
      accentHex: '#dc2626', borderStyle: '2px solid #b91c1c', shadowStyle: '0 0 26px rgba(220,38,38,0.5)',
      renderOverlay: () => {
        const gNcr = _nextSvgId('ncrg');
        return `
        <svg viewBox="0 0 130 74" style="position:absolute; top:-38px; left:50%; transform:translateX(-50%); width:124px; pointer-events:none; z-index:26; filter:drop-shadow(0 8px 14px rgba(0,0,0,0.95));">
          <defs><linearGradient id="${gNcr}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#52525b"/><stop offset="55%" stop-color="#27272a"/><stop offset="100%" stop-color="#09090b"/></linearGradient></defs>
          <path d="M 18 56 C 18 14, 42 6, 65 6 C 88 6, 112 14, 112 56 L 100 66 L 30 66 Z" fill="url(#${gNcr})" stroke="#71717a" stroke-width="1.8"/>
          <rect x="57" y="14" width="16" height="9" rx="2" fill="#18181b" stroke="#a1a1aa" stroke-width="1"/>
          <circle cx="65" cy="18.5" r="2.6" fill="#fef08a"/>
          <path d="M 28 36 L 58 38 L 54 50 L 32 48 Z" fill="#ef4444" stroke="#fca5a5" stroke-width="1.2" style="filter:drop-shadow(0 0 10px #ef4444);"/>
          <path d="M 102 36 L 72 38 L 76 50 L 98 48 Z" fill="#ef4444" stroke="#fca5a5" stroke-width="1.2" style="filter:drop-shadow(0 0 10px #ef4444);"/>
          <circle cx="46" cy="60" r="7" fill="#18181b" stroke="#71717a" stroke-width="1.5"/>
          <circle cx="84" cy="60" r="7" fill="#18181b" stroke="#71717a" stroke-width="1.5"/>
        </svg>
        <div style="position:absolute; bottom:-13px; left:50%; transform:translateX(-50%); background:#451a03; border:1px solid #d97706; color:#fde68a; font-family:'JetBrains Mono',monospace; font-size:9px; font-weight:800; letter-spacing:0.16em; padding:1px 8px; z-index:26; white-space:nowrap;">NCR VETERAN</div>`;
      }
    },
    {
      id: 'steel-balls', name: 'Tek Çelik Top (Spin)', icon: '🟢', price: 200000,
      desc: 'Sağ alt köşede Altın Oran spiralleriyle dönen oymalı Çelik Top (Gyro Şapkası Part 7 Temasına özeldir).',
      accentHex: '#10b981', borderStyle: '2px solid #10b981', shadowStyle: '0 0 24px rgba(16,185,129,0.48)',
      renderOverlay: () => {
        const gSb = _nextSvgId('stbg');
        return `
        <svg viewBox="0 0 56 56" style="position:absolute; bottom:-15px; right:-15px; width:44px; height:44px; pointer-events:none; z-index:26; animation:steelBallSpin 1.8s linear infinite; filter:drop-shadow(0 0 14px rgba(16,185,129,0.9));">
          <defs><radialGradient id="${gSb}" cx="32%" cy="30%" r="70%"><stop offset="0%" stop-color="#a7f3d0"/><stop offset="48%" stop-color="#059669"/><stop offset="100%" stop-color="#022c22"/></radialGradient></defs>
          <circle cx="28" cy="28" r="24" fill="url(#${gSb})" stroke="#facc15" stroke-width="2.5"/>
          <circle cx="28" cy="28" r="14" fill="none" stroke="#fef08a" stroke-width="2" stroke-dasharray="6 4"/>
          <path d="M 10 28 Q 28 10 46 28 Q 28 46 10 28" fill="none" stroke="rgba(250,204,21,0.75)" stroke-width="1.6"/>
        </svg>`;
      }
    },
    /* --- 3 NEW CURATED STANDALONE PREMIUM FRAMES --- */
    {
      id: 'heisenberg-hat', name: 'Heisenberg Şapka & Gözlük', icon: '🕶️', price: 240000,
      desc: 'Sade siyah porkpie şapka ve koyu güneş gözlüğü (Mavi Kristal aura yalnızca Heisenberg Temasına özeldir).',
      accentHex: '#22c55e', borderStyle: '2px solid #16a34a', shadowStyle: '0 0 22px rgba(34,197,94,0.42)',
      renderOverlay: () => {
        const gHb = _nextSvgId('hbhg');
        return `
        <svg viewBox="0 0 140 86" style="position:absolute; top:-42px; left:50%; transform:translateX(-50%); width:130px; pointer-events:none; z-index:26; filter:drop-shadow(0 8px 12px rgba(0,0,0,0.92));">
          <defs><linearGradient id="${gHb}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3f3f46"/><stop offset="100%" stop-color="#09090b"/></linearGradient></defs>
          <ellipse cx="70" cy="48" rx="58" ry="11" fill="#09090b" stroke="#27272a" stroke-width="1"/>
          <path d="M 38 46 L 42 18 C 54 12, 86 12, 98 18 L 102 46 Z" fill="url(#${gHb})" stroke="#3f3f46" stroke-width="1"/>
          <path d="M 38 58 L 66 58 L 62 74 C 54 78, 42 74, 38 58 Z" fill="#09090b" stroke="#a1a1aa" stroke-width="1.8"/>
          <path d="M 102 58 L 74 58 L 78 74 C 86 78, 98 74, 102 58 Z" fill="#09090b" stroke="#a1a1aa" stroke-width="1.8"/>
          <line x1="65" y1="60" x2="75" y2="60" stroke="#a1a1aa" stroke-width="2"/>
          <line x1="44" y1="62" x2="54" y2="68" stroke="rgba(255,255,255,0.28)" stroke-width="1.6"/>
          <line x1="82" y1="62" x2="92" y2="68" stroke="rgba(255,255,255,0.28)" stroke-width="1.6"/>
        </svg>
        <div style="position:absolute; bottom:-12px; right:-10px; background:#14532d; border:1.5px solid #4ade80; color:#ffffff; font-family:'JetBrains Mono',monospace; font-size:10px; font-weight:800; padding:1px 6px; z-index:26;">Br</div>`;
      }
    },
    {
      id: 'tf2-spy-balaclava', name: 'TF2: Dead Ringer & Kelebek', icon: '🗡️', price: 260000,
      desc: 'Spy\'ın altın Dead Ringer cep saati ve köşeden parlayan çelik Balisong kelebek bıçağı!',
      accentHex: '#f59e0b', borderStyle: '2px solid #b8383b', shadowStyle: '0 0 26px rgba(245,158,11,0.45)',
      renderOverlay: () => {
        const gDr = _nextSvgId('drwg');
        return `
        <svg viewBox="0 0 70 70" style="position:absolute; bottom:-18px; right:-18px; width:54px; height:54px; pointer-events:none; z-index:26; filter:drop-shadow(0 6px 12px rgba(0,0,0,0.92));">
          <defs><linearGradient id="${gDr}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#eab308"/><stop offset="100%" stop-color="#78350f"/></linearGradient></defs>
          <circle cx="35" cy="9" r="5" fill="none" stroke="url(#${gDr})" stroke-width="2.6"/>
          <circle cx="35" cy="39" r="24" fill="url(#${gDr})" stroke="#451a03" stroke-width="2"/>
          <circle cx="35" cy="39" r="18" fill="#18181b" stroke="#facc15" stroke-width="1.4"/>
          <circle cx="35" cy="39" r="14" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="60 28"/>
          <line x1="35" y1="39" x2="35" y2="27" stroke="#fef08a" stroke-width="2" stroke-linecap="round"/>
          <line x1="35" y1="39" x2="44" y2="42" stroke="#ef4444" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
        <svg viewBox="0 0 70 70" style="position:absolute; top:-16px; left:-18px; width:52px; height:52px; transform:rotate(-28deg); pointer-events:none; z-index:26; filter:drop-shadow(0 6px 10px rgba(0,0,0,0.92));">
          <polygon points="35,4 42,36 28,36" fill="#e2e8f0" stroke="#334155" stroke-width="1.5"/>
          <rect x="24" y="36" width="8" height="28" rx="2" fill="#27272a" stroke="#94a3b8" stroke-width="1.2"/>
          <rect x="38" y="36" width="8" height="28" rx="2" fill="#b8383b" stroke="#94a3b8" stroke-width="1.2"/>
        </svg>
        <div style="position:absolute; bottom:-13px; left:36%; transform:translateX(-50%); background:#7f1d1d; border:1px solid #facc15; color:#fef08a; font-family:'Anton',sans-serif; font-size:10px; letter-spacing:0.16em; padding:1px 8px; z-index:26; white-space:nowrap;">GENTLEMEN.</div>`;
      }
    },
    {
      id: 'mf-doom-mask', name: 'MF DOOM: Metal Face Mask', icon: '🎭', price: 320000,
      desc: 'Fırçalanmış çelikten ikonik Gladyatör / MF DOOM demir maskesi ve yakut alın taşı! (Zümrüt pelerin MF DOOM Temasına özeldir).',
      accentHex: '#cbd5e1', borderStyle: '2px solid #94a3b8', shadowStyle: '0 0 28px rgba(203,213,225,0.45)',
      renderOverlay: () => {
        const gDm = _nextSvgId('doom');
        return `
        <svg viewBox="0 0 130 96" style="position:absolute; top:-42px; left:50%; transform:translateX(-50%); width:112px; pointer-events:none; z-index:26; filter:drop-shadow(0 10px 16px rgba(0,0,0,0.95));">
          <defs><linearGradient id="${gDm}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="48%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#334155"/></linearGradient></defs>
          <path d="M 28 24 C 46 8, 84 8, 102 24 L 106 56 L 90 88 L 76 74 L 74 52 L 56 52 L 54 74 L 40 88 L 24 56 Z" fill="url(#${gDm})" stroke="#1e293b" stroke-width="2"/>
          <path d="M 65 14 L 65 56" stroke="#f8fafc" stroke-width="2" opacity="0.7"/>
          <path d="M 34 40 L 58 44 L 54 50 L 36 47 Z" fill="#09090b"/>
          <path d="M 96 40 L 72 44 L 76 50 L 94 47 Z" fill="#09090b"/>
          <polygon points="65,20 71,28 65,36 59,28" fill="#dc2626" stroke="#fef08a" stroke-width="1.2" style="filter:drop-shadow(0 0 8px #ef4444);"/>
        </svg>
        <div style="position:absolute; bottom:-13px; left:50%; transform:translateX(-50%); background:#18181b; border:1px solid #cbd5e1; color:#f8fafc; font-family:'Bebas Neue',sans-serif; font-size:13px; letter-spacing:0.26em; padding:1px 10px; z-index:26; white-space:nowrap;">ALL CAPS</div>`;
      }
    },
    {
      id: 'hollow-knight-vessel', name: 'Hollow Knight: Shade Vessel', icon: '🪲', price: 210000,
      desc: 'Hallownest boşluğundan kıvrılan fildişi Vessel boynuzları ve parlayan ruh özü.',
      accentHex: '#e2e8f0', borderStyle: '2px solid #cbd5e1', shadowStyle: '0 0 26px rgba(226,232,240,0.45)',
      renderOverlay: () => {
        const gHk = _nextSvgId('hkvg');
        return `
        <svg viewBox="0 0 150 94" style="position:absolute; top:-50px; left:50%; transform:translateX(-50%); width:132px; pointer-events:none; z-index:26; filter:drop-shadow(0 6px 14px rgba(255,255,255,0.35));">
          <defs><linearGradient id="${gHk}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="65%" stop-color="#e2e8f0"/><stop offset="100%" stop-color="#94a3b8"/></linearGradient></defs>
          <!-- Sweeping Forked Ivory Vessel Horns -->
          <path d="M 46 82 C 26 56, 20 24, 34 6 C 36 22, 42 30, 50 38 C 46 24, 52 16, 60 12 C 56 30, 58 54, 66 78 Z" fill="url(#${gHk})" stroke="#334155" stroke-width="1.8"/>
          <path d="M 104 82 C 124 56, 130 24, 116 6 C 114 22, 108 30, 100 38 C 104 24, 98 16, 90 12 C 94 30, 92 54, 84 78 Z" fill="url(#${gHk})" stroke="#334155" stroke-width="1.8"/>
          <circle cx="75" cy="56" r="6" fill="#ffffff" opacity="0.7" style="filter:blur(2px);"/>
        </svg>
        <div style="position:absolute; bottom:-13px; left:50%; transform:translateX(-50%); background:#09090d; border:1px solid #cbd5e1; color:#f8fafc; font-family:'Cinzel',serif; font-size:9px; font-weight:700; letter-spacing:0.22em; padding:2px 10px; z-index:26; white-space:nowrap;">NO VOICE TO CRY</div>`;
      }
    },
    {
      id: 'doom-slayer-helmet', name: 'DOOM Slayer: Praetor Visor', icon: '🔥', price: 290000,
      desc: 'Cehennem ateşinden dövülmüş Praetor zırh kaskı, altın vizör ve Slayer Mührü.',
      accentHex: '#f97316', borderStyle: '2px solid #65a30d', shadowStyle: '0 0 28px rgba(249,115,22,0.55)',
      renderOverlay: () => {
        const gDs = _nextSvgId('dslg');
        const gVis = _nextSvgId('dsvs');
        return `
        <svg viewBox="0 0 150 86" style="position:absolute; top:-44px; left:50%; transform:translateX(-50%); width:136px; pointer-events:none; z-index:26; filter:drop-shadow(0 8px 16px rgba(234,88,12,0.55));">
          <defs>
            <linearGradient id="${gDs}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4d5d43"/><stop offset="55%" stop-color="#2c3626"/><stop offset="100%" stop-color="#141a12"/></linearGradient>
            <linearGradient id="${gVis}" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ea580c"/><stop offset="50%" stop-color="#fef08a"/><stop offset="100%" stop-color="#dc2626"/></linearGradient>
          </defs>
          <!-- Praetor Armored Helmet -->
          <path d="M 22 68 L 28 24 L 54 10 L 96 10 L 122 24 L 128 68 L 106 80 L 44 80 Z" fill="url(#${gDs})" stroke="#1c1917" stroke-width="2.2"/>
          <!-- Iconic Glowing Golden-Orange Visor -->
          <path d="M 32 38 L 118 38 L 110 58 L 84 54 L 75 60 L 66 54 L 40 58 Z" fill="url(#${gVis})" stroke="#451a03" stroke-width="1.8" style="filter:drop-shadow(0 0 10px #f97316);"/>
          <!-- Glowing Red Mark of the Slayer on Forehead -->
          <path d="M 75 14 L 75 34 M 67 20 L 83 20 M 69 29 L 75 23 L 81 29" stroke="#ef4444" stroke-width="2.4" fill="none"/>
        </svg>
        <div style="position:absolute; bottom:-13px; left:50%; transform:translateX(-50%); background:#450a0a; border:1.5px solid #f97316; color:#fef08a; font-family:'Black Ops One',sans-serif; font-size:10px; letter-spacing:0.18em; padding:1px 9px; z-index:26; white-space:nowrap;">RIP AND TEAR</div>`;
      }
    },
    {
      id: 'akira-pill-frame', name: 'Akira: Kaneda Kapsülü', icon: '💊', price: 260000,
      desc: 'Kaneda ceketinin ikonik kırmızı-mavi kapsül arması ve Neo-Tokyo neon yarış şeridi çerçevesi.',
      accentHex: '#ef4444', borderStyle: '2px solid #ef4444', shadowStyle: '0 0 26px rgba(239,68,68,0.55)',
      renderOverlay: () => `
        <svg viewBox="0 0 140 62" style="position:absolute; top:-34px; left:50%; transform:translateX(-50%) rotate(-12deg); width:118px; pointer-events:none; z-index:26; filter:drop-shadow(0 6px 14px rgba(239,68,68,0.7));">
          <rect x="26" y="14" width="44" height="32" rx="16" fill="#dc2626" stroke="#ffffff" stroke-width="2.4"/>
          <rect x="64" y="14" width="50" height="32" rx="16" fill="#0284c7" stroke="#ffffff" stroke-width="2.4"/>
          <rect x="54" y="14" width="26" height="32" fill="#dc2626"/>
          <line x1="70" y1="14" x2="70" y2="46" stroke="#ffffff" stroke-width="2.2"/>
          <ellipse cx="52" cy="23" rx="12" ry="3.5" fill="#ffffff" opacity="0.45"/>
        </svg>
        <div style="position:absolute; bottom:-13px; left:50%; transform:translateX(-50%); background:#7f1d1d; border:1.5px solid #38bdf8; color:#fef2f2; font-family:'Bebas Neue',sans-serif; font-size:12px; letter-spacing:0.24em; padding:1px 10px; z-index:26; white-space:nowrap;">NEO-TOKYO 2019</div>`
    },
    {
      id: 'sandevistan-optic-frame', name: 'Cyberpunk: Optik HUD Vizör', icon: '⚡', price: 280000,
      desc: 'Arasaka sarı-camgöbeği taktik Kiroshi optik hedefleyici çerçeve ve nöral telemetri göstergesi.',
      accentHex: '#facc15', borderStyle: '2px solid #facc15', shadowStyle: '0 0 26px rgba(250,204,21,0.55)',
      renderOverlay: () => `
        <svg viewBox="0 0 156 156" style="position:absolute; inset:-12px; width:calc(100% + 24px); height:calc(100% + 24px); pointer-events:none; z-index:26; filter:drop-shadow(0 0 10px rgba(56,189,248,0.75));">
          <path d="M 8 36 L 8 8 L 36 8 M 120 8 L 148 8 L 148 36 M 148 120 L 148 148 L 120 148 M 36 148 L 8 148 L 8 120" fill="none" stroke="#38bdf8" stroke-width="3.2"/>
          <circle cx="136" cy="22" r="5" fill="#ef4444"/><line x1="18" y1="22" x2="48" y2="22" stroke="#facc15" stroke-width="2.5"/>
          <line x1="108" y1="134" x2="138" y2="134" stroke="#facc15" stroke-width="2.5"/>
        </svg>
        <div style="position:absolute; bottom:-13px; left:50%; transform:translateX(-50%); background:#09090d; border:1.5px solid #facc15; color:#38bdf8; font-family:'JetBrains Mono',monospace; font-size:8.5px; font-weight:800; letter-spacing:0.18em; padding:2px 9px; z-index:26; white-space:nowrap;">KIROSHI MK.3</div>`
    },
    {
      id: 'hotline-richard-frame', name: 'Hotline Miami: Richard Maskesi', icon: '🐔', price: 240000,
      desc: '80\'ler VHS çizgili ikonik Richard horoz silüeti, neon pembe-camgöbeği glow ve 1989 etiketi.',
      accentHex: '#ec4899', borderStyle: '2px solid #ec4899', shadowStyle: '0 0 28px rgba(236,72,153,0.6)',
      renderOverlay: () => `
        <svg viewBox="0 0 130 92" style="position:absolute; top:-44px; left:50%; transform:translateX(-50%); width:112px; pointer-events:none; z-index:26; filter:drop-shadow(0 0 14px rgba(236,72,153,0.85));">
          <!-- Rooster Comb (Neon Red/Pink) -->
          <path d="M 46 28 C 44 8, 56 6, 62 18 C 66 4, 80 6, 80 20 C 88 10, 96 18, 90 32 Z" fill="#f43f5e" stroke="#fef08a" stroke-width="1.6"/>
          <!-- White Richard Mask Head -->
          <path d="M 38 30 C 48 22, 82 22, 92 30 L 96 66 L 65 84 L 34 66 Z" fill="#f8fafc" stroke="#22d3ee" stroke-width="2.2"/>
          <!-- Pitch Black Hollow Eyes -->
          <ellipse cx="52" cy="48" rx="6" ry="7" fill="#090314"/><ellipse cx="78" cy="48" rx="6" ry="7" fill="#090314"/>
          <!-- Sharp Yellow Beak -->
          <polygon points="65,52 76,62 65,74 54,62" fill="#facc15" stroke="#b45309" stroke-width="1.5"/>
        </svg>
        <div style="position:absolute; bottom:-13px; left:50%; transform:translateX(-50%); background:#090314; border:1.5px solid #22d3ee; color:#f472b6; font-family:'Bebas Neue',sans-serif; font-size:12px; letter-spacing:0.22em; padding:1px 10px; z-index:26; white-space:nowrap;">1989 // RICHARD</div>`
    },
    {
      id: 'bloodborne-hunter-frame', name: 'Yharnam Avcı Şapkası', icon: '🩸', price: 230000,
      desc: 'Gotik üç köşeli Yharnam Avcı şapkası ve alında parlayan kızıl Hunter\'s Mark mührü.',
      accentHex: '#f43f5e', borderStyle: '2px solid #be123c', shadowStyle: '0 0 26px rgba(225,29,72,0.55)',
      renderOverlay: () => `
        <svg viewBox="0 0 156 86" style="position:absolute; top:-44px; left:50%; transform:translateX(-50%); width:142px; pointer-events:none; z-index:26; filter:drop-shadow(0 8px 14px rgba(190,18,60,0.8));">
          <path d="M 10 66 Q 44 18 78 10 Q 112 18 146 66 Q 110 54 78 64 Q 46 54 10 66 Z" fill="#181216" stroke="#be123c" stroke-width="2.2"/>
          <path d="M 78 20 L 78 56 M 67 30 L 78 20 L 89 30" stroke="#f43f5e" stroke-width="2.6" fill="none"/>
        </svg>
        <div style="position:absolute; bottom:-13px; left:50%; transform:translateX(-50%); background:#19040a; border:1.5px solid #f43f5e; color:#ffe4e6; font-family:'Cinzel',serif; font-size:9px; font-weight:900; letter-spacing:0.2em; padding:2px 10px; z-index:26; white-space:nowrap;">HUNTER'S MARK</div>`
    },
    {
      id: 'pyramid-head-frame', name: 'Silent Hill: Piramit Miğfer', icon: '🔺', price: 270000,
      desc: 'Paslı çelikten dev Pyramid Head başlığı ve sisli Otherworld etiketi.',
      accentHex: '#ea580c', borderStyle: '2px solid #9a3412', shadowStyle: '0 0 26px rgba(234,88,12,0.48)',
      renderOverlay: () => {
        const gPy = _nextSvgId('pyhf');
        return `
        <svg viewBox="0 0 150 96" style="position:absolute; top:-52px; left:50%; transform:translateX(-50%); width:136px; pointer-events:none; z-index:26; filter:drop-shadow(0 8px 14px rgba(0,0,0,0.95));">
          <defs><linearGradient id="${gPy}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#9a3412"/><stop offset="50%" stop-color="#57534e"/><stop offset="100%" stop-color="#1c1917"/></linearGradient></defs>
          <polygon points="75,6 138,84 12,84" fill="url(#${gPy})" stroke="#292524" stroke-width="2.4"/>
          <line x1="75" y1="6" x2="75" y2="84" stroke="#f97316" stroke-width="1.6" opacity="0.6"/>
          <line x1="40" y1="54" x2="110" y2="54" stroke="#1c1917" stroke-width="2.5"/>
        </svg>
        <div style="position:absolute; bottom:-13px; left:50%; transform:translateX(-50%); background:#1c1917; border:1.5px solid #c2410c; color:#fdba74; font-family:'JetBrains Mono',monospace; font-size:8.5px; font-weight:800; letter-spacing:0.16em; padding:2px 9px; z-index:26; white-space:nowrap;">SILENT HILL</div>`;
      }
    },
    {
      id: 'dio-stone-mask-frame', name: 'JoJo: Taş Maske (Stone Mask)', icon: '🗿', price: 295000,
      desc: 'İnsanlığı terk ettiren antik taş maske, parlayan kızıl gözler ve WRYYYY! bandı.',
      accentHex: '#c084fc', borderStyle: '2px solid #a855f7', shadowStyle: '0 0 28px rgba(200,169,110,0.32)',
      renderOverlay: () => {
        const gSm = _nextSvgId('stmf');
        return `
        <svg viewBox="0 0 130 94" style="position:absolute; top:-44px; left:50%; transform:translateX(-50%); width:114px; pointer-events:none; z-index:26; filter:drop-shadow(0 8px 16px rgba(200,169,110,0.28));">
          <defs><linearGradient id="${gSm}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#cbd5e1"/><stop offset="55%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></linearGradient></defs>
          <path d="M 32 18 Q 65 4 98 18 L 102 62 L 65 88 L 28 62 Z" fill="url(#${gSm})" stroke="#0f172a" stroke-width="2"/>
          <path d="M 42 40 L 58 44 L 46 50 Z M 88 40 L 72 44 L 84 50 Z" fill="#ef4444" style="filter:drop-shadow(0 0 8px #ef4444);"/>
          <path d="M 52 68 L 57 76 L 62 68 M 68 68 L 73 76 L 78 68" stroke="#f8fafc" stroke-width="2" fill="none"/>
        </svg>
        <div style="position:absolute; bottom:-13px; left:50%; transform:translateX(-50%); background:#3b0764; border:1.5px solid #e879f9; color:#f5d0fe; font-family:'Bebas Neue',sans-serif; font-size:13px; letter-spacing:0.24em; padding:1px 10px; z-index:26; white-space:nowrap;">WRYYYYY!!</div>`;
      }
    },
    {
      id: 'eva-unit01-frame', name: 'Evangelion: Unit-01 Berserk', icon: '🤖', price: 310000,
      desc: 'Mor-neon yeşil EVA-01 zırh boynuzu, parlayan sarı gözler ve SYNC 400% etiketi.',
      accentHex: '#a855f7', borderStyle: '2px solid #4ade80', shadowStyle: '0 0 28px rgba(200,169,110,0.32)',
      renderOverlay: () => `
        <svg viewBox="0 0 150 96" style="position:absolute; top:-50px; left:50%; transform:translateX(-50%); width:136px; pointer-events:none; z-index:26; filter:drop-shadow(0 0 14px rgba(200,169,110,0.32));">
          <!-- Iconic EVA-01 Central Horn -->
          <polygon points="75,4 82,48 68,48" fill="#7e22ce" stroke="#4ade80" stroke-width="1.8"/>
          <!-- Purple Armored Helmet + Neon Green Vents -->
          <path d="M 28 74 L 36 32 L 75 24 L 114 32 L 122 74 L 96 84 L 54 84 Z" fill="#581c87" stroke="#c084fc" stroke-width="2"/>
          <polygon points="44,54 66,58 52,64" fill="#fef08a" style="filter:drop-shadow(0 0 8px #facc15);"/>
          <polygon points="106,54 84,58 98,64" fill="#fef08a" style="filter:drop-shadow(0 0 8px #facc15);"/>
          <rect x="46" y="72" width="58" height="6" rx="2" fill="#4ade80"/>
        </svg>
        <div style="position:absolute; bottom:-13px; left:50%; transform:translateX(-50%); background:#3b0764; border:1.5px solid #4ade80; color:#bbf7d0; font-family:'JetBrains Mono',monospace; font-size:9px; font-weight:900; letter-spacing:0.2em; padding:2px 10px; z-index:26; white-space:nowrap;">EVA-01 // 400%</div>`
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
    { id: 'frame-ach-30', name: 'Defne & Ametist Kupa Tacı', icon: '🏆', price: null, milestoneReq: 30, exclusiveMilestoneLabel: '🏆 30 BAŞARIM ÖDÜLÜ', desc: 'Satın alınamaz! 30 başarım eşiğine ulaşanlara özel altın kupa ve ametist defne çelengi.', accentHex: '#e879f9', borderStyle: '2px solid #e879f9', shadowStyle: '0 0 28px rgba(232,121,249,0.6)', renderOverlay: () => _renderMilestoneFrameSvg('laurel30') },
    { id: 'frame-ach-82', name: 'Obsidyen Hükümdar (%100)', icon: '👑', price: null, milestoneReq: 82, exclusiveMilestoneLabel: '82/82 %100 TAMAMLAMA', desc: 'Satın alınamaz! Tüm 82 başarımı (gizliler dahil) tamamlayan ölümsüz efsanelere özel obsidyen-altın hükümdar tacı.', accentHex: '#d4b06a', borderStyle: '2px solid #d4b06a', shadowStyle: '0 0 34px rgba(212,176,106,0.72)', renderOverlay: () => _renderMilestoneFrameSvg('sovereign82') }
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
      milestoneReq: 25, exclusiveMilestoneLabel: '🏆 25 BAŞARIM ÖDÜLÜ',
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

const _T1280 = 'https://image.tmdb.org/t/p/w1280';

// Subtle atmospheric texture backdrops layered UNDERNEATH every theme's rich Canvas particle/shader engine
const KF_THEME_ART_MAP = {
  'courier-6':             { img: 'assets/art/theme-courier-6.jpg',       opacity: 0.46, filter: 'contrast(1.08) saturate(0.95)' },
  'fringe-observer':       { img: 'assets/art/theme-fringe-observer.jpg', opacity: 0.44, filter: 'contrast(1.08) saturate(0.84)' },
  'got-winter':            { img: 'assets/art/theme-got-winter.jpg',      opacity: 0.46, filter: 'contrast(1.06) saturate(0.88)' },
  'butcher-locker':        { img: 'assets/art/theme-butcher-locker.jpg',  opacity: 0.46, filter: 'contrast(1.12) saturate(0.95)' },
  'gyro-sbr':              { img: 'assets/art/theme-gyro-sbr.jpg',        opacity: 0.44, filter: 'contrast(1.06) saturate(0.96)' },
  'gotham-noir':           { img: 'assets/art/theme-gotham-noir.jpg',     opacity: 0.46, filter: 'contrast(1.12) saturate(0.75)' },
  'tf2-mannco':            { img: 'assets/art/theme-tf2-mannco.jpg',      opacity: 0.44, filter: 'contrast(1.08) saturate(0.92)' },
  'breaking-bad-lab':      { img: _T1280 + '/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg', opacity: 0.24, filter: 'contrast(1.18) saturate(0.72) hue-rotate(-14deg) brightness(0.65)' },
  'blade-runner-2049':     { img: _T1280 + '/gNdLJU9TxrpGx4dkZidjys3fyy0.jpg', opacity: 0.28, filter: 'contrast(1.16) saturate(1.1) brightness(0.68)' },
  'cyberpunk-edgerunners': { img: _T1280 + '/bknKZO7DWVYKeByuJMnGI46PFZg.jpg', opacity: 0.25, filter: 'contrast(1.2) saturate(1.15) brightness(0.64)' },
  'mf-doom-villain':       { img: _T1280 + '/8r9RoGfwGmn1pn0G3sbvHHemSWF.jpg', opacity: 0.22, filter: 'contrast(1.25) saturate(0.25) brightness(0.62)' },
  'akira-neo-tokyo':       { img: _T1280 + '/fK40VGYIm7hmKrLJ26fgPQU0qRG.jpg', opacity: 0.26, filter: 'contrast(1.18) saturate(1.05) brightness(0.64)' },
  'berserk-eclipse':       { img: _T1280 + '/mrVUkTJHY8MeZRvBDxxmnAhRcxa.jpg', opacity: 0.28, filter: 'contrast(1.24) saturate(1.12) brightness(0.62)' },
  'hotline-miami':         { img: _T1280 + '/1MH5dmUWHlIPvrlHdjoF7sYA2RC.jpg', opacity: 0.26, filter: 'contrast(1.2) saturate(1.22) brightness(0.66)' },
  'drive-scorpion':        { img: _T1280 + '/hoyAALgfmjMEK7O1wZ4r8wT91RP.jpg', opacity: 0.28, filter: 'contrast(1.18) saturate(1.1) brightness(0.66)' },
  'black-lodge':           { img: _T1280 + '/j5w04XEuFv85N3RIovXBJIHxjSb.jpg', opacity: 0.24, filter: 'contrast(1.24) saturate(0.88) sepia(0.22) hue-rotate(-22deg) brightness(0.60)' },
  'bloodborne-yharnam':    { img: _T1280 + '/2gAStVyyv9C3BSEKhP0a1aM3Qy9.jpg', opacity: 0.28, filter: 'contrast(1.24) saturate(0.68) sepia(0.18) hue-rotate(-26deg) brightness(0.62)' },
  'silent-hill-fog':       { img: _T1280 + '/xQKUQC0e32rkbeiwz4UARJMx2Di.jpg', opacity: 0.28, filter: 'contrast(1.14) saturate(0.42) sepia(0.28) brightness(0.62)' },
  'matrix-zion':           { img: _T1280 + '/tlm8UkiQsitc8rSuIAscQDCnP8d.jpg', opacity: 0.22, filter: 'contrast(1.2) saturate(0.85) hue-rotate(42deg) brightness(0.58)' },
  'spider-verse':          { img: _T1280 + '/kVd3a9YeLGkoeR50jGEXM6EqseS.jpg', opacity: 0.24, filter: 'contrast(1.18) saturate(1.15) brightness(0.64)' },
  'cap-sw-theme':          { img: _T1280 + '/k9pshruhCpJAdH9RaGJO6jaWQ4X.jpg', opacity: 0.26, filter: 'contrast(1.18) saturate(0.92) brightness(0.64)' },
  'cap-fo-theme':          { img: _T1280 + '/coaPCIqQBPUZsOnJcWZxhaORcDT.jpg', opacity: 0.26, filter: 'contrast(1.16) saturate(0.9) brightness(0.66)' },
  'cap-rap-theme':         { img: _T1280 + '/jNG7pl0DkN1nzxnbZj4MCGf2VEG.jpg', opacity: 0.24, filter: 'contrast(1.2) saturate(0.62) sepia(0.25) brightness(0.62)' },
  'cap-lotr-theme':        { img: _T1280 + '/ctiw6FZK4N36LmkjSklWEbuvlq9.jpg', opacity: 0.28, filter: 'contrast(1.2) saturate(1.04) brightness(0.64)' },
  'cap-got-theme':         { img: _T1280 + '/zZqpAXxVSBtxV9qPBcscfXBcL2w.jpg', opacity: 0.26, filter: 'contrast(1.16) saturate(0.85) brightness(0.64)' },
  'cap-mafia-theme':       { img: _T1280 + '/tSPT36ZKlP2WVHJLM4cQPLSzv3b.jpg', opacity: 0.28, filter: 'contrast(1.2) saturate(0.62) sepia(0.28) brightness(0.62)' },
  'cap-jojo-theme':        { img: _T1280 + '/l2gc2dPRUPe3bAfYCRTjc6uAMmB.jpg', opacity: 0.24, filter: 'contrast(1.18) saturate(1.1) brightness(0.64)' },
  'cap-lejyon-theme':      { img: _T1280 + '/hND7xAaxxBgaIspp9iMsaEXOSTz.jpg', opacity: 0.26, filter: 'contrast(1.18) saturate(0.85) sepia(0.22) brightness(0.64)' },
  'cap-dune-theme':        { img: _T1280 + '/24Ov8wnusgnzXwjV1eDm0Lzo5da.jpg', opacity: 0.30, filter: 'contrast(1.16) saturate(1.04) brightness(0.68)' },
  'cap-samurai-theme':     { img: _T1280 + '/bwSmgmd90hCWwqOKQYTEraeOZhJ.jpg', opacity: 0.26, filter: 'contrast(1.2) saturate(0.7) brightness(0.64)' },
  'cap-cosmic-theme':      { img: _T1280 + '/8sNiAPPYU14PUepFNeSNGUTiHW.jpg', opacity: 0.30, filter: 'contrast(1.2) saturate(0.92) brightness(0.68)' },
  'cap-mgs-theme':         { img: _T1280 + '/49fzLedFVKgGgFChLMuulDJBY1c.jpg', opacity: 0.24, filter: 'contrast(1.2) saturate(0.65) hue-rotate(115deg) brightness(0.60)' },
  'theme-ach-platinum':    { img: _T1280 + '/w5IDXtifKntw0ajv2co7jFlTQDM.jpg', opacity: 0.26, filter: 'contrast(1.18) saturate(0.82) brightness(0.68)' },
  'top1-king-theme':       { img: _T1280 + '/jnwRlthXIgJB75Mt9GEl93Dczki.jpg', opacity: 0.26, filter: 'contrast(1.24) saturate(0.92) hue-rotate(-8deg) brightness(0.62)' },
  'top2-honorable-theme':  { img: _T1280 + '/qpin8cASXEVtwhzNsprHYFiOAGk.jpg', opacity: 0.26, filter: 'contrast(1.18) saturate(1.04) brightness(0.66)' },
  'top3-prince-theme':     { img: _T1280 + '/fGuhbAlDpvmNuC0vkz1vsIzYwsq.jpg', opacity: 0.26, filter: 'contrast(1.24) saturate(0.82) brightness(0.62)' }
};

window.getThemeArt = function(themeId) { return KF_THEME_ART_MAP[themeId] || null; };
window.getThemeArtUrl = function(themeId) { return KF_THEME_ART_MAP[themeId] ? KF_THEME_ART_MAP[themeId].img : ''; };

const KF_ENTRANCE_ART_MAP = {
  'kan-yagmuru': _T1280 + '/iffzIhuLAO38Po6sh1s6ZEVwlNL.jpg',
  'clayface-morph': _T1280 + '/rvtdN5XkWAfGX6xDuPL6yYS2seK.jpg',
  'tf2-ubercharge': 'assets/art/theme-tf2-mannco.jpg',
  'void-domain': _T1280 + '/qpin8cASXEVtwhzNsprHYFiOAGk.jpg',
  'breaking-bad-ent': _T1280 + '/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg',
  'nuke-drop': _T1280 + '/coaPCIqQBPUZsOnJcWZxhaORcDT.jpg',
  'blade-runner-ent': _T1280 + '/gNdLJU9TxrpGx4dkZidjys3fyy0.jpg',
  'sandevistan-ent': _T1280 + '/bknKZO7DWVYKeByuJMnGI46PFZg.jpg',
  'tusk-act4': 'assets/art/theme-gyro-sbr.jpg',
  'akira-slide-ent': _T1280 + '/fK40VGYIm7hmKrLJ26fgPQU0qRG.jpg',
  'mf-doom-ent': _T1280 + '/8r9RoGfwGmn1pn0G3sbvHHemSWF.jpg',
  'wonder-of-u': _T1280 + '/l2gc2dPRUPe3bAfYCRTjc6uAMmB.jpg',
  'berserk-eclipse-ent': _T1280 + '/mrVUkTJHY8MeZRvBDxxmnAhRcxa.jpg',
  'hotline-miami-ent': _T1280 + '/1MH5dmUWHlIPvrlHdjoF7sYA2RC.jpg',
  'evangelion-ent': _T1280 + '/AfyuI3glMCBDFmNPj9PY6DwbgGp.jpg',
  'bloodborne-ent': _T1280 + '/2gAStVyyv9C3BSEKhP0a1aM3Qy9.jpg',
  'dio-zawarudo-ent': _T1280 + '/l2gc2dPRUPe3bAfYCRTjc6uAMmB.jpg',
  'spiderverse-ent': _T1280 + '/kVd3a9YeLGkoeR50jGEXM6EqseS.jpg',
  'silent-hill-ent': _T1280 + '/xQKUQC0e32rkbeiwz4UARJMx2Di.jpg',
  'cap-sw-entrance': _T1280 + '/k9pshruhCpJAdH9RaGJO6jaWQ4X.jpg',
  'cap-fo-entrance': _T1280 + '/coaPCIqQBPUZsOnJcWZxhaORcDT.jpg',
  'cap-rap-entrance': _T1280 + '/jNG7pl0DkN1nzxnbZj4MCGf2VEG.jpg',
  'cap-lotr-entrance': _T1280 + '/ctiw6FZK4N36LmkjSklWEbuvlq9.jpg',
  'cap-got-entrance': _T1280 + '/zZqpAXxVSBtxV9qPBcscfXBcL2w.jpg',
  'cap-mafia-entrance': _T1280 + '/tSPT36ZKlP2WVHJLM4cQPLSzv3b.jpg',
  'cap-jojo-entrance': _T1280 + '/l2gc2dPRUPe3bAfYCRTjc6uAMmB.jpg',
  'cap-lejyon-entrance': _T1280 + '/hND7xAaxxBgaIspp9iMsaEXOSTz.jpg',
  'cap-dune-entrance': _T1280 + '/24Ov8wnusgnzXwjV1eDm0Lzo5da.jpg',
  'cap-samurai-entrance': _T1280 + '/bwSmgmd90hCWwqOKQYTEraeOZhJ.jpg',
  'cap-cosmic-entrance': _T1280 + '/8sNiAPPYU14PUepFNeSNGUTiHW.jpg',
  'cap-mgs-entrance': _T1280 + '/49fzLedFVKgGgFChLMuulDJBY1c.jpg',
  'ent-ach-platinum': _T1280 + '/w5IDXtifKntw0ajv2co7jFlTQDM.jpg',
  'top1-king-ent': _T1280 + '/jnwRlthXIgJB75Mt9GEl93Dczki.jpg',
  'top2-honorable-ent': _T1280 + '/qpin8cASXEVtwhzNsprHYFiOAGk.jpg',
  'top3-prince-ent': _T1280 + '/fGuhbAlDpvmNuC0vkz1vsIzYwsq.jpg',
  'matrix': _T1280 + '/tlm8UkiQsitc8rSuIAscQDCnP8d.jpg',
  'batman': _T1280 + '/rvtdN5XkWAfGX6xDuPL6yYS2seK.jpg'
};
window.getEntranceArtUrl = function(entranceId) { return KF_ENTRANCE_ART_MAP[entranceId] || ''; };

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
    const art = window.getThemeArt(themeId);
    if (art && art.img) {
      overlay.style.setProperty('--kf-theme-bg-img', `url("${art.img}")`);
      overlay.style.setProperty('--kf-theme-bg-filter', art.filter || 'contrast(1.1) saturate(0.9)');
      overlay.style.setProperty('--kf-theme-bg-opacity', String(art.opacity || 0.28));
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

function playEntranceShow(entranceId, rawUserName) {
  const overlay = document.getElementById('custom-entrance-overlay');
  if (!overlay) return;
  if (_entranceAnimFrame) cancelAnimationFrame(_entranceAnimFrame);
  if (_entranceTimeout) clearTimeout(_entranceTimeout);
  if (_entranceGsapTl) { try { _entranceGsapTl.kill(); } catch (e) {} _entranceGsapTl = null; }

  const displayName = escapeHtml(String(rawUserName || getCurrentUser() || 'LEJYONER').toUpperCase());
  overlay.innerHTML = '';
  overlay.classList.remove('hidden');
  overlay.style.opacity = '1';

  const entBgUrl = window.getEntranceArtUrl(entranceId);
  if (entBgUrl) {
    const bgLayer = document.createElement('img');
    bgLayer.src = entBgUrl;
    bgLayer.alt = '';
    bgLayer.onerror = () => { bgLayer.style.display = 'none'; };
    bgLayer.className = 'kf-ent-hybrid-bg';
    overlay.appendChild(bgLayer);
    const scrim = document.createElement('div');
    scrim.className = 'kf-ent-hybrid-scrim';
    overlay.appendChild(scrim);
  }
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:2;';
  overlay.appendChild(canvas);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth, h = window.innerHeight;
  canvas.width = w * dpr; canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  let duration = 4800;

  if (entranceId === 'tf2-ubercharge') {
    // 100% AUTHENTIC VALVE TEAM FORTRESS 2: Authentic 4-Wedge TF2 Emblem + Celluloid Film Projector + Medi-Gun 0->100% Charge + "MEET THE [NAME]" Slam!
    duration = 5200;
    overlay.style.background = 'radial-gradient(circle at center, #2d1a11 0%, #140c08 78%)';
    const startTs = performance.now();
    let rot = 0;
    const sparks = Array.from({ length: 48 }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2.5,
      vy: -(0.8 + Math.random() * 1.8), vx: (Math.random() - 0.5) * 1.1, a: 0.25 + Math.random() * 0.55
    }));

    const draw = () => {
      const elapsed = (performance.now() - startTs) / 1000;
      const charge = Math.min(100, Math.floor((elapsed / 0.92) * 100));
      ctx.fillStyle = 'rgba(20, 12, 8, 0.28)';
      ctx.fillRect(0, 0, w, h);
      rot += 0.009;

      // Subtle 1960s Mann Co. blueprint lines & vintage celluloid vertical scratches
      ctx.strokeStyle = 'rgba(232, 216, 185, 0.04)';
      ctx.lineWidth = 1;
      if (Math.random() < 0.28) {
        const sx = Math.random() * w;
        ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx + (Math.random() - 0.5) * 3, h); ctx.stroke();
      }

      // Authentic Rotating Valve 4-Wedge TF2 Logo Watermark
      drawTf2EmblemCanvas(ctx, w / 2, h / 2, Math.min(w, h) * 0.42, rot, 'rgba(207, 106, 50, 0.14)');

      // Act 1: Crackling RED Medi-Gun Beam charging from left to center
      if (elapsed < 1.05) {
        const reach = w * Math.min(1, elapsed / 0.85);
        for (let b = 0; b < 3; b++) {
          ctx.strokeStyle = b === 0 ? 'rgba(254, 240, 138, 0.85)' : 'rgba(220, 38, 38, 0.72)';
          ctx.lineWidth = b === 0 ? 2.5 : 6;
          ctx.beginPath();
          ctx.moveTo(0, h * 0.54);
          for (let x = 0; x < reach; x += 32) {
            ctx.lineTo(x, h * 0.5 + (Math.random() - 0.5) * (b === 0 ? 18 : 34));
          }
          ctx.stroke();
        }
      }

      // Rising industrial embers
      for (const s of sparks) {
        s.y += s.vy; s.x += s.vx;
        if (s.y < -10) { s.y = h + 10; s.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(249, 115, 22, ${s.a})`; ctx.fill();
      }

      const pctEl = document.getElementById('tf2-uber-pct');
      const barEl = document.getElementById('tf2-uber-bar');
      if (pctEl) pctEl.textContent = `${charge}%`;
      if (barEl) barEl.style.width = `${charge}%`;

      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();

    const ui = document.createElement('div');
    ui.className = 'relative z-10 w-full h-full flex flex-col items-center justify-center px-4 md:px-8 select-none';
    ui.innerHTML = `
      <!-- Top & Bottom Vintage 1960s Spy-Film Sprocket Strips -->
      <div class="tf2-bar-top absolute top-0 left-0 right-0 h-8 bg-[#b8383b] border-b-4 border-[#1c120d] ent-film-sprockets"></div>
      <div class="tf2-bar-bot absolute bottom-0 left-0 right-0 h-8 bg-[#b8383b] border-t-4 border-[#1c120d] ent-film-sprockets"></div>

      <!-- Iconic Valve "MEET THE" Cream/Crimson Film Slate -->
      <div class="tf2-card w-full max-w-4xl border-[6px] border-[#1c120d] bg-[#e6d5b8] text-[#1c120d] shadow-[0_36px_110px_rgba(0,0,0,0.98)] relative overflow-hidden">
        <!-- Diagonal RED Caution Stripe Header -->
        <div class="h-3 w-full" style="background:repeating-linear-gradient(-45deg,#b8383b 0px,#b8383b 14px,#1c120d 14px,#1c120d 28px);"></div>

        <div class="relative py-8 md:py-10 px-6 md:px-14 text-center">
          <!-- Subtle Vintage Paper Vignette -->
          <div class="absolute inset-0 pointer-events-none" style="background:radial-gradient(circle at center, transparent 48%, rgba(74,46,24,0.22) 100%);"></div>

          <!-- CRITICAL HIT Stamp -->
          <div class="tf2-crit hidden sm:block absolute top-5 right-6 rotate-[9deg] bg-[#1c120d] text-[#facc15] border-2 border-[#b8383b] px-3 py-1 ent-font-tf2 text-sm tracking-[0.18em] shadow-lg">
            ★ CRITICAL HIT!!
          </div>
          <!-- Mann Co. Serial Stamp -->
          <div class="hidden sm:block absolute top-5 left-6 -rotate-[4deg] border-2 border-[#3a281d]/50 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#3a281d] tracking-widest">
            MANN CO. // REEL #09
          </div>

          <!-- AUTHENTIC VALVE TEAM FORTRESS 2 LOGO + RED HEADER -->
          <div class="tf2-emblem flex items-center justify-center gap-4 mb-3 relative z-10">
            ${renderTf2LogoSvg('w-14 h-14 md:w-16 md:h-16 drop-shadow-[0_4px_0_rgba(28,18,13,0.4)]', 'orange')}
            <div class="text-left">
              <p class="font-mono text-[10px] md:text-xs font-extrabold tracking-[0.34em] text-[#5c3d28] uppercase leading-none">VALVE / RELIABLE EXCAVATION DEMOLITION</p>
              <span class="ent-font-tf2 text-2xl md:text-4xl tracking-[0.12em] text-[#b8383b] leading-none">TEAM FORTRESS 2</span>
            </div>
          </div>

          <div class="w-48 h-[3px] bg-[#1c120d]/25 mx-auto my-2"></div>

          <p class="tf2-meet ent-font-tf2 text-4xl md:text-6xl tracking-[0.18em] text-[#2c1e16] leading-none">MEET THE</p>
          <h1 class="tf2-name ent-font-tf2 text-6xl sm:text-7xl md:text-9xl text-[#b8383b] tracking-[0.08em] leading-[0.95] mt-1 relative z-10" style="text-shadow:5px 5px 0 #1c120d, -1px -1px 0 #fff7ed;">${displayName}</h1>

          <!-- Authentic TF2 Bottom HUD ÜberCharge Gauge -->
          <div class="mt-6 max-w-md mx-auto bg-[#261c17] border-[3px] border-[#1c120d] p-2.5 rounded-sm shadow-inner relative z-10">
            <div class="flex justify-between items-center text-[11px] font-mono font-bold text-[#e6d5b8] mb-1.5 tracking-widest">
              <span class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-[#ef4444] animate-ping"></span>ÜBERCHARGE</span>
              <span id="tf2-uber-pct" class="text-[#facc15] font-extrabold">100%</span>
            </div>
            <div class="h-3.5 bg-[#0f0a08] rounded-sm overflow-hidden border border-[#5c3d28]/50">
              <div id="tf2-uber-bar" class="h-full bg-gradient-to-r from-[#b91c1c] via-[#f97316] to-[#fef08a] transition-none" style="width:100%;"></div>
            </div>
          </div>
        </div>

        <div class="h-3 w-full" style="background:repeating-linear-gradient(-45deg,#b8383b 0px,#b8383b 14px,#1c120d 14px,#1c120d 28px);"></div>
      </div>
    `;
    overlay.appendChild(ui);

    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .from(ui.querySelector('.tf2-bar-top'), { y: -40, duration: 0.45, ease: 'power3.out' }, 0)
        .from(ui.querySelector('.tf2-bar-bot'), { y: 40, duration: 0.45, ease: 'power3.out' }, 0)
        .from(ui.querySelector('.tf2-card'), { scale: 1.48, opacity: 0, rotation: -3, duration: 0.42, ease: 'expo.out' }, 0.88)
        .from(ui.querySelector('.tf2-emblem'), { scale: 2.2, rotation: -90, opacity: 0, duration: 0.45, ease: 'back.out(1.6)' }, 1.05)
        .from(ui.querySelector('.tf2-name'), { y: 36, opacity: 0, scale: 0.85, duration: 0.36, ease: 'back.out(1.4)' }, 1.2)
        .from(ui.querySelector('.tf2-crit'), { scale: 3, opacity: 0, rotation: -22, duration: 0.3, ease: 'power4.out' }, 1.55);
    }
    playSfx('uber');
  } else if (entranceId === 'tusk-act4') {
    // 100% UNMISTAKABLE JOJO PART 7 TUSK ACT 4: Love Train Golden Barrier Literally Splits Open + "CHUMIMIN~!!"
    duration = 5000;
    overlay.style.background = '#09030f';
    let rot = 0;
    const draw = () => {
      ctx.fillStyle = 'rgba(9, 3, 15, 0.2)'; ctx.fillRect(0, 0, w, h);
      rot += 0.075;
      ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(rot);
      for (let arm = 0; arm < 4; arm++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        for (let t = 0; t < 30; t += 0.16) {
          const r = 3 * Math.pow(1.2, t); if (r > Math.max(w, h)) break;
          if (t === 0) ctx.moveTo(Math.cos(t) * r, Math.sin(t) * r); else ctx.lineTo(Math.cos(t) * r, Math.sin(t) * r);
        }
        ctx.strokeStyle = arm % 2 === 0 ? 'rgba(236, 72, 153, 0.8)' : 'rgba(250, 204, 21, 0.72)';
        ctx.lineWidth = 3.2; ctx.stroke();
      }
      ctx.restore();
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();

    const ui = document.createElement('div');
    ui.className = 'absolute inset-0 z-10 overflow-hidden flex items-center justify-center select-none';
    ui.innerHTML = `
      <!-- Love Train Golden Light Barrier Panels Being Pried Apart! -->
      <div style="position:absolute;inset:0 auto 0 0;width:50%;background:linear-gradient(90deg,#1a0a00,rgba(234,179,8,0.88) 92%,#ffffff);border-right:4px solid #fff;animation:tuskSplitLeft 1.4s cubic-bezier(0.22,1,0.36,1) 0.45s forwards;z-index:20;"></div>
      <div style="position:absolute;inset:0 0 0 auto;width:50%;background:linear-gradient(270deg,#1a0a00,rgba(234,179,8,0.88) 92%,#ffffff);border-left:4px solid #fff;animation:tuskSplitRight 1.4s cubic-bezier(0.22,1,0.36,1) 0.45s forwards;z-index:20;"></div>

      <div class="relative z-10 text-center px-6" style="animation:entranceTitleReveal 4.7s ease forwards;">
        <p class="ent-font-jp text-4xl md:text-6xl text-pink-400 tracking-[0.18em] mb-1" style="text-shadow:0 0 28px #ec4899;">チュミミ〜ン!! <span class="font-display">CHUMIMIN~!</span></p>
        <p class="font-mono text-xs md:text-sm text-amber-300 tracking-[0.45em] uppercase mb-3">TUSK ACT 4 // INFINITE ROTATION · LESSON 5</p>
        <h1 class="font-display text-7xl md:text-9xl text-white tracking-[0.16em] leading-none" style="text-shadow:0 0 42px #ec4899, 5px 5px 0 #eab308;">${displayName}</h1>
        <p class="font-display text-2xl md:text-4xl text-pink-300 tracking-[0.35em] mt-4">ORA ORA ORA ORA ORA!!</p>
      </div>
    `;
    overlay.appendChild(ui);
    playSfx('spin');
  } else if (entranceId === 'wonder-of-u') {
    duration = 5000;
    overlay.style.background = 'radial-gradient(circle at 50% 42%, rgba(36, 8, 22, 0.96), rgba(4, 3, 6, 0.99))';
    const rain = Array.from({ length: 185 }, () => ({ x: Math.random() * w * 1.2, y: Math.random() * -h, len: Math.random() * 54 + 22, speed: Math.random() * 20 + 16, crimson: Math.random() > 0.68 }));
    const glyphs = Array.from({ length: 22 }, () => ({ x: Math.random() * w, y: Math.random() * h, size: 30 + Math.random() * 34, vy: -(0.85 + Math.random()), alpha: 0.16 + Math.random() * 0.25 }));
    const draw = () => {
      ctx.fillStyle = 'rgba(5, 3, 7, 0.25)'; ctx.fillRect(0, 0, w, h);
      for (const r of rain) {
        r.y += r.speed; r.x -= r.speed * 0.24;
        if (r.y > h + 40) { r.y = -40; r.x = Math.random() * w * 1.25; }
        ctx.strokeStyle = r.crimson ? 'rgba(225, 29, 72, 0.82)' : 'rgba(203, 213, 225, 0.35)';
        ctx.lineWidth = r.crimson ? 2.2 : 1.1;
        ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - r.len * 0.24, r.y + r.len); ctx.stroke();
      }
      for (const g of glyphs) {
        g.y += g.vy; if (g.y < -60) { g.y = h + 60; g.x = Math.random() * w; }
        ctx.font = `900 ${g.size}px "Noto Serif JP", serif`; ctx.fillStyle = `rgba(225, 29, 72, ${g.alpha})`; ctx.fillText('ゴ', g.x, g.y);
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();

    const gWou = _nextSvgId('woug');
    const textWrap = document.createElement('div');
    textWrap.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    textWrap.innerHTML = `
      <svg viewBox="0 0 220 170" class="wou-fig w-52 md:w-64 mb-2 drop-shadow-[0_0_38px_rgba(225,29,72,0.68)]">
        <defs>
          <linearGradient id="${gWou}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#27272a"/><stop offset="55%" stop-color="#09090d"/><stop offset="100%" stop-color="#18050b"/></linearGradient>
        </defs>
        <!-- Bowler Hat & Crimson Band -->
        <ellipse cx="110" cy="70" rx="88" ry="15" fill="#09090d" stroke="#e11d48" stroke-width="1.8"/>
        <path d="M 52 66 C 52 20, 72 8, 110 8 C 148 8, 168 20, 168 66 Z" fill="url(#${gWou})" stroke="#52525b" stroke-width="1.2"/>
        <rect x="53" y="51" width="114" height="12" fill="#881337" stroke="#f43f5e" stroke-width="0.8"/>
        <!-- Mechanical Head Doctor Mask & Piercing Golden Visor Eyes -->
        <path d="M 66 78 L 154 78 L 140 128 L 80 128 Z" fill="#09090d" stroke="#3f3f46" stroke-width="1.2"/>
        <line x1="110" y1="78" x2="110" y2="128" stroke="#27272a" stroke-width="1.5"/>
        <ellipse cx="90" cy="96" rx="14" ry="5" fill="#fbbf24" style="filter:drop-shadow(0 0 12px #fbbf24);"/>
        <ellipse cx="130" cy="96" rx="14" ry="5" fill="#fbbf24" style="filter:drop-shadow(0 0 12px #fbbf24);"/>
        <circle cx="90" cy="96" r="2.2" fill="#fffbeb"/><circle cx="130" cy="96" r="2.2" fill="#fffbeb"/>
        <!-- Trenchcoat Lapels & Red Scarf -->
        <path d="M 48 128 L 110 156 L 172 128 L 194 168 L 26 168 Z" fill="#111116" stroke="#881337" stroke-width="1.5"/>
        <polygon points="110,128 96,154 110,164 124,154" fill="#9f1239"/>
      </svg>
      <p class="font-mono text-xs md:text-sm text-rose-400 tracking-[0.5em] uppercase mb-2">WONDER OF U // <span class="ent-font-jp">災厄の流れ</span></p>
      <h1 class="wou-name font-display text-6xl md:text-9xl text-white tracking-[0.18em] leading-none" style="text-shadow:0 0 42px rgba(225,29,72,0.85);">${displayName}</h1>
      <p class="font-mono text-xs md:text-base text-zinc-200 mt-4 px-5 py-2 border border-rose-600/60 bg-black/75 tracking-[0.22em] uppercase">"PEŞİMDEN GELMEYİ Mİ SEÇTİN?"</p>
    `;
    overlay.appendChild(textWrap);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .from(textWrap.querySelector('.wou-fig'), { y: 40, opacity: 0, scale: 0.82, duration: 0.9, ease: 'power3.out' }, 0.1)
        .from(textWrap.querySelector('.wou-name'), { letterSpacing: '0.45em', opacity: 0, duration: 0.8, ease: 'power4.out' }, 0.45);
    }
    playSfx('calamity');
  } else if (entranceId === 'clayface-morph') {
    // 100% UNMISTAKABLE BATMAN / ARKHAM CLAYFACE: Sculpted Multi-Tone Dripping Monster + Arkham Asylum Breach Dossier
    duration = 4900;
    overlay.style.background = 'radial-gradient(circle at center, rgba(69, 26, 3, 0.96), rgba(9, 4, 2, 0.99))';
    const blobs = Array.from({ length: 64 }, () => ({
      x: Math.random() * w, y: -Math.random() * 240, r: 22 + Math.random() * 58,
      vy: 3.6 + Math.random() * 5.2, wobble: Math.random() * Math.PI * 2, shade: Math.random() > 0.45 ? '#78350f' : '#451a03'
    }));
    const draw = () => {
      ctx.fillStyle = 'rgba(12, 6, 2, 0.16)'; ctx.fillRect(0, 0, w, h);
      const t = performance.now() * 0.006;
      for (const b of blobs) {
        b.y += b.vy; b.x += Math.sin(t + b.wobble) * 2.2;
        if (b.y > h + b.r * 2) { b.y = -b.r; b.x = Math.random() * w; }
        ctx.beginPath(); ctx.ellipse(b.x, b.y, b.r * 0.92, b.r * 1.45, 0, 0, Math.PI * 2);
        ctx.fillStyle = b.shade; ctx.fill();
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();

    const gC1 = _nextSvgId('clay1');
    const gC2 = _nextSvgId('clay2');
    const ui = document.createElement('div');
    ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <div class="clay-stamp font-mono text-[10px] md:text-xs font-extrabold text-red-400 border-2 border-red-500/80 bg-red-950/60 px-3.5 py-1 tracking-[0.35em] uppercase mb-2 -rotate-2 shadow-lg">
        ⚠ ARKHAM MAXIMUM SECURITY // BREACH #014
      </div>
      <!-- Sculpted Multi-Shaded Dripping Clayface Monster SVG -->
      <svg viewBox="0 0 280 190" class="clay-fig w-60 md:w-[304px] mb-1 drop-shadow-[0_18px_38px_rgba(0,0,0,0.95)]">
        <defs>
          <radialGradient id="${gC1}" cx="45%" cy="32%" r="65%">
            <stop offset="0%" stop-color="#b45309"/><stop offset="52%" stop-color="#78350f"/><stop offset="100%" stop-color="#290e02"/>
          </radialGradient>
          <linearGradient id="${gC2}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#d97706" stop-opacity="0.55"/><stop offset="100%" stop-color="#451a03" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <!-- Melting Clay Shoulders & Dripping Tendrils -->
        <path d="M 38 148 C 16 96, 36 26, 140 20 C 244 26, 264 96, 242 148 Q 222 186 204 152 Q 186 188 164 156 Q 140 190 116 156 Q 94 188 76 152 Q 58 186 38 148 Z" fill="url(#${gC1})" stroke="#290e02" stroke-width="3.5"/>
        <!-- Wet Glossy Clay Brow Highlights -->
        <path d="M 68 48 Q 140 26 212 48 Q 185 68 140 62 Q 95 68 68 48 Z" fill="url(#${gC2})"/>
        <path d="M 54 78 Q 92 64 128 84 M 226 78 Q 188 64 152 84" fill="none" stroke="#1c0a00" stroke-width="5" stroke-linecap="round"/>
        <!-- Piercing Glowing Amber Eyes -->
        <path d="M 70 80 L 122 92 L 82 100 Z" fill="#fef08a" stroke="#f59e0b" stroke-width="2" style="filter:drop-shadow(0 0 14px #f59e0b);"/>
        <path d="M 210 80 L 158 92 L 198 100 Z" fill="#fef08a" stroke="#f59e0b" stroke-width="2" style="filter:drop-shadow(0 0 14px #f59e0b);"/>
        <!-- Roaring Jagged Clay Maw & Dripping Teeth -->
        <path d="M 74 122 Q 140 162 206 122 Q 182 138 140 132 Q 98 138 74 122 Z" fill="#140600" stroke="#451a03" stroke-width="2.5"/>
        <path d="M 94 128 L 104 140 L 114 130 M 130 132 L 140 145 L 150 132 M 166 130 L 176 140 L 186 128" fill="#78350f"/>
      </svg>
      <p class="font-mono text-xs text-amber-400 tracking-[0.42em] uppercase mb-1">ARKHAM ASYLUM CASE #014 // BASIL KARLO</p>
      <h1 class="clay-name font-display text-6xl md:text-9xl text-amber-100 tracking-[0.16em] leading-none" style="text-shadow:0 6px 0 #78350f, 0 0 38px rgba(217,119,6,0.8);">${displayName}</h1>
      <p class="font-display text-2xl md:text-4xl text-amber-500 tracking-[0.28em] mt-2">CLAYFACE ŞEKİL DEĞİŞTİRDİ</p>
    `;
    overlay.appendChild(ui);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .from(ui.querySelector('.clay-fig'), { scale: 1.45, y: -45, opacity: 0, duration: 0.65, ease: 'power4.out' }, 0.08)
        .from(ui.querySelector('.clay-name'), { scale: 0.75, opacity: 0, duration: 0.5, ease: 'back.out(1.5)' }, 0.42)
        .from(ui.querySelector('.clay-stamp'), { scale: 2.8, opacity: 0, rotation: 18, duration: 0.35, ease: 'power4.out' }, 0.72);
    }
    playSfx('clay');
  } else if (entranceId === 'breaking-bad-ent') {
    // 100% UNMISTAKABLE BREAKING BAD — HEISENBERG: Chemical Smoke + Periodic Table [Br][Ba] Slam + Shattering Blue Crystal Explosion!
    duration = 5300;
    overlay.style.background = 'radial-gradient(circle at 50% 45%, #06281c 0%, #030a08 78%)';
    const shards = Array.from({ length: 85 }, () => {
      const a = Math.random() * Math.PI * 2, sp = 2.2 + Math.random() * 9;
      return { x: w / 2, y: h / 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 4 + Math.random() * 14, rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.12, alpha: 0.9 };
    });
    const fumes = Array.from({ length: 20 }, () => ({ x: Math.random() * w, y: h + Math.random() * 180, vy: -(0.9 + Math.random() * 1.4), r: 75 + Math.random() * 120 }));
    const draw = () => {
      ctx.fillStyle = 'rgba(3, 10, 8, 0.24)'; ctx.fillRect(0, 0, w, h);
      for (const f of fumes) {
        f.y += f.vy; if (f.y < -f.r) { f.y = h + f.r; f.x = Math.random() * w; }
        const g = ctx.createRadialGradient(f.x, f.y, 4, f.x, f.y, f.r);
        g.addColorStop(0, 'rgba(34, 197, 94, 0.14)'); g.addColorStop(1, 'transparent');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      }
      for (const s of shards) {
        s.x += s.vx; s.y += s.vy; s.vx *= 0.985; s.vy *= 0.985; s.rot += s.vr;
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot);
        ctx.fillStyle = `rgba(56, 189, 248, ${s.alpha * 0.6})`;
        ctx.strokeStyle = `rgba(224, 242, 254, ${s.alpha * 0.9})`; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(0, -s.r); ctx.lineTo(s.r * 0.7, 0); ctx.lineTo(0, s.r); ctx.lineTo(-s.r * 0.7, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();

    const firstTwo = displayName.slice(0, 2);
    const restName = displayName.slice(2);
    const gHat = _nextSvgId('bbhat');
    const ui = document.createElement('div');
    ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <!-- Sculpted Heisenberg Porkpie Hat & Dark Aviator Silhouette SVG -->
      <svg viewBox="0 0 220 120" class="bb-hat w-48 md:w-60 mb-2 drop-shadow-[0_14px_30px_rgba(0,0,0,0.95)]">
        <defs><linearGradient id="${gHat}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3f3f46"/><stop offset="55%" stop-color="#18181b"/><stop offset="100%" stop-color="#050507"/></linearGradient></defs>
        <ellipse cx="110" cy="64" rx="88" ry="15" fill="#09090b" stroke="#22c55e" stroke-width="1.4"/>
        <path d="M 56 60 L 62 20 C 80 10, 140 10, 158 20 L 164 60 Z" fill="url(#${gHat})" stroke="#52525b" stroke-width="1.4"/>
        <rect x="60" y="47" width="100" height="10" fill="#14532d"/>
        <path d="M 60 78 L 102 78 L 96 104 C 84 110, 66 104, 60 78 Z" fill="#09090b" stroke="#a1a1aa" stroke-width="2.2"/>
        <path d="M 160 78 L 118 78 L 124 104 C 136 110, 154 104, 160 78 Z" fill="#09090b" stroke="#a1a1aa" stroke-width="2.2"/>
        <line x1="101" y1="81" x2="119" y2="81" stroke="#a1a1aa" stroke-width="2.6"/>
        <line x1="70" y1="84" x2="86" y2="94" stroke="rgba(56,189,248,0.45)" stroke-width="2.2"/>
        <line x1="128" y1="84" x2="144" y2="94" stroke="rgba(56,189,248,0.45)" stroke-width="2.2"/>
      </svg>

      <div class="bb-tiles flex items-center justify-center gap-3 mb-3">
        <div class="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-emerald-700 to-emerald-950 border-2 border-emerald-400 flex flex-col items-start justify-between p-1.5 shadow-[0_0_24px_rgba(34,197,94,0.65)]">
          <span class="font-mono text-[10px] text-emerald-200 leading-none">35</span>
          <span class="font-display text-4xl md:text-5xl text-white leading-none self-center">Br</span>
        </div>
        <div class="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-emerald-700 to-emerald-950 border-2 border-emerald-400 flex flex-col items-start justify-between p-1.5 shadow-[0_0_24px_rgba(34,197,94,0.65)]">
          <span class="font-mono text-[10px] text-emerald-200 leading-none">56</span>
          <span class="font-display text-4xl md:text-5xl text-white leading-none self-center">Ba</span>
        </div>
      </div>

      <p class="font-mono text-xs text-sky-300 tracking-[0.44em] uppercase mb-2">C₁₀H₁₅N // 99.1% PURE BLUE CRYSTAL</p>
      <h1 class="bb-name font-display text-6xl sm:text-8xl md:text-9xl text-white tracking-[0.12em] leading-none flex items-center justify-center">
        <span class="inline-flex items-center justify-center px-3 py-1 mr-1 bg-gradient-to-br from-emerald-600 to-emerald-900 border-2 border-emerald-300 shadow-[0_0_30px_rgba(34,197,94,0.7)]">${firstTwo}</span><span>${restName}</span>
      </h1>
      <p class="bb-sub font-mono text-sm md:text-lg text-emerald-300 tracking-[0.3em] uppercase mt-5 px-5 py-2 bg-black/75 border border-sky-400/50">"SAY MY NAME. — YOU'RE GODDAMN RIGHT."</p>
    `;
    overlay.appendChild(ui);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .from(ui.querySelector('.bb-hat'), { y: -60, opacity: 0, duration: 0.65, ease: 'power3.out' }, 0.08)
        .from(ui.querySelectorAll('.bb-tiles > div'), { scale: 2.2, opacity: 0, stagger: 0.16, duration: 0.45, ease: 'back.out(1.6)' }, 0.35)
        .from(ui.querySelector('.bb-name'), { scale: 0.8, opacity: 0, duration: 0.55, ease: 'expo.out' }, 0.72)
        .from(ui.querySelector('.bb-sub'), { y: 18, opacity: 0, duration: 0.5 }, 1.15);
    }
    playSfx('heisenberg');
  } else if (entranceId === 'blade-runner-ent') {
    // 100% UNMISTAKABLE BLADE RUNNER 2049: Neon Rain + Voight-Kampff Golden Iris Retina Scan + "CELLS. INTERLINKED."!
    duration = 5400;
    overlay.style.background = 'linear-gradient(135deg, #061826 0%, #1c0512 55%, #050408 100%)';
    const rain = Array.from({ length: 190 }, () => ({ x: Math.random() * w * 1.2, y: Math.random() * h, len: 20 + Math.random() * 34, vy: 13 + Math.random() * 12, pink: Math.random() > 0.48 }));
    let scanY = 0;
    const draw = () => {
      ctx.fillStyle = 'rgba(5, 4, 9, 0.24)'; ctx.fillRect(0, 0, w, h);
      scanY = (scanY + 4.5) % h;
      // Holographic Scanline Beam
      const sg = ctx.createLinearGradient(0, scanY - 35, 0, scanY + 35);
      sg.addColorStop(0, 'transparent'); sg.addColorStop(0.5, 'rgba(56, 189, 248, 0.24)'); sg.addColorStop(1, 'transparent');
      ctx.fillStyle = sg; ctx.fillRect(0, scanY - 35, w, 70);
      ctx.lineWidth = 1.3;
      for (const r of rain) {
        r.y += r.vy; r.x -= 2.8;
        if (r.y > h + 30) { r.y = -30; r.x = Math.random() * w * 1.25; }
        ctx.strokeStyle = r.pink ? 'rgba(244, 63, 94, 0.45)' : 'rgba(56, 189, 248, 0.45)';
        ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - 6, r.y + r.len); ctx.stroke();
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();

    const gIris = _nextSvgId('briris');
    const ui = document.createElement('div');
    ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <!-- Voight-Kampff Golden Iris Biometric Retina Scanner SVG -->
      <svg viewBox="0 0 240 160" class="br-eye w-60 md:w-72 mb-2 drop-shadow-[0_0_34px_rgba(244,63,94,0.65)]">
        <defs>
          <radialGradient id="${gIris}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#050507"/><stop offset="32%" stop-color="#050507"/><stop offset="42%" stop-color="#fb923c"/><stop offset="72%" stop-color="#eab308"/><stop offset="100%" stop-color="#7c2d12"/>
          </radialGradient>
        </defs>
        <path d="M 14 80 Q 120 12 226 80 Q 120 148 14 80 Z" fill="#09090d" stroke="#38bdf8" stroke-width="2.2"/>
        <circle cx="120" cy="80" r="46" fill="url(#${gIris})" stroke="#fef08a" stroke-width="1.6"/>
        <circle cx="120" cy="80" r="64" fill="none" stroke="#f43f5e" stroke-width="1.5" stroke-dasharray="14 8 4 8" style="transform-origin:120px 80px;animation:vinylSpin 12s linear infinite;"/>
        <line x1="20" y1="80" x2="220" y2="80" stroke="rgba(56,189,248,0.45)" stroke-width="1"/>
        <line x1="120" y1="14" x2="120" y2="146" stroke="rgba(56,189,248,0.45)" stroke-width="1"/>
        <circle cx="134" cy="68" r="5" fill="#ffffff" opacity="0.8"/>
      </svg>
      <p class="font-mono text-xs md:text-sm tracking-[0.52em] text-sky-400 uppercase mb-2">LAPD // VOIGHT-KAMPFF BASELINE TEST</p>
      <h1 class="br-name font-display text-6xl sm:text-8xl md:text-9xl text-white tracking-[0.18em] leading-none" style="text-shadow:-4px 0 0 rgba(56,189,248,0.75), 4px 0 0 rgba(244,63,94,0.75), 0 0 40px rgba(244,63,94,0.6);">${displayName}</h1>
      <p class="br-sub font-mono text-sm md:text-lg text-rose-300 tracking-[0.36em] uppercase mt-4 px-5 py-2 border border-sky-400/50 bg-black/70">CELLS. INTERLINKED. // WITHIN CELLS INTERLINKED.</p>
    `;
    overlay.appendChild(ui);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .from(ui.querySelector('.br-eye'), { scale: 0.3, opacity: 0, duration: 0.85, ease: 'expo.out' }, 0.1)
        .from(ui.querySelector('.br-name'), { letterSpacing: '0.45em', opacity: 0, duration: 0.8, ease: 'power3.out' }, 0.5)
        .from(ui.querySelector('.br-sub'), { opacity: 0, y: 16, duration: 0.6 }, 1.0);
    }
    playSfx('bladerunner');
  } else if (entranceId === 'berserk-eclipse-ent') {
    // 100% UNMISTAKABLE BERSERK: Blazing Crimson Solar Eclipse + Metallic Dragonslayer CLANG + Burning Brand of Sacrifice!
    duration = 5500;
    overlay.style.background = 'radial-gradient(circle at 50% 38%, #450a0a 0%, #0a0102 72%)';
    const ash = Array.from({ length: 150 }, () => ({ x: Math.random() * w, y: h + Math.random() * 140, vy: -(2 + Math.random() * 4.8), vx: (Math.random() - 0.5) * 1.8, r: 1.2 + Math.random() * 3.4, a: 0.3 + Math.random() * 0.65 }));
    let t = 0;
    const draw = () => {
      t += 0.02;
      ctx.fillStyle = 'rgba(10, 1, 2, 0.24)'; ctx.fillRect(0, 0, w, h);
      const ex = w / 2, ey = h * 0.38, er = Math.min(w, h) * 0.16;
      const cg = ctx.createRadialGradient(ex, ey, er * 0.85, ex, ey, er * 3.2 + Math.sin(t * 4) * 14);
      cg.addColorStop(0, 'rgba(254, 226, 226, 0.92)');
      cg.addColorStop(0.18, 'rgba(220, 38, 38, 0.68)');
      cg.addColorStop(0.55, 'rgba(127, 29, 29, 0.22)');
      cg.addColorStop(1, 'transparent');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(ex, ey, er * 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2);
      ctx.fillStyle = '#030000'; ctx.fill();
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3; ctx.stroke();

      for (const p of ash) {
        p.y += p.vy; p.x += p.vx + Math.sin(t + p.y * 0.015) * 0.6;
        if (p.y < -15) { p.y = h + 15; p.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(239, 68, 68, ${p.a})`; ctx.fill();
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();

    const gBrd = _nextSvgId('bskbrd');
    const ui = document.createElement('div');
    ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <div class="bsk-flash absolute inset-0 bg-red-600 pointer-events-none z-30" style="opacity:0;"></div>
      <!-- Burning Brand of Sacrifice over Dragonslayer Greatsword Silhouette SVG -->
      <svg viewBox="0 0 220 190" class="bsk-brand w-48 md:w-60 mb-1 drop-shadow-[0_0_38px_rgba(220,38,38,0.95)]">
        <defs><linearGradient id="${gBrd}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="40%" stop-color="#ef4444"/><stop offset="100%" stop-color="#7f1d1d"/></linearGradient></defs>
        <!-- Massive Dragonslayer Greatsword Diagonal Behind -->
        <g transform="rotate(36 110 95)" opacity="0.45">
          <polygon points="94,8 126,8 128,150 110,178 92,150" fill="#52525b" stroke="#e4e4e7" stroke-width="1.5"/>
          <line x1="110" y1="10" x2="110" y2="168" stroke="#18181b" stroke-width="2.5"/>
        </g>
        <!-- Blazing Crimson Brand of Sacrifice Rune -->
        <path d="M 110 14 L 110 176 M 110 26 L 62 66 L 110 100 L 158 66 L 110 26 M 66 94 L 110 132 L 154 94 M 88 14 L 110 34 L 132 14" fill="none" stroke="url(#${gBrd})" stroke-width="8" stroke-linejoin="miter" stroke-linecap="round"/>
      </svg>
      <p class="ent-font-cinzel text-xs md:text-sm tracking-[0.52em] text-red-400 uppercase mb-1.5 font-bold">THE ECLIPSE // BRAND OF SACRIFICE</p>
      <h1 class="bsk-name ent-font-cinzel font-black text-5xl sm:text-7xl md:text-9xl text-white tracking-[0.14em] leading-none" style="text-shadow:0 0 42px #dc2626, 0 6px 0 #450a0a;">${displayName}</h1>
      <p class="bsk-sub ent-font-cinzel font-bold text-lg md:text-2xl tracking-[0.34em] text-red-300 mt-4">STRUGGLE. ENDURE. CONTEND.</p>
    `;
    overlay.appendChild(ui);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .to(ui.querySelector('.bsk-flash'), { opacity: 0.72, duration: 0.1 }, 0.08)
        .to(ui.querySelector('.bsk-flash'), { opacity: 0, duration: 0.65 }, 0.18)
        .from(ui.querySelector('.bsk-brand'), { scale: 2.4, opacity: 0, duration: 0.55, ease: 'expo.out' }, 0.12)
        .from(ui.querySelector('.bsk-name'), { scale: 1.25, opacity: 0, duration: 0.65, ease: 'power3.out' }, 0.48)
        .from(ui.querySelector('.bsk-sub'), { y: 18, opacity: 0, duration: 0.55 }, 0.92);
    }
    playSfx('eclipse');
  } else if (entranceId === 'nuke-drop') {
    duration = 4600;
    overlay.style.background = 'radial-gradient(circle at center, rgba(6, 40, 14, 0.96), rgba(2, 10, 4, 0.99))';
    const parts = Array.from({ length: 130 }, () => { const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 8; return { x: w / 2, y: h / 2, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: 1 + Math.random() * 3, alpha: 1 }; });
    const draw = () => {
      ctx.fillStyle = 'rgba(2, 12, 5, 0.2)'; ctx.fillRect(0, 0, w, h);
      for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vx *= 0.985; p.vy *= 0.985; p.alpha = Math.max(0, p.alpha - 0.008); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fillStyle = `rgba(74,222,128,${p.alpha})`; ctx.fill(); }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();
    overlay.innerHTML += `
      <div style="position:absolute;inset:0;background:radial-gradient(circle,#fff 0%,#4ade80 55%,transparent);animation:nukeFlash 1.2s ease-out forwards;pointer-events:none;z-index:20;"></div>
      <div class="relative z-30 text-center px-6 select-none" style="animation:entranceTitleReveal 4.4s ease forwards;">
        <p class="font-mono text-xs md:text-sm text-green-400 tracking-[0.45em] uppercase mb-2">VAULT-TEC EMERGENCY ALERT // RAD +999</p>
        <h1 class="font-display text-6xl md:text-9xl text-white tracking-[0.16em]" style="text-shadow:0 0 38px #22c55e;">${displayName}</h1>
        <p class="font-display text-2xl md:text-4xl text-green-400 tracking-[0.28em] mt-2">WAR. WAR NEVER CHANGES.</p>
      </div>`;
    playSfx('nuke');
  } else if (entranceId === 'kan-yagmuru') {
    overlay.style.background = 'radial-gradient(circle at center, rgba(65, 5, 10, 0.94), rgba(5, 2, 3, 0.98))';
    const drops = Array.from({ length: 140 }, () => ({ x: Math.random() * w, y: Math.random() * -h, len: 18 + Math.random() * 44, speed: 10 + Math.random() * 14, width: 1 + Math.random() * 2, alpha: 0.3 + Math.random() * 0.6 }));
    const draw = () => {
      ctx.fillStyle = 'rgba(8, 2, 3, 0.25)'; ctx.fillRect(0, 0, w, h);
      for (const d of drops) { d.y += d.speed; if (d.y > h + 40) { d.y = -40; d.x = Math.random() * w; } ctx.strokeStyle = `rgba(239,68,68,${d.alpha})`; ctx.lineWidth = d.width; ctx.beginPath(); ctx.moveTo(d.x, d.y - d.len); ctx.lineTo(d.x, d.y); ctx.stroke(); }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();
    const t = document.createElement('div');
    t.className = 'relative z-10 text-center px-6 select-none'; t.style.animation = 'entranceTitleReveal 4.2s ease forwards';
    t.innerHTML = `<p class="font-mono text-xs text-red-400 tracking-[0.45em] mb-3">YERALTI PROTOKOLÜ // SİNYAL KESİLDİ</p><h1 class="font-display text-6xl md:text-9xl text-white tracking-[0.16em]" style="text-shadow:0 0 40px #e50914;">${displayName}</h1><p class="font-display text-2xl md:text-4xl text-red-500 tracking-[0.3em] mt-3">KAN YAĞMURU BAŞLADI</p>`;
    overlay.appendChild(t);
    playSfx('blood');
  } else if (entranceId === 'void-domain') {
    duration = 4600;
    overlay.style.background = 'radial-gradient(circle at center, rgba(28, 7, 56, 0.96), rgba(3, 2, 10, 0.99))';
    const stars = Array.from({ length: 190 }, () => ({ angle: Math.random() * Math.PI * 2, radius: Math.random() * Math.max(w, h) * 0.75 + 20, speed: 0.01 + Math.random() * 0.025, size: 0.6 + Math.random() * 2.2, color: Math.random() > 0.35 ? '#c084fc' : '#ffffff' }));
    const draw = () => {
      ctx.fillStyle = 'rgba(4, 2, 12, 0.22)'; ctx.fillRect(0, 0, w, h);
      for (const s of stars) { s.angle += s.speed; s.radius *= 0.992; if (s.radius < 8) s.radius = Math.max(w, h) * 0.72; ctx.beginPath(); ctx.arc(w / 2 + Math.cos(s.angle) * s.radius, h / 2 + Math.sin(s.angle) * s.radius, s.size, 0, Math.PI * 2); ctx.fillStyle = s.color; ctx.fill(); }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();
    const ring = document.createElement('div');
    ring.style.cssText = 'position:absolute;border:3px solid rgba(200,169,110,0.32);border-radius:50%;box-shadow:0 0 70px #a855f7, inset 0 0 70px #38bdf8;animation:shockwaveExpand 2.8s ease forwards;';
    overlay.appendChild(ring);
    const t = document.createElement('div');
    t.className = 'relative z-10 text-center px-6 select-none'; t.style.animation = 'entranceTitleReveal 4.5s ease forwards';
    t.innerHTML = `<p class="font-mono text-xs text-[#e2caa0] tracking-[0.5em] mb-3">領域展開 // UNLIMITED VOID</p><h1 class="font-display text-6xl md:text-9xl text-white tracking-[0.18em]" style="text-shadow:0 0 50px #a855f7;">${displayName}</h1><p class="font-mono text-sm text-zinc-200 mt-4 px-5 py-2 border border-white/15 bg-black/55 inline-block tracking-[0.25em]">SINIRSIZ BOŞLUK AKTİF</p>`;
    overlay.appendChild(t);
    playSfx('void');
  } else if (entranceId === 'batman') {
    overlay.style.background = 'radial-gradient(circle at 50% 45%, rgba(30, 34, 45, 0.94), rgba(4, 5, 8, 0.98))';
    const bats = Array.from({ length: 42 }, () => ({ x: Math.random() * w, y: h + Math.random() * 200, vx: (Math.random() - 0.5) * 4, vy: -(4 + Math.random() * 6), scale: 0.5 + Math.random() * 0.9, phase: Math.random() * Math.PI * 2 }));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const t = performance.now() * 0.015;
      for (const b of bats) {
        b.x += b.vx; b.y += b.vy; const wing = Math.sin(t + b.phase) * 9 * b.scale;
        ctx.save(); ctx.translate(b.x, b.y); ctx.fillStyle = 'rgba(226,232,240,0.88)';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-12 * b.scale, -10 * b.scale + wing, -22 * b.scale, wing); ctx.quadraticCurveTo(-10 * b.scale, 6 * b.scale, 0, 3 * b.scale); ctx.quadraticCurveTo(10 * b.scale, 6 * b.scale, 22 * b.scale, wing); ctx.quadraticCurveTo(12 * b.scale, -10 * b.scale + wing, 0, 0); ctx.fill(); ctx.restore();
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();
    const t = document.createElement('div');
    t.className = 'relative z-10 text-center px-6 select-none'; t.style.animation = 'entranceTitleReveal 4.1s ease forwards';
    t.innerHTML = `<p class="font-mono text-xs text-amber-400 tracking-[0.5em] mb-3">GOTHAM SIGNAL // FOUNDER ACCESS</p><h1 class="font-display text-7xl md:text-9xl text-white tracking-[0.2em]" style="text-shadow:0 0 36px rgba(250,204,21,0.45);">${displayName}</h1>`;
    overlay.appendChild(t);
    playSfx('observer');
  } else if (entranceId === 'hotline-miami-ent') {
    /* HOTLINE MIAMI 1989 — OUTRUN GRID + VHS STATIC + RICHARD QUESTION CARDS! */
    duration = 5100;
    overlay.style.background = 'linear-gradient(180deg, #160426 0%, #3b0764 48%, #090314 100%)';
    let ht = 0;
    const draw = () => {
      ht += 0.03;
      ctx.clearRect(0, 0, w, h);
      const hy = h * 0.56;
      const sg = ctx.createLinearGradient(0, hy - 140, 0, hy);
      sg.addColorStop(0, '#fef08a'); sg.addColorStop(0.55, '#ec4899'); sg.addColorStop(1, '#22d3ee');
      ctx.beginPath(); ctx.arc(w / 2, hy, 125, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = sg; ctx.fill();
      ctx.fillStyle = '#160426';
      for (let s = 1; s <= 6; s++) ctx.fillRect(w / 2 - 135, hy - s * 18, 270, 3 + s);

      ctx.strokeStyle = 'rgba(236, 72, 153, 0.42)'; ctx.lineWidth = 1.6;
      for (let i = -9; i <= 9; i++) { ctx.beginPath(); ctx.moveTo(w / 2 + i * 24, hy); ctx.lineTo(w / 2 + i * 195, h); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.4)';
      for (let r = 0; r < 10; r++) {
        const p = (r / 10 + (ht * 0.3) % 0.1);
        const y = hy + Math.pow(p, 2.2) * (h - hy);
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      if (Math.random() < 0.25) {
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(0, Math.random() * h, w, 3 + Math.random() * 6);
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();

    const ui = document.createElement('div');
    ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <div class="hm-vhs font-mono text-xs tracking-[0.42em] text-cyan-300 bg-black/70 border border-cyan-400/60 px-4 py-1 mb-4">▶ PLAY // APRIL 3, 1989 · MIAMI</div>
      <p class="hm-q font-display text-2xl sm:text-4xl text-pink-400 tracking-[0.22em] mb-2" style="text-shadow:3px 0 #22d3ee,-2px 0 #facc15;">DO YOU LIKE HURTING OTHER PEOPLE?</p>
      <h1 class="hm-name font-display text-6xl sm:text-8xl md:text-[10rem] text-white tracking-[0.16em] leading-none" style="text-shadow:5px 0 #ec4899,-5px 0 #22d3ee,0 0 38px rgba(236,72,153,0.85);">${displayName}</h1>
      <div class="hm-tag mt-4 px-5 py-1.5 bg-pink-600/85 border-2 border-cyan-300 font-mono text-xs sm:text-sm font-black text-white tracking-[0.3em] uppercase">WRONG NUMBER // ENTERED</div>
    `;
    overlay.appendChild(ui);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .from(ui.querySelector('.hm-q'), { y: -30, opacity: 0, skewX: -18, duration: 0.45, ease: 'power3.out' }, 0.15)
        .from(ui.querySelector('.hm-name'), { scale: 1.5, opacity: 0, duration: 0.55, ease: 'expo.out' }, 0.55)
        .from(ui.querySelector('.hm-tag'), { y: 20, opacity: 0, duration: 0.4, ease: 'back.out(1.7)' }, 0.95);
    }
    playSfx('hotline');
  } else if (entranceId === 'evangelion-ent') {
    /* EVANGELION — NERV HEXAGONAL A.T. FIELD + EMERGENCY PATTERN BLUE! */
    duration = 5200;
    overlay.style.background = '#090202';
    let et = 0;
    const draw = () => {
      et += 0.025;
      ctx.clearRect(0, 0, w, h);
      const pulse = 0.55 + Math.sin(et * 8) * 0.45;
      // Expanding Octagonal Orange A.T. Field Rings
      ctx.save(); ctx.translate(w / 2, h / 2);
      for (let k = 0; k < 4; k++) {
        const rad = ((et * 140 + k * 95) % 420) + 40;
        const alpha = Math.max(0, 1 - rad / 440) * 0.72;
        ctx.strokeStyle = `rgba(249, 115, 22, ${alpha})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4 + Math.PI / 8;
          const x = Math.cos(a) * rad, y = Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath(); ctx.stroke();
      }
      ctx.restore();
      // Top & Bottom Red Warning Honeycomb Caution Stripes
      ctx.fillStyle = `rgba(220, 38, 38, ${0.22 * pulse})`;
      ctx.fillRect(0, 0, w, 42); ctx.fillRect(0, h - 42, w, 42);
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();

    const ui = document.createElement('div');
    ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <div class="eva-alert inline-flex items-center gap-3 px-6 py-1.5 bg-red-600 text-black font-mono text-xs sm:text-sm font-black tracking-[0.35em] uppercase mb-5 shadow-[0_0_32px_#ef4444]">
        <span>▲ EMERGENCY</span><span>//</span><span>PATTERN BLUE</span>
      </div>
      <p class="font-mono text-[11px] tracking-[0.45em] text-orange-400 uppercase mb-2">NERV CENTRAL DOGMA // A.T. FIELD BREACHED</p>
      <h1 class="eva-name ent-font-cinzel font-black text-5xl sm:text-7xl md:text-9xl text-white tracking-[0.06em] leading-[0.95] uppercase" style="transform:scaleY(1.22);text-shadow:0 0 32px rgba(249,115,22,0.85);">${displayName}</h1>
      <p class="eva-sub font-mono text-xs sm:text-sm text-red-400 tracking-[0.32em] mt-6 border-y border-red-600/70 py-1.5 px-6 uppercase">GOD'S IN HIS HEAVEN · ALL'S RIGHT WITH THE WORLD</p>
    `;
    overlay.appendChild(ui);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .from(ui.querySelector('.eva-alert'), { scaleX: 0, duration: 0.35, ease: 'power3.out' }, 0.1)
        .from(ui.querySelector('.eva-name'), { scale: 1.45, opacity: 0, duration: 0.65, ease: 'expo.out' }, 0.55)
        .from(ui.querySelector('.eva-sub'), { opacity: 0, y: 14, duration: 0.4 }, 1.1);
    }
    playSfx('nerv');
  } else if (entranceId === 'bloodborne-ent') {
    /* BLOODBORNE — CRIMSON BLOOD MOON + PREY SLAUGHTERED BANNER! */
    duration = 5200;
    overlay.style.background = 'radial-gradient(circle at 50% 32%, #4c0519 0%, #090205 70%)';
    const embers = Array.from({ length: 75 }, () => ({ x: Math.random() * w, y: Math.random() * h, vy: -(1 + Math.random() * 2.5), r: 1 + Math.random() * 2.5 }));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const mg = ctx.createRadialGradient(w / 2, h * 0.35, 16, w / 2, h * 0.35, 220);
      mg.addColorStop(0, 'rgba(244, 63, 94, 0.55)'); mg.addColorStop(0.55, 'rgba(136, 19, 55, 0.25)'); mg.addColorStop(1, 'transparent');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(w / 2, h * 0.35, 220, 0, Math.PI * 2); ctx.fill();
      for (const e of embers) {
        e.y += e.vy; if (e.y < -10) { e.y = h + 10; e.x = Math.random() * w; }
        ctx.fillStyle = 'rgba(244, 63, 94, 0.6)'; ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill();
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();
    const ui = document.createElement('div');
    ui.className = 'relative z-10 w-full flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <div class="bb-band w-full max-w-4xl py-8 border-y border-rose-500/45 bg-black/75 backdrop-blur-sm">
        <p class="ent-font-cinzel text-xs sm:text-sm tracking-[0.55em] text-rose-400 uppercase mb-3">YHARNAM // PALEBLOOD NIGHT</p>
        <h1 class="bb-name ent-font-cinzel font-black text-5xl sm:text-7xl md:text-8xl text-rose-100 tracking-[0.2em] uppercase leading-none" style="text-shadow:0 0 40px rgba(225,29,72,0.95);">${displayName}</h1>
        <p class="ent-font-cinzel text-lg sm:text-2xl tracking-[0.42em] text-rose-500 mt-4 uppercase">NIGHTMARE SLAIN</p>
      </div>
    `;
    overlay.appendChild(ui);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .from(ui.querySelector('.bb-band'), { scaleY: 0, opacity: 0, duration: 0.65, ease: 'power3.out' }, 0.1)
        .from(ui.querySelector('.bb-name'), { letterSpacing: '0.45em', opacity: 0, duration: 0.9, ease: 'power3.out' }, 0.45);
    }
    playSfx('bloodborne');
  } else if (entranceId === 'dio-zawarudo-ent') {
    /* JOJO DIO — ZA WARUDO TIME STOP SPHERE + INVERTED COLOR SHOCK + GOLDEN CLOCKS! */
    duration = 5400;
    overlay.style.background = 'radial-gradient(circle, #3b0764 0%, #090612 72%)';
    let dt = 0;
    const draw = () => {
      dt += 0.03;
      ctx.clearRect(0, 0, w, h);
      const rad = Math.min(Math.max(w, h) * 0.9, dt * 620);
      ctx.save(); ctx.translate(w / 2, h / 2);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke();
      ctx.rotate(dt < 0.9 ? dt * 3.2 : 2.88);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.28)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 170, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * 145, Math.sin(a) * 145); ctx.lineTo(Math.cos(a) * 170, Math.sin(a) * 170); ctx.stroke();
      }
      ctx.restore();
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();
    const ui = document.createElement('div');
    ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <p class="ent-font-jp text-2xl sm:text-4xl text-amber-300 tracking-[0.4em] mb-2" style="text-shadow:0 0 24px #facc15;">ザ・ワールド // 時よ止まれ</p>
      <h1 class="dio-name font-display text-7xl sm:text-9xl md:text-[10.5rem] ent-gold-text tracking-[0.14em] leading-none" style="filter:drop-shadow(0 0 36px rgba(250,204,21,0.75));">${displayName}</h1>
      <p class="dio-sub font-mono text-xs sm:text-sm text-zinc-200 bg-black/75 border border-amber-400/70 px-6 py-2 mt-4 tracking-[0.38em] uppercase">ZA WARUDO! TIME HAS STOPPED</p>
    `;
    overlay.appendChild(ui);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .to(overlay, { filter: 'invert(1) hue-rotate(160deg)', duration: 0.22 }, 0.35)
        .to(overlay, { filter: 'invert(0) hue-rotate(0deg)', duration: 0.45 }, 0.95)
        .from(ui.querySelector('.dio-name'), { scale: 2.1, opacity: 0, duration: 0.55, ease: 'expo.out' }, 0.4)
        .from(ui.querySelector('.dio-sub'), { y: 18, opacity: 0, duration: 0.4 }, 1.0);
    }
    playSfx('zawarudo');
  } else if (entranceId === 'spiderverse-ent') {
    /* SPIDER-VERSE — BEN-DAY COMIC PANELS + CHROMATIC MULTIVERSE GLITCH! */
    duration = 5100;
    overlay.style.background = 'linear-gradient(135deg, #1b0528 0%, #060612 52%, #07192d 100%)';
    let st = 0;
    const draw = () => {
      st += 0.04;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(236, 72, 153, 0.14)';
      for (let x = 20; x < w; x += 38) for (let y = 20; y < h; y += 38) { ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill(); }
      if (Math.random() < 0.35) {
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(56,189,248,0.22)' : 'rgba(236,72,153,0.22)';
        ctx.fillRect(Math.random() * w * 0.7, Math.random() * h, 140 + Math.random() * 240, 8 + Math.random() * 18);
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();
    const ui = document.createElement('div');
    ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <span class="sp-tag px-4 py-1 bg-yellow-400 text-black font-mono text-xs font-black tracking-[0.3em] uppercase -rotate-2 mb-4 shadow-[4px_4px_0_#ec4899]">EARTH-1610 // MULTIVERSE BREACH</span>
      <h1 class="sp-name font-display text-7xl sm:text-9xl md:text-[10.5rem] text-white tracking-[0.12em] leading-none" style="text-shadow:6px 0 #ec4899,-6px 0 #38bdf8,0 8px 0 #4c1d95;">${displayName}</h1>
      <p class="sp-sub font-mono text-xs sm:text-base text-sky-300 tracking-[0.32em] mt-4 uppercase">THAT'S ALL IT IS... A LEAP OF FAITH.</p>
    `;
    overlay.appendChild(ui);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .from(ui.querySelector('.sp-name'), { scale: 0.4, rotation: -12, opacity: 0, duration: 0.5, ease: 'back.out(1.8)' }, 0.15)
        .from(ui.querySelector('.sp-sub'), { x: -40, opacity: 0, duration: 0.4 }, 0.65);
    }
    playSfx('spiderverse');
  } else if (entranceId === 'silent-hill-ent') {
    /* SILENT HILL — OTHERWORLD AIR-RAID SIREN + HALO OF THE SUN + ASH! */
    duration = 5300;
    overlay.style.background = 'radial-gradient(circle, #2a1207 0%, #0b0a0a 75%)';
    const ash = Array.from({ length: 90 }, () => ({ x: Math.random() * w, y: Math.random() * h, vy: 0.8 + Math.random() * 1.8, r: 1 + Math.random() * 2.5 }));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const a of ash) {
        a.y += a.vy; a.x += Math.sin(a.y * 0.02) * 0.8;
        if (a.y > h + 10) { a.y = -10; a.x = Math.random() * w; }
        ctx.fillStyle = 'rgba(231, 229, 228, 0.42)'; ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();
    const ui = document.createElement('div');
    ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <svg viewBox="0 0 140 140" class="sh-sigil w-32 h-32 mb-4" style="filter:drop-shadow(0 0 24px #ea580c);animation:steelBallSpin 14s linear infinite;">
        <circle cx="70" cy="70" r="56" fill="none" stroke="#ea580c" stroke-width="3.5" stroke-dasharray="10 6"/>
        <circle cx="70" cy="70" r="44" fill="none" stroke="#f97316" stroke-width="2"/>
        <circle cx="70" cy="24" r="10" fill="none" stroke="#f97316" stroke-width="2.5"/>
        <circle cx="30" cy="94" r="10" fill="none" stroke="#f97316" stroke-width="2.5"/>
        <circle cx="110" cy="94" r="10" fill="none" stroke="#f97316" stroke-width="2.5"/>
      </svg>
      <p class="font-mono text-xs tracking-[0.42em] text-orange-400 uppercase mb-2">IN MY RESTLESS DREAMS...</p>
      <h1 class="sh-name ent-font-cinzel font-black text-5xl sm:text-7xl md:text-8xl text-stone-200 tracking-[0.18em] uppercase leading-none" style="text-shadow:0 0 28px rgba(234,88,12,0.75);">${displayName}</h1>
      <p class="font-mono text-xs text-stone-400 tracking-[0.35em] mt-4 uppercase">WELCOME TO SILENT HILL</p>
    `;
    overlay.appendChild(ui);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .from(ui.querySelector('.sh-sigil'), { scale: 0.3, opacity: 0, duration: 0.8, ease: 'power3.out' }, 0.1)
        .from(ui.querySelector('.sh-name'), { opacity: 0, filter: 'blur(12px)', duration: 0.9 }, 0.5);
    }
    playSfx('silenthill');
  } else if (entranceId === 'matrix') {
    overlay.style.background = 'rgba(2, 8, 4, 0.97)';
    const chars = '01KADAVRAFLIX987654321'; const fontSize = 18; const cols = Math.ceil(w / fontSize);
    const drops = Array.from({ length: cols }, () => Math.random() * -30);
    const draw = () => {
      ctx.fillStyle = 'rgba(2, 8, 4, 0.14)'; ctx.fillRect(0, 0, w, h); ctx.font = `bold ${fontSize}px "JetBrains Mono", monospace`;
      for (let i = 0; i < drops.length; i++) {
        ctx.fillStyle = Math.random() > 0.85 ? '#dcfce7' : '#22c55e';
        ctx.fillText(chars[Math.floor(Math.random() * chars.length)], i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > h && Math.random() > 0.96) drops[i] = 0; drops[i] += 0.85;
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();
    const t = document.createElement('div');
    t.className = 'relative z-10 text-center px-6 select-none'; t.style.animation = 'entranceTitleReveal 4.1s ease forwards';
    t.innerHTML = `<p class="font-mono text-xs text-green-400 tracking-[0.5em] mb-3">ROOT SYSTEM OVERRIDE</p><h1 class="font-display text-7xl md:text-9xl text-green-400 tracking-[0.2em]" style="text-shadow:0 0 36px #22c55e;">${displayName}</h1>`;
    overlay.appendChild(t);
    playSfx('observer');
  } else {
    // 8 BESPOKE STUDIO-GRADE 1M CAPSTONE PRODUCTIONS (ZERO GENERIC FALLBACKS!)
    duration = _playCapstoneEntrance(entranceId, overlay, canvas, ctx, w, h, displayName);
  }

  _entranceTimeout = setTimeout(stopEntranceShow, duration);
}

function _playCapstoneEntrance(id, overlay, canvas, ctx, w, h, displayName) {
  const startTs = performance.now();

  /* ========================================================================
     1. GAME OF THRONES — A SONG OF ICE & FIRE (HBO ASTROLABE + DRAGON vs DIREWOLF + LONGCLAW)
     ======================================================================== */
  if (id === 'cap-got-entrance') {
    overlay.style.background = 'linear-gradient(90deg, #1b0603 0%, #090b12 50%, #031224 100%)';
    const fireEmbers = Array.from({ length: 110 }, () => ({
      x: Math.random() * w * 0.52, y: h + Math.random() * 140,
      vx: 1.2 + Math.random() * 2.8, vy: -(2.5 + Math.random() * 5.2),
      r: 1.4 + Math.random() * 3.8, hot: Math.random() > 0.4
    }));
    const snowShards = Array.from({ length: 120 }, () => ({
      x: w * 0.48 + Math.random() * w * 0.54, y: Math.random() * h,
      vx: -(1.6 + Math.random() * 3.6), vy: 1.2 + Math.random() * 3.4,
      r: 1.2 + Math.random() * 3.2, a: 0.35 + Math.random() * 0.65
    }));
    const clashSparks = Array.from({ length: 50 }, () => ({
      x: w / 2, y: Math.random() * h, vx: (Math.random() - 0.5) * 8, vy: (Math.random() - 0.5) * 6,
      r: 1 + Math.random() * 2.4, life: Math.random()
    }));

    let rot = 0;
    const draw = () => {
      const elapsed = (performance.now() - startTs) / 1000;
      ctx.fillStyle = 'rgba(7, 9, 16, 0.24)';
      ctx.fillRect(0, 0, w, h);
      rot += 0.008;

      // Ambient Left Dragonfire Glow vs Right Arctic Frost Glow
      const lg = ctx.createRadialGradient(w * 0.16, h * 0.65, 20, w * 0.16, h * 0.65, w * 0.48);
      lg.addColorStop(0, 'rgba(234, 88, 12, 0.24)'); lg.addColorStop(1, 'transparent');
      ctx.fillStyle = lg; ctx.fillRect(0, 0, w * 0.55, h);

      const rg = ctx.createRadialGradient(w * 0.84, h * 0.35, 20, w * 0.84, h * 0.35, w * 0.48);
      rg.addColorStop(0, 'rgba(56, 189, 248, 0.24)'); rg.addColorStop(1, 'transparent');
      ctx.fillStyle = rg; ctx.fillRect(w * 0.45, 0, w * 0.55, h);

      // Giant HBO Clockwork Astrolabe Rings behind center
      const R = Math.min(w, h) * 0.38;
      ctx.save(); ctx.translate(w / 2, h / 2);
      ctx.save(); ctx.rotate(rot);
      ctx.strokeStyle = 'rgba(217, 160, 82, 0.22)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 10; ctx.setLineDash([14, 18]);
      ctx.beginPath(); ctx.arc(0, 0, R * 0.92, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      ctx.save(); ctx.rotate(-rot * 1.4);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, R * 0.72, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * 0.62, Math.sin(a) * R * 0.62);
        ctx.lineTo(Math.cos(a) * R * 0.82, Math.sin(a) * R * 0.82); ctx.stroke();
      }
      ctx.restore();
      ctx.restore();

      // Left Half: Rising Valyrian Dragonfire Embers
      for (const e of fireEmbers) {
        e.x += e.vx; e.y += e.vy;
        if (e.y < -20 || e.x > w * 0.52) { e.x = Math.random() * w * 0.48; e.y = h + 15; }
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fillStyle = e.hot ? 'rgba(253, 224, 71, 0.82)' : 'rgba(234, 88, 12, 0.72)';
        ctx.fill();
      }

      // Right Half: White Walker Howling Blizzard Shards
      for (const s of snowShards) {
        s.x += s.vx; s.y += s.vy;
        if (s.y > h + 20 || s.x < w * 0.48) { s.x = w * 0.52 + Math.random() * w * 0.5; s.y = -15; }
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(rot * 4);
        ctx.fillStyle = `rgba(186, 230, 253, ${s.a})`;
        ctx.beginPath(); ctx.moveTo(0, -s.r * 1.6); ctx.lineTo(s.r, 0); ctx.lineTo(0, s.r * 1.6); ctx.lineTo(-s.r, 0); ctx.closePath(); ctx.fill();
        ctx.restore();
      }

      // Violent Ice-vs-Fire Collision Seam at Center
      if (elapsed > 0.65) {
        const seamGrad = ctx.createLinearGradient(0, 0, 0, h);
        seamGrad.addColorStop(0, 'transparent'); seamGrad.addColorStop(0.5, 'rgba(255,255,255,0.45)'); seamGrad.addColorStop(1, 'transparent');
        ctx.strokeStyle = seamGrad; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(w / 2, 0);
        for (let y = 0; y <= h; y += 36) ctx.lineTo(w / 2 + (Math.random() - 0.5) * 14, y);
        ctx.stroke();

        for (const sp of clashSparks) {
          sp.x += sp.vx; sp.y += sp.vy; sp.life -= 0.03;
          if (sp.life <= 0) { sp.x = w / 2; sp.y = h * 0.25 + Math.random() * h * 0.5; sp.vx = (Math.random() - 0.5) * 9; sp.vy = (Math.random() - 0.5) * 6; sp.life = 1; }
          ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
          ctx.fillStyle = sp.vx < 0 ? `rgba(251,146,60,${sp.life})` : `rgba(125,211,252,${sp.life})`;
          ctx.fill();
        }
      }

      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();

    const gDrg = _nextSvgId('gotdrg');
    const gWlf = _nextSvgId('gotwlf');
    const gBld = _nextSvgId('gotbld');
    const ui = document.createElement('div');
    ui.className = 'relative z-10 w-full h-full flex flex-col items-center justify-center px-6 select-none overflow-hidden';
    ui.innerHTML = `
      <!-- Act 1: Slamming Fire (Left) & Frost (Right) Clash Curtains -->
      <div class="got-curtain-l absolute inset-y-0 left-0 w-1/2 pointer-events-none z-20" style="background:linear-gradient(90deg,#450a0a,#ea580c 85%,#fef08a);opacity:0;"></div>
      <div class="got-curtain-r absolute inset-y-0 right-0 w-1/2 pointer-events-none z-20" style="background:linear-gradient(270deg,#082f49,#0284c7 85%,#e0f2fe);opacity:0;"></div>
      <div class="got-flash absolute inset-0 bg-white pointer-events-none z-30" style="opacity:0;"></div>

      <div class="got-stage relative z-10 flex flex-col items-center text-center">
        <!-- Museum-Grade Split Crest SVG: Targaryen Dragon (Left) + Longclaw Valyrian Sword (Center) + Stark Direwolf (Right) -->
        <svg viewBox="0 0 360 205" class="w-72 sm:w-[352px] md:w-[400px] mb-2 drop-shadow-[0_14px_40px_rgba(0,0,0,0.95)]">
          <defs>
            <linearGradient id="${gDrg}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="#f97316"/><stop offset="100%" stop-color="#7f1d1d"/>
            </linearGradient>
            <linearGradient id="${gWlf}" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ffffff"/><stop offset="45%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#0c4a6e"/>
            </linearGradient>
            <linearGradient id="${gBld}" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#94a3b8"/><stop offset="50%" stop-color="#ffffff"/><stop offset="100%" stop-color="#475569"/>
            </linearGradient>
          </defs>
          <!-- Outer Heraldic Ring -->
          <circle cx="180" cy="102" r="82" fill="rgba(5,8,16,0.72)" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="6 4"/>
          <circle cx="180" cy="102" r="74" fill="none" stroke="rgba(249,115,22,0.45)" stroke-width="2" stroke-dasharray="232 232" stroke-dashoffset="116"/>
          <circle cx="180" cy="102" r="74" fill="none" stroke="rgba(56,189,248,0.5)" stroke-width="2" stroke-dasharray="232 232" stroke-dashoffset="-116"/>

          <!-- LEFT: Roaring Targaryen Fire Dragon Profile -->
          <g class="got-dragon">
            <path d="M 164 46 C 142 36, 112 36, 94 52 L 74 36 L 86 60 C 66 66, 50 78, 42 94 L 84 90 L 58 108 L 96 104 C 82 120, 74 136, 86 154 C 110 154, 138 142, 164 132 Z" fill="url(#${gDrg})" stroke="#450a0a" stroke-width="2"/>
            <!-- Dragon Curved Horns & Flame Frills -->
            <path d="M 136 42 C 128 22, 110 14, 92 16 C 112 24, 120 34, 126 45 Z" fill="#f97316"/>
            <path d="M 152 44 C 150 26, 138 14, 124 12 C 138 24, 142 34, 144 46 Z" fill="#fef08a"/>
            <!-- Dragon Fierce Glowing Eye & Roaring Jaw -->
            <polygon points="108,74 124,78 112,84" fill="#fef9c3" style="filter:drop-shadow(0 0 8px #facc15);"/>
            <path d="M 64 96 L 106 94 L 90 105 Z" fill="#2a0602"/>
          </g>

          <!-- RIGHT: Snarling Stark Frost Direwolf Profile -->
          <g class="got-wolf">
            <path d="M 196 46 C 218 36, 248 38, 266 54 L 284 34 L 274 62 C 296 72, 310 86, 318 100 L 278 96 L 302 114 L 266 108 C 280 124, 286 140, 272 154 C 246 154, 220 142, 196 132 Z" fill="url(#${gWlf})" stroke="#082f49" stroke-width="2"/>
            <!-- Wolf Sharp Swept Ears & Fur Spikes -->
            <path d="M 224 44 L 236 16 L 246 44 Z M 244 48 L 260 22 L 262 52 Z" fill="#e0f2fe" stroke="#0369a1" stroke-width="1.2"/>
            <!-- Night-Ice Glowing Direwolf Eye & Snarl -->
            <polygon points="252,74 236,78 248,84" fill="#38bdf8" style="filter:drop-shadow(0 0 10px #38bdf8);"/>
            <path d="M 294 98 L 254 96 L 268 108 Z" fill="#041526"/>
          </g>

          <!-- CENTER: Plunging Longclaw Valyrian Steel Broadsword -->
          <g class="got-sword">
            <!-- Wolf Pommel -->
            <circle cx="180" cy="14" r="9" fill="#e2e8f0" stroke="#334155" stroke-width="1.8"/>
            <circle cx="177" cy="12" r="1.8" fill="#ef4444"/><circle cx="183" cy="12" r="1.8" fill="#38bdf8"/>
            <!-- Leather Grip -->
            <rect x="176" y="22" width="8" height="24" rx="1" fill="#27272a" stroke="#64748b" stroke-width="1"/>
            <!-- Swept Steel Crossguard -->
            <path d="M 152 44 Q 180 54 208 44 L 204 53 Q 180 61 156 53 Z" fill="#cbd5e1" stroke="#1e293b" stroke-width="1.5"/>
            <!-- Valyrian Steel Double-Edged Blade -->
            <polygon points="173,53 187,53 184,174 180,196 176,174" fill="url(#${gBld})" stroke="#1e293b" stroke-width="1.2"/>
            <line x1="180" y1="54" x2="180" y2="186" stroke="#334155" stroke-width="1.4" opacity="0.7"/>
          </g>
        </svg>

        <p class="got-tag ent-font-cinzel text-xs md:text-sm tracking-[0.42em] text-slate-300 uppercase mb-1.5">A SONG OF ICE AND FIRE // KUZEY'İN KRALI</p>
        <h1 class="got-name ent-font-cinzel font-black text-5xl sm:text-7xl md:text-8xl tracking-[0.14em] leading-none ent-icefire-text drop-shadow-[0_10px_28px_rgba(0,0,0,0.95)]">${displayName}</h1>
        <div class="w-64 h-[2px] my-4" style="background:linear-gradient(90deg,#ea580c,#ffffff,#38bdf8);"></div>
        <p class="got-sub ent-font-cinzel font-bold text-lg md:text-2xl tracking-[0.38em] text-sky-200 uppercase" style="text-shadow:0 0 24px rgba(56,189,248,0.65);">WINTER HAS ARRIVED</p>
      </div>
    `;
    overlay.appendChild(ui);

    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .fromTo(ui.querySelector('.got-curtain-l'), { x: '-100%', opacity: 0.92 }, { x: '0%', duration: 0.65, ease: 'power3.in' }, 0)
        .fromTo(ui.querySelector('.got-curtain-r'), { x: '100%', opacity: 0.92 }, { x: '0%', duration: 0.65, ease: 'power3.in' }, 0)
        .to(ui.querySelector('.got-flash'), { opacity: 0.9, duration: 0.08 }, 0.65)
        .to([ui.querySelector('.got-curtain-l'), ui.querySelector('.got-curtain-r')], { opacity: 0, duration: 0.35 }, 0.72)
        .to(ui.querySelector('.got-flash'), { opacity: 0, duration: 0.55, ease: 'power2.out' }, 0.73)
        .from(ui.querySelector('.got-sword'), { y: -220, opacity: 0, duration: 0.55, ease: 'power4.out' }, 0.7)
        .from(ui.querySelector('.got-dragon'), { x: 45, opacity: 0, duration: 0.6, ease: 'power3.out' }, 0.92)
        .from(ui.querySelector('.got-wolf'), { x: -45, opacity: 0, duration: 0.6, ease: 'power3.out' }, 0.92)
        .from(ui.querySelector('.got-name'), { scale: 1.24, opacity: 0, letterSpacing: '0.32em', duration: 0.75, ease: 'power3.out' }, 1.1)
        .from([ui.querySelector('.got-tag'), ui.querySelector('.got-sub')], { y: 18, opacity: 0, duration: 0.55, stagger: 0.14 }, 1.35);
    }
    playSfx('got');
    return 5400;
  }

  /* ========================================================================
     2. THE GODFATHER — 1972 COPPOLA NOIR MARIONETTE HAND + RISING SMOKE + ROSE PETALS
     ======================================================================== */
  if (id === 'cap-mafia-entrance') {
    overlay.style.background = '#050203';
    const petals = Array.from({ length: 38 }, () => ({
      x: Math.random() * w, y: -Math.random() * h,
      vx: -0.6 + Math.random() * 1.4, vy: 1.1 + Math.random() * 2.1,
      size: 6 + Math.random() * 9, rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.05,
      flip: Math.random() * Math.PI
    }));
    const smoke = Array.from({ length: 16 }, (_, i) => ({
      x: w * 0.15 + Math.random() * w * 0.7, y: h + i * 55,
      vy: -(0.45 + Math.random() * 0.55), r: 65 + Math.random() * 95, phase: Math.random() * Math.PI * 2
    }));

    let t = 0;
    const draw = () => {
      t += 0.015;
      ctx.fillStyle = 'rgba(5, 2, 3, 0.34)';
      ctx.fillRect(0, 0, w, h);

      // Dramatic Chiaroscuro Spotlight Cone from top center
      const spot = ctx.createRadialGradient(w / 2, h * 0.32, 30, w / 2, h * 0.48, Math.max(w, h) * 0.62);
      spot.addColorStop(0, 'rgba(255, 248, 240, 0.09)');
      spot.addColorStop(0.45, 'rgba(136, 19, 55, 0.08)');
      spot.addColorStop(1, 'rgba(0, 0, 0, 0.92)');
      ctx.fillStyle = spot; ctx.fillRect(0, 0, w, h);

      // Don Corleone Study Venetian Blind Light Slats
      ctx.save();
      ctx.fillStyle = 'rgba(255, 245, 230, 0.028)';
      for (let i = -3; i < 14; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * 68); ctx.lineTo(w, i * 68 - 110);
        ctx.lineTo(w, i * 68 - 84); ctx.lineTo(0, i * 68 + 26);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();

      // Curling Cigar Smoke Wisps
      for (const sm of smoke) {
        sm.y += sm.vy; sm.x += Math.sin(t + sm.phase) * 0.5;
        if (sm.y < -sm.r * 2) { sm.y = h + sm.r; sm.x = w * 0.15 + Math.random() * w * 0.7; }
        const sg = ctx.createRadialGradient(sm.x, sm.y, 4, sm.x, sm.y, sm.r);
        sg.addColorStop(0, 'rgba(220, 210, 205, 0.055)'); sg.addColorStop(1, 'transparent');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2); ctx.fill();
      }

      // Tumbling Velvet Crimson Sicilian Rose Petals
      for (const p of petals) {
        p.x += p.vx + Math.sin(t * 2 + p.flip) * 0.6;
        p.y += p.vy;
        p.rot += p.vr;
        p.flip += 0.035;
        if (p.y > h + 30) { p.y = -30; p.x = Math.random() * w; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, 0.45 + Math.abs(Math.cos(p.flip)) * 0.55);
        const pg = ctx.createRadialGradient(-p.size * 0.2, -p.size * 0.2, 1, 0, 0, p.size);
        pg.addColorStop(0, '#f43f5e'); pg.addColorStop(0.6, '#be123c'); pg.addColorStop(1, '#4c0519');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.bezierCurveTo(p.size, -p.size * 0.8, p.size, p.size * 0.6, 0, p.size);
        ctx.bezierCurveTo(-p.size, p.size * 0.6, -p.size, -p.size * 0.8, 0, -p.size);
        ctx.fill();
        ctx.restore();
      }

      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();

    const gRose = _nextSvgId('gfrose');
    const ui = document.createElement('div');
    ui.className = 'relative z-10 w-full h-full flex flex-col items-center justify-center px-6 select-none overflow-hidden';
    ui.innerHTML = `
      <!-- Authentic 2.39:1 Cinema Letterbox Bars -->
      <div class="gf-bar-top absolute top-0 left-0 right-0 h-[9vh] bg-black border-b border-white/10 z-20"></div>
      <div class="gf-bar-bot absolute bottom-0 left-0 right-0 h-[9vh] bg-black border-t border-white/10 z-20"></div>

      <div class="relative z-10 flex flex-col items-center text-center max-w-4xl">
        <!-- Iconic 1972 Marionette Puppeteer Hand & Taut Silver Strings SVG -->
        <svg viewBox="0 0 420 155" class="gf-hand w-72 sm:w-96 md:w-[440px] -mb-4 drop-shadow-[0_12px_28px_rgba(0,0,0,0.98)]">
          <!-- High-Contrast Noir Marionette Hand Holding Crossbar -->
          <g fill="#f5f5f4" stroke="#09090b" stroke-width="1.2">
            <!-- Wrist & Palm Silhouette -->
            <path d="M 164 4 L 240 4 L 246 24 C 258 26, 268 34, 266 44 C 264 52, 252 54, 242 50 L 238 66 C 234 72, 224 72, 220 65 L 216 54 L 208 69 C 204 75, 194 74, 192 67 L 190 54 L 180 68 C 175 74, 166 72, 165 64 L 166 46 C 154 48, 146 40, 148 32 C 150 24, 160 22, 168 24 Z"/>
          </g>
          <!-- Tilted Wooden Marionette Control Crossbar -->
          <line x1="36" y1="54" x2="384" y2="38" stroke="#f5f5f4" stroke-width="6.5" stroke-linecap="round"/>
          <line x1="210" y1="22" x2="210" y2="78" stroke="#d6d3d1" stroke-width="5" stroke-linecap="round"/>
          <!-- 5 Taut Silver Puppeteer Strings Connecting Directly to the Name Below -->
          <g class="gf-strings" stroke="rgba(255,255,255,0.78)" stroke-width="1.35">
            <line x1="62" y1="53" x2="62" y2="155"/>
            <line x1="136" y1="50" x2="136" y2="155"/>
            <line x1="210" y1="74" x2="210" y2="155"/>
            <line x1="284" y1="43" x2="284" y2="155"/>
            <line x1="358" y1="39" x2="358" y2="155"/>
          </g>
        </svg>

        <!-- Dramatic 1972 Serif Name Pulled Upward by the Puppet Strings -->
        <div class="gf-title-block">
          <p class="font-mono text-[11px] md:text-xs tracking-[0.52em] text-rose-500 uppercase mb-1">CASA NOSTRA // THE GODFATHER</p>
          <h1 class="ent-font-godfather font-black text-5xl sm:text-7xl md:text-8xl text-[#fafaf9] tracking-[0.08em] leading-none" style="text-shadow:0 8px 34px rgba(0,0,0,0.98), 0 0 2px rgba(255,255,255,0.45);">${displayName}</h1>
        </div>

        <!-- Sculpted Sicilian Crimson Rose & Gold Emblem -->
        <div class="gf-rose flex items-center gap-4 mt-5">
          <div class="w-16 md:w-24 h-[1px] bg-gradient-to-r from-transparent to-rose-700"></div>
          <svg viewBox="0 0 90 90" class="w-14 h-14 drop-shadow-[0_0_20px_rgba(225,29,72,0.65)]">
            <defs>
              <radialGradient id="${gRose}" cx="42%" cy="38%" r="60%">
                <stop offset="0%" stop-color="#fb7185"/><stop offset="48%" stop-color="#be123c"/><stop offset="100%" stop-color="#4c0519"/>
              </radialGradient>
            </defs>
            <path d="M 45 58 L 45 84 M 45 72 Q 30 64 24 72 Q 34 78 45 74 M 45 68 Q 60 60 66 68 Q 56 74 45 70" stroke="#15803d" stroke-width="2.6" fill="#14532d" stroke-linecap="round"/>
            <circle cx="45" cy="36" r="24" fill="#4c0519"/>
            <path d="M 24 38 C 20 18, 42 10, 56 18 C 72 26, 68 54, 48 58 C 30 60, 22 48, 24 38 Z" fill="url(#${gRose})" stroke="#881337" stroke-width="1.2"/>
            <path d="M 32 34 C 32 22, 48 20, 54 28 C 60 36, 52 48, 40 46 C 32 44, 34 32, 42 30 C 48 29, 50 38, 44 40" fill="none" stroke="#fda4af" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
          <div class="w-16 md:w-24 h-[1px] bg-gradient-to-l from-transparent to-rose-700"></div>
        </div>

        <p class="gf-quote ent-font-godfather italic text-base md:text-2xl text-zinc-300 tracking-[0.14em] mt-3">"Reddedemeyeceği Bir Teklif..."</p>
      </div>
    `;
    overlay.appendChild(ui);

    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .from(ui.querySelector('.gf-bar-top'), { y: '-100%', duration: 0.65, ease: 'power3.out' }, 0)
        .from(ui.querySelector('.gf-bar-bot'), { y: '100%', duration: 0.65, ease: 'power3.out' }, 0)
        .from(ui.querySelector('.gf-hand'), { y: -90, opacity: 0, duration: 0.9, ease: 'power3.out' }, 0.25)
        .from(ui.querySelector('.gf-strings'), { scaleY: 0, transformOrigin: 'top center', duration: 0.75, ease: 'power2.inOut' }, 0.65)
        .from(ui.querySelector('.gf-title-block'), { y: 65, opacity: 0, rotation: 2.2, duration: 1.05, ease: 'elastic.out(0.75, 0.55)' }, 1.1)
        .from(ui.querySelector('.gf-rose'), { scale: 0.3, opacity: 0, rotation: -18, duration: 0.85, ease: 'back.out(1.6)' }, 1.65)
        .from(ui.querySelector('.gf-quote'), { opacity: 0, y: 14, duration: 0.85, ease: 'power2.out' }, 2.1);
    }
    playSfx('godfather');
    return 5600;
  }

  /* ========================================================================
     3. GOLD EXPERIENCE REQUIEM (GER) — KING CRIMSON GLITCH -> TIME REWIND -> INFINITE "WHA—" ECHOES!
     ======================================================================== */
  if (id === 'cap-jojo-entrance') {
    overlay.style.background = '#090212';
    const shards = Array.from({ length: 72 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 9, vy: (Math.random() - 0.5) * 9,
      sz: 8 + Math.random() * 24, rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.14
    }));
    const kanji = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random() * w, y: Math.random() * h,
      vy: -(1.1 + Math.random() * 1.4), sz: 28 + Math.random() * 34,
      ch: i % 3 === 0 ? 'ド' : 'ゴ', gold: i % 2 === 0
    }));

    const romanNums = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    let clockAngle = 0;

    const draw = () => {
      const elapsed = (performance.now() - startTs) / 1000;
      const isTimeErase = elapsed < 0.88;
      const isRewind = elapsed >= 0.88 && elapsed < 1.45;

      if (isTimeErase) {
        // ACT 1: KING CRIMSON REALITY TEAR (Violent Red/Black Glitch)
        ctx.fillStyle = 'rgba(26, 2, 10, 0.35)';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 14; i++) {
          ctx.fillStyle = Math.random() > 0.5 ? 'rgba(220, 38, 38, 0.45)' : 'rgba(255, 255, 255, 0.14)';
          ctx.fillRect(0, Math.random() * h, w, 3 + Math.random() * 16);
        }
        for (const sh of shards) {
          sh.x += sh.vx; sh.y += sh.vy; sh.rot += sh.vr;
          ctx.save(); ctx.translate(sh.x, sh.y); ctx.rotate(sh.rot);
          ctx.fillStyle = 'rgba(225, 29, 72, 0.55)';
          ctx.beginPath(); ctx.moveTo(0, -sh.sz); ctx.lineTo(sh.sz * 0.6, sh.sz * 0.7); ctx.lineTo(-sh.sz * 0.7, sh.sz * 0.3); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
      } else {
        // ACT 2 & 3: RETURN TO ZERO — REWINDING COSMIC GOLD & VIOLET CLOCKWORK!
        ctx.fillStyle = 'rgba(11, 4, 24, 0.25)';
        ctx.fillRect(0, 0, w, h);
        clockAngle -= isRewind ? 0.16 : 0.018; // Reverses COUNTER-CLOCKWISE!

        // Divine Golden Light Rays radiating from center
        const cx = w / 2, cy = h / 2;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(clockAngle * 0.4);
        for (let i = 0; i < 12; i++) {
          ctx.rotate(Math.PI / 6);
          const rg = ctx.createLinearGradient(0, 0, Math.max(w, h) * 0.65, 0);
          rg.addColorStop(0, 'rgba(250, 204, 21, 0.16)'); rg.addColorStop(1, 'transparent');
          ctx.fillStyle = rg;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.max(w, h) * 0.65, -24); ctx.lineTo(Math.max(w, h) * 0.65, 24); ctx.closePath(); ctx.fill();
        }
        ctx.restore();

        // Giant Counter-Rotating Roman Numeral Time Clock
        const R = Math.min(w, h) * 0.38;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(clockAngle);
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.36)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, R * 0.82, 0, Math.PI * 2); ctx.stroke();
        ctx.font = '700 18px "Cinzel", serif'; ctx.fillStyle = 'rgba(254, 240, 138, 0.55)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        romanNums.forEach((rn, i) => {
          const a = (i * Math.PI) / 6 - Math.PI / 2;
          ctx.fillText(rn, Math.cos(a) * R * 0.91, Math.sin(a) * R * 0.91);
        });
        ctx.restore();

        // Reversed Time Glass Shards pulling inward then orbiting
        for (const sh of shards) {
          if (isRewind) {
            sh.x += (cx - sh.x) * 0.08; sh.y += (cy - sh.y) * 0.08;
          } else {
            sh.x -= sh.vx * 0.45; sh.y -= sh.vy * 0.45;
            if (sh.x < -30 || sh.x > w + 30 || sh.y < -30 || sh.y > h + 30) { sh.x = cx + (Math.random() - 0.5) * 160; sh.y = cy + (Math.random() - 0.5) * 160; }
          }
          sh.rot -= sh.vr;
          ctx.save(); ctx.translate(sh.x, sh.y); ctx.rotate(sh.rot);
          ctx.fillStyle = 'rgba(250, 204, 21, 0.42)';
          ctx.strokeStyle = 'rgba(192, 132, 252, 0.7)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(0, -sh.sz * 0.7); ctx.lineTo(sh.sz * 0.5, sh.sz * 0.6); ctx.lineTo(-sh.sz * 0.5, sh.sz * 0.4); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        }

        // Bold Menacing JoJo Kanji (ゴゴゴ / ドドド)
        for (const k of kanji) {
          k.y += k.vy; if (k.y < -60) { k.y = h + 60; k.x = Math.random() * w; }
          ctx.font = `900 ${k.sz}px "Noto Serif JP", serif`;
          ctx.fillStyle = k.gold ? 'rgba(250, 204, 21, 0.22)' : 'rgba(192, 132, 252, 0.24)';
          ctx.fillText(k.ch, k.x, k.y);
        }
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();

    const gReq = _nextSvgId('reqarr');
    const ui = document.createElement('div');
    ui.className = 'relative z-10 w-full h-full flex flex-col items-center justify-center px-6 select-none overflow-hidden';
    ui.innerHTML = `
      <!-- Act 1: King Crimson Glitch Alert -->
      <div class="ger-kc-phase absolute inset-0 flex flex-col items-center justify-center z-30 pointer-events-none" style="animation:gerChromaticGlitch 0.25s infinite;">
        <p class="font-mono text-sm md:text-lg text-red-500 tracking-[0.55em] font-extrabold bg-black/80 border border-red-600 px-5 py-2">TIME ERASED // 時間は吹き飛んだ</p>
      </div>

      <!-- Rewind Golden Flash & Shockwave -->
      <div class="ger-flash absolute inset-0 bg-gradient-to-br from-amber-200 via-white to-[#e2caa0] pointer-events-none z-40" style="opacity:0;"></div>

      <!-- Act 2 & 3: GOLD EXPERIENCE REQUIEM — INFINITE ZERO ECHOES -->
      <div class="ger-main relative z-20 flex flex-col items-center text-center">
        <!-- Museum-Grade Golden Beetle Requiem Stand Arrow SVG -->
        <svg viewBox="0 0 180 175" class="ger-arrow w-36 md:w-44 mb-1 drop-shadow-[0_0_32px_rgba(250,204,21,0.9)]">
          <defs>
            <linearGradient id="${gReq}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fef9c3"/><stop offset="42%" stop-color="#facc15"/><stop offset="78%" stop-color="#ca8a04"/><stop offset="100%" stop-color="#713f12"/>
            </linearGradient>
          </defs>
          <!-- Sacred Halo Ring -->
          <circle cx="90" cy="86" r="72" fill="none" stroke="rgba(250,204,21,0.45)" stroke-width="2" stroke-dasharray="8 6"/>
          <circle cx="90" cy="86" r="56" fill="rgba(88,28,135,0.35)" stroke="#c084fc" stroke-width="1.6"/>
          <!-- Sculpted Requiem Arrowhead Pointing Down -->
          <path d="M 90 166 L 44 74 L 74 88 L 78 14 L 102 14 L 106 88 L 136 74 Z" fill="url(#${gReq})" stroke="#451a03" stroke-width="2.2"/>
          <!-- Ornate Engraved Scarab Beetle Mounted on the Arrowhead -->
          <ellipse cx="90" cy="96" rx="18" ry="26" fill="#ca8a04" stroke="#fef9c3" stroke-width="1.8"/>
          <path d="M 72 92 Q 90 82 108 92 M 90 70 L 90 122" stroke="#451a03" stroke-width="2"/>
          <!-- Scarab Wing Flourishes -->
          <path d="M 72 86 C 54 78, 52 102, 72 106 M 108 86 C 126 78, 128 102, 108 106" fill="none" stroke="#fef08a" stroke-width="2.4"/>
          <!-- Glowing Requiem Amethyst Core -->
          <polygon points="90,82 99,96 90,110 81,96" fill="#a855f7" stroke="#ffffff" stroke-width="1.4" style="filter:drop-shadow(0 0 12px #c084fc);"/>
        </svg>

        <p class="ger-wha font-mono text-xs md:text-sm tracking-[0.52em] text-amber-300 uppercase mb-2 font-bold">
          WHA— &nbsp;·&nbsp; WHA— &nbsp;·&nbsp; WHA— &nbsp;·&nbsp; RETURN TO ZERO
        </p>

        <!-- ICONIC 5-LAYER INFINITE DIAVOLO ECHO TRAIL BEHIND DISPLAY NAME! -->
        <div class="relative inline-block">
          <h1 class="ger-echo-4 absolute inset-0 font-display text-6xl sm:text-8xl md:text-9xl tracking-[0.14em] leading-none text-[#c8a96e]/30 pointer-events-none select-none">${displayName}</h1>
          <h1 class="ger-echo-3 absolute inset-0 font-display text-6xl sm:text-8xl md:text-9xl tracking-[0.14em] leading-none text-[#e2caa0]/45 pointer-events-none select-none">${displayName}</h1>
          <h1 class="ger-echo-2 absolute inset-0 font-display text-6xl sm:text-8xl md:text-9xl tracking-[0.14em] leading-none text-sky-300/55 pointer-events-none select-none">${displayName}</h1>
          <h1 class="ger-echo-1 absolute inset-0 font-display text-6xl sm:text-8xl md:text-9xl tracking-[0.14em] leading-none text-amber-300/75 pointer-events-none select-none">${displayName}</h1>
          <h1 class="ger-echo-0 relative font-display text-6xl sm:text-8xl md:text-9xl tracking-[0.14em] leading-none text-white" style="text-shadow:0 0 38px #eab308, 0 0 65px #a855f7;">${displayName}</h1>
        </div>

        <p class="ger-sub ent-font-jp text-lg md:text-2xl text-amber-200 tracking-[0.26em] mt-4">終わりがないのが終わり</p>
        <p class="font-mono text-xs md:text-sm text-zinc-200 mt-2 px-5 py-1.5 border border-amber-400/60 bg-zinc-900/75 tracking-[0.26em] uppercase">
          GOLD EXPERIENCE REQUIEM // GERÇEĞE ASLA ULAŞAMAYACAKSIN
        </p>
      </div>
    `;
    overlay.appendChild(ui);

    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .set(ui.querySelector('.ger-main'), { opacity: 0 })
        .to(ui.querySelector('.ger-kc-phase'), { opacity: 0, duration: 0.1 }, 0.88)
        .to(ui.querySelector('.ger-flash'), { opacity: 0.96, duration: 0.12 }, 0.88)
        .set(ui.querySelector('.ger-main'), { opacity: 1 }, 0.98)
        .to(ui.querySelector('.ger-flash'), { opacity: 0, duration: 0.65, ease: 'power3.out' }, 1.0)
        .from(ui.querySelector('.ger-arrow'), { y: -180, scale: 1.5, opacity: 0, duration: 0.55, ease: 'power4.out' }, 1.0)
        .from(ui.querySelector('.ger-echo-0'), { scale: 1.3, opacity: 0, duration: 0.45, ease: 'expo.out' }, 1.15)
        // Infinite Echo Trail Fan-Out!
        .to(ui.querySelector('.ger-echo-1'), { x: -16, y: -10, scale: 0.96, duration: 0.55, ease: 'power3.out' }, 1.32)
        .to(ui.querySelector('.ger-echo-2'), { x: -34, y: -20, scale: 0.91, duration: 0.65, ease: 'power3.out' }, 1.38)
        .to(ui.querySelector('.ger-echo-3'), { x: -54, y: -32, scale: 0.86, duration: 0.75, ease: 'power3.out' }, 1.44)
        .to(ui.querySelector('.ger-echo-4'), { x: -76, y: -44, scale: 0.80, duration: 0.85, ease: 'power3.out' }, 1.50)
        .from([ui.querySelector('.ger-wha'), ui.querySelector('.ger-sub')], { opacity: 0, y: 14, duration: 0.5, stagger: 0.15 }, 1.45);
    } else {
      setTimeout(() => { ui.querySelector('.ger-kc-phase')?.remove(); }, 880);
    }
    playSfx('requiem');
    return 5600;
  }

  /* ========================================================================
     4. AVE, TRUE TO CAESAR (SPQR) — IMPERIAL BANNERS + AQUILA WAR EAGLE + COLOSSEUM BRAZIERS
     ======================================================================== */
  if (id === 'cap-lejyon-entrance') {
    overlay.style.background = 'radial-gradient(circle at 50% 25%, #3b0909 0%, #140303 65%, #070101 100%)';
    const embers = Array.from({ length: 130 }, () => ({
      x: Math.random() < 0.5 ? Math.random() * w * 0.28 : w * 0.72 + Math.random() * w * 0.28,
      y: h + Math.random() * 140,
      vx: (Math.random() - 0.5) * 1.6, vy: -(2.2 + Math.random() * 4.8),
      r: 1.2 + Math.random() * 3.4, gold: Math.random() > 0.38, a: 0.3 + Math.random() * 0.65
    }));
    let t = 0;
    const draw = () => {
      t += 0.015;
      ctx.fillStyle = 'rgba(15, 3, 3, 0.24)';
      ctx.fillRect(0, 0, w, h);

      // Volumetric Golden Imperial Sunlight God-Rays from top center
      ctx.save();
      for (let i = -3; i <= 3; i++) {
        const rayX = w / 2 + i * (w * 0.14) + Math.sin(t + i) * 28;
        const rg = ctx.createLinearGradient(w / 2, 0, rayX, h);
        rg.addColorStop(0, 'rgba(250, 204, 21, 0.13)');
        rg.addColorStop(0.65, 'rgba(185, 28, 28, 0.05)');
        rg.addColorStop(1, 'transparent');
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.moveTo(w / 2 - 22, 0); ctx.lineTo(w / 2 + 22, 0); ctx.lineTo(rayX + 95, h); ctx.lineTo(rayX - 95, h); ctx.closePath(); ctx.fill();
      }
      ctx.restore();

      // Blazing Colosseum Brazier Glows at bottom-left & bottom-right
      [w * 0.12, w * 0.88].forEach(bx => {
        const bg = ctx.createRadialGradient(bx, h, 10, bx, h, 260 + Math.sin(t * 7) * 22);
        bg.addColorStop(0, 'rgba(251, 191, 36, 0.42)');
        bg.addColorStop(0.45, 'rgba(220, 38, 38, 0.22)');
        bg.addColorStop(1, 'transparent');
        ctx.fillStyle = bg; ctx.fillRect(bx - 290, h - 290, 580, 290);
      });

      // Rising Roman Torch Embers & Bronze Dust
      for (const e of embers) {
        e.y += e.vy; e.x += e.vx + Math.sin(t * 2 + e.y * 0.015) * 0.65;
        if (e.y < -15) {
          e.y = h + 15;
          e.x = Math.random() < 0.5 ? Math.random() * w * 0.34 : w * 0.66 + Math.random() * w * 0.34;
        }
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fillStyle = e.gold ? `rgba(250, 204, 21, ${e.a})` : `rgba(239, 68, 68, ${e.a})`;
        ctx.fill();
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();

    const gGold = _nextSvgId('spqrg');
    const gSteel = _nextSvgId('spqrs');
    const ui = document.createElement('div');
    ui.className = 'relative z-10 w-full h-full flex items-center justify-center px-6 select-none overflow-hidden';
    ui.innerHTML = `
      <!-- Twin Unfurling Imperial Crimson Roman Vexillum Banners (Left & Right) -->
      <div class="spqr-banner-l hidden md:flex flex-col items-center justify-between absolute top-0 left-8 lg:left-14 w-24 h-[78vh] bg-gradient-to-b from-[#991b1b] via-[#7f1d1d] to-[#450a0a] border-x-4 border-[#eab308] shadow-[0_20px_50px_rgba(0,0,0,0.9)] py-8 z-10" style="clip-path:polygon(0 0,100% 0,100% 88%,50% 100%,0 88%);">
        <div class="w-full border-y-2 border-[#facc15]/70 py-2 text-center ent-font-cinzel font-black text-amber-300 text-lg tracking-widest">LEGIO</div>
        <div class="flex flex-col items-center gap-4 ent-font-cinzel font-black text-3xl text-[#fef08a] drop-shadow"><span>S</span><span>P</span><span>Q</span><span>R</span></div>
        <div class="text-amber-400 text-2xl">✦</div>
      </div>
      <div class="spqr-banner-r hidden md:flex flex-col items-center justify-between absolute top-0 right-8 lg:right-14 w-24 h-[78vh] bg-gradient-to-b from-[#991b1b] via-[#7f1d1d] to-[#450a0a] border-x-4 border-[#eab308] shadow-[0_20px_50px_rgba(0,0,0,0.9)] py-8 z-10" style="clip-path:polygon(0 0,100% 0,100% 88%,50% 100%,0 88%);">
        <div class="w-full border-y-2 border-[#facc15]/70 py-2 text-center ent-font-cinzel font-black text-amber-300 text-lg tracking-widest">CAESAR</div>
        <div class="flex flex-col items-center gap-4 ent-font-cinzel font-black text-3xl text-[#fef08a] drop-shadow"><span>S</span><span>P</span><span>Q</span><span>R</span></div>
        <div class="text-amber-400 text-2xl">✦</div>
      </div>

      <div class="spqr-center relative z-20 flex flex-col items-center text-center max-w-3xl">
        <!-- Museum-Grade Imperial Roman Aquila Golden War Eagle + Crossed Gladius + Laurel Wreath + SPQR Signum SVG -->
        <svg viewBox="0 0 380 215" class="spqr-aquila w-72 sm:w-96 md:w-[430px] mb-1 drop-shadow-[0_14px_38px_rgba(234,179,8,0.45)]">
          <defs>
            <linearGradient id="${gGold}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fef9c3"/><stop offset="40%" stop-color="#facc15"/><stop offset="75%" stop-color="#ca8a04"/><stop offset="100%" stop-color="#713f12"/>
            </linearGradient>
            <linearGradient id="${gSteel}" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#94a3b8"/><stop offset="50%" stop-color="#f8fafc"/><stop offset="100%" stop-color="#475569"/>
            </linearGradient>
          </defs>

          <!-- Crossed Roman Gladius Short Swords behind Eagle -->
          <g opacity="0.88">
            <g transform="rotate(-34 190 112)">
              <polygon points="184,18 196,18 194,175 190,192 186,175" fill="url(#${gSteel})" stroke="#1e293b" stroke-width="1.2"/>
              <rect x="174" y="170" width="32" height="7" rx="2" fill="url(#${gGold})"/>
              <rect x="186" y="177" width="8" height="18" fill="#7f1d1d"/>
              <circle cx="190" cy="197" r="5" fill="url(#${gGold})"/>
            </g>
            <g transform="rotate(34 190 112)">
              <polygon points="184,18 196,18 194,175 190,192 186,175" fill="url(#${gSteel})" stroke="#1e293b" stroke-width="1.2"/>
              <rect x="174" y="170" width="32" height="7" rx="2" fill="url(#${gGold})"/>
              <rect x="186" y="177" width="8" height="18" fill="#7f1d1d"/>
              <circle cx="190" cy="197" r="5" fill="url(#${gGold})"/>
            </g>
          </g>

          <!-- Imperial Golden Laurel Wreath Framing the Aquila -->
          <g fill="url(#${gGold})" stroke="#713f12" stroke-width="1">
            <path d="M 118 178 C 86 156, 74 126, 86 108 C 94 126, 108 152, 128 170 Z"/>
            <path d="M 96 146 C 72 118, 72 86, 90 76 C 92 96, 100 118, 110 136 Z"/>
            <path d="M 90 106 C 78 76, 90 48, 112 48 C 104 66, 102 84, 104 102 Z"/>
            <path d="M 262 178 C 294 156, 306 126, 294 108 C 286 126, 272 152, 252 170 Z"/>
            <path d="M 284 146 C 308 118, 308 86, 290 76 C 288 96, 280 118, 270 136 Z"/>
            <path d="M 290 106 C 302 76, 290 48, 268 48 C 276 66, 278 84, 276 102 Z"/>
          </g>

          <!-- SPREADING GOLDEN ROMAN AQUILA (IMPERIAL WAR EAGLE) -->
          <g fill="url(#${gGold})" stroke="#451a03" stroke-width="1.6">
            <!-- Left Spreading Feathered Wing -->
            <path d="M 176 76 C 140 50, 88 22, 26 24 C 44 42, 62 48, 74 52 C 50 56, 38 64, 34 72 C 58 72, 76 72, 92 74 C 66 80, 54 90, 50 98 C 76 96, 100 92, 116 90 C 96 100, 84 110, 84 116 C 118 112, 148 104, 174 98 Z"/>
            <!-- Right Spreading Feathered Wing -->
            <path d="M 204 76 C 240 50, 292 22, 354 24 C 336 42, 318 48, 306 52 C 330 56, 342 64, 346 72 C 322 72, 304 72, 288 74 C 314 80, 326 90, 330 98 C 304 96, 280 92, 264 90 C 284 100, 296 110, 296 116 C 262 112, 232 104, 206 98 Z"/>
            <!-- Eagle Crowned Head (Looking Left) & Torso Shield -->
            <path d="M 190 30 C 176 30, 168 40, 166 52 L 154 56 L 168 62 C 168 78, 172 112, 190 132 C 208 112, 212 78, 212 62 C 212 42, 204 30, 190 30 Z"/>
            <!-- Tail Feathers -->
            <path d="M 178 124 L 166 154 L 190 146 L 214 154 L 202 124 Z"/>
          </g>
          <!-- Glowing Crimson Eagle Eye & Jupiter Thunderbolts in Talons -->
          <circle cx="177" cy="48" r="2.6" fill="#dc2626"/>
          <path d="M 134 140 L 162 134 L 156 142 L 224 142 L 218 134 L 246 140 L 218 148 L 224 140 L 156 140 L 162 148 Z" fill="#fef08a" stroke="#b45309" stroke-width="1"/>

          <!-- Embossed Crimson & Gold SPQR Military Tablet -->
          <rect x="132" y="156" width="116" height="38" rx="3" fill="#7f1d1d" stroke="url(#${gGold})" stroke-width="3"/>
          <text x="190" y="183" text-anchor="middle" fill="#fef08a" font-family="'Cinzel', serif" font-weight="900" font-size="25" letter-spacing="7">SPQR</text>
        </svg>

        <p class="spqr-tag ent-font-cinzel text-xs md:text-sm tracking-[0.46em] text-amber-400 uppercase mb-1.5 font-bold">AVE, TRUE TO CAESAR // IMPERATOR ROMANORUM</p>
        <h1 class="spqr-name ent-font-cinzel font-black text-5xl sm:text-7xl md:text-8xl tracking-[0.14em] leading-none ent-gold-text drop-shadow-[0_10px_28px_rgba(0,0,0,0.95)]">${displayName}</h1>
        <div class="w-64 h-[2px] my-4" style="background:linear-gradient(90deg,transparent,#eab308,#dc2626,#eab308,transparent);"></div>
        <p class="spqr-sub ent-font-cinzel font-bold text-xl md:text-3xl tracking-[0.38em] text-amber-200 uppercase" style="text-shadow:0 0 24px rgba(234,179,8,0.6);">VENI · VIDI · VICI</p>
      </div>
    `;
    overlay.appendChild(ui);

    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .from(ui.querySelector('.spqr-banner-l'), { y: '-100%', duration: 0.78, ease: 'power3.out' }, 0.08)
        .from(ui.querySelector('.spqr-banner-r'), { y: '-100%', duration: 0.78, ease: 'power3.out' }, 0.08)
        .from(ui.querySelector('.spqr-aquila'), { scale: 1.5, y: -55, opacity: 0, duration: 0.75, ease: 'expo.out' }, 0.42)
        .from(ui.querySelector('.spqr-name'), { scale: 0.8, opacity: 0, letterSpacing: '0.32em', duration: 0.7, ease: 'power3.out' }, 0.85)
        .from([ui.querySelector('.spqr-tag'), ui.querySelector('.spqr-sub')], { y: 16, opacity: 0, duration: 0.55, stagger: 0.16 }, 1.15);
    }
    playSfx('caesar');
    return 5400;
  }

  /* ========================================================================
     5. STAR WARS — GÜCÜN TA KENDİSİ (CROSSED IGNITING LIGHTSABERS + HYPERSPACE JUMP)
     ======================================================================== */
  if (id === 'cap-sw-entrance') {
    overlay.style.background = 'radial-gradient(circle at center, #081a38 0%, #02050d 75%)';
    const stars = Array.from({ length: 210 }, () => ({ a: Math.random() * Math.PI * 2, z: Math.random(), blue: Math.random() > 0.35 }));
    const draw = () => {
      const elapsed = (performance.now() - startTs) / 1000;
      const warp = elapsed > 1.1 ? 0.048 : 0.009;
      ctx.fillStyle = 'rgba(2, 5, 13, 0.25)'; ctx.fillRect(0, 0, w, h);
      for (const s of stars) {
        s.z -= warp; if (s.z <= 0.03) { s.z = 1; s.a = Math.random() * Math.PI * 2; }
        const r = (1 - s.z) * Math.max(w, h) * 0.75;
        const streak = (elapsed > 1.1 ? 95 : 16) * (1 - s.z);
        ctx.strokeStyle = s.blue ? '#bae6fd' : '#fecaca';
        ctx.lineWidth = 2.4 * (1 - s.z) + 0.5;
        ctx.beginPath();
        ctx.moveTo(w / 2 + Math.cos(s.a) * r, h / 2 + Math.sin(s.a) * r);
        ctx.lineTo(w / 2 + Math.cos(s.a) * (r + streak), h / 2 + Math.sin(s.a) * (r + streak));
        ctx.stroke();
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();

    const ui = document.createElement('div');
    ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <!-- Twin Crossed Igniting Lightsabers SVG -->
      <svg viewBox="0 0 280 150" class="w-60 md:w-72 mb-2 overflow-visible">
        <!-- Jedi Blue Lightsaber -->
        <g transform="rotate(38 140 85)">
          <rect x="135" y="114" width="10" height="32" rx="2" fill="#94a3b8" stroke="#1e293b" stroke-width="1.5"/>
          <rect class="sw-blade-l" x="136.5" y="4" width="7" height="110" rx="3.5" fill="#ffffff" style="filter:drop-shadow(0 0 12px #38bdf8) drop-shadow(0 0 26px #0284c7);"/>
        </g>
        <!-- Sith Crimson Lightsaber -->
        <g transform="rotate(-38 140 85)">
          <rect x="135" y="114" width="10" height="32" rx="2" fill="#27272a" stroke="#71717a" stroke-width="1.5"/>
          <rect class="sw-blade-r" x="136.5" y="4" width="7" height="110" rx="3.5" fill="#ffffff" style="filter:drop-shadow(0 0 12px #ef4444) drop-shadow(0 0 26px #dc2626);"/>
        </g>
        <circle class="sw-clash" cx="140" cy="86" r="14" fill="#ffffff" style="filter:blur(4px) drop-shadow(0 0 24px #fef08a);"/>
      </svg>
      <p class="font-mono text-xs md:text-sm tracking-[0.48em] text-sky-300 uppercase mb-2">GÜCÜN TA KENDİSİ // HYPERSPACE JUMP</p>
      <h1 class="sw-name ent-font-cinzel font-black text-5xl sm:text-7xl md:text-8xl text-white tracking-[0.16em] leading-none" style="text-shadow:0 0 36px #38bdf8, 0 0 70px rgba(239,68,68,0.5);">${displayName}</h1>
      <p class="font-display text-2xl md:text-4xl tracking-[0.34em] text-amber-300 mt-4">MAY THE FORCE BE WITH YOU</p>
    `;
    overlay.appendChild(ui);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .from([ui.querySelector('.sw-blade-l'), ui.querySelector('.sw-blade-r')], { scaleY: 0, transformOrigin: 'bottom center', duration: 0.45, ease: 'power4.out' }, 0.1)
        .from(ui.querySelector('.sw-clash'), { scale: 0, opacity: 0, duration: 0.3 }, 0.45)
        .from(ui.querySelector('.sw-name'), { scale: 0.72, opacity: 0, duration: 0.75, ease: 'expo.out' }, 0.65);
    }
    playSfx('saber');
    return 5000;
  }

  /* ========================================================================
     6. FALLOUT OVERSEER — MASSIVE VAULT 13 ARMORED GEAR DOOR ROLLING OPEN
     ======================================================================== */
  if (id === 'cap-fo-entrance') {
    overlay.style.background = 'radial-gradient(circle at center, #0c224f 0%, #040914 78%)';
    const sparks = Array.from({ length: 65 }, () => ({ x: w / 2, y: h / 2, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, a: Math.random() }));
    const draw = () => {
      ctx.fillStyle = 'rgba(4, 9, 20, 0.25)'; ctx.fillRect(0, 0, w, h);
      for (const s of sparks) {
        s.x += s.vx; s.y += s.vy; s.a -= 0.015;
        if (s.a <= 0) { s.x = w / 2 + (Math.random() - 0.5) * 160; s.y = h / 2 + (Math.random() - 0.5) * 160; s.a = 0.85; }
        ctx.fillStyle = `rgba(250, 204, 21, ${s.a})`;
        ctx.fillRect(s.x, s.y, 2.5, 2.5);
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();

    const gVd = _nextSvgId('vdoor');
    const ui = document.createElement('div');
    ui.className = 'relative z-10 w-full h-full flex items-center justify-center px-6 select-none overflow-hidden';
    ui.innerHTML = `
      <!-- Rolling Armored Vault 13 Steel Gear Door -->
      <svg viewBox="0 0 260 260" class="fo-door absolute w-72 sm:w-96 md:w-[420px] z-20 drop-shadow-[0_24px_60px_rgba(0,0,0,0.95)]">
        <defs><radialGradient id="${gVd}" cx="35%" cy="35%" r="70%"><stop offset="0%" stop-color="#64748b"/><stop offset="60%" stop-color="#334155"/><stop offset="100%" stop-color="#0f172a"/></radialGradient></defs>
        <circle cx="130" cy="130" r="116" fill="none" stroke="#eab308" stroke-width="24" stroke-dasharray="30 22"/>
        <circle cx="130" cy="130" r="102" fill="url(#${gVd})" stroke="#facc15" stroke-width="5"/>
        <circle cx="130" cy="130" r="78" fill="#1e3a8a" stroke="#94a3b8" stroke-width="4"/>
        <text x="130" y="154" text-anchor="middle" fill="#facc15" font-family="'Black Ops One', 'Bebas Neue', sans-serif" font-size="84">13</text>
      </svg>

      <div class="fo-reveal relative z-10 text-center">
        <p class="font-mono text-xs md:text-sm tracking-[0.46em] text-amber-400 uppercase mb-2">VAULT-TEC INDUSTRIES // SECTOR 13 UNLOCKED</p>
        <h1 class="ent-font-tf2 text-6xl sm:text-8xl md:text-9xl text-amber-300 tracking-[0.12em] leading-none" style="text-shadow:0 0 34px rgba(234,179,8,0.7), 4px 4px 0 #1e3a8a;">${displayName}</h1>
        <p class="font-mono text-sm md:text-xl text-sky-200 tracking-[0.34em] mt-4 border border-amber-400/50 bg-blue-950/75 px-5 py-2 inline-block">WELCOME HOME, OVERSEER</p>
      </div>
    `;
    overlay.appendChild(ui);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .from(ui.querySelector('.fo-door'), { scale: 1.25, opacity: 0, duration: 0.45, ease: 'power3.out' }, 0)
        .to(ui.querySelector('.fo-door'), { rotation: 210, x: w * 0.65, opacity: 0.15, duration: 1.8, ease: 'power2.inOut' }, 0.55)
        .from(ui.querySelector('.fo-reveal'), { scale: 0.78, opacity: 0, duration: 0.8, ease: 'power3.out' }, 1.15);
    } else {
      setTimeout(() => {
        const d = ui.querySelector('.fo-door');
        if (d) { d.style.transition = 'all 1.6s ease'; d.style.transform = 'translateX(65vw) rotate(210deg)'; d.style.opacity = '0.15'; }
      }, 550);
    }
    playSfx('vault');
    return 5100;
  }

  /* ========================================================================
     7. KÜLTÜRÜN SESİ (RAP) — SPINNING GOLD PLATINUM VINYL + 48-BAND 808 SPECTRUM + CROWN
     ======================================================================== */
  if (id === 'cap-rap-entrance') {
    overlay.style.background = 'radial-gradient(circle at 50% 40%, #2a1b04 0%, #070502 80%)';
    let t = 0;
    const draw = () => {
      t += 0.08;
      ctx.fillStyle = 'rgba(7, 5, 2, 0.28)'; ctx.fillRect(0, 0, w, h);
      // 48-Band Live Golden 808 Spectrum Bars
      const bars = 48, bw = w / bars;
      for (let i = 0; i < bars; i++) {
        const distCenter = 1 - Math.abs(i - bars / 2) / (bars / 2);
        const bh = 30 + (Math.abs(Math.sin(t + i * 0.35)) * 180 + Math.abs(Math.cos(t * 0.7 - i * 0.2)) * 80) * (0.45 + distCenter * 0.7);
        const bg = ctx.createLinearGradient(0, h, 0, h - bh);
        bg.addColorStop(0, 'rgba(234, 179, 8, 0.55)'); bg.addColorStop(1, 'rgba(254, 240, 138, 0.05)');
        ctx.fillStyle = bg; ctx.fillRect(i * bw + 2, h - bh, bw - 4, bh);
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();

    const gVin = _nextSvgId('vin');
    const ui = document.createElement('div');
    ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <svg viewBox="0 0 180 180" class="w-40 md:w-48 mb-3 drop-shadow-[0_0_32px_rgba(250,204,21,0.55)]" style="animation:vinylSpin 4.5s linear infinite;">
        <defs><linearGradient id="${gVin}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="#eab308"/><stop offset="100%" stop-color="#713f12"/></linearGradient></defs>
        <circle cx="90" cy="90" r="84" fill="url(#${gVin})" stroke="#fef9c3" stroke-width="2"/>
        <circle cx="90" cy="90" r="70" fill="none" stroke="rgba(0,0,0,0.28)" stroke-width="1.5"/>
        <circle cx="90" cy="90" r="56" fill="none" stroke="rgba(0,0,0,0.28)" stroke-width="1.5"/>
        <circle cx="90" cy="90" r="42" fill="none" stroke="rgba(0,0,0,0.28)" stroke-width="1.5"/>
        <circle cx="90" cy="90" r="28" fill="#18181b" stroke="#facc15" stroke-width="2.5"/>
        <text x="90" y="87" text-anchor="middle" fill="#facc15" font-family="'Bebas Neue', sans-serif" font-size="13" letter-spacing="2">PLATINUM</text>
        <text x="90" y="101" text-anchor="middle" fill="#ffffff" font-family="'JetBrains Mono', monospace" font-size="8">1M KARMA</text>
        <circle cx="90" cy="90" r="4.5" fill="#09090b"/>
      </svg>
      <p class="font-mono text-xs md:text-sm tracking-[0.48em] text-amber-400 uppercase mb-1">KÜLTÜRÜN SESİ // GOLD RECORD CERTIFIED</p>
      <h1 class="rap-name ent-font-tf2 text-6xl sm:text-8xl md:text-9xl ent-gold-text tracking-[0.12em] leading-none">${displayName}</h1>
      <p class="font-display text-2xl md:text-4xl tracking-[0.34em] text-amber-200 mt-3">UNDERGROUND ROYALTY</p>
    `;
    overlay.appendChild(ui);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl.from(ui.querySelector('.rap-name'), { scale: 1.5, opacity: 0, duration: 0.55, ease: 'back.out(1.6)' }, 0.25);
    }
    playSfx('bass808');
    return 4900;
  }

  /* ========================================================================
     9. MF DOOM: ALL CAPS (RETRO COMIC HALFTONE + BOOM-BAP + METAL FACE MASK)
     ======================================================================== */
  if (id === 'mf-doom-ent') {
    overlay.style.background = 'radial-gradient(circle at 50% 45%, #063d24 0%, #0b0d0c 72%)';
    let rot = 0;
    const draw = () => {
      rot += 0.025;
      ctx.fillStyle = 'rgba(9, 12, 10, 0.28)'; ctx.fillRect(0, 0, w, h);
      // Bold 1960s Comic Halftone Background Dots
      ctx.fillStyle = 'rgba(74, 222, 128, 0.1)';
      for (let x = 24; x < w; x += 38) {
        for (let y = 24; y < h; y += 38) {
          ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
        }
      }
      // Giant Spinning Madvillainy Vinyl Behind Mask
      ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(rot);
      const R = Math.min(w, h) * 0.4;
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.16)'; ctx.lineWidth = 4;
      [R, R * 0.84, R * 0.68].forEach(rad => { ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke(); });
      ctx.restore();
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();

    const gDmE = _nextSvgId('dme');
    const ui = document.createElement('div');
    ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <div class="doom-banner bg-[#14532d] border-4 border-[#09090b] px-5 py-1 -rotate-2 shadow-[6px_6px_0_#09090b] mb-3">
        <span class="ent-font-tf2 text-xs sm:text-sm md:text-base tracking-[0.28em] text-[#fef08a]">REMEMBER ALL CAPS WHEN YOU SPELL THE MAN NAME</span>
      </div>
      <!-- Museum-Grade Giant Brushed-Steel MF DOOM Metal Face Mask SVG -->
      <svg viewBox="0 0 220 210" class="doom-mask w-48 sm:w-56 md:w-64 mb-2 drop-shadow-[0_16px_38px_rgba(34,197,94,0.45)]">
        <defs><linearGradient id="${gDmE}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="42%" stop-color="#cbd5e1"/><stop offset="78%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></linearGradient></defs>
        <path d="M 38 48 C 70 14, 150 14, 182 48 L 190 116 L 160 194 L 134 162 L 130 112 L 90 112 L 86 162 L 60 194 L 30 116 Z" fill="url(#${gDmE})" stroke="#09090b" stroke-width="4"/>
        <path d="M 110 24 L 110 120" stroke="#ffffff" stroke-width="3.5" opacity="0.8"/>
        <path d="M 48 82 L 96 92 L 90 105 L 54 98 Z" fill="#050507"/>
        <path d="M 172 82 L 124 92 L 130 105 L 166 98 Z" fill="#050507"/>
        <!-- Glowing Ruby Forehead Gem -->
        <polygon points="110,36 123,54 110,72 97,54" fill="#dc2626" stroke="#fef08a" stroke-width="2.2" style="filter:drop-shadow(0 0 14px #ef4444);"/>
      </svg>
      <p class="font-mono text-xs tracking-[0.46em] text-emerald-400 uppercase mb-1">MADVILLAINY // SUPERVILLAIN PROTOCOL</p>
      <h1 class="doom-name ent-font-tf2 text-6xl sm:text-8xl md:text-9xl text-white tracking-[0.12em] leading-none" style="text-shadow:6px 6px 0 #14532d, 0 0 36px rgba(74,222,128,0.65);">${displayName}</h1>
    `;
    overlay.appendChild(ui);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .from(ui.querySelector('.doom-mask'), { scale: 1.9, y: -60, opacity: 0, duration: 0.55, ease: 'expo.out' }, 0.08)
        .from(ui.querySelector('.doom-banner'), { scale: 2.2, rotation: 12, opacity: 0, duration: 0.4, ease: 'back.out(1.6)' }, 0.45)
        .from(ui.querySelector('.doom-name'), { y: 40, opacity: 0, duration: 0.5, ease: 'back.out(1.5)' }, 0.72);
    }
    playSfx('mfdoom');
    return 5200;
  }

  /* ========================================================================
     10. AKIRA: NEO-TOKYO SLIDE (CRIMSON BIKE TAIL-LIGHT STREAKS + KANEDA PILL)
     ======================================================================== */
  if (id === 'akira-slide-ent') {
    overlay.style.background = 'linear-gradient(135deg, #180305 0%, #060812 100%)';
    const sparks = Array.from({ length: 90 }, () => ({ x: w, y: h * 0.62 + (Math.random() - 0.5) * 60, vx: -(8 + Math.random() * 14), vy: -(1 + Math.random() * 6), a: 0.9 }));
    let streakX = 0;
    const draw = () => {
      streakX = Math.min(w * 1.1, streakX + w * 0.065);
      ctx.fillStyle = 'rgba(6, 8, 18, 0.22)'; ctx.fillRect(0, 0, w, h);
      // Iconic Twin Blazing Crimson Kaneda Bike Tail-Light Ribbons!
      [h * 0.56, h * 0.62].forEach((ly, idx) => {
        const lg = ctx.createLinearGradient(0, ly, streakX, ly);
        lg.addColorStop(0, 'transparent'); lg.addColorStop(0.65, '#dc2626'); lg.addColorStop(1, '#ffffff');
        ctx.strokeStyle = lg; ctx.lineWidth = idx === 0 ? 12 : 7;
        ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(streakX, ly); ctx.stroke();
      });
      // Electric Blue Asphalt Skid Sparks
      for (const s of sparks) {
        s.x += s.vx; s.y += s.vy; s.vy += 0.25;
        if (s.x < 0 || s.y > h) { s.x = Math.min(w, streakX); s.y = h * 0.62 + (Math.random() - 0.5) * 20; s.vx = -(8 + Math.random() * 15); s.vy = -(2 + Math.random() * 7); }
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + 14, s.y - 3); ctx.stroke();
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();

    const gAkP = _nextSvgId('akp');
    const ui = document.createElement('div');
    ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <svg viewBox="0 0 220 110" class="ak-pill w-48 md:w-60 mb-3 drop-shadow-[0_0_32px_rgba(239,68,68,0.85)]">
        <defs><linearGradient id="${gAkP}" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ef4444"/><stop offset="50%" stop-color="#ef4444"/><stop offset="50.1%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0284c7"/></linearGradient></defs>
        <rect x="24" y="24" width="172" height="62" rx="31" fill="url(#${gAkP})" stroke="#ffffff" stroke-width="5"/>
        <path d="M 46 40 H 174" stroke="rgba(255,255,255,0.45)" stroke-width="5" stroke-linecap="round"/>
      </svg>
      <p class="font-mono text-xs md:text-sm tracking-[0.5em] text-red-400 uppercase mb-1">NEO-TOKYO 2019 // GOOD FOR HEALTH · BAD FOR EDUCATION</p>
      <h1 class="ak-name ent-font-tf2 text-6xl sm:text-8xl md:text-9xl text-white tracking-[0.12em] leading-none" style="text-shadow:5px 0 0 #ef4444, -4px 0 0 #38bdf8;">${displayName}</h1>
      <p class="ent-font-jp text-lg md:text-2xl text-red-300 tracking-[0.3em] mt-4">アキラ // NEO-TOKYO IS ABOUT TO EXPLODE</p>
    `;
    overlay.appendChild(ui);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .from(ui.querySelector('.ak-pill'), { x: -320, rotation: -18, opacity: 0, duration: 0.65, ease: 'expo.out' }, 0.15)
        .from(ui.querySelector('.ak-name'), { x: 260, skewX: -22, opacity: 0, duration: 0.55, ease: 'expo.out' }, 0.52);
    }
    playSfx('akira');
    return 5000;
  }

  /* ========================================================================
     11. CYBERPUNK: SANDEVISTAN (6 CHROMATIC SPEED AFTERIMAGE TRAILS!)
     ======================================================================== */
  if (id === 'sandevistan-ent') {
    overlay.style.background = 'linear-gradient(135deg, #06131c 0%, #12051a 55%, #050507 100%)';
    const draw = () => {
      ctx.fillStyle = 'rgba(5, 6, 12, 0.25)'; ctx.fillRect(0, 0, w, h);
      const colors = ['#22c55e', '#38bdf8', '#a855f7', '#f43f5e', '#facc15'];
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = colors[i % colors.length]; ctx.globalAlpha = 0.14;
        ctx.fillRect(Math.random() * w, Math.random() * h, 80 + Math.random() * 220, 2);
      }
      ctx.globalAlpha = 1;
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();

    const ui = document.createElement('div');
    ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <p class="font-mono text-xs md:text-sm tracking-[0.52em] text-yellow-300 uppercase mb-3 font-extrabold">MILITECH "APOGEE" SANDEVISTAN // TIME DILATION 85%</p>
      <div class="relative inline-block">
        <h1 class="sd-c5 absolute inset-0 ent-font-tf2 text-6xl sm:text-8xl md:text-9xl tracking-[0.12em] leading-none text-rose-500/45 pointer-events-none">${displayName}</h1>
        <h1 class="sd-c4 absolute inset-0 ent-font-tf2 text-6xl sm:text-8xl md:text-9xl tracking-[0.12em] leading-none text-[#c8a96e]/50 pointer-events-none">${displayName}</h1>
        <h1 class="sd-c3 absolute inset-0 ent-font-tf2 text-6xl sm:text-8xl md:text-9xl tracking-[0.12em] leading-none text-sky-400/60 pointer-events-none">${displayName}</h1>
        <h1 class="sd-c2 absolute inset-0 ent-font-tf2 text-6xl sm:text-8xl md:text-9xl tracking-[0.12em] leading-none text-emerald-400/70 pointer-events-none">${displayName}</h1>
        <h1 class="sd-c1 absolute inset-0 ent-font-tf2 text-6xl sm:text-8xl md:text-9xl tracking-[0.12em] leading-none text-yellow-300/85 pointer-events-none">${displayName}</h1>
        <h1 class="sd-c0 relative ent-font-tf2 text-6xl sm:text-8xl md:text-9xl tracking-[0.12em] leading-none text-white" style="text-shadow:0 0 36px #facc15;">${displayName}</h1>
      </div>
      <div class="mt-5 px-5 py-1.5 bg-[#facc15] text-[#09090b] font-mono text-xs md:text-sm font-black tracking-[0.32em] uppercase">CYBERPSYCHOSIS THRESHOLD // OVERDRIVE</div>
    `;
    overlay.appendChild(ui);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .from(ui.querySelector('.sd-c0'), { x: 180, opacity: 0, duration: 0.45, ease: 'expo.out' }, 0.4)
        .to(ui.querySelector('.sd-c1'), { x: -18, y: 4, duration: 0.55, ease: 'power3.out' }, 0.65)
        .to(ui.querySelector('.sd-c2'), { x: -36, y: 8, duration: 0.62, ease: 'power3.out' }, 0.70)
        .to(ui.querySelector('.sd-c3'), { x: -56, y: 12, duration: 0.70, ease: 'power3.out' }, 0.75)
        .to(ui.querySelector('.sd-c4'), { x: -78, y: 16, duration: 0.78, ease: 'power3.out' }, 0.80)
        .to(ui.querySelector('.sd-c5'), { x: -102, y: 20, duration: 0.86, ease: 'power3.out' }, 0.85);
    }
    playSfx('sandevistan');
    return 5000;
  }

  /* ========================================================================
     12. TOP #1 — THE ONE-EYED KING (SHATTERING GLASS + CRIMSON KAKUGAN IRIS + SPIDER-LILIES)
     ======================================================================== */
  if (id === 'top1-king-ent') {
    overlay.style.background = 'radial-gradient(circle at center, #3b0411 0%, #050204 78%)';
    const shards = Array.from({ length: 80 }, () => {
      const a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 11;
      return { x: w / 2, y: h / 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: 8 + Math.random() * 22, rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.14 };
    });
    const draw = () => {
      ctx.fillStyle = 'rgba(5, 2, 4, 0.22)'; ctx.fillRect(0, 0, w, h);
      for (const s of shards) {
        s.x += s.vx; s.y += s.vy; s.vx *= 0.985; s.vy *= 0.985; s.rot += s.vr;
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot);
        ctx.fillStyle = 'rgba(225, 29, 72, 0.45)'; ctx.strokeStyle = 'rgba(254, 240, 138, 0.55)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, -s.sz); ctx.lineTo(s.sz * 0.55, s.sz * 0.5); ctx.lineTo(-s.sz * 0.65, s.sz * 0.3); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();

    const gT1 = _nextSvgId('t1e');
    const ui = document.createElement('div');
    ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <svg viewBox="0 0 280 150" class="t1-eye w-64 sm:w-80 mb-2 drop-shadow-[0_0_42px_rgba(225,29,72,0.9)]">
        <defs><radialGradient id="${gT1}" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#050102"/><stop offset="28%" stop-color="#050102"/><stop offset="38%" stop-color="#ef4444"/><stop offset="78%" stop-color="#881337"/><stop offset="100%" stop-color="#090204"/></radialGradient></defs>
        <path d="M 16 75 Q 140 8 264 75 Q 140 142 16 75 Z" fill="#090204" stroke="#facc15" stroke-width="2.5"/>
        <circle cx="140" cy="75" r="42" fill="url(#${gT1})" stroke="#f43f5e" stroke-width="2"/>
        <circle cx="140" cy="75" r="10" fill="#ef4444" style="filter:drop-shadow(0 0 12px #ef4444);"/>
      </svg>
      <p class="ent-font-cinzel text-xs md:text-sm tracking-[0.52em] text-amber-400 uppercase mb-1 font-bold">👑 SIRALAMA #1 // THE ONE-EYED KING</p>
      <h1 class="t1-name ent-font-cinzel font-black text-5xl sm:text-7xl md:text-9xl text-white tracking-[0.14em] leading-none" style="text-shadow:0 0 42px #e11d48, 0 5px 0 #450a0a;">${displayName}</h1>
      <p class="ent-font-cinzel font-bold text-lg md:text-2xl tracking-[0.34em] text-rose-400 mt-4">MEKANIN TEK HÜKÜMDARI</p>
    `;
    overlay.appendChild(ui);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .from(ui.querySelector('.t1-eye'), { scaleY: 0, opacity: 0, duration: 0.7, ease: 'expo.out' }, 0.1)
        .from(ui.querySelector('.t1-name'), { scale: 1.35, opacity: 0, duration: 0.7, ease: 'power4.out' }, 0.45);
    }
    playSfx('top1');
    return 5400;
  }

  /* ========================================================================
     13. TOP #2 — THE HONORABLE ONE (RED + BLUE CONVERGENCE -> HOLLOW PLATINUM SINGULARITY!)
     ======================================================================== */
  if (id === 'top2-honorable-ent') {
    overlay.style.background = 'radial-gradient(circle at center, #260a47 0%, #06030d 78%)';
    let t = 0;
    const draw = () => {
      t += 0.04;
      ctx.fillStyle = 'rgba(6, 3, 13, 0.24)'; ctx.fillRect(0, 0, w, h);
      const merge = Math.min(1, t / 1.5);
      const dist = (1 - merge) * Math.min(w, h) * 0.34;
      // Left Blue Orb & Right Red Orb Converging into Hollow Violet-Platinum Singularity!
      const bx = w / 2 - dist, rx = w / 2 + dist, cy = h / 2;
      if (merge < 0.98) {
        const bg = ctx.createRadialGradient(bx, cy, 4, bx, cy, 85); bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.4, '#38bdf8'); bg.addColorStop(1, 'transparent');
        ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, cy, 85, 0, Math.PI * 2); ctx.fill();
        const rg = ctx.createRadialGradient(rx, cy, 4, rx, cy, 85); rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.4, '#f43f5e'); rg.addColorStop(1, 'transparent');
        ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(rx, cy, 85, 0, Math.PI * 2); ctx.fill();
      } else {
        const pg = ctx.createRadialGradient(w / 2, cy, 10, w / 2, cy, 240 + Math.sin(t * 6) * 20);
        pg.addColorStop(0, 'rgba(255,255,255,0.6)'); pg.addColorStop(0.35, 'rgba(192,132,252,0.45)'); pg.addColorStop(1, 'transparent');
        ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(w / 2, cy, 260, 0, Math.PI * 2); ctx.fill();
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();

    const ui = document.createElement('div');
    ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <p class="ent-font-cinzel text-xs md:text-sm tracking-[0.52em] text-sky-300 uppercase mb-2 font-bold">🥈 SIRALAMA #2 // THE HONORABLE ONE</p>
      <h1 class="t2-name ent-font-cinzel font-black text-5xl sm:text-7xl md:text-9xl text-white tracking-[0.14em] leading-none" style="text-shadow:0 0 46px #c084fc, 0 0 80px #38bdf8;">${displayName}</h1>
      <p class="t2-sub ent-font-cinzel italic text-base md:text-2xl text-zinc-200 tracking-[0.26em] mt-5">"GÖKLERDE VE YERYÜZÜNDE YALNIZCA BEN ONURLUYUM."</p>
    `;
    overlay.appendChild(ui);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl
        .from(ui.querySelector('.t2-name'), { scale: 0.3, opacity: 0, duration: 0.7, ease: 'expo.out' }, 0.85)
        .from(ui.querySelector('.t2-sub'), { y: 18, opacity: 0, duration: 0.6 }, 1.25);
    }
    playSfx('top2');
    return 5400;
  }

  /* ========================================================================
     14. TOP #3 — PRINCE OF DARKNESS (CATHEDRAL ROSE WINDOW + SHADOW RAVEN SWARM!)
     ======================================================================== */
  if (id === 'top3-prince-ent') {
    overlay.style.background = 'radial-gradient(circle at 50% 35%, #2e0854 0%, #06020a 78%)';
    const ravens = Array.from({ length: 48 }, () => {
      const a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 8;
      return { x: w / 2, y: h / 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5, sc: 0.6 + Math.random() * 1.1, ph: Math.random() * Math.PI * 2 };
    });
    let t = 0;
    const draw = () => {
      t += 0.14;
      ctx.fillStyle = 'rgba(6, 2, 10, 0.24)'; ctx.fillRect(0, 0, w, h);
      // Giant Gothic Cathedral Stained-Glass Rose Window behind Title
      ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(t * 0.02);
      ctx.strokeStyle = 'rgba(200,169,110,0.15)'; ctx.lineWidth = 3;
      const R = Math.min(w, h) * 0.38;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); ctx.stroke(); }
      ctx.restore();
      for (const r of ravens) {
        r.x += r.vx; r.y += r.vy;
        const flap = Math.sin(t + r.ph) * 10 * r.sc;
        ctx.save(); ctx.translate(r.x, r.y); ctx.fillStyle = 'rgba(233, 213, 255, 0.85)';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-12 * r.sc, -10 * r.sc + flap, -24 * r.sc, flap); ctx.quadraticCurveTo(-8 * r.sc, 5 * r.sc, 0, 3 * r.sc); ctx.quadraticCurveTo(8 * r.sc, 5 * r.sc, 24 * r.sc, flap); ctx.quadraticCurveTo(12 * r.sc, -10 * r.sc + flap, 0, 0); ctx.fill(); ctx.restore();
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();

    const ui = document.createElement('div');
    ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <p class="ent-font-cinzel text-xs md:text-sm tracking-[0.52em] text-[#e2caa0] uppercase mb-2 font-bold">🥉 SIRALAMA #3 // PRINCE OF DARKNESS</p>
      <h1 class="t3-name ent-font-cinzel font-black text-5xl sm:text-7xl md:text-9xl text-white tracking-[0.14em] leading-none" style="text-shadow:0 0 42px #9333ea, 0 5px 0 #1e0536;">${displayName}</h1>
      <p class="ent-font-cinzel font-bold text-lg md:text-2xl tracking-[0.34em] text-[#e2caa0] mt-4">GECENİN VE GÖLGELERİN PRENSİ</p>
    `;
    overlay.appendChild(ui);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline();
      _entranceGsapTl.from(ui.querySelector('.t3-name'), { scale: 1.4, opacity: 0, duration: 0.75, ease: 'power4.out' }, 0.25);
    }
    playSfx('top3');
    return 5400;
  }

  /* ========================================================================
     4 NEW 1M FACTION CAPSTONE ENTRANCES (DUNE, SAMURAI, COSMIC, METAL GEAR)
     ======================================================================== */
  if (id === 'cap-dune-entrance') {
    overlay.style.background = 'radial-gradient(circle at 50% 42%, #78350f 0%, #0b0602 76%)';
    const sand = Array.from({ length: 110 }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: 3 + Math.random() * 6, r: 1 + Math.random() * 2.5, blue: Math.random() > 0.55 }));
    const draw = () => {
      ctx.fillStyle = 'rgba(11, 6, 2, 0.22)'; ctx.fillRect(0, 0, w, h);
      for (const p of sand) {
        p.x += p.vx; if (p.x > w + 10) { p.x = -10; p.y = Math.random() * h; }
        ctx.fillStyle = p.blue ? 'rgba(56, 189, 248, 0.8)' : 'rgba(245, 158, 11, 0.55)';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();
    const ui = document.createElement('div');
    ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <p class="font-mono text-xs tracking-[0.55em] text-sky-300 uppercase mb-3">ARRAKIS // KWISATZ HADERACH</p>
      <h1 class="dune-name ent-font-cinzel font-black text-6xl sm:text-8xl text-amber-100 tracking-[0.2em] uppercase leading-none" style="text-shadow:0 0 42px rgba(56,189,248,0.85);">${displayName}</h1>
      <p class="ent-font-cinzel italic text-base sm:text-xl tracking-[0.35em] text-sky-300 mt-4">FEAR IS THE MIND-KILLER · THE SPICE MUST FLOW</p>
    `;
    overlay.appendChild(ui);
    if (window.gsap) _entranceGsapTl = gsap.timeline().from(ui.querySelector('.dune-name'), { letterSpacing: '0.5em', opacity: 0, duration: 0.9, ease: 'power3.out' }, 0.2);
    playSfx('dune');
    return 5200;
  }

  if (id === 'cap-samurai-entrance') {
    overlay.style.background = '#090606';
    const leaves = Array.from({ length: 65 }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: -(1.5 + Math.random() * 2.5), vy: 1 + Math.random() * 2, r: 4 + Math.random() * 5, rot: Math.random() * 6 }));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(225, 29, 72, 0.35)'; ctx.beginPath(); ctx.arc(w / 2, h / 2, 135, 0, Math.PI * 2); ctx.fill();
      for (const l of leaves) {
        l.x += l.vx; l.y += l.vy; l.rot += 0.05;
        if (l.y > h + 20) { l.y = -20; l.x = Math.random() * w * 1.2; }
        ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.rot); ctx.fillStyle = '#f43f5e';
        ctx.fillRect(-l.r / 2, -l.r / 4, l.r, l.r / 2); ctx.restore();
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();
    const ui = document.createElement('div');
    ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <div class="sam-slash fixed inset-0 pointer-events-none" style="background:linear-gradient(-25deg,transparent 48.5%,#ffffff 49.5%,#f43f5e 50.5%,transparent 51.5%);"></div>
      <p class="ent-font-jp text-2xl sm:text-3xl text-rose-400 tracking-[0.45em] mb-2">剣聖 // 無双一閃</p>
      <h1 class="sam-name ent-font-cinzel font-black text-6xl sm:text-8xl md:text-9xl text-white tracking-[0.18em] leading-none" style="text-shadow:0 0 36px rgba(225,29,72,0.85);">${displayName}</h1>
      <p class="font-mono text-xs sm:text-sm text-zinc-300 tracking-[0.4em] mt-4 uppercase">MUSASHI // ONE CUT, ONE VICTORY</p>
    `;
    overlay.appendChild(ui);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline()
        .fromTo(ui.querySelector('.sam-slash'), { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1.4, duration: 0.18 }, 0.35)
        .to(ui.querySelector('.sam-slash'), { opacity: 0, duration: 0.45 }, 0.56)
        .from(ui.querySelector('.sam-name'), { scale: 1.5, opacity: 0, duration: 0.55, ease: 'expo.out' }, 0.45);
    }
    playSfx('samurai');
    return 5200;
  }

  if (id === 'cap-cosmic-entrance') {
    overlay.style.background = 'radial-gradient(circle, #1e1b4b 0%, #020206 75%)';
    let ct = 0;
    const draw = () => {
      ct += 0.03;
      ctx.clearRect(0, 0, w, h);
      ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(-0.2);
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.85)'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(0, 0, 230, 52, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(165, 180, 252, 0.6)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, 185, 36, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#020206'; ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fed7aa'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();
    const ui = document.createElement('div');
    ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <p class="font-mono text-xs tracking-[0.52em] text-indigo-300 uppercase mb-3">SINGULARITY // EVENT HORIZON</p>
      <h1 class="cos-name ent-font-cinzel font-black text-6xl sm:text-8xl text-white tracking-[0.22em] leading-none" style="text-shadow:0 0 42px rgba(251,146,60,0.85);">${displayName}</h1>
      <p class="ent-font-cinzel italic text-sm sm:text-lg text-orange-200 tracking-[0.3em] mt-4">DO NOT GO GENTLE INTO THAT GOOD NIGHT</p>
    `;
    overlay.appendChild(ui);
    if (window.gsap) _entranceGsapTl = gsap.timeline().from(ui.querySelector('.cos-name'), { scale: 0.45, opacity: 0, duration: 0.95, ease: 'power3.out' }, 0.2);
    playSfx('cosmic');
    return 5400;
  }

  if (id === 'cap-mgs-entrance') {
    overlay.style.background = '#030c0c';
    let mt = 0;
    const draw = () => {
      mt += 0.08;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < 32; i++) {
        const bh = 14 + Math.abs(Math.sin(mt + i * 0.45)) * 75;
        ctx.fillStyle = 'rgba(45, 212, 191, 0.28)';
        ctx.fillRect((w / 2 - 220) + i * 14, h * 0.72 - bh, 8, bh);
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();
    const ui = document.createElement('div');
    ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <div class="mgs-bang font-display text-8xl sm:text-9xl text-red-500 leading-none mb-2" style="text-shadow:0 0 36px #ef4444;">!</div>
      <p class="font-mono text-xs tracking-[0.42em] text-teal-300 bg-teal-950/70 border border-teal-400/60 px-4 py-1 mb-3">CODEC FREQ 140.85 // INCOMING CALL</p>
      <h1 class="mgs-name font-display text-6xl sm:text-8xl md:text-9xl text-teal-200 tracking-[0.18em] leading-none" style="text-shadow:0 0 34px rgba(45,212,191,0.8);">${displayName}</h1>
      <p class="font-mono text-xs sm:text-base text-teal-400 tracking-[0.32em] mt-4 uppercase">"KEPT YOU WAITING, HUH?" — BIG BOSS</p>
    `;
    overlay.appendChild(ui);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline()
        .from(ui.querySelector('.mgs-bang'), { scale: 2.8, opacity: 0, duration: 0.35, ease: 'back.out(2)' }, 0.05)
        .from(ui.querySelector('.mgs-name'), { y: 24, opacity: 0, duration: 0.55 }, 0.45);
    }
    playSfx('mgs');
    return 5100;
  }

  if (id === 'ent-ach-platinum') {
    overlay.style.background = 'radial-gradient(circle at 50% 42%, #3b0764 0%, #082f49 48%, #040308 92%)';
    const stars = Array.from({ length: 130 }, () => ({
      a: Math.random() * Math.PI * 2, r: 10 + Math.random() * 40, sp: 2.5 + Math.random() * 7.5,
      col: ['#ffffff', '#38bdf8', '#e879f9', '#facc15'][Math.floor(Math.random() * 4)]
    }));
    const draw = () => {
      ctx.fillStyle = 'rgba(4, 3, 8, 0.22)'; ctx.fillRect(0, 0, w, h);
      for (const s of stars) {
        s.r += s.sp;
        if (s.r > Math.max(w, h) * 0.72) s.r = 12;
        ctx.fillStyle = s.col;
        ctx.beginPath(); ctx.arc(w / 2 + Math.cos(s.a) * s.r, h / 2 + Math.sin(s.a) * s.r, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      _entranceAnimFrame = requestAnimationFrame(draw);
    };
    draw();
    const ui = document.createElement('div');
    ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
    ui.innerHTML = `
      <div class="plat-icon text-7xl sm:text-8xl mb-3" style="filter:drop-shadow(0 0 32px #e879f9);">🏆</div>
      <p class="font-mono text-xs tracking-[0.52em] text-sky-300 bg-black/60 border border-[#c8a96e]/45 px-4 py-1 uppercase mb-3">100% PLATINUM COMPLETION // 62 / 62 TROPHIES</p>
      <h1 class="plat-name ent-font-cinzel font-black text-5xl sm:text-8xl text-white tracking-[0.18em] leading-none" style="text-shadow:0 0 38px #e879f9, 0 0 70px #38bdf8;">${displayName}</h1>
      <p class="font-mono text-xs sm:text-base text-zinc-200 tracking-[0.34em] mt-4 uppercase">PLATİN KADAVRA TANRISI</p>
    `;
    overlay.appendChild(ui);
    if (window.gsap) {
      _entranceGsapTl = gsap.timeline()
        .from(ui.querySelector('.plat-icon'), { scale: 0.2, rotation: -30, opacity: 0, duration: 0.75, ease: 'back.out(1.8)' }, 0.08)
        .from(ui.querySelector('.plat-name'), { y: 30, opacity: 0, duration: 0.7, ease: 'power3.out' }, 0.4);
    }
    playSfx('chest_open');
    spawnConfettiBurst(w / 2, h * 0.45, ['#ffffff', '#38bdf8', '#e879f9', '#facc15', '#f43f5e'], 120);
    return 5600;
  }

  /* ========================================================================
     8. ERU ILLUVATAR (LOTR) — BLAZING EYE OF SAURON + GLOWING ONE RING CALLIGRAPHY
     ======================================================================== */
  overlay.style.background = 'radial-gradient(circle at 50% 45%, #3a1202 0%, #0d0401 76%)';
  const embers = Array.from({ length: 120 }, () => ({ x: Math.random() * w, y: h + Math.random() * 120, vy: -(1.8 + Math.random() * 4.2), vx: (Math.random() - 0.5) * 1.4, r: 1 + Math.random() * 3 }));
  let t = 0;
  const draw = () => {
    t += 0.03;
    ctx.fillStyle = 'rgba(13, 4, 1, 0.24)'; ctx.fillRect(0, 0, w, h);
    for (const e of embers) {
      e.y += e.vy; e.x += e.vx + Math.sin(t + e.y * 0.02) * 0.6;
      if (e.y < -15) { e.y = h + 15; e.x = Math.random() * w; }
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(245, 158, 11, 0.72)'; ctx.fill();
    }
    _entranceAnimFrame = requestAnimationFrame(draw);
  };
  draw();

  const gEye = _nextSvgId('lotreye');
  const gRing = _nextSvgId('lotrring');
  const ui = document.createElement('div');
  ui.className = 'relative z-10 flex flex-col items-center text-center px-6 select-none';
  ui.innerHTML = `
    <!-- Blazing Eye of Sauron & Glowing One Ring SVG -->
    <svg viewBox="0 0 280 175" class="lotr-eye w-64 sm:w-80 md:w-96 mb-2 drop-shadow-[0_0_40px_rgba(234,88,12,0.8)]">
      <defs>
        <radialGradient id="${gEye}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fef08a"/><stop offset="42%" stop-color="#f97316"/><stop offset="82%" stop-color="#dc2626"/><stop offset="100%" stop-color="#450a0a"/>
        </radialGradient>
        <linearGradient id="${gRing}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fef9c3"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#78350f"/>
        </linearGradient>
      </defs>
      <!-- Rotating Fiery One Ring Halo -->
      <circle cx="140" cy="86" r="76" fill="none" stroke="url(#${gRing})" stroke-width="7"/>
      <circle cx="140" cy="86" r="76" fill="none" stroke="#fef08a" stroke-width="1.8" stroke-dasharray="14 8" style="transform-origin:140px 86px;animation:vinylSpin 16s linear infinite;"/>
      <!-- Great Lidless Fiery Eye -->
      <path d="M 38 86 Q 140 24 242 86 Q 140 148 38 86 Z" fill="url(#${gEye})" stroke="#fef08a" stroke-width="2"/>
      <!-- Vertical Razor Black Cat-Slit Pupil -->
      <path d="M 140 48 Q 152 86 140 124 Q 128 86 140 48 Z" fill="#050201" stroke="#fef08a" stroke-width="1"/>
    </svg>
    <p class="ent-font-cinzel text-xs md:text-sm tracking-[0.48em] text-amber-400 uppercase mb-1.5 font-bold">ERU ILLUVATAR // ONE RING TO RULE THEM ALL</p>
    <h1 class="lotr-name ent-font-cinzel font-black text-5xl sm:text-7xl md:text-8xl ent-gold-text tracking-[0.14em] leading-none">${displayName}</h1>
    <p class="ent-font-cinzel italic text-lg md:text-2xl tracking-[0.28em] text-amber-300 mt-3" style="text-shadow:0 0 22px #ea580c;">ASH NAZG DURBATULÛK</p>
  `;
  overlay.appendChild(ui);
  if (window.gsap) {
    _entranceGsapTl = gsap.timeline();
    _entranceGsapTl
      .from(ui.querySelector('.lotr-eye'), { scale: 0.4, opacity: 0, duration: 0.9, ease: 'power3.out' }, 0.1)
      .from(ui.querySelector('.lotr-name'), { letterSpacing: '0.35em', opacity: 0, duration: 0.85, ease: 'power3.out' }, 0.55);
  }
  playSfx('ring');
  return 5200;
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
