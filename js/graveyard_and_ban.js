/* ==========================================================================
   ⚰️ KADAVRAFLIX SHADOW-SHUTDOWN BAN, CLEAN UNBAN & 🪦 MEZARLIK (v5.1)
   1. Convincing "Site Closed / Server Dead" Illusion (503 & 410 modes)
   2. Triple Lock: Account + Browser Guard + Optional IP Lock (Founder-safe!)
   3. Real-Time Instant Kick for Online Targets + Auto-Unlock on Unban
   4. Admin Preview Mode (Safe ESC Exit) + Live Banned List
   5. 🪦 Kadavra Mezarlığı ("İbret-i Alem") with Press [F] to Pay Respects
      keyboard & click meme HUD + 🕯️ Candle Lighting
   ========================================================================== */

const KDF_BAN_STORAGE_KEY = 'kadavra_srv_410';
let _banLiveRef = null;
let _shutdownActive = false;
let _graveyardCache = [];
let _graveyardSelectedKey = null;
let _graveyardListenerBound = false;
let _myDetectedIp = '';

function _ipToFirebaseKey(ip) {
  return String(ip || '').trim().replace(/[.#$\[\]\/:]/g, '_');
}

function _isFounderSafe(nickOrKey) {
  if (!nickOrKey) return false;
  const low = String(nickOrKey).trim().toLowerCase();
  const safe = toSafeNick(low);
  const founders = (typeof FOUNDER_ADMINS !== 'undefined' && Array.isArray(FOUNDER_ADMINS))
    ? FOUNDER_ADMINS
    : ['kadavra', 'fraude'];
  return founders.includes(low) || founders.includes(safe);
}

function _readStoredBanLock() {
  try {
    const raw = localStorage.getItem(KDF_BAN_STORAGE_KEY);
    if (!raw) return null;
    if (raw.startsWith('{')) return JSON.parse(raw);
    return { key: raw, mode: '503' };
  } catch (e) {
    return null;
  }
}

function _writeStoredBanLock(safeKey, mode = '503') {
  try {
    localStorage.setItem(KDF_BAN_STORAGE_KEY, JSON.stringify({ key: safeKey, mode: mode || '503', ts: Date.now() }));
  } catch (e) {}
}

function _clearStoredBanLock() {
  try { localStorage.removeItem(KDF_BAN_STORAGE_KEY); } catch (e) {}
}

function _swapFaviconBlank() {
  try {
    document.querySelectorAll('link[rel*="icon"]').forEach(el => el.remove());
    const link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/svg+xml';
    link.href = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"></svg>';
    document.head.appendChild(link);
  } catch (e) {}
}

function _buildShutdownMarkup(mode = '503', isPreview = false) {
  const host = (location.hostname && location.hostname !== 'localhost') ? location.hostname : 'origin-node';
  const nowIso = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
  const rayHex = Math.random().toString(16).slice(2, 10).toUpperCase() + '-' + Math.random().toString(16).slice(2, 6).toUpperCase();

  const previewBadge = isPreview
    ? `<button type="button" onclick="closeFakeShutdownPreview()" style="position:fixed;bottom:18px;right:18px;z-index:100001;padding:10px 16px;border-radius:8px;background:#111827;color:#f8fafc;border:1px solid #334155;font:600 12px/1 monospace;cursor:pointer;box-shadow:0 12px 30px rgba(0,0,0,0.45);">👁️ ADMİN ÖNİZLEMESİ · ÇIKMAK İÇİN TIKLA (ESC)</button>`
    : '';

  if (mode === '410') {
    return `
      <div style="all:initial;position:fixed;inset:0;z-index:99999;background:#0b0b0c;color:#d4d4d8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;display:flex;align-items:center;justify-content:center;padding:32px;box-sizing:border-box;">
        <div style="max-width:540px;width:100%;">
          <div style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;letter-spacing:0.18em;color:#71717a;margin-bottom:16px;">HTTP 410 · GONE</div>
          <h1 style="margin:0 0 16px 0;font-size:28px;font-weight:600;color:#f4f4f5;letter-spacing:-0.01em;line-height:1.25;">Bu hizmet kalıcı olarak sonlandırıldı.</h1>
          <p style="margin:0 0 24px 0;font-size:15px;line-height:1.65;color:#a1a1aa;">
            Bu alan adına bağlı proje, yayın sunucuları ve kullanıcı veritabanı kalıcı olarak kapatılmıştır.
            Erişim yeniden açılmayacaktır.
          </p>
          <div style="border-top:1px solid #27272a;padding-top:14px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;color:#52525b;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
            <span>STATUS: DECOMMISSIONED</span>
            <span>${nowIso}</span>
          </div>
        </div>
        ${previewBadge}
      </div>`;
  }

  // Default: Cold, realistic 503 Service Temporarily Unavailable (Origin Unreachable)
  return `
    <div style="all:initial;position:fixed;inset:0;z-index:99999;background:#ffffff;color:#1f2937;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;display:flex;align-items:center;justify-content:center;padding:32px;box-sizing:border-box;">
      <div style="max-width:600px;width:100%;">
        <div style="display:flex;align-items:baseline;gap:14px;margin-bottom:14px;flex-wrap:wrap;">
          <span style="font-size:44px;font-weight:700;color:#111827;letter-spacing:-0.03em;line-height:1;">503</span>
          <span style="font-size:22px;font-weight:500;color:#374151;">Service Temporarily Unavailable</span>
        </div>
        <p style="margin:0 0 18px 0;font-size:15px;line-height:1.65;color:#4b5563;">
          The server for <strong>${escapeHtml(host)}</strong> is currently unavailable or has been permanently shut down.
          The origin host did not respond to the upstream request.
        </p>
        <p style="margin:0 0 24px 0;font-size:13px;line-height:1.6;color:#6b7280;">
          If you are the site owner, verify your deployment status and origin routing configuration.
        </p>
        <hr style="border:none;border-top:1px solid #e5e7eb;margin:0 0 14px 0;" />
        <div style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;color:#9ca3af;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <span>ERR_ORIGIN_UNREACHABLE · Ray ID: ${rayHex}</span>
          <span>${nowIso}</span>
        </div>
      </div>
      ${previewBadge}
    </div>`;
}

window.enforceShadowShutdown = function(banData, safeKey) {
  if (_shutdownActive) return;
  if (_isFounderSafe(safeKey) || _isFounderSafe(getCurrentUser())) return;
  _shutdownActive = true;

  const mode = (banData && banData.mode === '410') ? '410' : '503';
  if (safeKey) _writeStoredBanLock(safeKey, mode);

  // Cleanly tear down active sessions, media, presence & Watch Party
  try {
    if (typeof removeMyOnlinePresence === 'function') removeMyOnlinePresence();
    if (safeKey) database.ref(`mekan_aktif/${safeKey}`).remove().catch(() => {});
  } catch (e) {}
  try {
    const pf = document.getElementById('player-frame');
    if (pf) pf.src = '';
    const wpf = document.getElementById('wp-player-frame');
    if (wpf) wpf.src = '';
    if (typeof stopAmbientThemeCanvas === 'function') stopAmbientThemeCanvas();
    if (typeof _musicAudio !== 'undefined' && _musicAudio) { _musicAudio.pause(); }
  } catch (e) {}
  try {
    localStorage.removeItem('kadavra_vip_user');
    localStorage.removeItem('kadavra_vip_pass');
    localStorage.removeItem('kadavra_my_theme');
    localStorage.removeItem('kadavra_my_clickfx');
  } catch (e) {}

  document.title = mode === '410' ? '410 Gone' : '503 Service Temporarily Unavailable';
  _swapFaviconBlank();

  document.documentElement.style.background = mode === '410' ? '#0b0b0c' : '#ffffff';
  document.documentElement.style.overflow = 'hidden';
  document.body.className = '';
  document.body.removeAttribute('data-theme');
  document.body.style.cssText = `margin:0;padding:0;overflow:hidden;background:${mode === '410' ? '#0b0b0c' : '#ffffff'};`;
  document.body.innerHTML = _buildShutdownMarkup(mode, false);
  document.documentElement.style.visibility = '';
};

window.previewFakeShutdownScreen = function(mode = '503') {
  if (!isAdminUser(getCurrentUser())) return;
  closeFakeShutdownPreview();
  const wrap = document.createElement('div');
  wrap.id = 'kdf-shutdown-preview-overlay';
  wrap.innerHTML = _buildShutdownMarkup(mode, true);
  document.body.appendChild(wrap);
  window._kdfPreviewEscHandler = (e) => {
    if (e.key === 'Escape') closeFakeShutdownPreview();
  };
  document.addEventListener('keydown', window._kdfPreviewEscHandler);
};

window.closeFakeShutdownPreview = function() {
  document.getElementById('kdf-shutdown-preview-overlay')?.remove();
  if (window._kdfPreviewEscHandler) {
    document.removeEventListener('keydown', window._kdfPreviewEscHandler);
    window._kdfPreviewEscHandler = null;
  }
};

window.attachLiveBanListener = function(safeNick) {
  if (!safeNick || _isFounderSafe(safeNick)) return;
  if (_banLiveRef) { try { _banLiveRef.off('value'); } catch (e) {} }
  _banLiveRef = database.ref(`kullanicilar/${safeNick}/banned`);
  _banLiveRef.on('value', snap => {
    const b = snap.val();
    if (b && b.active) {
      enforceShadowShutdown(b, safeNick);
    }
  });
};

window.verifyBanGuardOnBoot = async function() {
  const currentUser = getCurrentUser();
  const isFounderNow = _isFounderSafe(currentUser);

  // 1) Check browser device lock (auto-unlocks cleanly if Admin clicked UNBAN!)
  const storedLock = _readStoredBanLock();
  if (storedLock && storedLock.key && !isFounderNow) {
    try {
      const snap = await database.ref(`kullanicilar/${storedLock.key}/banned`).once('value');
      const b = snap.val();
      if (b && b.active) {
        enforceShadowShutdown(b, storedLock.key);
        return true;
      } else {
        // Admin unbanned this account -> lift local browser lock automatically!
        _clearStoredBanLock();
        document.documentElement.style.visibility = '';
        if (document.title === '503 Service Unavailable') {
          document.title = 'Kadavraflix | Yeraltı Sinema Kulübü';
        }
      }
    } catch (e) {
      enforceShadowShutdown({ active: true, mode: storedLock.mode || '503' }, storedLock.key);
      return true;
    }
  } else {
    document.documentElement.style.visibility = '';
  }

  // 2) Check current logged-in account (works on profile.html too!)
  if (currentUser && !isFounderNow) {
    const safeMe = toSafeNick(currentUser);
    try {
      const snap = await database.ref(`kullanicilar/${safeMe}/banned`).once('value');
      const b = snap.val();
      if (b && b.active) {
        enforceShadowShutdown(b, safeMe);
        return true;
      }
    } catch (e) {}
    attachLiveBanListener(safeMe);
  }

  // 3) Silent background IP Ban check (never locks out Founder Admins!)
  fetch('https://api.ipify.org?format=json')
    .then(r => r.json())
    .then(d => {
      if (!d || !d.ip) return;
      _myDetectedIp = d.ip;
      if (_isFounderSafe(getCurrentUser())) return;
      const ipKey = _ipToFirebaseKey(d.ip);
      database.ref(`banli_ipler/${ipKey}`).once('value').then(snap => {
        if (!snap.exists()) return;
        const v = snap.val();
        if (v && v.active && !_isFounderSafe(getCurrentUser())) {
          enforceShadowShutdown({ active: true, mode: v.mode || '503' }, v.safeKey || '');
        }
      }).catch(() => {});
    })
    .catch(() => {});

  return false;
};

/* ==========================================================================
   2. ADMİN PANELİ — BANLA (FİŞİ ÇEK) & DİRİLT (UNBAN) YÖNETİMİ
   ========================================================================== */

window.adminBanTargetUser = async function() {
  const me = getCurrentUser();
  if (!isAdminUser(me)) return;
  const rawNick = (document.getElementById('admin-target-nick')?.value || '').trim();
  if (!rawNick) { showToast('Önce soldan bir hedef üye seç!'); return; }

  const resolved = (typeof _adminResolveUserKey === 'function')
    ? await _adminResolveUserKey(rawNick)
    : null;
  if (!resolved) { showToast('Kullanıcı kaydı bulunamadı.'); return; }

  const { key: exactKey, data: u } = resolved;
  const displayNick = exactKey.replace(/_/g, '.');

  if (_isFounderSafe(exactKey) || _isFounderSafe(displayNick)) {
    showToast('Kurucu Baronların fişi çekilemez!', true);
    return;
  }

  const reason = (document.getElementById('admin-ban-reason')?.value || '').trim() || 'Kulüp kurallarını ihlal etti.';
  const epitaph = (document.getElementById('admin-ban-epitaph')?.value || '').trim() || 'Raconu bozdu, karanlığa gömüldü.';
  const mode = document.getElementById('admin-ban-mode')?.value || '503';
  const putInGraveyard = document.getElementById('admin-ban-grave')?.checked !== false;
  const applyIpLock = document.getElementById('admin-ban-ip')?.checked !== false;

  if (!confirm(`"${displayNick}" kullanıcısının fişi çekilecek!\n\nEkran: ${mode === '410' ? '410 Proje Kapatıldı' : '503 Sunucu Çöktü'}\nSebep: ${reason}\nMezarlığa kazınsın mı: ${putInGraveyard ? 'EVET' : 'HAYIR'}\n\nOnaylıyor musun?`)) {
    return;
  }

  const now = Date.now();
  const targetIp = String(u.ip || '').trim();
  // Safety: never IP-ban the admin's own IP (e.g. if testing with an alt on the same Wi-Fi!)
  const safeToIpBan = applyIpLock && targetIp && (!(_myDetectedIp && targetIp === _myDetectedIp));
  const ipKey = safeToIpBan ? _ipToFirebaseKey(targetIp) : '';

  const banPayload = {
    active: true,
    reason,
    epitaph,
    mode,
    bannedBy: me,
    bannedAt: now,
    ipKey: ipKey || '',
    inGraveyard: !!putInGraveyard
  };

  await database.ref(`kullanicilar/${exactKey}/banned`).set(banPayload);
  await database.ref(`mekan_aktif/${exactKey}`).remove().catch(() => {});

  if (ipKey) {
    await database.ref(`banli_ipler/${ipKey}`).set({
      active: true,
      safeKey: exactKey,
      nick: displayNick,
      mode,
      bannedBy: me,
      bannedAt: now
    });
  }

  if (putInGraveyard) {
    const prevRank = (typeof calculateFinalRank === 'function') ? calculateFinalRank(u, displayNick) : 'Lejyoner';
    await database.ref(`mezarlik/${exactKey}`).set({
      nick: displayNick,
      safeKey: exactKey,
      pp: u.pp || '',
      rank: prevRank,
      karmaDisplay: formatKarma(u.karma, u.infiniteKarma),
      reason,
      epitaph,
      mode,
      bannedBy: me,
      bannedAt: now,
      active: true
    });
  } else {
    await database.ref(`mezarlik/${exactKey}`).remove().catch(() => {});
  }

  if (document.getElementById('admin-ban-reason')) document.getElementById('admin-ban-reason').value = '';
  if (document.getElementById('admin-ban-epitaph')) document.getElementById('admin-ban-epitaph').value = '';

  const ipNote = (applyIpLock && targetIp && !safeToIpBan)
    ? ' (IP seninle aynı olduğu için güvenlik gereği IP kilidi atlandı)'
    : (ipKey ? ' + IP kilidi aktif' : '');

  if (typeof playSfx === 'function') playSfx('observer', 0.7);
  showToast(`⚰️ ${displayNick.toUpperCase()} FİŞİ ÇEKİLDİ (${mode})${ipNote}`, true);
  if (typeof openAdminPanel === 'function') openAdminPanel();
};

window.adminUnbanTargetUser = async function(keyOverride = null, nickOverride = null) {
  const me = getCurrentUser();
  if (!isAdminUser(me)) return;

  let exactKey = keyOverride;
  let displayNick = nickOverride;
  let uData = null;

  if (!exactKey) {
    const rawNick = (document.getElementById('admin-target-nick')?.value || '').trim();
    if (!rawNick) { showToast('Diriltmek için hedef üye seç!'); return; }
    const resolved = (typeof _adminResolveUserKey === 'function')
      ? await _adminResolveUserKey(rawNick)
      : null;
    if (!resolved) { showToast('Kullanıcı bulunamadı.'); return; }
    exactKey = resolved.key;
    uData = resolved.data || {};
    displayNick = exactKey.replace(/_/g, '.');
  } else {
    const s = await database.ref(`kullanicilar/${exactKey}`).once('value');
    uData = s.val() || {};
    displayNick = displayNick || exactKey.replace(/_/g, '.');
  }

  if (!confirm(`"${displayNick}" kullanıcısının banı kaldırılıp diriltilsin mi? (Hesap, tarayıcı ve IP kilidi açılır)`)) return;

  const banInfo = uData.banned || {};
  const ipKeysToRemove = new Set();
  if (banInfo.ipKey) ipKeysToRemove.add(banInfo.ipKey);
  if (uData.ip) ipKeysToRemove.add(_ipToFirebaseKey(uData.ip));

  await database.ref(`kullanicilar/${exactKey}/banned`).remove();
  await database.ref(`mezarlik/${exactKey}`).remove().catch(() => {});

  for (const ik of ipKeysToRemove) {
    if (ik) await database.ref(`banli_ipler/${ik}`).remove().catch(() => {});
  }

  if (typeof playSfx === 'function') playSfx('win', 0.75);
  showToast(`⚡ ${displayNick.toUpperCase()} DİRİLTİLDİ (UNBAN TAMAMLANDI)!`, true);
  refreshAdminBannedList();
  if (!document.getElementById('admin-modal')?.classList.contains('hidden') && typeof openAdminPanel === 'function') {
    openAdminPanel();
  }
  if (!document.getElementById('graveyard-modal')?.classList.contains('hidden')) {
    _renderGraveyardModal();
  }
};

window.refreshAdminBannedList = function() {
  const box = document.getElementById('admin-banned-list');
  if (!box) return;
  database.ref('kullanicilar').once('value').then(snap => {
    const banned = [];
    if (snap.exists()) {
      snap.forEach(c => {
        const u = c.val() || {};
        if (u.banned && u.banned.active) {
          banned.push({
            key: c.key,
            nick: c.key.replace(/_/g, '.'),
            ban: u.banned
          });
        }
      });
    }
    banned.sort((a, b) => (Number(b.ban.bannedAt) || 0) - (Number(a.ban.bannedAt) || 0));
    if (!banned.length) {
      box.innerHTML = `<p class="font-mono text-[11px] text-zinc-500 py-2">Şu an banlı kullanıcı yok.</p>`;
      return;
    }
    box.innerHTML = banned.map(item => {
      const dt = item.ban.bannedAt ? new Date(item.ban.bannedAt).toLocaleDateString('tr-TR') : '—';
      return `
        <div class="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-red-950/20 border border-red-800/35">
          <div class="min-w-0">
            <p class="font-display text-lg text-white tracking-wider leading-none truncate">⚰️ ${escapeHtml(item.nick)} <span class="font-mono text-[9px] text-red-300 ml-1">[${escapeHtml(item.ban.mode || '503')}]</span></p>
            <p class="font-mono text-[9px] text-zinc-400 truncate mt-1">${escapeHtml(item.ban.reason || '')} · ${dt}${item.ban.ipKey ? ' · IP KİLİTLİ' : ''}</p>
          </div>
          <button type="button" onclick="adminUnbanTargetUser('${escapeAttr(item.key)}', '${escapeAttr(item.nick)}')" class="px-2.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-[10px] font-bold shrink-0 cursor-pointer">⚡ DİRİLT</button>
        </div>`;
    }).join('');
  });
};

/* ==========================================================================
   3. 🪦 KADAVRA MEZARLIĞI ("İBRET-İ ALEM" + PRESS [F] TO PAY RESPECTS)
   ========================================================================== */

function _initGraveyardListener() {
  if (_graveyardListenerBound) return;
  _graveyardListenerBound = true;
  database.ref('mezarlik').on('value', snap => {
    const arr = [];
    if (snap.exists()) {
      snap.forEach(c => {
        const v = c.val();
        if (v && v.active !== false && v.nick) arr.push({ key: c.key, ...v });
      });
    }
    arr.sort((a, b) => (Number(b.bannedAt) || 0) - (Number(a.bannedAt) || 0));
    _graveyardCache = arr;

    const badge = document.getElementById('club-graveyard-count');
    if (badge) badge.textContent = arr.length > 0 ? `${arr.length} MEZAR` : 'BOŞ';

    if (!document.getElementById('graveyard-modal')?.classList.contains('hidden')) {
      _renderGraveyardModal();
    }
  });
}

function _spawnRespectBurst(nick, isCandle = false) {
  const hud = document.getElementById('graveyard-f-hud');
  if (hud) {
    hud.innerHTML = isCandle
      ? `<span class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/60 font-mono text-xs font-bold text-amber-200 tracking-widest shadow-[0_0_24px_rgba(245,158,11,0.4)]">🕯️ ${escapeHtml(nick.toUpperCase())} İÇİN MUM YAKILDI</span>`
      : `<span class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 border border-white/50 font-mono text-xs font-bold text-white tracking-[0.22em] shadow-[0_0_28px_rgba(255,255,255,0.35)]"><kbd class="px-1.5 py-0.5 rounded bg-white text-black font-black text-[11px]">F</kbd> RESPECTS PAID · ${escapeHtml(nick.toUpperCase())}</span>`;
    hud.classList.remove('opacity-0', 'scale-90');
    hud.classList.add('opacity-100', 'scale-100');
    clearTimeout(window._graveHudTimer);
    window._graveHudTimer = setTimeout(() => {
      hud.classList.remove('opacity-100', 'scale-100');
      hud.classList.add('opacity-0', 'scale-90');
    }, 1800);
  }
}

window.selectGraveTombstone = function(safeKey) {
  _graveyardSelectedKey = safeKey;
  document.querySelectorAll('.kf-tombstone').forEach(el => {
    el.classList.toggle('kf-tomb-selected', el.dataset.graveKey === safeKey);
  });
};

window.payRespectsToGrave = function(safeKey) {
  const me = getCurrentUser();
  if (!me || !safeKey) return;
  const mySafe = toSafeNick(me);
  const grave = _graveyardCache.find(g => g.key === safeKey);
  const nick = grave ? grave.nick : safeKey.replace(/_/g, '.');

  _graveyardSelectedKey = safeKey;
  if (typeof playSfx === 'function') playSfx('tick', 0.85);
  _spawnRespectBurst(nick, false);
  if (typeof unlockSecretAchievement === 'function') unlockSecretAchievement('sec_press_f');

  const ref = database.ref(`mezarlik/${safeKey}/respects/${mySafe}`);
  ref.once('value').then(snap => {
    const prevCount = snap.exists() ? (Number(snap.val().count) || 1) : 0;
    ref.set({ nick: me, count: prevCount + 1, ts: Date.now() });
  });
};

window.toggleGraveCandle = function(safeKey) {
  const me = getCurrentUser();
  if (!me || !safeKey) return;
  const mySafe = toSafeNick(me);
  const grave = _graveyardCache.find(g => g.key === safeKey);
  const nick = grave ? grave.nick : safeKey.replace(/_/g, '.');

  const ref = database.ref(`mezarlik/${safeKey}/candles/${mySafe}`);
  ref.once('value').then(snap => {
    if (snap.exists()) {
      ref.remove();
      showToast('Mum söndürüldü.');
    } else {
      ref.set({ nick: me, ts: Date.now() });
      if (typeof playSfx === 'function') playSfx('coin', 0.55);
      _spawnRespectBurst(nick, true);
      if (typeof unlockSecretAchievement === 'function') unlockSecretAchievement('sec_candle');
    }
  });
};

function _renderGraveyardModal() {
  const grid = document.getElementById('graveyard-grid');
  const statsEl = document.getElementById('graveyard-stats');
  if (!grid) return;

  const me = getCurrentUser();
  const mySafe = me ? toSafeNick(me) : '';
  const isAdm = isAdminUser(me);
  const q = (document.getElementById('graveyard-search-input')?.value || '').trim().toLowerCase();
  const list = q
    ? _graveyardCache.filter(g => (g.nick || '').toLowerCase().includes(q) || (g.reason || '').toLowerCase().includes(q) || (g.epitaph || '').toLowerCase().includes(q))
    : _graveyardCache;

  if (statsEl) {
    statsEl.textContent = `${_graveyardCache.length} FİŞİ ÇEKİLEN RUH`;
  }

  if (!list.length) {
    grid.innerHTML = q
      ? `<p class="col-span-full py-12 text-center font-mono text-xs text-zinc-500">“${escapeHtml(q)}” ile eşleşen mezar taşı bulunamadı.</p>`
      : `
      <div class="col-span-full py-16 px-6 text-center rounded-2xl border border-dashed border-white/15 bg-black/40">
        <div class="text-5xl mb-3 opacity-80">🪦</div>
        <p class="font-editorial italic text-3xl text-zinc-200">Mezarlık şu an sessiz ve bomboş.</p>
        <p class="font-mono text-xs text-zinc-500 mt-2">Henüz kimsenin fişi çekilmedi — herkes raconuna sadık.</p>
      </div>`;
    return;
  }

  if (!_graveyardSelectedKey || !list.some(g => g.key === _graveyardSelectedKey)) {
    _graveyardSelectedKey = list[0].key;
  }

  grid.innerHTML = list.map(g => {
    const dt = g.bannedAt ? new Date(g.bannedAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
    const candlesMap = g.candles || {};
    const candleList = Object.values(candlesMap);
    const candleCount = candleList.length;
    const myCandle = !!candlesMap[mySafe];

    const respectsMap = g.respects || {};
    const respectTotal = Object.values(respectsMap).reduce((acc, r) => acc + (Number(r.count) || 1), 0);
    const myRespect = !!respectsMap[mySafe];
    const isSel = _graveyardSelectedKey === g.key;
    const pp = g.pp || getAvatar(g.nick);

    return `
      <article data-grave-key="${escapeAttr(g.key)}" onclick="selectGraveTombstone('${escapeAttr(g.key)}')" class="kf-tombstone ${isSel ? 'kf-tomb-selected' : ''} flex flex-col justify-between p-5 pt-7 text-center relative cursor-pointer">
        <div class="absolute top-3 left-1/2 -translate-x-1/2 font-mono text-[9px] tracking-[0.34em] text-zinc-500 uppercase">✝ R.I.P. ✝</div>

        <div class="flex flex-col items-center">
          <div class="relative w-20 h-20 rounded-full p-1 bg-gradient-to-b from-zinc-600/60 to-zinc-900 border border-white/15 shadow-inner mb-3">
            <img src="${escapeAttr(pp)}" onerror="this.src='${getAvatar(g.nick)}'" alt="${escapeAttr(g.nick)}" class="w-full h-full rounded-full object-cover grayscale contrast-125 opacity-85" />
            <span class="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-zinc-950 border border-zinc-600 flex items-center justify-center text-xs">💀</span>
          </div>

          <h3 class="font-display text-3xl text-zinc-100 tracking-[0.14em] leading-none uppercase">${escapeHtml(g.nick)}</h3>
          <p class="font-mono text-[10px] text-zinc-400 mt-1">${escapeHtml(g.rank || 'Eski Üye')} · ⚡ ${escapeHtml(g.karmaDisplay || '0')}</p>
          <p class="font-mono text-[9px] text-zinc-500 tracking-widest uppercase mt-1">FİŞ ÇEKİLDİ: ${dt}</p>

          <div class="w-full my-3.5 px-3 py-2 rounded-lg bg-red-950/25 border border-red-900/40">
            <p class="font-mono text-[9px] text-red-400 tracking-widest uppercase mb-0.5">ÖLÜM SEBEBİ</p>
            <p class="text-xs text-zinc-200 leading-snug">${escapeHtml(g.reason || 'Racon ihlali')}</p>
          </div>

          <p class="font-editorial italic text-lg text-zinc-300/90 leading-snug px-2">“${escapeHtml(g.epitaph || 'Karanlığa gömüldü.')}”</p>
        </div>

        <div class="mt-4 pt-3.5 border-t border-white/10 space-y-2">
          <div class="grid grid-cols-2 gap-2">
            <button type="button" onclick="event.stopPropagation(); payRespectsToGrave('${escapeAttr(g.key)}')" class="px-2.5 py-2 rounded-lg font-mono text-[10px] font-bold tracking-wider border transition-all cursor-pointer ${myRespect ? 'bg-white/15 border-white/50 text-white' : 'bg-white/[0.04] hover:bg-white/15 border-white/15 text-zinc-300'}">
              <kbd class="px-1 py-0.5 rounded bg-white text-black text-[9px] font-black mr-1">F</kbd> SAYGI (${respectTotal})
            </button>
            <button type="button" onclick="event.stopPropagation(); toggleGraveCandle('${escapeAttr(g.key)}')" class="px-2.5 py-2 rounded-lg font-mono text-[10px] font-bold tracking-wider border transition-all cursor-pointer ${myCandle ? 'bg-amber-500/20 border-amber-400/60 text-amber-200 kf-candle-lit' : 'bg-white/[0.04] hover:bg-amber-500/15 border-white/15 text-zinc-300'}">
              🕯️ MUM (${candleCount})
            </button>
          </div>
          ${isAdm ? `<button type="button" onclick="event.stopPropagation(); adminUnbanTargetUser('${escapeAttr(g.key)}', '${escapeAttr(g.nick)}')" class="w-full py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-500/45 text-emerald-200 hover:text-white font-mono text-[10px] font-bold tracking-widest transition-colors cursor-pointer">⚡ DİRİLT (UNBAN)</button>` : ''}
        </div>
      </article>`;
  }).join('');
}

window.openGraveyardModal = function() {
  if (!getCurrentUser()) { showToast('Önce giriş yap!'); return; }
  _initGraveyardListener();
  if (!document.getElementById('graveyard-modal')) {
    const el = document.createElement('div');
    el.id = 'graveyard-modal';
    el.className = 'kf-modal-backdrop z-[5520] hidden';
    el.onclick = (e) => { if (e.target === el) closeBackdropModal('graveyard-modal'); };
    el.innerHTML = `
      <div class="kf-modal-panel kf-graveyard-panel w-full max-w-5xl mx-4 p-5 md:p-8 max-h-[90vh] flex flex-col border-zinc-700/60 relative overflow-hidden">
        <button onclick="closeBackdropModal('graveyard-modal')" class="kf-icon-btn absolute top-4 right-4 !w-9 !h-9 z-20">✕</button>

        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-white/10 pb-4 mb-4 pr-10 shrink-0 relative z-10">
          <div>
            <p class="font-mono text-[10px] tracking-[0.35em] text-zinc-400 uppercase mb-1">İBRET-İ ALEM · FİŞİ ÇEKİLENLER ARŞİVİ</p>
            <h2 class="font-editorial italic text-4xl sm:text-5xl text-zinc-100 leading-none">🪦 Kadavra Mezarlığı</h2>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/[0.06] border border-white/15 font-mono text-[10px] text-zinc-200">
              <kbd class="px-1.5 py-0.5 rounded bg-white text-black font-black text-[10px]">F</kbd> TO PAY RESPECTS
            </span>
            <span id="graveyard-stats" class="px-3 py-1 rounded-lg bg-black/60 border border-zinc-700 font-mono text-[10px] text-zinc-400">0 MEZAR</span>
          </div>
        </div>

        <!-- Press F HUD Banner + Search -->
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 mb-3 shrink-0 relative z-10">
          <div class="relative flex-1 max-w-sm">
            <input type="text" id="graveyard-search-input" oninput="_renderGraveyardModal()" placeholder="Mezar taşı, kod adı veya sebep ara..." class="kf-input !py-1.5 !pl-8 !text-xs !rounded-xl !bg-black/55" />
            <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500 text-xs pointer-events-none">🔍</span>
          </div>
          <div id="graveyard-f-hud" class="pointer-events-none flex justify-center transition-all duration-300 opacity-0 scale-90 min-h-[26px]"></div>
        </div>

        <div id="graveyard-grid" class="flex-1 min-h-0 overflow-y-auto scrollbar-thin pr-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pb-2 relative z-10"></div>
      </div>`;
    document.body.appendChild(el);
  }
  _renderGraveyardModal();
  openBackdropModal('graveyard-modal');
};

// Keyboard shortcut: Press [F] while Graveyard modal is open to pay respects!
document.addEventListener('keydown', (e) => {
  if (e.key !== 'f' && e.key !== 'F') return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  const modal = document.getElementById('graveyard-modal');
  if (!modal || modal.classList.contains('hidden')) return;
  if (_graveyardSelectedKey) {
    e.preventDefault();
    payRespectsToGrave(_graveyardSelectedKey);
  }
});

// Boot ban guard + graveyard listener early
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    verifyBanGuardOnBoot();
    _initGraveyardListener();
  });
} else {
  verifyBanGuardOnBoot();
  _initGraveyardListener();
}
