/* ==========================================================================
   KADAVRAFLIX — MAIN HUB APPLICATION (index.html)
   ========================================================================== */

let authMode = 'login';
let heroItems = [];
let heroIndex = 0;
let heroAutoTimer = null;
let heroData = null;
let currentItem = null;
let currentSeasons = [];
let searchTimer = null;

let karmaTimer = null;
let watchTicksSession = 0;
let isAFK = false;
let _playerLoaderTimer1 = null;
let _playerLoaderTimer2 = null;
let _playerWakeTimer = null;
let _activeMovieReviewsRef = null;
let _loginCanvasAnim = null;

// Wave 8: Live User State, VIP Salon, Gecenin Seansı, Kupa Vitrini & Watch Party
let _liveUserData = {};
let _initialAchSynced = false;
let _movieNightWinnerId = null;
let _movieNightRoundId = null;
let _movieNightListenerAttached = false;
let _activeChatRoom = 'general';
let _activeChatRef = null;
let _activeAchCategory = 'all';

/* ==========================================================================
   MODAL HELPERS & KEYBOARD SHORTCUTS
   ========================================================================== */

function _syncBodyModalLock() {
  const anyOpen = !!document.querySelector('.kf-modal-backdrop.open');
  document.body.classList.toggle('kf-modal-open', anyOpen);
}

function openBackdropModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('hidden');
  document.body.classList.add('kf-modal-open');
  requestAnimationFrame(() => {
    el.classList.add('open');
    if (typeof window.kfRefreshIcons === 'function') window.kfRefreshIcons(el);
    const panel = el.querySelector('.kf-modal-panel, .mojave-panel');
    if (window.gsap && panel) {
      const mm = gsap.matchMedia();
      mm.add({
        isDesktop: '(min-width: 768px)',
        isMobile: '(max-width: 767px)',
        reduceMotion: '(prefers-reduced-motion: reduce)'
      }, (context) => {
        const { isMobile, reduceMotion } = context.conditions;
        if (reduceMotion) {
          gsap.fromTo(panel, { opacity: 0.7 }, { opacity: 1, duration: 0.12, clearProps: 'opacity' });
        } else if (isMobile) {
          gsap.fromTo(panel, { y: 40, opacity: 0.45 }, { y: 0, opacity: 1, duration: 0.28, ease: 'power3.out', clearProps: 'transform,opacity' });
        } else {
          gsap.fromTo(panel, { y: 22, scale: 0.96, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.34, ease: 'power3.out', clearProps: 'transform,opacity' });
        }
      });
    }
  });
}

function closeBackdropModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('open');
  _syncBodyModalLock();
  setTimeout(() => {
    if (!el.classList.contains('open')) el.classList.add('hidden');
    _syncBodyModalLock();
  }, 240);
}

function handleSfxToggle() {
  const muted = toggleSfxMute();
  syncSfxIcon(muted);
}

function syncSfxIcon(muted) {
  const on = document.getElementById('sfx-icon-on');
  const off = document.getElementById('sfx-icon-off');
  if (!on || !off) return;
  on.classList.toggle('hidden', muted);
  off.classList.toggle('hidden', !muted);
}

function toggleProfileDropdown(e) {
  if (e) e.stopPropagation();
  const wrap = document.getElementById('profile-menu-wrap');
  if (wrap) wrap.classList.toggle('open');
}

document.addEventListener('click', e => {
  if (!e.target.closest('#search-input') && !e.target.closest('#search-results')) {
    const sr = document.getElementById('search-results');
    if (sr) sr.classList.add('hidden');
  }
  const wrap = document.getElementById('profile-menu-wrap');
  if (wrap && (!e.target.closest('#profile-menu-wrap') || e.target.closest('.dropdown-item'))) {
    wrap.classList.remove('open');
  }
});

window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
  const progressBar = document.getElementById('scroll-progress-bar');
  if (progressBar) {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    progressBar.style.width = `${Math.min(100, (window.scrollY / maxScroll) * 100).toFixed(2)}%`;
  }
}, { passive: true });

document.addEventListener('keydown', e => {
  if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
    const inp = document.getElementById('search-input');
    if (inp && document.getElementById('login-screen')?.classList.contains('hidden')) {
      e.preventDefault();
      inp.focus();
    }
  }
  if (e.key === 'Escape') {
    const pOverlay = document.getElementById('player-overlay');
    if (pOverlay && !pOverlay.classList.contains('hidden')) {
      closePlayer();
      return;
    }
    // Close top-most open modal first (by computed z-index) so nested modals never nuke parent modals!
    const openBackdrops = Array.from(document.querySelectorAll('.kf-modal-backdrop.open'))
      .filter(el => el.id !== 'faction-modal');
    if (openBackdrops.length) {
      openBackdrops.sort((a, b) => (parseInt(getComputedStyle(b).zIndex, 10) || 0) - (parseInt(getComputedStyle(a).zIndex, 10) || 0));
      const top = openBackdrops[0];
      if (top.id === 'kf-cmd-palette' && typeof closeCommandPalette === 'function') closeCommandPalette();
      else if (top.id === 'veto-draw-modal' && typeof closeVetoDrawModal === 'function') closeVetoDrawModal();
      else if (top.id === 'curated-lists-modal' && typeof closeCuratedListsModal === 'function') closeCuratedListsModal();
      else if (top.id === 'wrapped-2026-modal' && typeof closeWrapped2026Modal === 'function') closeWrapped2026Modal();
      else if (top.id === 'mojave-modal') closeMojaveCasino();
      else closeBackdropModal(top.id);
      return;
    }
    if (document.getElementById('modal-overlay')?.classList.contains('open')) {
      closeModal();
      return;
    }
    if (chatOpen) toggleChat();
    if (notifOpen) toggleNotif();
  }
});

/* ==========================================================================
   LOGIN AMBIENT CANVAS
   ========================================================================== */

function startLoginAmbientCanvas() {
  const canvas = document.getElementById('login-ambient-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0;

  const resize = () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  const dots = Array.from({ length: 65 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: Math.random() * 1.8 + 0.6,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
    red: Math.random() > 0.65
  }));

  const loop = () => {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < dots.length; i++) {
      const a = dots[i];
      a.x += a.vx; a.y += a.vy;
      if (a.x < 0 || a.x > w) a.vx *= -1;
      if (a.y < 0 || a.y > h) a.vy *= -1;

      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = a.red ? 'rgba(217, 27, 92, 0.62)' : 'rgba(192, 132, 252, 0.42)';
      ctx.fill();

      for (let j = i + 1; j < dots.length; j++) {
        const b = dots[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(168, 85, 247, ${(1 - dist / 130) * 0.18})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
    _loginCanvasAnim = requestAnimationFrame(loop);
  };
  loop();
}

function stopLoginAmbientCanvas() {
  if (_loginCanvasAnim) {
    cancelAnimationFrame(_loginCanvasAnim);
    _loginCanvasAnim = null;
  }
}

/* ==========================================================================
   AUTHENTICATION & SESSION BOOTSTRAP
   ========================================================================== */

function toggleAuth(mode) {
  authMode = mode;
  const refWrap = document.getElementById('auth-ref-wrap');
  const btn = document.getElementById('auth-btn');
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');
  document.getElementById('auth-error').classList.add('hidden');

  if (mode === 'register') {
    refWrap.classList.remove('hidden');
    btn.textContent = 'KAYIT OL VE GİR';
    tabRegister.className = 'py-2.5 rounded-lg font-display text-xl tracking-widest transition-all bg-gradient-to-r from-zinc-200 to-white !text-black';
    tabLogin.className = 'py-2.5 rounded-lg font-display text-xl tracking-widest transition-all text-zinc-400 hover:text-white';
  } else {
    refWrap.classList.add('hidden');
    btn.textContent = 'MEKANA GİR';
    tabLogin.className = 'py-2.5 rounded-lg font-display text-xl tracking-widest transition-all bg-gradient-to-r from-zinc-200 to-white !text-black';
    tabRegister.className = 'py-2.5 rounded-lg font-display text-xl tracking-widest transition-all text-zinc-400 hover:text-white';
  }
}

function showAuthError(msg) {
  const error = document.getElementById('auth-error');
  if (!error) return;
  error.textContent = msg;
  error.classList.remove('hidden');
}

function handleAuth() {
  const nick = document.getElementById('auth-nick').value.trim();
  const pass = document.getElementById('auth-pass').value.trim();
  const ref = document.getElementById('auth-ref').value.trim();
  document.getElementById('auth-error').classList.add('hidden');

  if (!nick || !pass) {
    showAuthError('KOD ADI VE PAROLA GİRİLMELİ.');
    return;
  }

  const safeNick = toSafeNick(nick);

  if (authMode === 'register') {
    if (!ref) {
      showAuthError('KAYIT İÇİN REFERANS KODU GEREKLİ.');
      return;
    }
    database.ref('referanslar/' + ref).once('value').then(async refSnap => {
      if (!refSnap.exists()) {
        showAuthError('REFERANS KODU GEÇERSİZ.');
        return;
      }
      const [snap, aliasSnap] = await Promise.all([
        database.ref('kullanicilar/' + safeNick).once('value'),
        database.ref('nick_aliases/' + safeNick).once('value')
      ]);
      if (snap.exists() || aliasSnap.exists()) {
        showAuthError('BU KOD ADI ZATEN KULLANIMDA.');
      } else {
        await database.ref('kullanicilar/' + safeNick).set({ sifre: pass, refKodu: ref, karma: 0, displayNick: nick });
        await database.ref('referanslar/' + ref).remove();
        girisBasarili(safeNick, pass, false);
      }
    });
  } else {
    resolveAccountKeyByNick(nick).then(resolved => {
      if (!resolved) {
        showAuthError('SİCİL BULUNAMADI.');
      } else if (resolved.data.sifre !== pass) {
        showAuthError('PAROLA HATALI.');
      } else if (resolved.data.banned && resolved.data.banned.active && !FOUNDER_ADMINS.includes(resolved.key)) {
        if (typeof enforceShadowShutdown === 'function') enforceShadowShutdown(resolved.data.banned, resolved.key);
      } else {
        if (resolved.data.displayNick) window._kdfDisplayNickMap[resolved.key] = resolved.data.displayNick;
        girisBasarili(resolved.key, pass, false);
      }
    });
  }
}

function autoLoginCheck() {
  const savedUser = localStorage.getItem('kadavra_vip_user');
  const savedPass = localStorage.getItem('kadavra_vip_pass');
  if (savedUser && savedPass) {
    resolveAccountKeyByNick(savedUser).then(resolved => {
      if (resolved && resolved.data.sifre === savedPass) {
        if (resolved.data.banned && resolved.data.banned.active && !FOUNDER_ADMINS.includes(resolved.key)) {
          if (typeof enforceShadowShutdown === 'function') enforceShadowShutdown(resolved.data.banned, resolved.key);
          return;
        }
        if (resolved.data.displayNick) window._kdfDisplayNickMap[resolved.key] = resolved.data.displayNick;
        girisBasarili(resolved.key, savedPass, true);
      }
    });
  }
}

function syncAdminUI(user) {
  const isAdm = isAdminUser(user);
  const navAdminBtn = document.getElementById('nav-admin-btn');
  const navTestBtn = document.getElementById('nav-test-studio-btn');
  const adminBox = document.getElementById('admin-announcement-box');
  const mnAdminBtn = document.getElementById('movie-night-admin-btn');
  if (navAdminBtn) navAdminBtn.classList.toggle('hidden', !isAdm);
  if (navTestBtn) navTestBtn.classList.toggle('hidden', !isAdm);
  if (adminBox) adminBox.classList.toggle('hidden', !isAdm);
  if (mnAdminBtn) mnAdminBtn.classList.toggle('hidden', !isAdm);
}

function girisBasarili(user, pass, isAuto = false) {
  localStorage.setItem('kadavra_vip_user', user);
  localStorage.setItem('kadavra_vip_pass', pass);
  const safeNick = toSafeNick(user);

  fetch('https://api.ipify.org?format=json')
    .then(r => r.json())
    .then(d => database.ref('kullanicilar/' + safeNick).update({ sonGiris: Date.now(), cihaz: navigator.userAgent, ip: d.ip }))
    .catch(() => database.ref('kullanicilar/' + safeNick).update({ sonGiris: Date.now(), cihaz: navigator.userAgent }));

  // Live sync user header badge, avatar, karma & theme
  database.ref('kullanicilar/' + safeNick).on('value', snap => {
    const d = snap.val() || {};
    _liveUserData = d;
    const vip = getVipStatus(d, user);
    const badge = document.getElementById('profile-badge');
    const nameEl = document.getElementById('dropdown-user-name');
    const karmaEl = document.getElementById('dropdown-user-karma');
    if (nameEl) nameEl.textContent = (vip.isVip ? '💎 ' : '') + getDisplayNick(user).toUpperCase();
    if (karmaEl) karmaEl.textContent = `${formatKarma(d.karma, d.infiniteKarma)} KARMA${vip.isVip ? ' · +%20 VIP' : ''}`;
    if (badge) {
      if (d.pp) {
        badge.innerHTML = `<img src="${escapeAttr(d.pp)}" onerror="this.src='${getAvatar(user)}'" alt="${escapeAttr(user)}" class="w-full h-full object-cover" />`;
      } else {
        badge.textContent = user.charAt(0).toUpperCase();
      }
    }
    const mnHint = document.getElementById('movie-night-vip-hint');
    if (mnHint) {
      mnHint.textContent = vip.isVip ? '💎 VIP AKTİF · OYUN 2X SAYILIR' : '💎 VIP OYU = 2X';
    }
    // Live-sync active Click/Tap VFX & Ready Dots (Zula / Günlük Bonus)
    setActiveClickVfx((d.marketAktif || {}).clickFx || null);
    const kasaReady = (Date.now() - (d.lastKasaTime || 0)) >= (12 * 60 * 60 * 1000);
    const dailyReady = !!(d.dailyData && (!d.dailyData.loginBonusClaimed || d.dailyData.hasStreakKasa));
    document.getElementById('kasa-ready-pill')?.classList.toggle('hidden', !kasaReady);
    document.getElementById('daily-ready-dot')?.classList.toggle('hidden', !dailyReady);
    document.getElementById('profile-ready-dot')?.classList.toggle('hidden', !(kasaReady || dailyReady));
    if (!_initialAchSynced) {
      _initialAchSynced = true;
      evaluateAndUnlockAchievements(d, user, true);
    }
    if ((d.karma || 0) >= 500 && !d.yol) {
      openFactionModal();
    }
    if (typeof renderHomeSagasShelf === 'function') renderHomeSagasShelf();
  });

  syncAdminUI(user);
  onAdminsUpdated(() => syncAdminUI(user));

  const fromInternalNav = (() => {
    try {
      if (sessionStorage.getItem('kadavra_session_entered') === '1') return true;
      if (document.referrer && location.origin && document.referrer.startsWith(location.origin)) return true;
    } catch (e) {}
    return false;
  })();
  try { sessionStorage.setItem('kadavra_session_entered', '1'); } catch (e) {}

  const loginScreen = document.getElementById('login-screen');
  if (loginScreen) {
    stopLoginAmbientCanvas();
    if (isAuto) {
      loginScreen.classList.add('hidden');
      if (!fromInternalNav) showToast(`SİSTEME BAĞLANILDI: ${user.toUpperCase()}`);
    } else {
      loginScreen.style.opacity = '0';
      setTimeout(() => {
        loginScreen.classList.add('hidden');
        showToast(`SİSTEME BAĞLANILDI: ${user.toUpperCase()}`);
      }, 350);
    }
  }

  // Apply user's saved theme
  database.ref(`kullanicilar/${safeNick}/marketAktif/themes`).once('value').then(s => {
    applyBodyTheme(s.exists() ? s.val() : null);
  });

  // Broadcast entrance ONLY to OTHER online members (never play locally to yourself, and never spam on page return)
  const lastBcast = Number(localStorage.getItem('kadavra_last_entrance_bcast') || 0);
  const shouldBroadcastEntrance = !isAuto || (!fromInternalNav && (Date.now() - lastBcast > 5 * 60 * 1000));
  if (shouldBroadcastEntrance) {
    localStorage.setItem('kadavra_last_entrance_bcast', String(Date.now()));
    database.ref(`kullanicilar/${safeNick}/marketAktif/entrances`).once('value').then(entrSnap => {
      let activeEntrance = entrSnap.val() || null;
      if (!activeEntrance) {
        if (safeNick === 'fraude') activeEntrance = 'batman';
        else if (['kadavra', 'doc_b', 'arda'].includes(safeNick)) activeEntrance = 'matrix';
      }
      if (activeEntrance) {
        const displayName = getDisplayNick(user);
        const nonce = `${safeNick}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        _myEntranceNonces.add(nonce);
        // Broadcast strictly to other currently-online members
        database.ref('yeralti_girisler').push({
          user: displayName,
          safeNick,
          entranceId: activeEntrance,
          clientNonce: nonce,
          timestamp: firebase.database.ServerValue.TIMESTAMP
        });
      }
    });
  }

  listenEntrances();
  listenTayfa();
  listenChat();
  listenMovieNight();
  listenNotifications();
  listenAnnouncements();
  if (typeof initCinemaStudio === 'function') initCinemaStudio();
  if (typeof initCinematicPulse === 'function') initCinematicPulse();
  if (typeof attachLiveBanListener === 'function') attachLiveBanListener(safeNick);
  if (typeof initClubAvgCache === 'function') initClubAvgCache();
  if (typeof checkDemonHourSecret === 'function') checkDemonHourSecret();
  checkDailyStatus();
  init();
  handleDeepLinkOpen();
}

function logoutUser() {
  if (confirm('Mekandan çıkıyorsun. Emin misin?')) {
    if (typeof removeMyOnlinePresence === 'function') removeMyOnlinePresence();
    localStorage.removeItem('kadavra_vip_user');
    localStorage.removeItem('kadavra_vip_pass');
    localStorage.removeItem('kadavra_my_theme');
    localStorage.removeItem('kadavra_my_clickfx');
    localStorage.removeItem('kadavra_last_entrance_bcast');
    try { sessionStorage.removeItem('kadavra_session_entered'); } catch (e) {}
    setActiveClickVfx(null, false);
    showToast('FİŞ ÇEKİLDİ. SİSTEMDEN ÇIKILIYOR...', true);
    setTimeout(() => location.reload(), 900);
  }
}

function openMyProfile() {
  const user = getCurrentUser();
  if (user) openProfilePage(user);
  else showToast('Önce giriş yapmalısın.');
}

function openUserProfile(nick) {
  openProfilePage(nick);
}

/* ==========================================================================
   V.I.P ENTRANCE BROADCAST LISTENER (SERVER-TIME SYNCED · ZERO MISSED EVENTS)
   ========================================================================== */

let _entranceListenerAttached = false;
const _myEntranceNonces = new Set();
let _fbServerOffset = 0;
try {
  database.ref('.info/serverTimeOffset').on('value', s => { _fbServerOffset = Number(s.val()) || 0; });
} catch (e) {}
function _getServerNow() { return Date.now() + _fbServerOffset; }

function listenEntrances() {
  if (_entranceListenerAttached) return;
  _entranceListenerAttached = true;

  const ref = database.ref('yeralti_girisler').limitToLast(8);
  const seenKeys = new Set();

  // First snapshot marks existing records + captures server boot timestamp so newly joining users
  // NEVER see stale entrances from already-online users, and entering users NEVER see their own!
  ref.once('value').then(initSnap => {
    const listenerBootServerTs = _getServerNow();
    if (initSnap && initSnap.exists()) {
      initSnap.forEach(c => seenKeys.add(c.key));
    }
    ref.on('child_added', snap => {
      if (!snap || seenKeys.has(snap.key)) return;
      seenKeys.add(snap.key);
      const data = snap.val();
      if (!data || !data.user) return;
      if (data.clientNonce && _myEntranceNonces.has(data.clientNonce)) return;

      const mySafe = toSafeNick(getCurrentUser() || '');
      const safeName = data.safeNick || toSafeNick(data.user);
      // Never play your own entrance to yourself!
      if (mySafe && safeName === mySafe) return;
      // Ignore any stale historical entrance recorded before this tab started listening
      if (typeof data.timestamp === 'number' && data.timestamp < (listenerBootServerTs - 8000)) return;

      const pOverlay = document.getElementById('player-overlay');
      const wpOverlay = document.getElementById('watch-party-overlay');
      const isWatching = (pOverlay && !pOverlay.classList.contains('hidden')) || (wpOverlay && !wpOverlay.classList.contains('hidden'));
      if (isWatching) return;

      const shownName = getDisplayNick(safeName) || data.user;
      if (data.entranceId) {
        playEntranceShow(data.entranceId, shownName);
        return;
      }
      database.ref(`kullanicilar/${safeName}/marketAktif/entrances`).once('value').then(entrSnap => {
        let activeEntrance = entrSnap.val();
        if (!activeEntrance) {
          if (safeName === 'fraude') activeEntrance = 'batman';
          else if (['kadavra', 'doc_b', 'arda'].includes(safeName)) activeEntrance = 'matrix';
          else return;
        }
        playEntranceShow(activeEntrance, shownName);
      });
    });
  });
}

/* ==========================================================================
   DEEP LINK HANDLER (?open=movie:123 or ?open=tv:456 from profile.html)
   ========================================================================== */

async function handleDeepLinkOpen() {
  const params = new URLSearchParams(window.location.search);
  const roomParam = (params.get('room') || '').trim().toUpperCase();
  if (roomParam) {
    const cleanUrl = window.location.pathname;
    window.history.replaceState({}, '', cleanUrl);
    enterWatchPartyRoom(roomParam);
    return;
  }
  const openParam = params.get('open');
  if (!openParam || !openParam.includes(':')) return;
  const [type, id] = openParam.split(':');
  if (!id || (type !== 'movie' && type !== 'tv')) return;
  try {
    const item = await tmdb(`/${type}/${id}`);
    openModal(item, type);
    const cleanUrl = window.location.pathname;
    window.history.replaceState({}, '', cleanUrl);
  } catch (e) {}
}

/* ==========================================================================
   TMDB CATALOG & HERO CAROUSEL
   ========================================================================== */

async function init() {
  try {
    loadHistory();
    loadWatchlist();
    loadMembersShowcase();
    loadPersonalizedRecommendations();
    await Promise.all([loadHero('all'), loadTrending(), loadMovies(), loadSeries()]);
    setupSliders();
  } catch (e) {
    console.error(e);
    showToast('TMDB bağlantısında sorun oluştu.');
  }
}

/* ==========================================================================
   HOMEPAGE MEMBER SHOWCASE + FULL DIRECTORY + QUICK PREVIEW (PEEK)
   ========================================================================== */

let _allMembersCache = [];

function loadMembersShowcase() {
  database.ref('kullanicilar').on('value', snap => {
    const members = [];
    if (snap.exists()) {
      snap.forEach(c => {
        const d = c.val() || {};
        if (d.banned && d.banned.active) return;
        const nick = d.displayNick || c.key.replace(/_/g, '.');
        members.push({
          nick,
          safeKey: c.key,
          data: d,
          karmaSort: d.infiniteKarma ? 999999999 : (Number(d.karma) || 0),
          followersCount: d.followers ? Object.keys(d.followers).length : 0,
          sonGiris: d.sonGiris || 0
        });
      });
    }
    members.sort((a, b) => b.karmaSort - a.karmaSort);
    _allMembersCache = members;

    const row = document.getElementById('members-preview-row');
    if (row) {
      row.innerHTML = '';
      if (!members.length) {
        row.innerHTML = '<p class="text-xs font-mono text-zinc-500">Henüz kayıtlı üye yok.</p>';
      } else {
        members.slice(0, 14).forEach(m => row.appendChild(_buildMemberCard(m, true)));
      }
    }

    const dirView = document.getElementById('view-members');
    if (dirView && !dirView.classList.contains('hidden')) {
      renderMembersDirectory();
    }
  });
}

function _buildMemberCard(m, compact = false) {
  const d = m.data;
  const rank = calculateFinalRank(d, m.nick);
  const pp = d.pp || getAvatar(m.nick);
  const activeThemeId = (d.marketAktif || {}).themes || null;
  const themeMeta = activeThemeId ? findMarketItemById('themes', activeThemeId) : null;
  const bannerStyle = d.bg
    ? `background-image:url('${escapeAttr(d.bg)}');background-size:cover;background-position:center;`
    : themeMeta
      ? `background:${themeMeta.previewGradient};`
      : 'background:linear-gradient(135deg,#1f070a,#0c0c12);';
  const recentlyOnline = d.sonGiris && (Date.now() - d.sonGiris < 1000 * 60 * 60 * 24);
  const hasMusic = !!(d.musicUrl && d.musicUrl.trim());
  const auraCls = getNameAuraClass((d.marketAktif || {}).nameEffects);
  const isVip = getVipStatus(d, m.nick).isVip;
  const badgeHtml = renderUserBadgeHtml((d.marketAktif || {}).badges, isVip ? (d.vipCustomTag || '') : '');

  const card = document.createElement('div');
  card.className = `${compact ? 'w-[248px] flex-shrink-0 scroll-snap-align-start' : 'w-full'} kf-surface overflow-hidden flex flex-col hover:border-[#c8a96e]/45 group cursor-pointer transition-all hover:-translate-y-1`;
  card.onclick = () => openProfilePage(m.nick);

  card.innerHTML = `
    <div class="h-20 relative overflow-hidden" style="${bannerStyle}">
      <div class="absolute inset-0 bg-gradient-to-t from-[#110c1b] via-black/35 to-transparent"></div>
      <div class="absolute top-2 right-2 flex items-center gap-1.5">
        ${isVip ? '<span title="Kadavra VIP Üyesi" class="px-1.5 py-0.5 rounded bg-zinc-900/90 border border-[#c8a96e]/45 text-[10px] text-zinc-200 font-mono font-bold">💎</span>' : ''}
        ${hasMusic ? '<span title="Profil Müziği Var" class="px-1.5 py-0.5 rounded bg-black/75 border border-white/15 text-[10px]">🎵</span>' : ''}
        ${themeMeta ? `<span title="${escapeAttr(themeMeta.name)}" class="px-1.5 py-0.5 rounded bg-black/75 border border-white/15 text-[10px]">${themeMeta.icon}</span>` : ''}
      </div>
    </div>
    <div class="px-4 pb-4 -mt-7 relative z-10 flex-1 flex flex-col">
      <div class="flex items-end justify-between gap-2 mb-2.5">
        <div class="relative">
          <img src="${escapeAttr(pp)}" onerror="this.src='${getAvatar(m.nick)}'" alt="${escapeAttr(m.nick)}" class="w-14 h-14 rounded-lg object-cover border-2 border-[#110c1b] bg-zinc-900 shadow-lg" />
          ${recentlyOnline ? '<span title="Son 24 saatte aktif" class="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#110c1b]"></span>' : ''}
        </div>
        <span class="font-mono text-[11px] font-bold text-[#e2caa0] bg-black/60 border border-white/15 px-2 py-0.5 rounded">⚡ ${formatKarma(d.karma, d.infiniteKarma)}</span>
      </div>
      <div class="flex items-center gap-1.5 min-w-0">
        <h3 class="font-display text-2xl text-white tracking-wider truncate leading-none group-hover:text-[#e2caa0] transition-colors ${auraCls}">${escapeHtml(m.nick)}</h3>
        ${badgeHtml}
      </div>
      <p class="font-mono text-[10px] text-red-400/90 uppercase tracking-wider truncate mt-1">${escapeHtml(rank)}</p>
      <p class="text-xs text-zinc-400 line-clamp-2 mt-2 flex-1 leading-relaxed">${escapeHtml(d.statusText || d.bio || 'Yeraltı Sinema Kulübü üyesi.')}</p>
      <div class="flex items-center gap-2 mt-3.5 pt-3 border-t border-white/5">
        <button type="button" onclick="event.stopPropagation(); openMemberPeek('${escapeAttr(m.nick)}')" class="kf-btn kf-btn-ghost flex-1 py-1.5 text-sm">GÖZ AT</button>
        <button type="button" onclick="event.stopPropagation(); openProfilePage('${escapeAttr(m.nick)}')" class="kf-btn kf-btn-outline-accent flex-1 py-1.5 text-sm">PROFİL →</button>
      </div>
    </div>
  `;
  return card;
}

function renderMembersDirectory() {
  const grid = document.getElementById('members-directory-grid');
  if (!grid) return;
  const q = (document.getElementById('members-filter-input')?.value || '').trim().toLowerCase();
  const fac = document.getElementById('members-faction-select')?.value || 'all';
  const sort = document.getElementById('members-sort-select')?.value || 'karma';

  let list = _allMembersCache.filter(m => {
    if (q && !m.nick.toLowerCase().includes(q)) return false;
    if (fac !== 'all' && m.data.yol !== fac) return false;
    return true;
  });

  if (sort === 'recent') list.sort((a, b) => (b.sonGiris || 0) - (a.sonGiris || 0));
  else if (sort === 'followers') list.sort((a, b) => b.followersCount - a.followersCount);
  else list.sort((a, b) => b.karmaSort - a.karmaSort);

  grid.innerHTML = '';
  if (!list.length) {
    grid.innerHTML = '<p class="col-span-full text-center font-mono text-sm text-zinc-500 kf-surface p-8">Bu filtreye uyan üye bulunamadı.</p>';
    return;
  }
  list.forEach(m => grid.appendChild(_buildMemberCard(m, false)));
}

function openMemberPeek(nick) {
  const found = _allMembersCache.find(m => m.nick.toLowerCase() === String(nick).toLowerCase());
  if (!found) { openProfilePage(nick); return; }
  const d = found.data;
  const rank = calculateFinalRank(d, found.nick);
  const pp = d.pp || getAvatar(found.nick);
  const activeThemeId = (d.marketAktif || {}).themes || null;
  const themeMeta = activeThemeId ? findMarketItemById('themes', activeThemeId) : null;
  const bannerStyle = d.bg
    ? `background-image:url('${escapeAttr(d.bg)}');background-size:cover;background-position:center;`
    : themeMeta ? `background:${themeMeta.previewGradient};` : 'background:linear-gradient(135deg,#2a080c,#09090d);';
  const histCount = d.history ? Object.keys(d.history).length : 0;
  const favs = String(d.favMovies || '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 3);
  const auraCls = getNameAuraClass((d.marketAktif || {}).nameEffects);
  const isVip = getVipStatus(d, found.nick).isVip;
  const badgeHtml = renderUserBadgeHtml((d.marketAktif || {}).badges, isVip ? (d.vipCustomTag || '') : '');
  const rProg = getNextRankProgress(d.karma, d.yol, d.infiniteKarma);

  const card = document.getElementById('member-peek-card');
  card.innerHTML = `
    <div class="h-28 relative" style="${bannerStyle}">
      <div class="absolute inset-0 bg-gradient-to-t from-[#0c0c11] via-black/40 to-transparent"></div>
      <button onclick="closeMemberPeek()" class="kf-icon-btn absolute top-3 right-3 !w-8 !h-8 bg-black/70">✕</button>
    </div>
    <div class="px-6 pb-6 -mt-11 relative z-10">
      <div class="flex items-end justify-between gap-3 mb-3">
        <img src="${escapeAttr(pp)}" onerror="this.src='${getAvatar(found.nick)}'" class="w-20 h-20 rounded-xl object-cover border-2 border-[#0c0c11] bg-zinc-900 shadow-xl" />
        ${themeMeta ? `<span class="font-mono text-[10px] px-2.5 py-1 rounded bg-white/5 border border-white/15 text-zinc-200">${themeMeta.icon} ${escapeHtml(themeMeta.name)}</span>` : ''}
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <h3 class="font-display text-4xl text-white tracking-wider leading-none ${auraCls}">${escapeHtml(found.nick)}</h3>
        ${badgeHtml}
      </div>
      <p class="font-mono text-xs text-[#e2caa0] font-bold tracking-wider uppercase mt-1">${escapeHtml(rank)} · 📍 ${escapeHtml(d.loc || 'Yeraltı')}</p>
      <div class="mt-2.5">
        <div class="flex justify-between font-mono text-[9px] text-zinc-400 mb-1">
          <span>${rProg.isMax ? '👑 ZİRVE RÜTBE' : `SONRAKİ: ${escapeHtml(rProg.nextRank)}`}</span>
          <span class="text-[#e2caa0] font-bold">${rProg.pct}%</span>
        </div>
        <div class="h-1.5 w-full bg-white/10 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-[#c8a96e] to-[#f0ddb4]" style="width:${rProg.pct}%;"></div></div>
      </div>
      ${d.statusText ? `<p class="text-xs text-zinc-300 italic mt-2">"${escapeHtml(d.statusText)}"</p>` : ''}
      <p class="text-sm text-zinc-400 mt-3 leading-relaxed">${escapeHtml(d.bio || 'Henüz biyografi eklenmemiş.')}</p>
      ${favs.length ? `<div class="flex flex-wrap gap-1.5 mt-3">${favs.map(f => `<span class="font-mono text-[10px] px-2 py-0.5 rounded bg-white/5 border border-white/10 text-zinc-300">🎬 ${escapeHtml(f)}</span>`).join('')}</div>` : ''}
      <div class="grid grid-cols-3 gap-2 my-5 text-center">
        <div class="bg-black/50 border border-white/10 rounded p-2.5"><p class="font-display text-2xl text-amber-400 leading-none">${formatKarma(d.karma, d.infiniteKarma)}</p><p class="font-mono text-[9px] text-zinc-500 mt-1">KARMA</p></div>
        <div class="bg-black/50 border border-white/10 rounded p-2.5"><p class="font-display text-2xl text-white leading-none">${found.followersCount}</p><p class="font-mono text-[9px] text-zinc-500 mt-1">TAKİPÇİ</p></div>
        <div class="bg-black/50 border border-white/10 rounded p-2.5"><p class="font-display text-2xl text-white leading-none">${histCount}</p><p class="font-mono text-[9px] text-zinc-500 mt-1">KAYIT</p></div>
      </div>
      <button onclick="openProfilePage('${escapeAttr(found.nick)}')" class="kf-btn kf-btn-primary w-full py-3 text-xl">TAM PROFİLİ AÇ →</button>
    </div>
  `;
  openBackdropModal('member-peek-modal');
}

function closeMemberPeek() { closeBackdropModal('member-peek-modal'); }

async function loadHero(type = 'all') {
  try {
    let data;
    let fallbackType = 'movie';
    if (type === 'movie') data = await tmdb('/movie/popular');
    else if (type === 'tv') { data = await tmdb('/tv/popular'); fallbackType = 'tv'; }
    else data = await tmdb('/trending/all/day');

    const items = (data.results || []).filter(m => m.backdrop_path).slice(0, 5);
    if (!items.length) return;

    heroItems = items.map(it => ({ ...it, _resolvedType: it.media_type || fallbackType }));
    heroIndex = 0;
    renderHero(heroItems[0]);
    renderHeroDots();

    if (heroAutoTimer) clearInterval(heroAutoTimer);
    heroAutoTimer = setInterval(() => {
      const pOverlay = document.getElementById('player-overlay');
      const mOverlay = document.getElementById('modal-overlay');
      if ((pOverlay && !pOverlay.classList.contains('hidden')) || (mOverlay && mOverlay.classList.contains('open'))) return;
      heroIndex = (heroIndex + 1) % heroItems.length;
      renderHero(heroItems[heroIndex]);
      renderHeroDots();
    }, 9000);
  } catch (e) {}
}

function renderHeroDots() {
  const wrap = document.getElementById('hero-dots');
  if (!wrap) return;
  wrap.innerHTML = '';
  heroItems.forEach((item, idx) => {
    const btn = document.createElement('button');
    btn.className = idx === heroIndex
      ? 'h-1.5 w-9 rounded-full bg-gradient-to-r from-zinc-200 to-[#d4b06a] shadow-[0_0_10px_rgba(212,176,106,0.45)] transition-all'
      : 'h-1.5 w-2.5 rounded-full bg-white/25 hover:bg-white/60 transition-all';
    btn.title = item.title || item.name || '';
    btn.onclick = () => {
      heroIndex = idx;
      renderHero(heroItems[heroIndex]);
      renderHeroDots();
    };
    wrap.appendChild(btn);
  });
}

async function renderHero(item) {
  heroData = item;
  const type = item._resolvedType || item.media_type || 'movie';
  const bg = document.getElementById('hero-bg');
  const titleEl = document.getElementById('hero-title');
  const logoEl = document.getElementById('hero-logo');
  const descEl = document.getElementById('hero-desc');
  const metaEl = document.getElementById('hero-meta');

  const reveals = document.querySelectorAll('.hero-reveal');
  reveals.forEach(r => r.classList.remove('visible'));

  const imgUrl = `${IMG_BASE}original${item.backdrop_path}`;
  bg.style.opacity = '0';
  bg.classList.remove('loaded');
  const loaderImg = new Image();
  loaderImg.src = imgUrl;
  loaderImg.onload = () => {
    bg.style.backgroundImage = `url(${imgUrl})`;
    bg.style.opacity = '1';
    bg.classList.add('loaded');
  };

  titleEl.textContent = item.title || item.name || '';
  titleEl.classList.remove('hidden');
  logoEl.classList.add('hidden');
  descEl.textContent = item.overview || 'Bu dosya için özet bilgisi bulunmuyor.';

  const year = (item.release_date || item.first_air_date || '').slice(0, 4);
  const rating = item.vote_average ? item.vote_average.toFixed(1) : '–';
  metaEl.innerHTML = `
    <span class="inline-flex items-center gap-1 bg-white/[0.08] border border-[#c8a96e]/45 text-zinc-200 px-2.5 py-0.5 rounded-full font-bold">★ ${rating}</span>
    ${year ? `<span class="text-zinc-300">${year}</span>` : ''}
    <span class="px-2.5 py-0.5 rounded-full bg-rose-600/25 border border-rose-500/45 text-rose-300">${type === 'tv' ? 'DİZİ' : 'FİLM'}</span>
  `;

  // Sync Right-Hand 35mm Poster Showcase Card
  const hpImg = document.getElementById('hero-poster-img');
  const hpTitle = document.getElementById('hero-poster-title');
  const hpRating = document.getElementById('hero-poster-rating');
  const hpYear = document.getElementById('hero-poster-year');
  if (hpImg && item.poster_path) hpImg.src = `${IMG_BASE}w342${item.poster_path}`;
  if (hpTitle) hpTitle.textContent = item.title || item.name || '';
  if (hpRating) hpRating.textContent = `★ ${rating}`;
  if (hpYear) hpYear.textContent = year || (type === 'tv' ? 'DİZİ' : 'FİLM');

  document.getElementById('hero-play').onclick = () => {
    currentItem = { ...item, media_type: type };
    playModal();
  };
  document.getElementById('hero-info').onclick = () => openModal(item, type);

  requestAnimationFrame(() => {
    reveals.forEach((r, idx) => {
      setTimeout(() => r.classList.add('visible'), idx * 70);
    });
  });

  // Fetch crisp official TMDB logo asynchronously for cinematic polish
  try {
    const imgs = await tmdb(`/${type}/${item.id}/images`, { include_image_language: 'tr,en,null' });
    if (heroData && heroData.id === item.id && imgs.logos && imgs.logos.length > 0) {
      const picked = imgs.logos.find(l => l.iso_639_1 === 'en') || imgs.logos[0];
      if (picked && picked.file_path) {
        logoEl.src = `${IMG_BASE}w500${picked.file_path}`;
        logoEl.alt = item.title || item.name || '';
        logoEl.onload = () => {
          if (heroData && heroData.id === item.id) {
            logoEl.classList.remove('hidden');
            titleEl.classList.add('hidden');
          }
        };
      }
    }
  } catch (e) {}
}

async function switchView(viewName) {
  closeAll();
  ['home', 'club', 'movies', 'series', 'members', 'reviews', 'search'].forEach(v => {
    const el = document.getElementById('view-' + v);
    if (el) el.classList.toggle('hidden', v !== viewName);
  });

  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.dataset.view === viewName);
  });
  document.querySelectorAll('#mobile-bottom-nav .mob-tab-btn[data-mob-view]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mobView === viewName);
  });

  const hero = document.getElementById('hero');
  if (hero) hero.classList.toggle('hidden', viewName === 'club' || viewName === 'reviews' || viewName === 'search' || viewName === 'members');

  if (viewName === 'club') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (typeof initCinemaStudio === 'function') initCinemaStudio();
  } else if (viewName === 'home') {
    loadHero('all');
  } else if (viewName === 'members') {
    renderMembersDirectory();
  } else if (viewName === 'movies') {
    loadHero('movie');
    const [action, scifi, thriller, comedy] = await Promise.all([
      tmdb('/discover/movie', { with_genres: 28 }),
      tmdb('/discover/movie', { with_genres: 878 }),
      tmdb('/discover/movie', { with_genres: '53,80' }),
      tmdb('/discover/movie', { with_genres: 35 })
    ]);
    renderRow('action-row', action.results, () => 'movie');
    renderRow('scifi-row', scifi.results, () => 'movie');
    renderRow('thriller-row', thriller.results, () => 'movie');
    renderRow('comedy-row', comedy.results, () => 'movie');
    setupSliders();
  } else if (viewName === 'series') {
    loadHero('tv');
    const [action, scifi, drama, anim] = await Promise.all([
      tmdb('/discover/tv', { with_genres: 10759 }),
      tmdb('/discover/tv', { with_genres: 10765 }),
      tmdb('/discover/tv', { with_genres: '80,18' }),
      tmdb('/discover/tv', { with_genres: 16 })
    ]);
    renderRow('action-series-row', action.results, () => 'tv');
    renderRow('scifi-series-row', scifi.results, () => 'tv');
    renderRow('drama-series-row', drama.results, () => 'tv');
    renderRow('anim-series-row', anim.results, () => 'tv');
    setupSliders();
  } else if (viewName === 'reviews') {
    loadGlobalReviews();
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function loadTrending() {
  const data = await tmdb('/trending/all/week');
  renderRow('trending-row', data.results, item => item.media_type || 'movie');
}

async function loadMovies() {
  const data = await tmdb('/movie/now_playing');
  renderRow('movies-row', data.results, () => 'movie');
}

async function loadSeries() {
  const data = await tmdb('/tv/popular');
  renderRow('series-row', data.results, () => 'tv');
}

function createMediaCard(item, type, extra = {}) {
  const title = item.title || item.name || 'İsimsiz';
  const year = (item.release_date || item.first_air_date || '').slice(0, 4);
  const rating = item.vote_average ? item.vote_average.toFixed(1) : null;
  const clubAvg = (window._kdfClubAvgMap && item.id) ? window._kdfClubAvgMap[String(item.id)] : null;
  const inWatchlist = !!(_liveUserData && _liveUserData.watchlist && item.id && _liveUserData.watchlist[String(item.id)]);

  const clubBadgeHtml = (!extra.bottomOverlay && clubAvg)
    ? `<span class="absolute bottom-2 left-2 z-20 px-1.5 py-0.5 rounded bg-black/80 border border-[#c8a96e]/45 font-mono text-[9px] font-bold text-zinc-200 backdrop-blur-sm">KDF ★${escapeHtml(clubAvg.avg)}</span>`
    : '';

  const safeJsTitle = escapeAttr(String(title).replace(/\\/g, '\\\\').replace(/'/g, "\\'"));
  const quickWlBtn = (!extra.topRightAction && item.id)
    ? `<button type="button" onclick="event.stopPropagation(); quickToggleWatchlistCard('${escapeAttr(String(item.id))}', '${escapeAttr(type)}', '${safeJsTitle}', '${escapeAttr(item.poster_path || '')}', '${escapeAttr(String(item.vote_average || 0))}', '${escapeAttr(item.release_date || item.first_air_date || '')}', this)" title="${inWatchlist ? 'Hedef Listesinde' : 'Hedef Listesine Ekle'}" class="media-card-quick-wl ${inWatchlist ? 'is-saved !bg-emerald-600 !border-emerald-400 opacity-100' : 'opacity-0 group-hover:opacity-100'} absolute top-2 right-2 z-30 w-7 h-7 rounded-md bg-black/75 border border-white/25 hover:border-[#c8a96e]/45 hover:bg-white/15 text-white text-sm font-bold flex items-center justify-center transition-all cursor-pointer">${inWatchlist ? '✓' : '+'}</button>`
    : (extra.topRightAction || '');

  const div = document.createElement('div');
  div.className = 'media-card group';
  div.innerHTML = `
    <div class="media-card-poster-wrap">
      ${extra.topLeftBadge || ''}
      ${quickWlBtn}
      <img class="media-card-img" src="${IMG_BASE}w342${item.poster_path}" alt="${escapeAttr(title)}" loading="lazy" />
      <div class="media-card-overlay"></div>
      <div class="media-card-play">
        <div class="media-card-play-circle">
          <i data-lucide="play" class="w-5 h-5 fill-current ml-0.5"></i>
        </div>
      </div>
      ${clubBadgeHtml}
      ${extra.bottomOverlay || ''}
    </div>
    <div class="media-card-meta">
      <p class="media-card-title">${escapeHtml(title)}</p>
      <div class="media-card-sub">
        <span>${year || (type === 'tv' ? 'DİZİ' : 'FİLM')}</span>
        ${rating ? `<span class="text-amber-400 font-bold">★ ${rating}</span>` : `<span class="text-red-400">${type === 'tv' ? 'DİZİ' : 'FİLM'}</span>`}
      </div>
    </div>
  `;
  return div;
}

function renderRow(rowId, items, typeGetter) {
  const row = document.getElementById(rowId);
  if (!row) return;
  row.innerHTML = '';
  (items || []).slice(0, 18).forEach(item => {
    if (!item.poster_path) return;
    const type = typeGetter(item);
    const card = createMediaCard(item, type);
    card.addEventListener('click', () => openModal(item, type));
    row.appendChild(card);
  });
}

function setupSliders() {
  document.querySelectorAll('.slider-track').forEach(track => {
    if (track.parentElement.classList.contains('slider-wrap')) return;
    const wrap = document.createElement('div');
    wrap.className = 'slider-wrap';
    track.parentNode.insertBefore(wrap, track);
    wrap.appendChild(track);

    const btnLeft = document.createElement('button');
    btnLeft.className = 'slider-nav-btn left-0';
    btnLeft.innerHTML = '<i data-lucide="chevron-left" class="w-6 h-6"></i>';
    btnLeft.onclick = () => track.scrollBy({ left: -640, behavior: 'smooth' });

    const btnRight = document.createElement('button');
    btnRight.className = 'slider-nav-btn right right-0';
    btnRight.innerHTML = '<i data-lucide="chevron-right" class="w-6 h-6"></i>';
    btnRight.onclick = () => track.scrollBy({ left: 640, behavior: 'smooth' });

    wrap.appendChild(btnLeft);
    wrap.appendChild(btnRight);

    const toggleBtns = () => {
      btnLeft.style.display = track.scrollLeft > 12 ? 'flex' : 'none';
      const maxScroll = track.scrollWidth - track.clientWidth;
      btnRight.style.display = track.scrollLeft < maxScroll - 12 ? 'flex' : 'none';
    };

    track.addEventListener('scroll', toggleBtns, { passive: true });
    new MutationObserver(toggleBtns).observe(track, { childList: true });
    window.addEventListener('resize', toggleBtns);
    setTimeout(toggleBtns, 350);
  });
}

/* ==========================================================================
   HISTORY & WATCHLIST
   ========================================================================== */

function saveToHistory(item, type, episode = null, durationWatchedSec = 0) {
  const user = getCurrentUser();
  if (!user || !item || !item.id) return;
  const safeNick = toSafeNick(user);
  const histData = {
    id: item.id,
    title: item.title || item.name || '',
    name: item.name || item.title || '',
    poster_path: item.poster_path || '',
    backdrop_path: item.backdrop_path || '',
    overview: item.overview || '',
    vote_average: item.vote_average || 0,
    release_date: item.release_date || item.first_air_date || '',
    media_type: type || item.media_type || 'movie',
    watchedAt: Date.now()
  };
  if (durationWatchedSec > 0) {
    histData.durationWatchedSec = Math.round(durationWatchedSec);
  }
  if (episode) {
    histData.lastSeason = episode.season_number;
    histData.lastEpisode = episode.episode_number;
  }
  if (type === 'tv' && item.number_of_episodes) {
    histData.totalEpisodes = Number(item.number_of_episodes) || 0;
  }
  database.ref(`kullanicilar/${safeNick}/history/tmdb_${item.id}`).set(histData);
}

const _tvProgressMetaCache = {};
function _packTvMetaFromDetails(det) {
  if (!det) return null;
  const lastEp = det.last_episode_to_air || null;
  const meta = {
    totalEpisodes: Number(det.number_of_episodes) || 0,
    numberOfSeasons: Number(det.number_of_seasons) || 0,
    status: det.status || '',
    lastEpSeason: lastEp ? Number(lastEp.season_number) || 0 : 0,
    lastEpNum: lastEp ? Number(lastEp.episode_number) || 0 : 0,
    lastAirDate: lastEp ? String(lastEp.air_date || '') : '',
    cachedAt: Date.now()
  };
  return meta;
}

function _hasFreshUnwatchedTvEpisode(meta, watchedMap) {
  if (!meta || !meta.lastAirDate || !meta.lastEpSeason || !meta.lastEpNum) return false;
  if (!/Returning Series|In Production/i.test(meta.status || '')) return false;
  const airedMs = Date.parse(meta.lastAirDate);
  if (!Number.isFinite(airedMs)) return false;
  const ageDays = (Date.now() - airedMs) / 86400000;
  if (ageDays < -1 || ageDays > 14) return false;
  const epKey = `S${meta.lastEpSeason}E${meta.lastEpNum}`;
  return !(watchedMap && watchedMap[epKey]);
}

async function _getTvProgressMeta(showId) {
  const key = String(showId);
  const now = Date.now();
  if (_tvProgressMetaCache[key] && (now - _tvProgressMetaCache[key].cachedAt) < 3600000) {
    return _tvProgressMetaCache[key];
  }
  try {
    const ss = sessionStorage.getItem(`kdf_tvmeta_${key}`);
    if (ss) {
      const parsed = JSON.parse(ss);
      if (parsed && (now - parsed.cachedAt) < 3600000) {
        _tvProgressMetaCache[key] = parsed;
        return parsed;
      }
    }
  } catch (e) {}
  try {
    const det = await tmdb(`/tv/${showId}`);
    const meta = _packTvMetaFromDetails(det);
    if (meta) {
      _tvProgressMetaCache[key] = meta;
      try { sessionStorage.setItem(`kdf_tvmeta_${key}`, JSON.stringify(meta)); } catch (e) {}
    }
    return meta;
  } catch (e) {
    return null;
  }
}

function _renderModalTvProgress(showId, meta) {
  const box = document.getElementById('modal-tv-progress');
  if (!box) return;
  const watchedMap = (_liveUserData && _liveUserData.watchedEpisodes && _liveUserData.watchedEpisodes[showId]) || {};
  const watchedCount = Object.keys(watchedMap).length;
  const totalEps = (meta && meta.totalEpisodes) || 0;
  if (!totalEps) { box.innerHTML = ''; return; }
  const pct = Math.min(100, Math.round((watchedCount / totalEps) * 100));
  const hasNew = _hasFreshUnwatchedTvEpisode(meta, watchedMap);
  box.innerHTML = `
    <div class="flex flex-wrap items-center gap-2.5">
      <div class="flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 font-mono text-[10px]">
        <span class="text-zinc-300 font-bold">${watchedCount} / ${totalEps} BÖLÜM</span>
        <span class="text-[#e2caa0] font-extrabold">%${pct}</span>
        <span class="w-16 h-1.5 rounded-full bg-white/10 overflow-hidden inline-block">
          <span class="block h-full bg-gradient-to-r from-zinc-300 to-[#d4b06a]" style="width:${pct}%;"></span>
        </span>
      </div>
      ${hasNew ? `<span class="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/55 font-mono text-[10px] font-bold text-emerald-300 animate-pulse">🆕 YENİ BÖLÜM: S${meta.lastEpSeason} B${meta.lastEpNum}</span>` : ''}
    </div>`;
}

function removeFromHistory(itemId) {
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);
  const dbId = typeof itemId === 'string' && itemId.startsWith('tmdb_') ? itemId : `tmdb_${itemId}`;
  database.ref(`kullanicilar/${safeNick}/history/${dbId}`).remove();
  showToast('Geçmişten kaldırıldı.');
}

function loadHistory() {
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);
  database.ref(`kullanicilar/${safeNick}/history`).on('value', snap => {
    const section = document.getElementById('continue-watching');
    const row = document.getElementById('continue-row');
    if (!section || !row) return;
    if (!snap.exists()) { section.classList.add('hidden'); return; }

    const hist = [];
    snap.forEach(c => {
      const v = c.val();
      if (!v || !v.poster_path) return;
      if (typeof v.durationWatchedSec === 'number' && v.durationWatchedSec > 0 && v.durationWatchedSec < 120) return;
      hist.push(v);
    });
    hist.sort((a, b) => (b.watchedAt || 0) - (a.watchedAt || 0));
    if (!hist.length) { section.classList.add('hidden'); return; }

    section.classList.remove('hidden');
    row.innerHTML = '';
    hist.slice(0, 15).forEach(item => {
      const mType = item.media_type || 'movie';
      const watchedMap = (_liveUserData && _liveUserData.watchedEpisodes && _liveUserData.watchedEpisodes[item.id]) || {};
      const watchedEps = Object.keys(watchedMap).length;
      const knownTotal = Number(item.totalEpisodes) || 0;
      const initPct = mType === 'tv'
        ? (knownTotal > 0 ? Math.min(100, Math.round((watchedEps / knownTotal) * 100)) : Math.min(92, Math.max(8, watchedEps * 5)))
        : 100;
      const initLabel = mType === 'tv'
        ? (knownTotal > 0 ? `${watchedEps}/${knownTotal} · %${initPct}` : (watchedEps > 0 ? `${watchedEps} BÖLÜM` : `S${item.lastSeason || 1}·B${item.lastEpisode || 1}`))
        : 'İZLENDİ';

      const epBadge = (mType === 'tv' && item.lastSeason)
        ? `<div class="absolute top-2 left-2 z-20 flex flex-col items-start gap-1">
             <span class="bg-red-600/95 text-white font-mono text-[10px] font-bold px-2 py-0.5 rounded shadow">S${item.lastSeason} B${item.lastEpisode}</span>
             <span data-tv-new="${item.id}" class="hidden bg-emerald-500 text-black font-mono text-[9px] font-black px-1.5 py-0.5 rounded shadow-lg tracking-wider">🆕 YENİ BÖLÜM</span>
           </div>`
        : '';
      const delBtn = `<button onclick="event.stopPropagation(); removeFromHistory('tmdb_${item.id}')" title="Geçmişten Kaldır" class="absolute top-2 right-2 z-30 w-6 h-6 rounded bg-black/80 border border-white/20 hover:bg-red-600 hover:border-red-500 text-white text-xs font-mono opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">✕</button>`;
      const resumeBar = `
        <div class="absolute inset-x-0 bottom-0 z-20 p-2 bg-gradient-to-t from-black/95 via-black/75 to-transparent">
          <div class="flex items-center justify-between gap-1 mb-1">
            <span data-tv-prog-lbl="${item.id}" class="font-mono text-[9px] text-zinc-200 truncate">${initLabel}</span>
            <button type="button" onclick="event.stopPropagation(); quickResumeHistoryItem(${item.id}, '${escapeAttr(mType)}', ${Number(item.lastSeason) || 1}, ${Number(item.lastEpisode) || 1})" title="Direkt Kaldığın Yerden Oynat" class="px-1.5 py-0.5 rounded bg-zinc-200 text-black hover:bg-white/15 text-white font-mono text-[9px] font-bold shadow cursor-pointer shrink-0">▶ DEVAM</button>
          </div>
          <div class="h-1 w-full bg-white/15 rounded-full overflow-hidden"><div data-tv-prog-bar="${item.id}" class="h-full bg-gradient-to-r from-zinc-300 to-[#d4b06a] transition-all duration-500" style="width:${initPct}%;"></div></div>
        </div>`;
      const card = createMediaCard(item, mType, { topLeftBadge: epBadge, topRightAction: delBtn, bottomOverlay: resumeBar });
      card.addEventListener('click', () => openModal(item, mType));
      row.appendChild(card);

      // Hydrate exact TV episode total + ongoing new episode badge silently
      if (mType === 'tv') {
        _getTvProgressMeta(item.id).then(meta => {
          if (!meta) return;
          if (meta.totalEpisodes > 0) {
            const realPct = Math.min(100, Math.round((watchedEps / meta.totalEpisodes) * 100));
            const lblEl = card.querySelector(`[data-tv-prog-lbl="${item.id}"]`);
            const barEl = card.querySelector(`[data-tv-prog-bar="${item.id}"]`);
            if (lblEl) lblEl.textContent = `${watchedEps}/${meta.totalEpisodes} · %${realPct}`;
            if (barEl) barEl.style.width = `${realPct}%`;
          }
          if (_hasFreshUnwatchedTvEpisode(meta, watchedMap)) {
            const newEl = card.querySelector(`[data-tv-new="${item.id}"]`);
            if (newEl) {
              newEl.textContent = `🆕 S${meta.lastEpSeason} B${meta.lastEpNum} YENİ`;
              newEl.classList.remove('hidden');
            }
          }
        });
      }
    });
  });
}

function toggleWatchlist() {
  if (!currentItem) return;
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);
  const ref = database.ref(`kullanicilar/${safeNick}/watchlist/${currentItem.id}`);
  ref.once('value').then(snap => {
    if (snap.exists()) {
      ref.remove();
      showToast('HEDEFTEN SİLİNDİ');
    } else {
      ref.set({
        id: currentItem.id,
        title: currentItem.title || currentItem.name || '',
        name: currentItem.name || currentItem.title || '',
        poster_path: currentItem.poster_path || '',
        backdrop_path: currentItem.backdrop_path || '',
        overview: currentItem.overview || '',
        vote_average: currentItem.vote_average || 0,
        release_date: currentItem.release_date || currentItem.first_air_date || '',
        media_type: currentItem.media_type || 'movie',
        addedAt: Date.now()
      });
      showToast('HEDEFE EKLENDİ');
      progressTask('t6');
      setTimeout(() => evaluateAndUnlockAchievements(_liveUserData, user, false), 500);
    }
    checkWatchlistStatus(currentItem.id);
  });
}

function checkWatchlistStatus(id) {
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);
  database.ref(`kullanicilar/${safeNick}/watchlist/${id}`).once('value').then(snap => {
    const btnText = document.getElementById('watchlist-text');
    const btnIcon = document.getElementById('watchlist-icon');
    if (!btnText || !btnIcon) return;
    if (snap.exists()) {
      btnText.textContent = 'HEDEFTEN SİL';
      btnIcon.textContent = '✓';
    } else {
      btnText.textContent = 'HEDEFE EKLE';
      btnIcon.textContent = '+';
    }
  });
}

function loadWatchlist() {
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);
  database.ref(`kullanicilar/${safeNick}/watchlist`).on('value', snap => {
    const section = document.getElementById('watchlist-section');
    const row = document.getElementById('watchlist-row');
    if (!section || !row) return;
    if (!snap.exists()) { section.classList.add('hidden'); return; }

    const list = [];
    snap.forEach(c => { if (c.val() && c.val().poster_path) list.push(c.val()); });
    list.sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
    if (!list.length) { section.classList.add('hidden'); return; }

    section.classList.remove('hidden');
    row.innerHTML = '';
    list.forEach(item => {
      const card = createMediaCard(item, item.media_type || 'movie');
      card.addEventListener('click', () => openModal(item, item.media_type || 'movie'));
      row.appendChild(card);
    });
  });
}

/* ==========================================================================
   MOVIE / SERIES DETAIL MODAL & EPISODES
   ========================================================================== */

function handleOverlayClick(event) {
  if (event.target && event.target.id === 'modal-overlay') {
    closeModal();
  }
}

async function loadPersonalizedRecommendations() {
  const user = getCurrentUser();
  const section = document.getElementById('recommended-section');
  const row = document.getElementById('recommended-row');
  const reasonEl = document.getElementById('recommended-reason');
  if (!user || !section || !row) return;

  try {
    const snap = await database.ref(`kullanicilar/${toSafeNick(user)}`).once('value');
    if (!snap.exists()) return;
    const d = snap.val() || {};
    const hist = d.history
      ? Object.values(d.history).filter(x => x && x.id && !(typeof x.durationWatchedSec === 'number' && x.durationWatchedSec > 0 && x.durationWatchedSec < 120))
      : [];
    const watch = d.watchlist ? Object.values(d.watchlist).filter(x => x && x.id) : [];
    hist.sort((a, b) => (b.watchedAt || 0) - (a.watchedAt || 0));
    watch.sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));

    const seeds = [...hist.slice(0, 2), ...watch.slice(0, 1)].filter((v, idx, arr) => arr.findIndex(x => String(x.id) === String(v.id)) === idx);
    if (!seeds.length) { section.classList.add('hidden'); return; }

    const excludeIds = new Set([...hist, ...watch].map(x => `${x.media_type || 'movie'}:${x.id}`));
    const responses = await Promise.all(
      seeds.map(s => tmdb(`/${s.media_type || 'movie'}/${s.id}/recommendations`).catch(() => ({ results: [] })))
    );

    const scoredMap = new Map();
    responses.forEach((res, sIdx) => {
      const fallbackType = seeds[sIdx].media_type || 'movie';
      (res.results || []).forEach(it => {
        if (!it.poster_path) return;
        const mType = it.media_type || fallbackType;
        const key = `${mType}:${it.id}`;
        if (excludeIds.has(key)) return;
        const prev = scoredMap.get(key);
        const baseScore = ((it.vote_average || 0) * 6) + Math.min(40, (it.popularity || 0) * 0.25);
        if (prev) prev._score += 42;
        else scoredMap.set(key, { ...it, _resolvedType: mType, _score: baseScore });
      });
    });

    const ranked = Array.from(scoredMap.values()).sort((a, b) => b._score - a._score).slice(0, 16);
    if (!ranked.length) { section.classList.add('hidden'); return; }

    section.classList.remove('hidden');
    if (reasonEl) {
      const names = seeds.slice(0, 2).map(s => s.title || s.name).filter(Boolean).join(' · ');
      reasonEl.textContent = names ? `BAZ ALINAN: ${names}` : 'SİNEFİL ALGORİTMASI';
    }
    renderRow('recommended-row', ranked, it => it._resolvedType || 'movie');
    setupSliders();
  } catch (e) {}
}

async function openModal(item, type) {
  currentItem = { ...item, media_type: type };
  const reqId = item.id;
  const overlay = document.getElementById('modal-overlay');
  document.getElementById('modal-box').scrollTop = 0;

  document.getElementById('modal-title').textContent = item.title || item.name || '';
  document.getElementById('modal-desc').textContent = item.overview || 'Konu detayı bulunamadı...';
  document.getElementById('modal-bg-img').src = item.backdrop_path ? `${IMG_BASE}original${item.backdrop_path}` : '';
  document.getElementById('modal-poster').src = item.poster_path ? `${IMG_BASE}w500${item.poster_path}` : '';

  const playLbl = document.getElementById('modal-play-label');
  if (playLbl) playLbl.textContent = 'OYNAT';

  const year = (item.release_date || item.first_air_date || '').slice(0, 4);
  const rating = item.vote_average ? item.vote_average.toFixed(1) : '–';
  document.getElementById('modal-meta').innerHTML = `
    <span class="bg-amber-500/15 border border-amber-500/40 text-amber-400 px-2.5 py-1 rounded font-bold">★ ${rating}</span>
    ${year ? `<span class="bg-white/5 border border-white/10 text-zinc-300 px-2.5 py-1 rounded">${year}</span>` : ''}
    <span class="bg-red-600/20 border border-red-500/40 text-red-400 px-2.5 py-1 rounded">${type === 'tv' ? 'DİZİ' : 'FİLM'}</span>
  `;

  overlay.classList.add('open');
  document.body.classList.add('modal-open');
  document.body.style.overflow = 'hidden';
  checkWatchlistStatus(item.id);
  setReviewScore(0);
  document.getElementById('review-text-input').value = '';
  updateReviewCounter();
  loadMovieReviews(item.id);
  if (typeof loadMovieClubRating === 'function') loadMovieClubRating(item, type);

  document.getElementById('modal-seasons-wrap').classList.add('hidden');
  document.getElementById('modal-similar-wrap')?.classList.add('hidden');
  document.getElementById('modal-cast').textContent = 'Taranıyor...';
  const dirColSlot = document.getElementById('modal-director-collection-slot');
  if (dirColSlot) { dirColSlot.innerHTML = ''; dirColSlot.classList.add('hidden'); }
  const trailerBtn = document.getElementById('modal-trailer-btn');
  trailerBtn.classList.add('hidden');

  // Dynamic "DEVAM ET · Sx By" smart label for TV series
  if (type === 'tv') {
    const me = getCurrentUser();
    if (me && playLbl) {
      const safeNick = toSafeNick(me);
      database.ref(`kullanicilar/${safeNick}/history/tmdb_${item.id}`).once('value').then(hSnap => {
        if (!currentItem || currentItem.id !== reqId || !hSnap.exists() || !hSnap.val().lastSeason) return;
        const s = hSnap.val().lastSeason;
        let e = hSnap.val().lastEpisode || 1;
        database.ref(`kullanicilar/${safeNick}/watchedEpisodes/${item.id}/S${s}E${e}`).once('value').then(wSnap => {
          if (!currentItem || currentItem.id !== reqId) return;
          if (wSnap.exists()) e += 1;
          playLbl.textContent = `DEVAM ET · S${s} B${e}`;
        });
      });
    }
  }

  try {
    const details = await tmdb(`/${type}/${item.id}`, {
      append_to_response: 'external_ids,credits,videos,images,recommendations',
      include_image_language: 'en,tr,null'
    });
    if (!currentItem || currentItem.id !== reqId) return;
    currentItem.imdb_id = details.imdb_id || (details.external_ids && details.external_ids.imdb_id);

    // Enrich metadata with runtime & genres
    const extraMeta = [];
    if (details.runtime) extraMeta.push(`<span class="bg-white/5 border border-white/10 text-zinc-300 px-2.5 py-1 rounded">${details.runtime} DK</span>`);
    if (details.genres && details.genres.length) {
      details.genres.slice(0, 3).forEach(g => {
        extraMeta.push(`<span class="bg-white/5 border border-white/10 text-zinc-400 px-2.5 py-1 rounded">${escapeHtml(g.name)}</span>`);
      });
    }
    if (extraMeta.length) {
      document.getElementById('modal-meta').innerHTML += extraMeta.join('');
    }

    if (details.images && details.images.logos && details.images.logos.length > 0) {
      const engLogo = details.images.logos.find(l => l.iso_639_1 === 'en') || details.images.logos[0];
      currentItem.logo_path = engLogo.file_path;
    } else {
      currentItem.logo_path = null;
    }

    if (details.credits && details.credits.cast) {
      document.getElementById('modal-cast').textContent = details.credits.cast.slice(0, 7).map(c => c.name).join(', ') || 'Bilinmiyor';
    }

    // Clickable Director + Official TMDB Franchise Collection Jump Pills
    const dirColSlot2 = document.getElementById('modal-director-collection-slot');
    if (dirColSlot2) {
      const pills = [];
      const directors = (details.credits && details.credits.crew)
        ? details.credits.crew.filter(c => c.job === 'Director').slice(0, 2)
        : (details.created_by || []).slice(0, 2);
      directors.forEach(d => {
        if (!d || !d.id || !d.name) return;
        pills.push(`<button type="button" onclick="if(typeof openTmdbDirectorDetail==='function') openTmdbDirectorDetail(${d.id}, '${escapeAttr(d.name)}')" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-900/50 hover:bg-white/[0.08] border border-[#c8a96e]/45 hover:border-[#c8a96e]/45 font-mono text-[11px] text-zinc-200 transition-colors cursor-pointer"><span>🎥 YÖNETMEN:</span><strong class="text-white">${escapeHtml(d.name)}</strong><span>→</span></button>`);
      });
      if (details.belongs_to_collection && details.belongs_to_collection.id) {
        const col = details.belongs_to_collection;
        pills.push(`<button type="button" onclick="if(typeof openTmdbCollectionDetail==='function') openTmdbCollectionDetail(${col.id})" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-950/45 hover:bg-amber-500/30 border border-amber-400/45 hover:border-amber-300 font-mono text-[11px] text-amber-200 transition-colors cursor-pointer"><span>📚 SERİ:</span><strong class="text-white">${escapeHtml(col.name)}</strong><span>→</span></button>`);
      }
      if (pills.length) {
        dirColSlot2.innerHTML = pills.join('');
        dirColSlot2.classList.remove('hidden');
      }
    }
    if (details.videos && details.videos.results) {
      const trailer = details.videos.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
      if (trailer) {
        trailerBtn.classList.remove('hidden');
        trailerBtn.onclick = () => window.open(`https://www.youtube.com/watch?v=${trailer.key}`, '_blank');
      }
    }
    if (type === 'tv' && details.seasons) {
      currentItem.number_of_episodes = Number(details.number_of_episodes) || 0;
      const tvMeta = _packTvMetaFromDetails(details);
      if (tvMeta) {
        _tvProgressMetaCache[String(item.id)] = tvMeta;
        try { sessionStorage.setItem(`kdf_tvmeta_${item.id}`, JSON.stringify(tvMeta)); } catch (e) {}
        _renderModalTvProgress(item.id, tvMeta);
      }
      currentSeasons = details.seasons.filter(s => s.season_number > 0);
      if (currentSeasons.length > 0) {
        document.getElementById('modal-seasons-wrap').classList.remove('hidden');
        renderSeasonTabs(item.id);
      }
    }

    // Algorithmic "BENZER DOSYALAR" quick-jump strip inside detail modal
    const simWrap = document.getElementById('modal-similar-wrap');
    const simItems = ((details.recommendations && details.recommendations.results) || []).filter(r => r.poster_path).slice(0, 12);
    if (simWrap && simItems.length) {
      simWrap.classList.remove('hidden');
      renderRow('modal-similar-row', simItems, r => r.media_type || type);
      setupSliders();
    }
  } catch (e) {
    if (currentItem && currentItem.id === reqId) {
      document.getElementById('modal-cast').textContent = 'Bilinmiyor';
    }
  }
}

function closeModal() {
  const overlay = document.getElementById('modal-overlay');
  if (!overlay || !overlay.classList.contains('open')) return;
  overlay.classList.remove('open');
  document.body.classList.remove('modal-open');
  document.body.style.overflow = '';
  if (_activeMovieReviewsRef) {
    _activeMovieReviewsRef.off('value');
    _activeMovieReviewsRef = null;
  }
}

function renderSeasonTabs(showId) {
  const tabs = document.getElementById('season-tabs');
  tabs.innerHTML = '';
  currentSeasons.forEach((s, i) => {
    const btn = document.createElement('button');
    btn.className = 'season-tab' + (i === 0 ? ' active' : '');
    btn.textContent = `SEZON ${s.season_number}`;
    btn.dataset.season = s.season_number;
    btn.onclick = () => {
      document.querySelectorAll('.season-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      loadEpisodes(showId, s.season_number);
    };
    tabs.appendChild(btn);
  });
  if (currentSeasons.length > 0) loadEpisodes(showId, currentSeasons[0].season_number);
}

async function loadEpisodes(showId, seasonNum) {
  const list = document.getElementById('episode-list');
  list.innerHTML = '<div class="text-zinc-400 font-mono text-xs col-span-full">Bölümler yükleniyor...</div>';

  const user = getCurrentUser();
  const safeNick = user ? toSafeNick(user) : '';
  let watched = {};
  if (safeNick) {
    const wSnap = await database.ref(`kullanicilar/${safeNick}/watchedEpisodes/${showId}`).once('value');
    if (wSnap.exists()) watched = wSnap.val();
  }

  try {
    const data = await tmdb(`/tv/${showId}/season/${seasonNum}`);
    if (!currentItem || String(currentItem.id) !== String(showId)) return;
    list.innerHTML = '';
    (data.episodes || []).forEach(ep => {
      const epKey = `S${seasonNum}E${ep.episode_number}`;
      const isWatched = !!watched[epKey];
      const div = document.createElement('div');
      div.className = `rounded-lg overflow-hidden border transition-all cursor-pointer group ${
        isWatched ? 'bg-emerald-950/20 border-emerald-700/40' : 'bg-white/[0.03] border-white/10 hover:border-red-500/60'
      }`;

      const stillHtml = ep.still_path
        ? `<div class="relative aspect-video bg-black overflow-hidden">
            <img src="${IMG_BASE}w300${ep.still_path}" alt="" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${isWatched ? 'opacity-65' : ''}" />
            <div class="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
            <span class="absolute bottom-2 left-2 font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-black/80 ${isWatched ? 'text-emerald-400' : 'text-red-400'}">BÖLÜM ${ep.episode_number}</span>
            ${ep.runtime ? `<span class="absolute bottom-2 right-2 font-mono text-[10px] text-zinc-300 bg-black/75 px-1.5 py-0.5 rounded">${ep.runtime} DK</span>` : ''}
          </div>`
        : '';

      div.innerHTML = `
        ${stillHtml}
        <div class="p-3.5">
          <div class="flex items-center justify-between gap-2 mb-1">
            ${!ep.still_path ? `<span class="font-mono text-[11px] font-bold ${isWatched ? 'text-emerald-400' : 'text-red-400'}">BÖLÜM ${ep.episode_number}</span>` : '<span class="text-[10px] font-mono text-zinc-500 uppercase">S' + seasonNum + ' · E' + ep.episode_number + '</span>'}
            <button onclick="event.stopPropagation(); toggleEpisodeWatched('${showId}', '${epKey}')" class="text-[10px] font-mono px-2 py-0.5 rounded border transition-colors ${
              isWatched ? 'bg-emerald-600 text-black border-emerald-500 font-bold' : 'bg-black/60 text-zinc-400 border-white/15 hover:text-white hover:border-white/40'
            }">${isWatched ? '✓ İZLENDİ' : 'İZLENDİ'}</button>
          </div>
          <p class="text-sm font-medium text-zinc-200 truncate group-hover:text-white">${escapeHtml(ep.name || 'Bölüm ' + ep.episode_number)}</p>
        </div>
      `;
      div.onclick = () => playEpisode(ep);
      list.appendChild(div);
    });
  } catch (e) {
    list.innerHTML = '<p class="text-red-400 font-mono text-xs col-span-full">Bölüm arşivi yüklenemedi.</p>';
  }
}

window.toggleEpisodeWatched = function(showId, epKey) {
  const user = getCurrentUser();
  if (!user) { showToast('Önce giriş yap!'); return; }
  const safeNick = toSafeNick(user);
  const ref = database.ref(`kullanicilar/${safeNick}/watchedEpisodes/${showId}/${epKey}`);
  ref.once('value').then(snap => {
    if (snap.exists()) { ref.remove(); showToast('İZLENMEDİ OLARAK İŞARETLENDİ'); }
    else { ref.set(Date.now()); showToast('İZLENDİ İŞARETLENDİ'); setTimeout(() => evaluateAndUnlockAchievements(_liveUserData, user, false), 500); }
    const activeTab = document.querySelector('.season-tab.active');
    if (activeTab && activeTab.dataset.season) {
      loadEpisodes(showId, parseInt(activeTab.dataset.season, 10));
    }
    setTimeout(() => {
      const m = _tvProgressMetaCache[String(showId)];
      if (m) _renderModalTvProgress(showId, m);
    }, 250);
  });
};

/* ==========================================================================
   IFRAME PLAYER (EMBED UNTOUCHED, TOP-LEFT EXIT BUTTON, AFK MONITOR)
   ========================================================================== */

function playEpisode(ep) { openPlayer(currentItem, ep); }

async function playModal() {
  if (!currentItem) return;
  if (!currentItem.imdb_id) {
    try {
      const details = await tmdb(`/${currentItem.media_type}/${currentItem.id}`, { append_to_response: 'external_ids,images', include_image_language: 'en,tr,null' });
      currentItem.imdb_id = details.imdb_id || (details.external_ids && details.external_ids.imdb_id);
      if (!currentItem.logo_path && details.images && details.images.logos && details.images.logos.length > 0) {
        const engLogo = details.images.logos.find(l => l.iso_639_1 === 'en') || details.images.logos[0];
        currentItem.logo_path = engLogo.file_path;
      }
    } catch (e) {}
  }

  if (currentItem.media_type === 'movie') {
    openPlayer(currentItem, null);
  } else {
    const user = getCurrentUser();
    const safeNick = user ? toSafeNick(user) : '';
    let s = 1, e = 1;
    if (safeNick) {
      const snap = await database.ref(`kullanicilar/${safeNick}/history/tmdb_${currentItem.id}`).once('value');
      if (snap.exists() && snap.val().lastSeason) {
        s = snap.val().lastSeason;
        e = snap.val().lastEpisode;
      }
      const wSnap = await database.ref(`kullanicilar/${safeNick}/watchedEpisodes/${currentItem.id}/S${s}E${e}`).once('value');
      if (wSnap.exists()) e = e + 1;
    }
    openPlayer(currentItem, { season_number: s, episode_number: e });
  }
}

let _playerProjectorFrame = null;
let _playerIntroGsapTl = null;
let _isDemoFilmIntro = false;

function _stopPlayerProjectorLoop() {
  if (_playerProjectorFrame) { cancelAnimationFrame(_playerProjectorFrame); _playerProjectorFrame = null; }
  if (_playerIntroGsapTl) { try { _playerIntroGsapTl.kill(); } catch (e) {} _playerIntroGsapTl = null; }
}

function skipPlayerLoader() {
  if (_playerLoaderTimer1) clearTimeout(_playerLoaderTimer1);
  if (_playerLoaderTimer2) clearTimeout(_playerLoaderTimer2);
  _stopPlayerProjectorLoop();
  const loader = document.getElementById('player-loader');
  if (!loader || loader.style.display === 'none') return;
  const finish = () => {
    loader.style.display = 'none';
    if (_isDemoFilmIntro) {
      _isDemoFilmIntro = false;
      closePlayer();
      showToast('35MM SİNEMA AÇILIŞI TEST EDİLDİ!', true);
    }
  };
  const cL = document.getElementById('player-curtain-l');
  const cR = document.getElementById('player-curtain-r');
  const stage = document.getElementById('player-intro-stage');
  if (window.gsap && cL && cR) {
    gsap.to(stage, { opacity: 0, scale: 1.08, duration: 0.25, ease: 'power2.in' });
    gsap.to(cL, { x: '-102%', duration: 0.45, ease: 'power3.inOut' });
    gsap.to(cR, { x: '102%', duration: 0.45, ease: 'power3.inOut', onComplete: finish });
  } else {
    finish();
  }
}

function _startPlayerProjectorCanvas(totalMs = 2400) {
  _stopPlayerProjectorLoop();
  const canvas = document.getElementById('player-projector-canvas');
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth, h = window.innerHeight;
  canvas.width = w * dpr; canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const start = performance.now();

  const draw = () => {
    const elapsed = performance.now() - start;
    const progress = Math.min(1, elapsed / totalMs);
    ctx.clearRect(0, 0, w, h);

    // Subtle vintage 35mm vertical celluloid scratches & projector flicker
    if (Math.random() < 0.32) {
      const sx = Math.random() * w;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx + (Math.random() - 0.5) * 3, h); ctx.stroke();
    }

    // Classic 35mm Cinema Countdown Radar Crosshair behind Title
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.34;
    const sweep = ((elapsed % 750) / 750) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = 'rgba(229, 9, 20, 0.2)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.72, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - R * 1.15, cy); ctx.lineTo(cx + R * 1.15, cy); ctx.moveTo(cx, cy - R * 1.15); ctx.lineTo(cx, cy + R * 1.15); ctx.stroke();

    // Rotating 35mm Radar Sweep Wedge
    ctx.fillStyle = 'rgba(229, 9, 20, 0.09)';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, sweep - 0.7, sweep); ctx.closePath(); ctx.fill();

    // Update live bar & 3-2-1 countdown label
    const bar = document.getElementById('player-lock-bar');
    const num = document.getElementById('player-countdown-num');
    if (bar) bar.style.width = `${Math.round(progress * 100)}%`;
    if (num) {
      const step = progress < 0.33 ? 'REEL 03' : progress < 0.66 ? 'REEL 02' : progress < 0.92 ? 'REEL 01' : '● LIVE';
      num.textContent = step;
    }

    if (progress < 1.05) _playerProjectorFrame = requestAnimationFrame(draw);
  };
  draw();
}

let _playerActiveItem = null;
let _playerActiveEpisode = null;
let _playerTvSeasons = [];
let _playerSessionSeconds = 0;
let _playerCumulativeItemSec = 0;
let _playerHistoryCommitted = false;
let _playerTayfaBroadcasted = false;
let _playerHistoryPushed = false;
const MIN_REAL_WATCH_SEC = 120; // 2 dk altı aç-kapa test tıklamaları geçmişe / Wrapped'a yazılmaz!
const POST_WATCH_PROMPT_MIN_SEC = 480; // 8+ dk izleme sonrası çıkışta "Nasıl Buldun?" barı çıkar

// Replaces iframe node cleanly BEFORE assigning src so switching episodes NEVER pollutes window.history (Back button works cleanly!)
function _replaceSoloPlayerIframe(url) {
  const oldFrame = document.getElementById('player-frame');
  if (!oldFrame) return;
  const newFrame = document.createElement('iframe');
  newFrame.id = 'player-frame';
  newFrame.className = oldFrame.className;
  newFrame.setAttribute('allowfullscreen', '');
  newFrame.setAttribute('allow', 'autoplay; fullscreen; encrypted-media; picture-in-picture');
  if (url) {
    newFrame.src = url;
  }
  if (oldFrame.parentNode) oldFrame.parentNode.replaceChild(newFrame, oldFrame);
}

window.addEventListener('popstate', () => {
  const overlay = document.getElementById('player-overlay');
  if (overlay && !overlay.classList.contains('hidden')) {
    _playerHistoryPushed = false;
    closePlayer({ fromPopstate: true });
  }
});

function _updatePlayerEpisodeBarUI() {
  const bar = document.getElementById('player-ep-nav');
  if (!bar) return;
  const isTv = !!(_playerActiveItem && _playerActiveItem.media_type === 'tv' && _playerActiveEpisode);
  bar.classList.toggle('hidden', !isTv);
  if (!isTv) return;

  const s = Number(_playerActiveEpisode.season_number) || 1;
  const e = Number(_playerActiveEpisode.episode_number) || 1;
  const lbl = document.getElementById('player-ep-label');
  if (lbl) lbl.textContent = `S${s} · B${e}`;

  const prevBtn = document.getElementById('player-ep-prev-btn');
  const nextBtn = document.getElementById('player-ep-next-btn');
  const seasons = _playerTvSeasons.length ? _playerTvSeasons : (currentSeasons || []);
  const firstSeasonNum = seasons.length ? Number(seasons[0].season_number) : 1;
  if (prevBtn) prevBtn.disabled = (s <= firstSeasonNum && e <= 1);

  let hasNext = true;
  if (seasons.length) {
    const idx = seasons.findIndex(x => Number(x.season_number) === s);
    if (idx >= 0) {
      const curEpMax = Number(seasons[idx].episode_count) || 999;
      if (e >= curEpMax && idx >= seasons.length - 1) hasNext = false;
    }
  }
  if (nextBtn) nextBtn.disabled = !hasNext;

  const markBtn = document.getElementById('player-ep-mark-btn');
  if (markBtn) {
    const epKey = `S${s}E${e}`;
    const already = !!(_liveUserData && _liveUserData.watchedEpisodes && _liveUserData.watchedEpisodes[_playerActiveItem.id] && _liveUserData.watchedEpisodes[_playerActiveItem.id][epKey]);
    markBtn.textContent = already ? '✓ İZLENDİ' : '✓ İŞARETLE';
    markBtn.classList.toggle('!border-emerald-400', already);
    markBtn.classList.toggle('!text-emerald-300', already);
  }
}

window.playerStepEpisode = async function(delta) {
  if (!_playerActiveItem || _playerActiveItem.media_type !== 'tv' || !_playerActiveEpisode) return;
  let seasons = _playerTvSeasons.length ? _playerTvSeasons : (currentSeasons || []);
  if (!seasons.length) {
    try {
      const det = await tmdb(`/tv/${_playerActiveItem.id}`);
      seasons = (det.seasons || []).filter(s => s.season_number > 0);
      _playerTvSeasons = seasons;
    } catch (e) {}
  }

  let s = Number(_playerActiveEpisode.season_number) || 1;
  let e = Number(_playerActiveEpisode.episode_number) || 1;

  // If moving forward after watching >= 3 min of current ep, auto-mark previous ep watched
  if (delta > 0 && _playerSessionSeconds >= 180) {
    const user = getCurrentUser();
    if (user) {
      database.ref(`kullanicilar/${toSafeNick(user)}/watchedEpisodes/${_playerActiveItem.id}/S${s}E${e}`).set(Date.now());
    }
  }

  // Persist current watched seconds before switching if >= 2 min
  if (_playerHistoryCommitted) {
    saveToHistory(_playerActiveItem, 'tv', _playerActiveEpisode, _playerSessionSeconds);
  }

  if (delta > 0) {
    const idx = seasons.findIndex(x => Number(x.season_number) === s);
    const maxEp = (idx >= 0 && Number(seasons[idx].episode_count)) ? Number(seasons[idx].episode_count) : 999;
    if (e < maxEp) {
      e += 1;
    } else if (idx >= 0 && idx + 1 < seasons.length) {
      s = Number(seasons[idx + 1].season_number);
      e = 1;
    } else {
      showToast('Dizinin son bölümündesin!');
      return;
    }
  } else if (delta < 0) {
    if (e > 1) {
      e -= 1;
    } else {
      const idx = seasons.findIndex(x => Number(x.season_number) === s);
      if (idx > 0) {
        s = Number(seasons[idx - 1].season_number);
        e = Math.max(1, Number(seasons[idx - 1].episode_count) || 1);
      } else {
        showToast('İlk bölümdesin.');
        return;
      }
    }
  }

  openPlayer(_playerActiveItem, { season_number: s, episode_number: e }, { skipIntro: true });
  showToast(`⏭️ S${s} B${e} AÇILDI`);
};

window.playerMarkCurrentEpisodeWatched = function() {
  const user = getCurrentUser();
  if (!user || !_playerActiveItem || _playerActiveItem.media_type !== 'tv' || !_playerActiveEpisode) return;
  const safeNick = toSafeNick(user);
  const s = Number(_playerActiveEpisode.season_number) || 1;
  const e = Number(_playerActiveEpisode.episode_number) || 1;
  const epKey = `S${s}E${e}`;
  database.ref(`kullanicilar/${safeNick}/watchedEpisodes/${_playerActiveItem.id}/${epKey}`).set(Date.now()).then(() => {
    saveToHistory(_playerActiveItem, 'tv', _playerActiveEpisode, Math.max(MIN_REAL_WATCH_SEC, _playerSessionSeconds));
    _playerHistoryCommitted = true;
    showToast(`✓ S${s} B${e} İZLENDİ İŞARETLENDİ`, true);
    const markBtn = document.getElementById('player-ep-mark-btn');
    if (markBtn) {
      markBtn.textContent = '✓ İZLENDİ';
      markBtn.classList.add('!border-emerald-400', '!text-emerald-300');
    }
    const activeTab = document.querySelector('.season-tab.active');
    if (activeTab && activeTab.dataset.season && currentItem && String(currentItem.id) === String(_playerActiveItem.id)) {
      loadEpisodes(_playerActiveItem.id, parseInt(activeTab.dataset.season, 10));
    }
  });
};

function openPlayer(item, episode, opts = {}) {
  _isDemoFilmIntro = false;
  const imdb = item.imdb_id;
  if (!imdb) {
    showToast('Bu dosya için oynatıcı kodu (IMDb) eksik.');
    return;
  }

  const sameItemSwitch = !!(_playerActiveItem && String(_playerActiveItem.id) === String(item.id) && opts && opts.skipIntro);
  if (!sameItemSwitch) {
    _playerCumulativeItemSec = 0;
  }

  _playerActiveItem = { ...item };
  _playerActiveEpisode = (item.media_type === 'tv')
    ? { season_number: (episode && episode.season_number) || 1, episode_number: (episode && episode.episode_number) || 1 }
    : null;
  _playerSessionSeconds = 0;
  _playerHistoryCommitted = false;
  _playerTayfaBroadcasted = false;

  // Push exactly ONE synthetic history state on player open (never on episode switching) so Back always returns cleanly to site!
  if (!_playerHistoryPushed && window.history && typeof window.history.pushState === 'function') {
    try {
      window.history.pushState({ kadavraPlayer: true }, '');
      _playerHistoryPushed = true;
    } catch (e) {}
  }

  // Cache seasons for TV so Next/Prev knows exact season episode counts
  if (item.media_type === 'tv') {
    if (currentItem && String(currentItem.id) === String(item.id) && Array.isArray(currentSeasons) && currentSeasons.length) {
      _playerTvSeasons = [...currentSeasons];
    } else if (!_playerTvSeasons.length || !item._seasonsLoadedId || String(item._seasonsLoadedId) !== String(item.id)) {
      _playerTvSeasons = [];
      tmdb(`/tv/${item.id}`).then(det => {
        if (_playerActiveItem && String(_playerActiveItem.id) === String(item.id)) {
          _playerTvSeasons = (det.seasons || []).filter(s => s.season_number > 0);
          _playerActiveItem._seasonsLoadedId = item.id;
          _updatePlayerEpisodeBarUI();
        }
      }).catch(() => {});
    }
  } else {
    _playerTvSeasons = [];
  }

  const epTitleSuffix = _playerActiveEpisode ? ` (S${_playerActiveEpisode.season_number} B${_playerActiveEpisode.episode_number})` : '';
  if (typeof setPresenceActivity === 'function') setPresenceActivity('izliyor', (item.title || item.name || '') + epTitleSuffix);

  const overlay = document.getElementById('player-overlay');
  overlay.classList.remove('hidden');
  overlay.classList.add('flex', 'controls-awake');
  document.body.style.overflow = 'hidden';
  document.body.classList.add('watching-movie');
  stopAmbientThemeCanvas();
  _updatePlayerEpisodeBarUI();

  // Keep top-left controls brightly visible for 4.5s on entry / episode switch
  if (_playerWakeTimer) clearTimeout(_playerWakeTimer);
  _playerWakeTimer = setTimeout(() => overlay.classList.remove('controls-awake'), 4500);

  // AAA 35mm Underground Cinema Projector Intro (skipped on instant episode zapping!)
  const loader = document.getElementById('player-loader');
  if (_playerLoaderTimer1) clearTimeout(_playerLoaderTimer1);
  if (_playerLoaderTimer2) clearTimeout(_playerLoaderTimer2);

  if (opts && opts.skipIntro) {
    _stopPlayerProjectorLoop();
    if (loader) loader.style.display = 'none';
  } else {
    const logoImg = document.getElementById('player-movie-logo');
    const titleText = document.getElementById('player-movie-title');
    const badge = document.getElementById('player-telemetry-badge');
    const cL = document.getElementById('player-curtain-l');
    const cR = document.getElementById('player-curtain-r');
    const stage = document.getElementById('player-intro-stage');

    loader.classList.remove('crt-off');
    loader.style.display = 'flex';
    if (cL) cL.style.transform = 'translateX(0%)';
    if (cR) cR.style.transform = 'translateX(0%)';
    if (stage) { stage.style.opacity = '1'; stage.style.transform = 'scale(1)'; }

    const epTag = _playerActiveEpisode ? ` // S${_playerActiveEpisode.season_number} E${_playerActiveEpisode.episode_number}` : '';
    if (badge) badge.textContent = `35MM PROJEKTÖR // ${imdb.toUpperCase()}${epTag}`;

    if (item.logo_path) {
      logoImg.src = `https://image.tmdb.org/t/p/w500${item.logo_path}`;
      logoImg.classList.remove('hidden');
      titleText.classList.add('hidden');
    } else {
      logoImg.classList.add('hidden');
      titleText.textContent = item.title || item.name || 'GİZLİ DOSYA';
      titleText.classList.remove('hidden');
    }

    _startPlayerProjectorCanvas(2350);
    playSfx('projector', 0.85);

    if (window.gsap && stage) {
      _playerIntroGsapTl = gsap.timeline();
      _playerIntroGsapTl.from(stage, { scale: 0.84, opacity: 0, duration: 0.55, ease: 'power3.out' }, 0.05);
    }

    _playerLoaderTimer1 = setTimeout(() => {
      skipPlayerLoader();
    }, 2450);
  }

  // EXACT ORIGINAL IFRAME EMBED URLS (UNTOUCHED) — loaded via clean DOM swap so browser Back never rewinds episodes!
  let url = '';
  if (item.media_type === 'tv') {
    const s = _playerActiveEpisode ? _playerActiveEpisode.season_number : 1;
    const e = _playerActiveEpisode ? _playerActiveEpisode.episode_number : 1;
    url = `https://streamimdb.ru/embed/tv?imdb=${imdb}&season=${s}&episode=${e}`;
  } else {
    url = `https://streamimdb.ru/embed/movie?imdb=${imdb}`;
  }
  _replaceSoloPlayerIframe(url);

  const user = getCurrentUser();
  if (user) {
    const hr = new Date().getHours();
    if (hr >= 0 && hr < 5) incrementUserStat('midnightWatch', 1);
    if (typeof checkDemonHourSecret === 'function') checkDemonHourSecret();
    const safeNick = toSafeNick(user);
    const activeTitle = item.title || item.name || 'Sinema Seansı';
    watchTicksSession = 0;
    isAFK = false;
    window._watchKarmaPendingAmt = 0;
    window._watchKarmaPendingMins = 0;
    window._watchKarmaPendingTitle = activeTitle;
    window._watchBonus45Given = false;
    window._watchBonus90Given = false;
    clearInterval(karmaTimer);
    if (window.episodeWatchInterval) clearInterval(window.episodeWatchInterval);

    const flushWatchKarmaLog = (customTitle) => {
      const amt = Math.round(window._watchKarmaPendingAmt || 0);
      const mins = Math.round(window._watchKarmaPendingMins || 0);
      if (amt > 0) {
        const lbl = customTitle || window._watchKarmaPendingTitle || 'Sinema Seansı';
        logKarmaEvent('izleme', amt, `İzleme: ${lbl} (${mins} dk)`);
        window._watchKarmaPendingAmt = 0;
        window._watchKarmaPendingMins = 0;
      }
    };
    window._flushWatchKarmaLog = flushWatchKarmaLog;

    // Unified 1-second watch tracker:
    // - 45s: broadcasts to Tayfa
    // - 120s (2 min): commits real watch to History
    // - every 60s after: updates real durationWatchedSec
    // - 600s (10 min): auto-marks TV episode watched + awards +2.500 Bölüm Bonusu
    // - 2700s (45 min) & 5400s (90 min): Movie/Marathon Milestone Bonuses (+5.000 & +10.000)
    window.episodeWatchInterval = setInterval(() => {
      if (isAFK) return;
      _playerSessionSeconds++;
      _playerCumulativeItemSec++;
      if (!_playerTayfaBroadcasted && _playerSessionSeconds >= 45) {
        _playerTayfaBroadcasted = true;
        broadcastToTayfa(_playerActiveItem, _playerActiveEpisode);
      }
      if (!_playerHistoryCommitted && _playerSessionSeconds >= MIN_REAL_WATCH_SEC) {
        _playerHistoryCommitted = true;
        saveToHistory(_playerActiveItem, _playerActiveItem.media_type, _playerActiveEpisode, _playerSessionSeconds);
        setTimeout(() => evaluateAndUnlockAchievements(_liveUserData, user, false), 800);
      } else if (_playerHistoryCommitted && _playerSessionSeconds % 60 === 0) {
        database.ref(`kullanicilar/${safeNick}/history/tmdb_${_playerActiveItem.id}`).update({
          durationWatchedSec: _playerSessionSeconds,
          watchedAt: Date.now()
        }).catch(() => {});
      }
      if (_playerActiveItem.media_type === 'tv' && _playerActiveEpisode && _playerSessionSeconds === 600) {
        const epKey = `S${_playerActiveEpisode.season_number}E${_playerActiveEpisode.episode_number}`;
        database.ref(`kullanicilar/${safeNick}/watchedEpisodes/${_playerActiveItem.id}/${epKey}`).set(Date.now());
        // Award +2.500 Episode Completion Bonus (scaled by VIP/MovieNight)
        database.ref(`kullanicilar/${safeNick}`).once('value').then(uSnap => {
          if (uSnap.exists() && !uSnap.val().infiniteKarma) {
            const u = uSnap.val();
            const isMN = !!(_movieNightWinnerId && String(_playerActiveItem.id) === String(_movieNightWinnerId));
            const epBonus = Math.round(2500 * getKarmaMultiplier(u, user, isMN));
            database.ref(`kullanicilar/${safeNick}`).update({ karma: (u.karma || 0) + epBonus });
            logKarmaEvent('izleme', epBonus, `Bölüm Bonusu: ${activeTitle} ${epKey}`);
            showToast(`BÖLÜM İZLENDİ · +${epBonus.toLocaleString('tr-TR')} KARMA`, true);
          } else {
            showToast('BÖLÜM OTOMATİK İZLENDİ İŞARETLENDİ', true);
          }
        });
        _updatePlayerEpisodeBarUI();
        const activeTab = document.querySelector('.season-tab.active');
        if (activeTab && activeTab.dataset.season && currentItem && String(currentItem.id) === String(_playerActiveItem.id)) {
          loadEpisodes(_playerActiveItem.id, parseInt(activeTab.dataset.season, 10));
        }
      }
      if (!window._watchBonus45Given && _playerCumulativeItemSec >= 2700) {
        window._watchBonus45Given = true;
        database.ref(`kullanicilar/${safeNick}`).once('value').then(uSnap => {
          if (uSnap.exists() && !uSnap.val().infiniteKarma) {
            const u = uSnap.val();
            const isMN = !!(_movieNightWinnerId && String(item.id) === String(_movieNightWinnerId));
            const bonus = Math.round(5000 * getKarmaMultiplier(u, user, isMN));
            database.ref(`kullanicilar/${safeNick}`).update({ karma: (u.karma || 0) + bonus });
            logKarmaEvent('izleme', bonus, `45 Dk Seans Bonusu: ${activeTitle}`);
          }
        });
      }
      if (!window._watchBonus90Given && _playerCumulativeItemSec >= 5400) {
        window._watchBonus90Given = true;
        database.ref(`kullanicilar/${safeNick}`).once('value').then(uSnap => {
          if (uSnap.exists() && !uSnap.val().infiniteKarma) {
            const u = uSnap.val();
            const isMN = !!(_movieNightWinnerId && String(item.id) === String(_movieNightWinnerId));
            const bonus = Math.round(10000 * getKarmaMultiplier(u, user, isMN));
            database.ref(`kullanicilar/${safeNick}`).update({ karma: (u.karma || 0) + bonus });
            logKarmaEvent('izleme', bonus, `90 Dk Tam Film Maraton Bonusu: ${activeTitle}`);
          }
        });
      }
    }, 1000);

    // Rebalanced Primary Watch Karma Engine: ticks every 2 minutes (120,000ms)
    // Base: 450 -> 750 Karma per 2 min (~27K-45K + 15K bonuses per 2-hour movie!)
    // AFK Switch triggers only every 64 minutes (32 ticks) and exits fullscreen cleanly so it's NEVER missed!
    karmaTimer = setInterval(() => {
      if (isAFK) return;
      watchTicksSession++;
      if (watchTicksSession % 32 === 0) {
        flushWatchKarmaLog(activeTitle);
        isAFK = true;
        showAFKCheck();
        return;
      }
      database.ref(`kullanicilar/${safeNick}`).once('value').then(snap => {
        if (snap.exists() && !snap.val().infiniteKarma) {
          const u = snap.val();
          const isMovieNight = !!(_movieNightWinnerId && String(item.id) === String(_movieNightWinnerId));
          const baseGain = Math.min(750, 450 + Math.floor((u.watchTicks || 0) * 3));
          const gain = Math.round(baseGain * getKarmaMultiplier(u, user, isMovieNight));
          database.ref(`kullanicilar/${safeNick}`).update({
            karma: (u.karma || 0) + gain,
            watchTicks: (u.watchTicks || 0) + 1
          });
          window._watchKarmaPendingAmt = (window._watchKarmaPendingAmt || 0) + gain;
          window._watchKarmaPendingMins = (window._watchKarmaPendingMins || 0) + 2;
          // Log first tick right away so Hesap Dökümü immediately shows watch income, then batch every 10 min (5 ticks)
          if (watchTicksSession === 1 || watchTicksSession % 5 === 0) {
            flushWatchKarmaLog(activeTitle);
          }
        }
      });
    }, 120000);
  }
}

function closePlayer(opts = {}) {
  const finishedItem = _playerActiveItem ? { ..._playerActiveItem } : null;
  const finishedEp = _playerActiveEpisode ? { ..._playerActiveEpisode } : null;
  const finishedSecs = _playerSessionSeconds;
  const cumulativeSecs = Math.max(finishedSecs, _playerCumulativeItemSec);
  const wasCommitted = _playerHistoryCommitted;
  const user = getCurrentUser();

  if (wasCommitted && finishedItem && user) {
    database.ref(`kullanicilar/${toSafeNick(user)}/history/tmdb_${finishedItem.id}`).update({
      durationWatchedSec: Math.max(MIN_REAL_WATCH_SEC, cumulativeSecs),
      watchedAt: Date.now()
    }).catch(() => {});
  }

  _isDemoFilmIntro = false;
  _playerActiveItem = null;
  _playerActiveEpisode = null;
  _playerSessionSeconds = 0;
  _playerCumulativeItemSec = 0;
  _playerHistoryCommitted = false;
  _playerTayfaBroadcasted = false;

  const overlay = document.getElementById('player-overlay');
  if (!overlay) return;
  overlay.classList.add('hidden');
  overlay.classList.remove('flex', 'controls-awake');
  document.getElementById('player-ep-nav')?.classList.add('hidden');
  _replaceSoloPlayerIframe('');

  // Cleanly pop our single synthetic player history entry when exited via UI button
  if (!opts.fromPopstate && _playerHistoryPushed) {
    _playerHistoryPushed = false;
    try {
      if (window.history && window.history.state && window.history.state.kadavraPlayer) {
        window.history.back();
      }
    } catch (e) {}
  } else {
    _playerHistoryPushed = false;
  }

  const modalOpen = document.getElementById('modal-overlay')?.classList.contains('open');
  if (!modalOpen) document.body.style.overflow = '';
  document.body.classList.remove('watching-movie');
  if (document.body.dataset.theme && !document.getElementById('theme-ambient-canvas')) {
    startAmbientThemeCanvas(document.body.dataset.theme);
  }

  // Sync TV episode list / Play label in open detail modal if user stepped episodes inside player
  if (modalOpen && finishedItem && finishedItem.media_type === 'tv' && finishedEp && currentItem && String(currentItem.id) === String(finishedItem.id)) {
    const playLbl = document.getElementById('modal-play-label');
    if (playLbl && wasCommitted) {
      playLbl.textContent = `DEVAM ET · S${finishedEp.season_number} B${finishedEp.episode_number}`;
    }
    const activeTab = document.querySelector('.season-tab.active');
    if (activeTab && activeTab.dataset.season) {
      loadEpisodes(finishedItem.id, parseInt(activeTab.dataset.season, 10));
    }
  }

  if (typeof window._flushWatchKarmaLog === 'function') {
    window._flushWatchKarmaLog(finishedItem ? (finishedItem.title || finishedItem.name) : null);
  }
  clearInterval(karmaTimer);
  if (window.episodeWatchInterval) clearInterval(window.episodeWatchInterval);
  if (_playerLoaderTimer1) clearTimeout(_playerLoaderTimer1);
  if (_playerLoaderTimer2) clearTimeout(_playerLoaderTimer2);
  if (_playerWakeTimer) clearTimeout(_playerWakeTimer);
  _stopPlayerProjectorLoop();

  const afkDiv = document.getElementById('afk-check-box');
  if (afkDiv) afkDiv.remove();
  if (typeof setPresenceActivity === 'function') setPresenceActivity('geziyor', '');

  // After watching >= 8 minutes, gently prompt "Nasıl Buldun?" 1-click rating if not yet rated!
  if (finishedItem && cumulativeSecs >= POST_WATCH_PROMPT_MIN_SEC && typeof showPostWatchRatingPrompt === 'function') {
    setTimeout(() => showPostWatchRatingPrompt(finishedItem), 450);
  }
}

function showAFKCheck() {
  const overlay = document.getElementById('player-overlay');
  if (!overlay || document.getElementById('afk-check-box')) return;

  // CRITICAL FULLSCREEN FIX: An <iframe allowfullscreen> covers DOM overlays in fullscreen!
  // Exit browser fullscreen cleanly so the user ALWAYS sees the check and never loses karma silently.
  try {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    } else if (document.webkitFullscreenElement && document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    }
  } catch (e) {}

  try { playSfx('notif', 0.65); } catch (e) {}
  try {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Kadavraflix — Hayatta mısın Lejyoner?', {
        body: '64 dakikadır izliyorsun. Karma akışının devamı için onay butonuna bas.',
        icon: 'assets/art/club-emblem.jpg'
      });
    }
  } catch (e) {}

  const afkDiv = document.createElement('div');
  afkDiv.id = 'afk-check-box';
  afkDiv.className = 'fixed inset-0 z-[11000] bg-black/92 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center';
  afkDiv.innerHTML = `
    <div class="w-20 h-20 rounded-2xl bg-[#c93b3b]/15 border border-[#c93b3b]/50 flex items-center justify-center text-[#c93b3b] mb-5 shadow-[0_0_32px_rgba(201,59,59,0.28)]">
      <i data-lucide="shield-alert" class="w-9 h-9"></i>
    </div>
    <p class="font-mono text-[10px] tracking-[0.34em] text-[#e2caa0] uppercase mb-2">64 DAKİKALIK SEANS KONTROLÜ</p>
    <h2 class="text-4xl md:text-6xl font-display text-white tracking-widest uppercase mb-3">HAYATTA MISIN LEJYONER?</h2>
    <p class="text-zinc-400 font-mono text-xs sm:text-sm mb-8 max-w-md leading-relaxed">Uzun süreli izleme tespit edildi. Karma akışının kesintisiz devam etmesi için burada olduğunu onayla.</p>
    <button onclick="resolveAFK()" class="kf-btn kf-btn-primary px-9 py-4 text-2xl">BURADAYIM, DEVAM ET</button>
  `;
  overlay.appendChild(afkDiv);
  if (typeof window.kfRefreshIcons === 'function') window.kfRefreshIcons(afkDiv);
}

function resolveAFK() {
  isAFK = false;
  const afkDiv = document.getElementById('afk-check-box');
  if (afkDiv) afkDiv.remove();
  showToast('KARMA AKIŞI YENİDEN AKTİF.', true);
}

function closeAll() {
  closeModal();
  closePlayer();
}

/* ==========================================================================
   SMART SEARCH (DISAMBIGUATION FOR SAME-NAME MOVIES) + /TEST CODES + EASTER EGGS
   ========================================================================== */

let _quickSearchFilter = 'all';
let _quickSearchCache = { query: '', users: [], media: [] };
let _fullSearchFilter = 'all';
let _fullSearchCache = { query: '', users: [], media: [] };

function _scoreMediaResult(item, queryLower) {
  const title = (item.title || item.name || '').toLowerCase();
  const orig = (item.original_title || item.original_name || '').toLowerCase();
  const exactBonus = (title === queryLower || orig === queryLower) ? 120 : (title.startsWith(queryLower) || orig.startsWith(queryLower) ? 45 : 0);
  const pop = Number(item.popularity || 0);
  const votes = Math.min(2500, Number(item.vote_count || 0)) * 0.06;
  const ratingBonus = (item.vote_count >= 25 && item.vote_average) ? item.vote_average * 2 : 0;
  return exactBonus + pop + votes + ratingBonus;
}

function handleSearch(val) {
  clearTimeout(searchTimer);
  const box = document.getElementById('search-results');
  if (!val.trim()) { box.classList.add('hidden'); return; }
  searchTimer = setTimeout(() => doSearch(val), 320);
}

async function doSearch(q) {
  const box = document.getElementById('search-results');
  if (!q.trim()) { box.classList.add('hidden'); return; }
  const rawTrim = q.trim();
  const safeQ = rawTrim.toLowerCase();

  // Giriş Efekti & Sistem Animasyonu Test Kodları (/test, /test zula, /test gorev, /test yazitura, /test doom, vb.)
  if (safeQ === '/test' || safeQ === 'test:' || safeQ.startsWith('/test ') || safeQ.startsWith('test:')) {
    const code = safeQ.replace(/^\/test\s*|^test:/, '').trim();
    box.classList.add('hidden');
    document.getElementById('search-input').value = '';
    testEntrance(code);
    return;
  }

  const eggCode = (typeof resolveSearchEasterEgg === 'function') ? resolveSearchEasterEgg(safeQ) : null;
  if (eggCode) {
    box.classList.add('hidden');
    document.getElementById('search-input').value = '';
    triggerEasterEgg(eggCode);
    incrementUserStat('easterEggs', 1);
    return;
  }

  const users = [];
  const media = [];

  try {
    const snap = await database.ref('kullanicilar').once('value');
    if (snap.exists()) {
      snap.forEach(child => {
        const uVal = child.val() || {};
        if (uVal.banned && uVal.banned.active) return;
        const rawKeyNick = child.key.replace(/_/g, '.');
        const shownNick = uVal.displayNick || rawKeyNick;
        if (shownNick.toLowerCase().includes(safeQ) || rawKeyNick.toLowerCase().includes(safeQ)) {
          users.push({ nick: shownNick, accountKey: child.key, pp: uVal.pp || getAvatar(shownNick), karma: uVal.karma || 0, infiniteKarma: !!uVal.infiniteKarma });
        }
      });
    }
  } catch (e) {}

  try {
    const data = await tmdb('/search/multi', { query: rawTrim });
    const rawItems = (data.results || []).filter(i => i.media_type === 'movie' || i.media_type === 'tv');
    rawItems.sort((a, b) => _scoreMediaResult(b, safeQ) - _scoreMediaResult(a, safeQ));
    media.push(...rawItems);
  } catch (e) {}

  _quickSearchCache = { query: rawTrim, users, media };
  _quickSearchFilter = 'all';
  renderQuickSearchDropdown();
}

function setQuickSearchFilter(filter) {
  _quickSearchFilter = filter;
  renderQuickSearchDropdown();
}

function renderQuickSearchDropdown() {
  const box = document.getElementById('search-results');
  if (!box) return;
  const { query, users, media } = _quickSearchCache;

  const filterBar = `
    <div class="flex items-center justify-between gap-2 px-3 py-2 bg-black/70 border-b border-white/10">
      <div class="flex gap-1">
        ${[
          ['all', 'TÜMÜ'],
          ['movie', 'FİLM'],
          ['tv', 'DİZİ'],
          ['user', 'ÜYE']
        ].map(([k, lbl]) => `
          <button type="button" onclick="event.stopPropagation(); setQuickSearchFilter('${k}')" class="px-2 py-0.5 rounded font-mono text-[10px] transition-colors ${
            _quickSearchFilter === k ? 'bg-red-600 text-white font-bold' : 'text-zinc-400 hover:text-white bg-white/5'
          }">${lbl}</button>
        `).join('')}
      </div>
      <span class="font-mono text-[10px] text-zinc-500">${media.length + users.length} SONUÇ</span>
    </div>
  `;

  let bodyHtml = '';

  if (_quickSearchFilter === 'all' || _quickSearchFilter === 'user') {
    users.slice(0, _quickSearchFilter === 'user' ? 8 : 3).forEach(u => {
      bodyHtml += `
        <div class="flex items-center gap-3 p-3 hover:bg-white/5 cursor-pointer transition-colors border-b border-white/5" onclick="openProfilePage('${escapeAttr(u.nick)}')">
          <img src="${escapeAttr(u.pp)}" onerror="this.src='${getAvatar(u.nick)}'" class="w-9 h-9 rounded object-cover border border-white/15 shrink-0" />
          <div class="min-w-0 flex-1">
            <p class="font-display text-lg tracking-wider text-red-400 truncate leading-none">${escapeHtml(u.nick)}</p>
            <p class="text-[10px] font-mono text-zinc-500 mt-0.5">Üye Profili · ⚡ ${formatKarma(u.karma, u.infiniteKarma)}</p>
          </div>
        </div>`;
    });
  }

  if (_quickSearchFilter !== 'user') {
    const filteredMedia = media.filter(i => _quickSearchFilter === 'all' || i.media_type === _quickSearchFilter);
    filteredMedia.slice(0, 7).forEach(i => {
      const title = i.title || i.name || '';
      const orig = i.original_title || i.original_name || '';
      const showOrig = orig && orig.toLowerCase() !== title.toLowerCase();
      const yr = (i.release_date || i.first_air_date || '').slice(0, 4) || '—';
      const rating = i.vote_average ? i.vote_average.toFixed(1) : '–';
      const votes = i.vote_count ? (i.vote_count >= 1000 ? (i.vote_count / 1000).toFixed(1) + 'K oy' : i.vote_count + ' oy') : 'Yeni';
      const poster = i.poster_path ? `${IMG_BASE}w92${i.poster_path}` : '';
      const snippet = (i.overview || '').trim();

      bodyHtml += `
        <div class="flex items-start gap-3 p-3 hover:bg-white/5 cursor-pointer transition-colors border-b border-white/5" onclick="searchSelect(${i.id}, '${i.media_type}')">
          <div class="w-10 h-14 rounded overflow-hidden bg-zinc-900 border border-white/10 shrink-0 flex items-center justify-center text-[10px] font-mono text-zinc-600">
            ${poster ? `<img src="${poster}" class="w-full h-full object-cover" />` : 'YOK'}
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <p class="text-sm font-semibold text-white truncate">${escapeHtml(title)}</p>
              <span class="shrink-0 font-mono text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-zinc-200 font-bold">${yr}</span>
            </div>
            ${showOrig ? `<p class="text-[11px] font-mono text-zinc-400 truncate">${escapeHtml(orig)}</p>` : ''}
            <div class="flex items-center gap-2 mt-1 font-mono text-[10px]">
              <span class="px-1.5 py-0.2 rounded ${i.media_type === 'tv' ? 'bg-sky-500/20 text-sky-300' : 'bg-red-600/20 text-red-400'}">${i.media_type === 'tv' ? 'DİZİ' : 'FİLM'}</span>
              <span class="text-amber-400 font-bold">★ ${rating}</span>
              <span class="text-zinc-500">(${votes})</span>
            </div>
            ${snippet ? `<p class="text-[11px] text-zinc-500 line-clamp-1 mt-1">${escapeHtml(snippet)}</p>` : ''}
          </div>
        </div>`;
    });
  }

  if (!bodyHtml) {
    bodyHtml = '<p class="p-5 text-center font-mono text-xs text-zinc-500">Bu filtrede eşleşen sonuç yok.</p>';
  }

  const footerHtml = `
    <button type="button" onclick="openFullSearchView('${escapeAttr(query)}')" class="w-full py-2.5 bg-red-600/15 hover:bg-red-600 text-red-300 hover:text-white font-mono text-xs tracking-wider uppercase transition-colors border-t border-white/10">
      TÜM SONUÇLARI DETAYLI GÖR (YIL & SIRALAMA) →
    </button>
  `;

  box.innerHTML = `${filterBar}<div class="max-h-[380px] overflow-y-auto scrollbar-thin">${bodyHtml}</div>${footerHtml}`;
  box.classList.remove('hidden');
}

async function openFullSearchView(rawQuery) {
  const q = String(rawQuery || document.getElementById('search-input')?.value || '').trim();
  if (!q) return;
  const safeQ = q.toLowerCase();

  if (safeQ === '/test' || safeQ === 'test:' || safeQ.startsWith('/test ') || safeQ.startsWith('test:')) {
    const code = safeQ.replace(/^\/test\s*|^test:/, '').trim();
    document.getElementById('search-results').classList.add('hidden');
    document.getElementById('search-input').value = '';
    testEntrance(code);
    return;
  }
  const fullEgg = (typeof resolveSearchEasterEgg === 'function') ? resolveSearchEasterEgg(safeQ) : null;
  if (fullEgg) {
    document.getElementById('search-results').classList.add('hidden');
    document.getElementById('search-input').value = '';
    triggerEasterEgg(fullEgg);
    incrementUserStat('easterEggs', 1);
    return;
  }

  document.getElementById('search-results').classList.add('hidden');
  await switchView('search');
  document.getElementById('full-search-query').textContent = `"${q}"`;
  document.getElementById('fs-year-input').value = '';
  document.getElementById('fs-sort-select').value = 'relevance';
  const grid = document.getElementById('full-search-grid');
  grid.innerHTML = '<p class="text-zinc-500 font-mono text-xs col-span-full py-6">TMDB ve üye arşivi taranıyor...</p>';

  const users = [];
  const media = [];

  try {
    const snap = await database.ref('kullanicilar').once('value');
    if (snap.exists()) {
      snap.forEach(c => {
        const uVal = c.val() || {};
        if (uVal.banned && uVal.banned.active) return;
        const rawKeyNick = c.key.replace(/_/g, '.');
        const nick = uVal.displayNick || rawKeyNick;
        if (nick.toLowerCase().includes(safeQ) || rawKeyNick.toLowerCase().includes(safeQ)) {
          users.push({ nick, accountKey: c.key, pp: uVal.pp || getAvatar(nick), karma: uVal.karma || 0, infiniteKarma: !!uVal.infiniteKarma, bio: uVal.bio || '' });
        }
      });
    }
  } catch (e) {}

  try {
    const [p1, p2] = await Promise.all([
      tmdb('/search/multi', { query: q, page: 1 }),
      tmdb('/search/multi', { query: q, page: 2 }).catch(() => ({ results: [] }))
    ]);
    const combined = [...(p1.results || []), ...(p2.results || [])].filter(i => i.media_type === 'movie' || i.media_type === 'tv');
    const seen = new Set();
    combined.forEach(i => {
      const k = `${i.media_type}:${i.id}`;
      if (!seen.has(k)) { seen.add(k); media.push(i); }
    });
  } catch (e) {}

  _fullSearchCache = { query: q, users, media };
  setFullSearchFilter('all');
}

function setFullSearchFilter(filter) {
  _fullSearchFilter = filter;
  document.querySelectorAll('.fs-filter-btn').forEach(btn => {
    const active = btn.id === 'fs-filter-' + filter;
    btn.className = `fs-filter-btn px-3 py-1 rounded font-mono text-xs transition-colors ${active ? 'bg-red-600 text-white font-bold' : 'text-zinc-400 hover:text-white'}`;
  });
  renderFullSearchResults();
}

function renderFullSearchResults() {
  const grid = document.getElementById('full-search-grid');
  if (!grid) return;
  const yearFilter = (document.getElementById('fs-year-input')?.value || '').trim();
  const sortMode = document.getElementById('fs-sort-select')?.value || 'relevance';
  const safeQ = (_fullSearchCache.query || '').toLowerCase();

  let html = '';

  if ((_fullSearchFilter === 'all' || _fullSearchFilter === 'user') && !yearFilter) {
    _fullSearchCache.users.forEach(u => {
      html += `
        <div onclick="openProfilePage('${escapeAttr(u.nick)}')" class="kf-surface p-4 flex items-center gap-4 hover:border-red-500/60 cursor-pointer">
          <img src="${escapeAttr(u.pp)}" onerror="this.src='${getAvatar(u.nick)}'" class="w-16 h-16 rounded-lg object-cover border border-white/15 shrink-0" />
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <span class="font-display text-2xl text-white tracking-wider truncate">${escapeHtml(u.nick)}</span>
              <span class="font-mono text-[10px] px-2 py-0.5 rounded bg-red-600/20 text-red-400">ÜYE</span>
            </div>
            <p class="font-mono text-xs text-amber-400 mt-0.5">⚡ ${formatKarma(u.karma, u.infiniteKarma)} KARMA</p>
            ${u.bio ? `<p class="text-xs text-zinc-400 line-clamp-1 mt-1">${escapeHtml(u.bio)}</p>` : ''}
          </div>
        </div>`;
    });
  }

  if (_fullSearchFilter !== 'user') {
    let items = _fullSearchCache.media.filter(i => {
      if (_fullSearchFilter !== 'all' && i.media_type !== _fullSearchFilter) return false;
      if (yearFilter) {
        const y = (i.release_date || i.first_air_date || '').slice(0, 4);
        if (!y.startsWith(yearFilter)) return false;
      }
      return true;
    });

    if (sortMode === 'rating') items.sort((a, b) => ((b.vote_count > 20 ? b.vote_average : 0) || 0) - ((a.vote_count > 20 ? a.vote_average : 0) || 0));
    else if (sortMode === 'newest') items.sort((a, b) => (b.release_date || b.first_air_date || '').localeCompare(a.release_date || a.first_air_date || ''));
    else if (sortMode === 'oldest') items.sort((a, b) => (a.release_date || a.first_air_date || '9999').localeCompare(b.release_date || b.first_air_date || '9999'));
    else items.sort((a, b) => _scoreMediaResult(b, safeQ) - _scoreMediaResult(a, safeQ));

    items.forEach(i => {
      const title = i.title || i.name || 'İsimsiz';
      const orig = i.original_title || i.original_name || '';
      const showOrig = orig && orig.toLowerCase() !== title.toLowerCase();
      const yr = (i.release_date || i.first_air_date || '').slice(0, 4) || 'Bilinmiyor';
      const rating = i.vote_average ? i.vote_average.toFixed(1) : '–';
      const votes = i.vote_count ? i.vote_count.toLocaleString('tr-TR') + ' oy' : 'Oy yok';
      const poster = i.poster_path ? `${IMG_BASE}w185${i.poster_path}` : '';

      html += `
        <div onclick="searchSelect(${i.id}, '${i.media_type}')" class="kf-surface p-4 flex gap-4 hover:border-red-500/60 cursor-pointer group">
          <div class="w-24 h-36 rounded-md overflow-hidden bg-zinc-900 border border-white/10 shrink-0 flex items-center justify-center font-mono text-[10px] text-zinc-600">
            ${poster ? `<img src="${poster}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform" />` : 'AFİŞ YOK'}
          </div>
          <div class="flex-1 min-w-0 flex flex-col">
            <div class="flex items-start justify-between gap-2">
              <h3 class="font-display text-2xl text-white tracking-wider leading-tight group-hover:text-red-400 transition-colors">${escapeHtml(title)}</h3>
              <span class="font-mono text-xs font-bold px-2 py-0.5 rounded bg-white/10 text-white shrink-0">${yr}</span>
            </div>
            ${showOrig ? `<p class="font-mono text-xs text-zinc-400 truncate mt-0.5">Orijinal: ${escapeHtml(orig)}</p>` : ''}
            <div class="flex flex-wrap items-center gap-2 mt-2 font-mono text-[11px]">
              <span class="px-2 py-0.5 rounded ${i.media_type === 'tv' ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30' : 'bg-red-600/20 text-red-400 border border-red-500/30'}">${i.media_type === 'tv' ? 'DİZİ' : 'FİLM'}</span>
              <span class="text-amber-400 font-bold">★ ${rating}</span>
              <span class="text-zinc-500">· ${votes}</span>
            </div>
            <p class="text-xs text-zinc-400 leading-relaxed line-clamp-3 mt-2">${escapeHtml(i.overview || 'Özet bilgisi girilmemiş.')}</p>
          </div>
        </div>`;
    });
  }

  grid.innerHTML = html || '<p class="text-zinc-500 font-mono text-sm kf-surface p-8 col-span-full text-center">Bu filtrelerle eşleşen yapım bulunamadı.</p>';
}

async function searchSelect(id, type) {
  document.getElementById('search-results').classList.add('hidden');
  document.getElementById('search-input').value = '';
  try {
    const item = await tmdb(`/${type}/${id}`);
    openModal(item, type);
  } catch (e) {
    showToast('Dosya bulunamadı.');
  }
}

async function playRandom() {
  showToast('Zarlar atılıyor...');
  try {
    const randomPage = Math.floor(Math.random() * 20) + 1;
    const data = await tmdb('/movie/popular', { page: randomPage });
    const items = (data.results || []).filter(m => m.backdrop_path && m.poster_path);
    if (items.length > 0) {
      openModal(items[Math.floor(Math.random() * items.length)], 'movie');
      progressTask('t5');
      incrementUserStat('randomRolls', 1);
    } else {
      showToast('Uygun film bulunamadı.');
    }
  } catch (e) {}
}

/* ==========================================================================
   TAYFA LIVE FEED & ŞUKU
   ========================================================================== */

function broadcastToTayfa(item, episode) {
  const user = getCurrentUser() || 'Anonim';
  const title = item.title || item.name || '';
  const epText = episode ? ` (S${episode.season_number} B${episode.episode_number})` : '';
  const safeUser = toSafeNick(user);
  const ref = database.ref('tayfa_akis/' + safeUser);
  ref.once('value').then(snap => {
    const data = snap.val();
    const currentLikes = (data && data.id === item.id) ? (data.likes || null) : null;
    ref.set({
      user,
      title: title + epText,
      poster: item.poster_path || '',
      type: item.media_type || 'movie',
      id: item.id,
      timestamp: Date.now(),
      likes: currentLikes
    });
  });
}

function listenTayfa() {
  database.ref('tayfa_akis').on('value', snapshot => {
    const section = document.getElementById('tayfa-izliyor-section');
    const row = document.getElementById('tayfa-row');
    if (!row || !section) return;
    row.innerHTML = '';

    const rawData = [];
    snapshot.forEach(child => {
      const val = child.val();
      if (val && val.poster) rawData.push({ ...val, _safeUser: child.key });
    });
    rawData.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

    const uniqueData = [];
    const seen = new Set();
    rawData.forEach(w => {
      if (!seen.has(w.user)) { seen.add(w.user); uniqueData.push(w); }
    });

    if (!uniqueData.length) { section.classList.add('hidden'); return; }
    section.classList.remove('hidden');

    uniqueData.slice(0, 12).forEach(watch => {
      const likers = watch.likes ? Object.keys(watch.likes) : [];
      const likeCount = likers.length;
      const topLeft = `
        <button onclick="event.stopPropagation(); openProfilePage('${escapeAttr(watch.user)}')" class="absolute top-2 left-2 z-20 bg-black/80 backdrop-blur border border-white/15 hover:border-red-500 text-white font-mono text-[10px] px-2 py-0.5 rounded flex items-center gap-1.5 transition-colors">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>${escapeHtml(watch.user)}</span>
        </button>`;
      const topRight = `
        <button onclick="event.stopPropagation(); giveSuku('${escapeAttr(watch._safeUser)}', '${escapeAttr(watch.user)}')" class="absolute top-2 right-2 z-30 bg-red-600 hover:bg-white hover:text-black text-white text-[10px] font-mono font-bold px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-all shadow">
          ŞUKU${likeCount > 0 ? ' (' + likeCount + ')' : ''}
        </button>`;
      const bottomOv = likeCount > 0
        ? `<div class="absolute bottom-2 left-2 right-2 text-center text-[9px] font-mono text-zinc-300 bg-black/80 px-2 py-0.5 rounded truncate z-20 opacity-0 group-hover:opacity-100 transition-opacity">ŞUKULAYAN: ${escapeHtml(likers.join(', '))}</div>`
        : '';

      const card = createMediaCard(
        { id: watch.id, title: watch.title, poster_path: watch.poster },
        watch.type || 'movie',
        { topLeftBadge: topLeft, topRightAction: topRight, bottomOverlay: bottomOv }
      );
      card.addEventListener('click', () => searchSelect(watch.id, watch.type || 'movie'));
      row.appendChild(card);
    });
  });
}

function giveSuku(targetUserKey, targetUserName) {
  const myUser = getCurrentUser();
  if (!myUser) return;
  const safeMe = myUser.replace(/[.#$\[\]]/g, '_');
  database.ref(`tayfa_akis/${targetUserKey}/likes/${safeMe}`).once('value').then(snap => {
    if (snap.exists()) {
      snap.ref.remove();
    } else {
      snap.ref.set(true);
      showToast('ŞUKU VERİLDİ');
      progressTask('t4');
      incrementUserStat('sukusGiven', 1);
      if (targetUserName) {
        sendNotification(targetUserName, 'like', `<strong>${escapeHtml(myUser)}</strong> izlediğin dosyayı şukuladı.`);
      }
    }
  });
}

/* ==========================================================================
   MOVIE REVIEWS ("YERALTINDAN NOTLAR")
   ========================================================================== */

function setReviewScore(score) {
  document.getElementById('review-score-value').value = score;
  document.querySelectorAll('#review-star-selector .star').forEach((star, idx) => {
    if (idx < score) {
      star.classList.remove('text-zinc-700');
      star.classList.add('text-red-500');
    } else {
      star.classList.remove('text-red-500');
      star.classList.add('text-zinc-700');
    }
  });
}

function updateReviewCounter() {
  const text = (document.getElementById('review-text-input')?.value || '').trim();
  const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
  const chars = text.length;
  const el = document.getElementById('review-counter');
  if (!el) return;
  const ready = words >= 15 && chars >= 80;
  el.textContent = `${words}/15 kelime · ${chars}/80 karakter`;
  el.className = `font-mono text-[11px] ${ready ? 'text-emerald-400' : 'text-zinc-500'}`;
}

function submitMovieReview() {
  if (!currentItem) return;
  const user = getCurrentUser();
  if (!user) { showToast('Önce giriş yapmalısın.'); return; }

  const score = parseInt(document.getElementById('review-score-value').value, 10);
  const text = document.getElementById('review-text-input').value.trim();

  if (score === 0) { showToast('Önce yıldız puanı seçmelisin.'); return; }
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < 15 || text.length < 80) {
    showToast(`En az 15 kelime ve 80 karakter yazmalısın (${words.length} kelime, ${text.length} karakter).`);
    return;
  }

  const safeNick = toSafeNick(user);
  const movieId = currentItem.id;
  const revRef = database.ref(`yeralti_incelemeler/${movieId}/${safeNick}`);

  revRef.once('value').then(existingSnap => {
    const alreadyExists = existingSnap.exists();
    const prevVal = existingSnap.val() || {};
    const reviewData = {
      author: user,
      authorSafe: safeNick,
      movieId,
      movieTitle: currentItem.title || currentItem.name || 'Gizli Kayıt',
      moviePoster: currentItem.poster_path || '',
      mediaType: currentItem.media_type || 'movie',
      score,
      text,
      voters: prevVal.voters || null,
      rewardedVoters: prevVal.rewardedVoters || null,
      timestamp: Date.now()
    };

    revRef.set(reviewData).then(() => {
      document.getElementById('review-text-input').value = '';
      setReviewScore(0);
      updateReviewCounter();

      if (score === 5) {
        if (typeof triggerCinemaMemeOverlay === 'function') triggerCinemaMemeOverlay('absolute_cinema', reviewData.movieTitle);
        if (typeof unlockSecretAchievement === 'function') unlockSecretAchievement('sec_absolute_5');
      } else if (score === 1) {
        if (typeof triggerCinemaMemeOverlay === 'function') triggerCinemaMemeOverlay('weide', reviewData.movieTitle);
        if (typeof unlockSecretAchievement === 'function') unlockSecretAchievement('sec_weide_1');
      }

      if (alreadyExists) {
        showToast('NOTUN GÜNCELLENDİ!', true);
        return;
      }

      database.ref(`kullanicilar/${safeNick}`).once('value').then(snap => {
        const u = snap.val() || {};
        const reward = Math.round(150 * getKarmaMultiplier(u, user));
        const vipNote = reward > 150 ? ' (💎 VIP +%20)' : '';
        showToast(`NOTUN YERALTINA KAZINDI! (+${reward} KARMA${vipNote})`, true);
        if (!u.infiniteKarma) {
          database.ref(`kullanicilar/${safeNick}`).update({ karma: (u.karma || 0) + reward });
          showMojaveFloatingKarma(reward);
          logKarmaEvent('yorum', reward, `Not: ${reviewData.movieTitle}`);
        }
        incrementUserStat('reviewCount', 1);
        if (words.length >= 50) incrementUserStat('longReviews', 1);
      });
      progressTask('t3');
      if (typeof initClubAvgCache === 'function') setTimeout(initClubAvgCache, 350);
    });
  });
}

window.toggleReviewVote = function(movieId, reviewKey, authorNick, authorSafe) {
  const me = getCurrentUser();
  if (!me) { showToast('Şukulamak için giriş yapmalısın.'); return; }
  const mySafe = toSafeNick(me);
  if (mySafe === authorSafe) { showToast('Kendi incelemeni şukulayamazsın.'); return; }

  const revRef = database.ref(`yeralti_incelemeler/${movieId}/${reviewKey}`);
  revRef.once('value').then(snap => {
    if (!snap.exists()) return;
    const rev = snap.val() || {};
    const hasVoted = !!(rev.voters && rev.voters[mySafe]);
    const alreadyRewarded = !!(rev.rewardedVoters && rev.rewardedVoters[mySafe]);

    if (hasVoted) {
      revRef.child(`voters/${mySafe}`).remove().then(() => {
        showToast('İnceleme şukusu geri alındı.');
        if (!document.getElementById('view-reviews')?.classList.contains('hidden')) loadGlobalReviews();
      });
      return;
    }

    const voteUpdates = { [`voters/${mySafe}`]: true };
    if (!alreadyRewarded) voteUpdates[`rewardedVoters/${mySafe}`] = true;

    revRef.update(voteUpdates).then(() => {
      playSfx('coin');
      if (!alreadyRewarded) {
        database.ref(`kullanicilar/${authorSafe}`).once('value').then(aSnap => {
          const ad = aSnap.val() || {};
          const bonus = Math.round(75 * getKarmaMultiplier(ad, authorNick));
          if (!ad.infiniteKarma) {
            database.ref(`kullanicilar/${authorSafe}`).update({ karma: (ad.karma || 0) + bonus });
            logKarmaEvent('suku', bonus, `İnceleme Şukusu (${me})`, authorNick);
          }
          incrementUserStat('reviewLikesReceived', 1, null, authorNick);
          incrementUserStat('sukusGiven', 1);
          sendNotification(authorNick, 'like', `<strong>${escapeHtml(me)}</strong> incelemeni faydalı buldu! (+${bonus} Karma)`);
          showToast(`ŞUKU VERİLDİ! YAZARA +${bonus} KARMA`, true);
        });
      } else {
        showToast('İNCELEME ŞUKULANDI!');
      }
      if (!document.getElementById('view-reviews')?.classList.contains('hidden')) loadGlobalReviews();
    });
  });
};

function loadMovieReviews(movieId) {
  const listDiv = document.getElementById('movie-reviews-list');
  if (!listDiv) return;
  if (_activeMovieReviewsRef) _activeMovieReviewsRef.off('value');

  _activeMovieReviewsRef = database.ref(`yeralti_incelemeler/${movieId}`);
  _activeMovieReviewsRef.on('value', snap => {
    listDiv.innerHTML = '';
    if (!snap.exists()) {
      listDiv.innerHTML = '<p class="text-zinc-500 font-mono text-xs border border-dashed border-white/10 rounded-lg p-5 text-center">Bu dosyaya henüz not düşülmemiş. İlk incelemeyi sen yaz.</p>';
      return;
    }

    const reviews = [];
    snap.forEach(c => reviews.push({ ...c.val(), _key: c.key }));
    reviews.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

    const currentUser = getCurrentUser();
    const mySafe = toSafeNick(currentUser);
    const isAdm = isAdminUser(currentUser);

    reviews.forEach(rev => {
      let stars = '';
      for (let i = 0; i < 5; i++) {
        stars += i < rev.score ? '<span class="text-red-500">★</span>' : '<span class="text-zinc-700">★</span>';
      }
      const date = new Date(rev.timestamp).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
      const canDelete = (rev.author === currentUser) || isAdm;
      const voters = rev.voters ? Object.keys(rev.voters) : [];
      const votedByMe = !!(mySafe && rev.voters && rev.voters[mySafe]);
      const delBtn = canDelete
        ? `<button onclick="deleteMovieReview('${movieId}', '${escapeAttr(rev._key)}', '${escapeAttr(rev.authorSafe)}')" class="text-zinc-500 hover:text-red-500 font-mono text-xs px-2 py-0.5 rounded border border-transparent hover:border-red-900 transition-colors" title="Sil">SİL</button>`
        : '';

      const card = document.createElement('div');
      card.className = 'kf-surface p-4 flex gap-4';
      card.innerHTML = `
        <div id="rev-pp-${escapeAttr(rev._key)}" class="w-11 h-11 rounded-md bg-zinc-900 border border-white/15 flex items-center justify-center font-display text-2xl text-white shrink-0 overflow-hidden">${escapeHtml((rev.author || '?').charAt(0).toUpperCase())}</div>
        <div class="flex-1 min-w-0">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <button onclick="openProfilePage('${escapeAttr(rev.author)}')" class="font-display text-xl text-white hover:text-red-400 tracking-wider uppercase transition-colors">${escapeHtml(rev.author)}</button>
            <div class="flex items-center gap-2">
              ${Number(rev.score) === 5 ? '<span class="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-white/10 border border-white/25 text-white tracking-wider">🙌 ABSOLUTE CINEMA</span>' : (Number(rev.score) === 1 ? '<span class="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-sky-950/60 border border-sky-400/35 text-sky-200 tracking-wider">🎺 WEIDE</span>' : '')}
              <div class="text-base tracking-wider">${stars}</div>
              ${delBtn}
            </div>
          </div>
          <p class="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap break-words">${formatSpoilerText(rev.text)}</p>
          <div class="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2 border-t border-white/5">
            <div class="flex flex-wrap items-center gap-2">
              <p class="text-[10px] text-zinc-500 font-mono">${date}</p>
              <button type="button" onclick="toggleReviewRepliesBox('${movieId}', '${escapeAttr(rev._key)}')" class="font-mono text-[10px] px-2 py-0.5 rounded bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-[#c8a96e]/45 text-zinc-300 transition-colors">💬 YORUMLAR (${rev.replies ? Object.keys(rev.replies).length : 0})</button>
              <button type="button" onclick="toggleReviewQuickReact('${movieId}', '${escapeAttr(rev._key)}', 'agree')" class="font-mono text-[10px] px-2 py-0.5 rounded border transition-colors ${mySafe && rev.reactions && rev.reactions.agree && rev.reactions.agree[mySafe] ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200' : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white'}">🔥 ${rev.reactions && rev.reactions.agree ? Object.keys(rev.reactions.agree).length : 0}</button>
              <button type="button" onclick="toggleReviewQuickReact('${movieId}', '${escapeAttr(rev._key)}', 'hotTake')" class="font-mono text-[10px] px-2 py-0.5 rounded border transition-colors ${mySafe && rev.reactions && rev.reactions.hotTake && rev.reactions.hotTake[mySafe] ? 'bg-rose-500/20 border-rose-400/60 text-rose-200' : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white'}">🤡 ${rev.reactions && rev.reactions.hotTake ? Object.keys(rev.reactions.hotTake).length : 0}</button>
            </div>
            <div class="flex items-center gap-1.5">
              ${mySafe && rev.authorSafe === mySafe ? `<button type="button" onclick="openTicketStudioModal(null, ${Number(rev.score) || 5}, null)" class="font-mono text-[10px] px-2 py-1 rounded border bg-white/[0.04] border-white/20 text-zinc-200 hover:bg-white hover:text-black transition-colors" title="Bu incelemeyle 35mm Sinema Bileti bas">🎟️ BİLET</button>` : ''}
              ${mySafe && rev.authorSafe !== mySafe ? `<button type="button" onclick="openTipModal('${escapeAttr(rev.author)}')" class="font-mono text-[10px] px-2 py-1 rounded border bg-amber-500/10 border-amber-400/40 text-amber-300 hover:bg-amber-500 hover:text-black transition-colors" title="Yazara Karma bahşişi at">⚡ BAHŞİŞ</button>` : ''}
              <button type="button" onclick="toggleReviewVote('${movieId}', '${escapeAttr(rev._key)}', '${escapeAttr(rev.author)}', '${escapeAttr(rev.authorSafe)}')" class="font-mono text-[10px] px-2.5 py-1 rounded border transition-colors ${
                votedByMe
                  ? 'bg-white/[0.08] border-[#c8a96e]/45 text-zinc-200 font-bold'
                  : 'bg-white/[0.03] border-white/15 text-zinc-300 hover:border-[#c8a96e]/45 hover:text-white'
              }">👍 ŞUKU ${voters.length > 0 ? `[${voters.length}]` : '(+75)'}</button>
            </div>
          </div>
          <div id="rev-replies-${movieId}-${escapeAttr(rev._key)}" class="hidden mt-3 pt-3 border-t border-white/10 space-y-2"></div>
        </div>
      `;
      listDiv.appendChild(card);

      database.ref(`kullanicilar/${rev.authorSafe}/pp`).once('value').then(ppSnap => {
        if (ppSnap.exists()) {
          const el = document.getElementById(`rev-pp-${rev._key}`);
          if (el) el.innerHTML = `<img src="${escapeAttr(ppSnap.val())}" class="w-full h-full object-cover" />`;
        }
      });
    });
  });
}

function deleteMovieReview(movieId, reviewKey, targetSafeNick) {
  if (!confirm('Bu incelemeyi silersen yazardan 150 Karma geri alınır. Emin misin?')) return;
  database.ref(`yeralti_incelemeler/${movieId}/${reviewKey}`).remove().then(() => {
    showToast('NOT SİLİNDİ. KARMA İADE ALINDI.', true);
    database.ref(`kullanicilar/${targetSafeNick}`).once('value').then(snap => {
      if (snap.exists()) {
        const u = snap.val() || {};
        const updates = {};
        if (!u.infiniteKarma) {
          updates.karma = Math.max(0, (u.karma || 0) - 150);
          if (toSafeNick(getCurrentUser()) === targetSafeNick) showMojaveFloatingKarma(-150);
        }
        const prevRevCount = Number((u.stats || {}).reviewCount) || 0;
        if (prevRevCount > 0) updates['stats/reviewCount'] = prevRevCount - 1;
        if (Object.keys(updates).length) database.ref(`kullanicilar/${targetSafeNick}`).update(updates);
      }
    });
  });
}

function loadGlobalReviews() {
  const grid = document.getElementById('global-reviews-grid');
  if (!grid) return;
  grid.innerHTML = '<p class="text-zinc-500 font-mono text-xs col-span-full">Kayıtlar derleniyor...</p>';

  database.ref('yeralti_incelemeler').once('value').then(snap => {
    if (!snap.exists()) {
      grid.innerHTML = '<p class="text-zinc-500 font-mono text-sm kf-surface p-6 col-span-full text-center">Henüz kimse not bırakmamış.</p>';
      return;
    }

    const all = [];
    snap.forEach(movieNode => {
      movieNode.forEach(userNode => all.push({ ...userNode.val(), _key: userNode.key }));
    });
    all.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    grid.innerHTML = '';

    const mySafe = toSafeNick(getCurrentUser());

    all.slice(0, 36).forEach(rev => {
      let stars = '';
      for (let i = 0; i < 5; i++) stars += i < rev.score ? '<span class="text-red-500">★</span>' : '<span class="text-zinc-700">★</span>';
      const date = new Date(rev.timestamp).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
      const posterSrc = rev.moviePoster ? `${IMG_BASE}w185${rev.moviePoster}` : '';
      const mType = rev.mediaType || 'movie';
      const voters = rev.voters ? Object.keys(rev.voters) : [];
      const votedByMe = !!(mySafe && rev.voters && rev.voters[mySafe]);

      const card = document.createElement('div');
      card.className = 'kf-surface p-4 flex gap-4 hover:border-[#c8a96e]/45 cursor-pointer group';
      card.onclick = () => searchSelect(rev.movieId, mType);
      card.innerHTML = `
        <div class="w-20 h-28 rounded overflow-hidden bg-zinc-900 border border-white/10 shrink-0">
          ${posterSrc ? `<img src="${posterSrc}" class="w-full h-full object-cover group-hover:scale-105 transition-transform" loading="lazy" />` : ''}
        </div>
        <div class="flex-1 min-w-0 flex flex-col">
          <div class="flex items-center justify-between gap-2 mb-1">
            <button onclick="event.stopPropagation(); openProfilePage('${escapeAttr(rev.author)}')" class="font-display text-lg text-white hover:text-[#e2caa0] tracking-wider uppercase truncate">${escapeHtml(rev.author)}</button>
            <div class="text-xs shrink-0">${stars}</div>
          </div>
          <p class="text-[11px] text-rose-400 font-mono font-semibold truncate mb-1.5">${escapeHtml(rev.movieTitle || 'Gizli Dosya')}</p>
          <p class="text-zinc-400 text-xs leading-relaxed line-clamp-3 flex-1">${escapeHtml(rev.text)}</p>
          <div class="flex items-center justify-between gap-2 mt-2 pt-1.5 border-t border-white/5">
            <button type="button" onclick="event.stopPropagation(); toggleReviewVote('${rev.movieId}', '${escapeAttr(rev._key)}', '${escapeAttr(rev.author)}', '${escapeAttr(rev.authorSafe)}')" class="font-mono text-[10px] px-2 py-0.5 rounded border transition-colors ${
              votedByMe
                ? 'bg-white/[0.08] border-[#c8a96e]/45 text-zinc-200 font-bold'
                : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white hover:border-[#c8a96e]/45'
            }">👍 ${voters.length > 0 ? voters.length : 'ŞUKU'}</button>
            <span class="text-[10px] text-zinc-500 font-mono">${date}</span>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });
  });
}

/* ==========================================================================
   CLUB CHAT & NOTIFICATIONS DRAWERS
   ========================================================================== */

let chatOpen = false;
let chatFirstLoad = true;
let notifOpen = false;
let lastUnreadCount = 0;

function _scrollBoxToBottom(box, force = true) {
  if (!box) return;
  const nearBottom = (box.scrollHeight - box.scrollTop - box.clientHeight) < 140;
  if (!force && !nearBottom) return;
  const snap = () => {
    try { box.scrollTop = box.scrollHeight; } catch (e) {}
  };
  snap();
  requestAnimationFrame(() => {
    snap();
    setTimeout(snap, 70);
  });
}

function toggleChat() {
  if (!chatOpen && notifOpen) toggleNotif();
  chatOpen = !chatOpen;
  const sidebar = document.getElementById('chat-sidebar');
  if (chatOpen) {
    sidebar.classList.remove('translate-x-full');
    document.getElementById('chat-notif')?.classList.add('hidden');
    _scrollBoxToBottom(document.getElementById('chat-messages'), true);
    if (window.innerWidth >= 768) {
      setTimeout(() => document.getElementById('chat-input')?.focus(), 180);
    }
  } else {
    sidebar.classList.add('translate-x-full');
  }
}

function toggleNotif() {
  if (!notifOpen && chatOpen) toggleChat();
  notifOpen = !notifOpen;
  const sidebar = document.getElementById('notif-sidebar');
  if (notifOpen) {
    sidebar.classList.remove('translate-x-full');
    markAllNotifsRead();
  } else {
    sidebar.classList.add('translate-x-full');
  }
}

function _getChatDbPath() {
  return _activeChatRoom === 'vip' ? 'yeralti_vip_sohbet' : 'yeralti_sohbet';
}

window.switchChatRoom = function(room) {
  const user = getCurrentUser();
  if (room === 'vip') {
    const vip = getVipStatus(_liveUserData, user);
    if (!vip.isVip) {
      showToast('💎 VIP SALONU YALNIZCA KADAVRA VIP ÜYELERİNE AÇIKTIR!', true);
      if (chatOpen) toggleChat();
      openVipModal();
      return;
    }
  }
  _activeChatRoom = room === 'vip' ? 'vip' : 'general';
  const genBtn = document.getElementById('chat-room-general');
  const vipBtn = document.getElementById('chat-room-vip');
  if (genBtn && vipBtn) {
    genBtn.className = _activeChatRoom === 'general'
      ? 'py-1.5 rounded font-mono text-[11px] font-bold bg-white/[0.08] border border-[#c8a96e]/45 text-white'
      : 'py-1.5 rounded font-mono text-[11px] font-bold bg-white/[0.03] border border-white/10 text-zinc-400 hover:text-white';
    vipBtn.className = _activeChatRoom === 'vip'
      ? 'py-1.5 rounded font-mono text-[11px] font-bold bg-white/[0.08] border border-[#c8a96e]/45 text-white shadow-[0_0_16px_rgba(200,169,110,0.19)]'
      : 'py-1.5 rounded font-mono text-[11px] font-bold bg-white/[0.03] border border-white/10 text-[#e2caa0]/80 hover:text-white';
  }
  chatFirstLoad = true;
  listenChat();
};

function sendChatMessage() {
  const input = document.getElementById('chat-input');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;

  // Kulüp sohbetinden de /test kodlarını çalıştır (sohbete spam atmadan!)
  const lowText = text.toLowerCase();
  if (lowText === '/test' || lowText === 'test:' || lowText.startsWith('/test ') || lowText.startsWith('test:')) {
    const code = lowText.replace(/^\/test\s*|^test:/, '').trim();
    input.value = '';
    if (chatOpen) toggleChat();
    testEntrance(code);
    return;
  }

  const user = getCurrentUser() || 'Anonim';
  const d = _liveUserData || {};
  const vipState = getVipStatus(d, user);
  const isVip = !!vipState.isVip;
  const vipPrefix = isVip ? String(d.vipPrefix || '💎') : '';
  const vipColor = isVip ? String(d.vipColor || 'text-[#e2caa0]') : '';
  const vipCustomTag = isVip ? String(d.vipCustomTag || '') : '';
  const aktifTema = (d.marketAktif && d.marketAktif.themes) ? d.marketAktif.themes : null;
  const nameAura = (d.marketAktif && d.marketAktif.nameEffects) ? d.marketAktif.nameEffects : null;
  const userBadge = (d.marketAktif && d.marketAktif.badges) ? d.marketAktif.badges : null;
  const chatBubble = (d.marketAktif && d.marketAktif.chatBubbles) ? d.marketAktif.chatBubbles : null;
  let themeId = null, themeColor = null, themePrefix = null;
  if (aktifTema) {
    const tData = findMarketItemById('themes', aktifTema);
    if (tData) {
      themeId = aktifTema;
      themeColor = tData.chatColor || null;
      themePrefix = tData.chatPrefix || null;
    }
  }

  input.value = '';
  const payload = {
    user: String(user),
    text: String(text),
    timestamp: Date.now(),
    isVip,
    vipPrefix,
    vipColor,
    themeId,
    themeColor,
    themePrefix,
    nameAura,
    userBadge,
    chatBubble,
    vipCustomTag
  };

  database.ref(_getChatDbPath()).push(payload).then(() => {
    _scrollBoxToBottom(document.getElementById('chat-messages'), true);
    progressTask('t2');
    incrementUserStat('chatCount', 1);
    if (typeof resolveChatStickerToken === 'function' && resolveChatStickerToken(text)) {
      if (typeof unlockSecretAchievement === 'function') unlockSecretAchievement('sec_chat_sticker');
    }
    if (/\|\|[^|\n]+?\|\|/.test(text) && typeof unlockSecretAchievement === 'function') {
      unlockSecretAchievement('sec_spoiler_ninja');
    }
    if (typeof notifyChatMentions === 'function') {
      notifyChatMentions(text, user, _activeChatRoom === 'vip' ? 'VIP Salonu' : 'Kulüp Sohbeti');
    }
  }).catch(err => {
    console.error('Chat send error:', err);
    showToast('Mesaj gönderilemedi. Bağlantıyı kontrol et.', true);
  });
}

function likeChatMessage(msgKey) {
  const myUser = getCurrentUser();
  if (!myUser) return;
  const safeMe = myUser.replace(/[.#$\[\]]/g, '_');
  database.ref(`${_getChatDbPath()}/${msgKey}/likes/${safeMe}`).once('value').then(snap => {
    if (snap.exists()) snap.ref.remove();
    else snap.ref.set(true);
  });
}

function deleteChatMessage(msgKey) {
  if (confirm('Mesajı kayıttan sil?')) database.ref(`${_getChatDbPath()}/${msgKey}`).remove();
}

function listenChat() {
  document.getElementById('chat-btn')?.classList.remove('hidden');
  const currentUser = getCurrentUser();
  const isAdm = isAdminUser(currentUser);

  if (_activeChatRef) _activeChatRef.off('value');
  _activeChatRef = database.ref(_getChatDbPath()).limitToLast(60);

  _activeChatRef.on('value', snap => {
    const box = document.getElementById('chat-messages');
    const listEl = document.getElementById('chat-messages-list') || box;
    if (!box || !listEl) return;

    const wasNearBottom = (box.scrollHeight - box.scrollTop - box.clientHeight) < 160;
    const msgs = [];
    if (snap.exists()) {
      snap.forEach(c => {
        const v = c.val();
        if (v && typeof v === 'object') msgs.push({ ...v, _key: c.key });
      });
    }
    msgs.sort((a, b) => (Number(a.timestamp) || 0) - (Number(b.timestamp) || 0));

    if (!msgs.length) {
      listEl.innerHTML = `<p class="text-center font-mono text-xs text-zinc-500 py-8">${_activeChatRoom === 'vip' ? '💎 VIP Salonu sessiz. İlk fısıltıyı sen bırak.' : 'Terminal sessiz. İlk mesajı sen gönder.'}</p>`;
      chatFirstLoad = false;
      return;
    }

    const parts = [];
    msgs.forEach(msg => {
      try {
        const msgUser = String(msg.user || 'Anonim');
        const isMe = msgUser === currentUser;
        const msgIsAdmin = isAdminUser(msgUser);
        const canDelete = isMe || isAdm;
        const ts = Number(msg.timestamp) || Date.now();
        const date = new Date(ts).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
        const likers = (msg.likes && typeof msg.likes === 'object') ? Object.keys(msg.likes) : [];
        const likeCount = likers.length;

        let prefix = String(msg.vipPrefix || msg.themePrefix || '');
        if (prefix.includes('🔪')) prefix = `<span style="display:inline-block;animation:butcherChop 0.7s infinite ease-in-out;margin-right:3px;">🔪</span>`;
        else if (prefix.includes('💍')) prefix = `<span style="display:inline-block;animation:ringPulse 1.5s infinite;margin-right:3px;">💍</span>`;
        else if (prefix) prefix = escapeHtml(prefix) + ' ';

        const auraCls = getNameAuraClass(msg.nameAura);
        const badgeHtml = renderUserBadgeHtml(msg.userBadge, msg.vipCustomTag || '');
        const bubbleCls = getChatBubbleClass(msg.chatBubble);
        let authorHtml = '';
        if (msgIsAdmin) {
          authorHtml = `<span class="inline-flex items-center gap-1.5 flex-wrap"><button onclick="openProfilePage('${escapeAttr(msgUser)}')" class="font-display text-base tracking-wider text-rose-400 hover:underline ${auraCls}">👑 ${escapeHtml(msgUser)}</button>${badgeHtml}</span>`;
        } else if (msg.themeColor) {
          authorHtml = `<span class="inline-flex items-center gap-1.5 flex-wrap"><button onclick="openProfilePage('${escapeAttr(msgUser)}')" class="font-display text-base tracking-wider hover:underline ${auraCls}" style="color:${escapeAttr(msg.themeColor)};">${prefix}${escapeHtml(msgUser)}</button>${badgeHtml}</span>`;
        } else if (msg.isVip) {
          authorHtml = `<span class="inline-flex items-center gap-1.5 flex-wrap"><button onclick="openProfilePage('${escapeAttr(msgUser)}')" class="font-display text-base tracking-wider text-[#e2caa0] hover:underline ${auraCls}">${prefix}${escapeHtml(msgUser)}</button>${badgeHtml}</span>`;
        } else {
          authorHtml = `<span class="inline-flex items-center gap-1.5 flex-wrap"><button onclick="openProfilePage('${escapeAttr(msgUser)}')" class="font-display text-base tracking-wider text-zinc-200 hover:text-[#e2caa0] hover:underline ${auraCls}">${escapeHtml(msgUser)}</button>${badgeHtml}</span>`;
        }

        const baseBg = bubbleCls
          ? bubbleCls
          : (isMe ? 'bg-zinc-900/35 border-white/15' : 'bg-white/[0.03] border-white/10');
        const stickerId = (typeof resolveChatStickerToken === 'function') ? resolveChatStickerToken(msg.text || '') : null;
        const msgBodyHtml = stickerId && typeof renderChatStickerHtml === 'function'
          ? renderChatStickerHtml(stickerId)
          : `<p class="text-sm text-zinc-100 break-words leading-snug">${typeof formatChatTextWithMentions === 'function' ? formatChatTextWithMentions(msg.text || '') : formatSpoilerText(msg.text || '')}</p>`;
        parts.push(`
          <div class="shrink-0 p-3 rounded-lg border group max-w-[88%] ${baseBg} ${isMe ? 'self-end' : 'self-start'}">
            <div class="flex items-center justify-between gap-3 mb-1">
              ${authorHtml}
              <div class="flex items-center gap-2 shrink-0">
                <span class="text-[10px] font-mono text-zinc-400">${date}</span>
                ${canDelete ? `<button onclick="deleteChatMessage('${escapeAttr(msg._key)}')" class="text-zinc-500 hover:text-red-500 text-xs font-mono">✕</button>` : ''}
              </div>
            </div>
            ${msgBodyHtml}
            <div class="mt-2 flex items-center justify-end gap-2">
              <button onclick="likeChatMessage('${escapeAttr(msg._key)}')" class="text-[10px] font-mono px-2 py-0.5 rounded border border-white/15 hover:border-[#c8a96e]/45 transition-colors ${likeCount > 0 ? 'text-[#e2caa0]' : 'text-zinc-400 opacity-0 group-hover:opacity-100'}">ŞUKU ${likeCount > 0 ? `[${likeCount}]` : ''}</button>
            </div>
          </div>
        `);
      } catch (e) {
        console.warn('Chat message render skip:', e);
      }
    });

    listEl.innerHTML = parts.join('');
    if (chatOpen) {
      _scrollBoxToBottom(box, chatFirstLoad || wasNearBottom);
    } else if (!chatFirstLoad && msgs.length > 0) {
      document.getElementById('chat-notif')?.classList.remove('hidden');
    }
    chatFirstLoad = false;
  }, err => {
    console.error('Chat listener error:', err);
    const listEl = document.getElementById('chat-messages-list');
    if (listEl) listEl.innerHTML = '<p class="text-center font-mono text-xs text-red-400 py-8">Sohbet akışına bağlanılamadı.</p>';
  });
}

let _notifInitialLoaded = false;
const _knownNotifKeys = new Set();

function listenNotifications() {
  document.getElementById('notif-btn')?.classList.remove('hidden');
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);

  database.ref(`kullanicilar/${safeNick}/notifications`).limitToLast(30).on('value', snap => {
    const box = document.getElementById('notif-messages');
    const badge = document.getElementById('notif-badge');
    if (!box || !badge) return;

    box.innerHTML = '';
    if (!snap.exists()) {
      box.innerHTML = '<p class="text-xs text-zinc-500 font-mono text-center py-8">Henüz yeni rapor yok.</p>';
      badge.classList.add('hidden');
      _notifInitialLoaded = true;
      return;
    }

    let unread = 0;
    const notifs = [];
    snap.forEach(c => {
      const n = c.val();
      notifs.push({ ...n, _key: c.key });
      if (!n.read) unread++;
    });
    notifs.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

    if (!_notifInitialLoaded) {
      notifs.forEach(n => _knownNotifKeys.add(n._key));
      _notifInitialLoaded = true;
    } else {
      const freshUnread = [];
      notifs.forEach(n => {
        if (!_knownNotifKeys.has(n._key)) {
          _knownNotifKeys.add(n._key);
          if (!n.read) freshUnread.push(n);
        }
      });
      if (freshUnread.length > 0 && typeof onLiveNotificationArrived === 'function') {
        freshUnread.slice(0, 2).forEach(n => onLiveNotificationArrived(n));
      } else if (unread > lastUnreadCount) {
        playSfx('notif');
      }
    }

    if (unread > 0) {
      badge.textContent = unread;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
    lastUnreadCount = unread;

    notifs.forEach(n => {
      const time = new Date(n.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
      box.innerHTML += `
        <div class="p-3.5 rounded-lg border flex gap-3 items-start ${n.read ? 'bg-white/[0.02] border-white/10' : 'bg-amber-500/10 border-amber-500/40'}">
          <span class="text-xl shrink-0">${n.icon || '🔔'}</span>
          <div class="flex-1 min-w-0">
            <p class="text-xs text-zinc-200 leading-relaxed">${n.message}</p>
            <p class="text-[10px] font-mono text-zinc-500 mt-1.5">${time}</p>
          </div>
        </div>
      `;
    });
  });
}

function markAllNotifsRead() {
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);
  database.ref(`kullanicilar/${safeNick}/notifications`).once('value').then(snap => {
    if (!snap.exists()) return;
    const updates = {};
    snap.forEach(c => { updates[c.key + '/read'] = true; });
    database.ref(`kullanicilar/${safeNick}/notifications`).update(updates);
  });
}

/* ==========================================================================
   SETTINGS, FACTION MODAL & RANKS GUIDE
   ========================================================================== */

function switchSettingsTab(tab) {
  ['kimlik', 'gorunum', 'ses', 'hesap'].forEach(k => {
    const pane = document.getElementById('settings-pane-' + k);
    const btn = document.getElementById('settings-tab-' + k);
    if (pane) pane.classList.toggle('hidden', k !== tab);
    if (btn) btn.classList.toggle('active', k === tab);
  });
}

function updateSettingsLivePreview() {
  const user = getCurrentUser() || 'ÜYE';
  const ppVal = (document.getElementById('pp-input')?.value || '').trim();
  const bgVal = (document.getElementById('bg-input')?.value || '').trim();
  const statusVal = (document.getElementById('status-input')?.value || '').trim();
  const locVal = (document.getElementById('loc-input')?.value || '').trim() || 'Yeraltı';
  const shapeVal = document.getElementById('avatar-shape-input')?.value || 'rounded';

  const ppImg = document.getElementById('settings-preview-pp');
  const bgBox = document.getElementById('settings-preview-bg');
  const nameEl = document.getElementById('settings-preview-name');
  const subEl = document.getElementById('settings-preview-sub');

  if (ppImg) {
    ppImg.src = ppVal || getAvatar(user);
    ppImg.onerror = () => { ppImg.src = getAvatar(user); };
    ppImg.className = `w-14 h-14 object-cover border-2 border-[#0e0a1a] bg-zinc-900 shadow-xl shrink-0 ${
      shapeVal === 'circle' ? 'rounded-full' : shapeVal === 'square' ? 'rounded-none' : 'rounded-xl'
    }`;
  }
  if (bgBox) {
    bgBox.style.backgroundImage = bgVal
      ? `linear-gradient(to right, rgba(9,7,16,0.72), rgba(9,7,16,0.45)), url('${bgVal.replace(/'/g, '%27')}')`
      : 'linear-gradient(135deg, rgba(88,28,135,0.45), rgba(159,18,57,0.32), rgba(10,8,17,0.95))';
  }
  if (nameEl) nameEl.textContent = user;
  if (subEl) subEl.textContent = statusVal ? `📍 ${locVal} · “${statusVal}”` : `📍 ${locVal} · Yeraltı Sinema Kulübü`;
}

function openSettings() {
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);
  switchSettingsTab('kimlik');
  database.ref('kullanicilar/' + safeNick).once('value').then(snap => {
    const d = snap.val() || {};
    document.getElementById('pp-input').value = d.pp || '';
    document.getElementById('bg-input').value = d.bg || '';
    document.getElementById('bio-input').value = d.bio || '';
    document.getElementById('loc-input').value = d.loc || '';
    document.getElementById('status-input').value = d.statusText || '';
    document.getElementById('fav-movies-input').value = d.favMovies || '';
    document.getElementById('music-url-input').value = d.musicUrl || '';
    document.getElementById('music-title-input').value = d.musicTitle || '';
    document.getElementById('accent-color-input').value = d.accentColor || '#e50914';
    document.getElementById('avatar-shape-input').value = d.avatarShape || 'rounded';
    document.getElementById('rank-pref-input').value = d['rütbeTercihi'] || 'auto';

    const vipBox = document.getElementById('vip-settings-container');
    const isVip = getVipStatus(d, user).isVip;
    if (isVip) {
      vipBox.classList.remove('hidden');
      document.getElementById('vip-prefix-input').value = d.vipPrefix || '';
      document.getElementById('vip-color-input').value = d.vipColor || '';
      const tagInp = document.getElementById('vip-custom-tag-input');
      if (tagInp) tagInp.value = d.vipCustomTag || '';
      const dualInp = document.getElementById('vip-dual-layer-input');
      if (dualInp) dualInp.checked = !!d.vipDualLayer;
    } else {
      vipBox.classList.add('hidden');
    }
    updateSettingsLivePreview();
  });
  document.getElementById('admin-btn-container')?.classList.toggle('hidden', !isAdminUser(user));
  if (typeof syncSoundMixerUI === 'function') syncSoundMixerUI();
  openBackdropModal('settings-modal');
}

function closeSettings() { closeBackdropModal('settings-modal'); }

function updateProfileSettings() {
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);
  const updates = {
    pp: document.getElementById('pp-input').value.trim(),
    bg: document.getElementById('bg-input').value.trim(),
    bio: document.getElementById('bio-input').value.trim(),
    loc: document.getElementById('loc-input').value.trim() || 'Yeraltı',
    statusText: document.getElementById('status-input').value.trim(),
    favMovies: document.getElementById('fav-movies-input').value.trim(),
    musicUrl: document.getElementById('music-url-input').value.trim(),
    musicTitle: document.getElementById('music-title-input').value.trim(),
    accentColor: document.getElementById('accent-color-input').value || '#e50914',
    avatarShape: document.getElementById('avatar-shape-input').value || 'rounded',
    'rütbeTercihi': document.getElementById('rank-pref-input').value
  };
  if (!document.getElementById('vip-settings-container').classList.contains('hidden')) {
    updates.vipPrefix = document.getElementById('vip-prefix-input').value.trim();
    updates.vipColor = document.getElementById('vip-color-input').value.trim();
    const tagRaw = (document.getElementById('vip-custom-tag-input')?.value || '').trim().split(/\s+/)[0] || '';
    updates.vipCustomTag = tagRaw.slice(0, 16).toUpperCase();
    updates.vipDualLayer = !!document.getElementById('vip-dual-layer-input')?.checked;
  }
  database.ref('kullanicilar/' + safeNick).update(updates).then(() => {
    showToast('Profil ayarları güncellendi.');
    if (updates.musicUrl) setTimeout(() => evaluateAndUnlockAchievements({ ..._liveUserData, ...updates }, user, false), 300);
    closeSettings();
  });
}

function changePassword() {
  const newPass = document.getElementById('new-pass-input').value.trim();
  if (!newPass || newPass.length < 3) { showToast('Şifre en az 3 karakter olmalı.'); return; }
  const user = getCurrentUser();
  if (!user) return;
  database.ref('kullanicilar/' + toSafeNick(user)).update({ sifre: newPass }).then(() => {
    localStorage.setItem('kadavra_vip_pass', newPass);
    document.getElementById('new-pass-input').value = '';
    showToast('Şifren güncellendi.');
  });
}

function changeFactionRequest() {
  if (!confirm('Yeni bir yola girmek için karman SIFIRLANACAK! Emin misin?')) return;
  const user = getCurrentUser();
  if (!user) return;
  database.ref('kullanicilar/' + toSafeNick(user)).update({ yol: null, karma: 0, infiniteKarma: false }).then(() => {
    closeSettings();
    showToast('Yolun ve karman sıfırlandı.');
  });
}

const FACTION_CARDS = [
  { id: 'sw', title: 'GÜCÜN YOLU', sub: 'Star Wars', color: '#ef4444', img: 'https://images.unsplash.com/photo-1547700055-b61cacebece9?q=80&w=800&auto=format&fit=crop' },
  { id: 'fo', title: 'ÇORAK TOPRAKLAR', sub: 'Fallout', color: '#22c55e', img: 'https://hips.hearstapps.com/hmg-prod/images/fallout-tv-show-the-ghoul-cooper-howard-walton-goggins-prime-video-1-661515aba2822.jpg?crop=0.74xw:1xh;0,0' },
  { id: 'rap', title: 'YERALTI KÜLTÜRÜ', sub: 'Hip-Hop', color: '#eab308', img: 'https://hips.hearstapps.com/hmg-prod/images/biggie_smalls_photo_by_clarence_davis_new_york_daily_news_archive_getty_97348258.jpg' },
  { id: 'lotr', title: 'ORTA DÜNYA', sub: 'Lord of the Rings', color: '#d97706', img: 'https://images.unsplash.com/photo-1535666669445-e8c15cd2e7d9?q=80&w=687&auto=format&fit=crop' },
  { id: 'got', title: 'DEMİR TAHT', sub: 'Game of Thrones', color: '#38bdf8', img: 'https://static0.gamerantimages.com/wordpress/wp-content/uploads/2022/06/game-of-thrones-jon-snow.jpg?w=900&fit=crop' },
  { id: 'mafia', title: 'CASA NOSTRA', sub: 'Mafya', color: '#f97316', img: 'https://plus.unsplash.com/premium_photo-1694781584571-0cdfad3172af?q=80&w=735&auto=format&fit=crop' },
  { id: 'jojo', title: 'TUHAF MACERA', sub: 'JoJo', color: '#a855f7', img: 'https://cdn-images.dzcdn.net/images/cover/36fa1ce70eafb199da323aa101feb4e8/0x1900-000000-80-0-0.jpg' },
  { id: 'lejyon', title: 'ROMA LEJYONU', sub: 'Lejyon', color: '#dc2626', img: 'https://images.unsplash.com/photo-1599839619722-39751411ea63?q=80&w=900&auto=format&fit=crop' },
  { id: 'dune', title: 'ARRAKİS KUMULLARI', sub: 'Dune · 1M: Kwisatz Haderach', color: '#f59e0b', img: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?q=80&w=900&auto=format&fit=crop' },
  { id: 'samurai', title: 'RONİNİN KILICI', sub: 'Samurai · 1M: Musashi', color: '#fb7185', img: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?q=80&w=900&auto=format&fit=crop' },
  { id: 'cosmic', title: 'KOZMİK HİÇLİK', sub: 'Interstellar · 1M: Gargantua', color: '#818cf8', img: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?q=80&w=900&auto=format&fit=crop' },
  { id: 'metalgear', title: 'GÖLGE OPERASYON', sub: 'Metal Gear · 1M: Big Boss', color: '#2dd4bf', img: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=900&auto=format&fit=crop' }
];

function openFactionModal() {
  const grid = document.getElementById('faction-grid');
  if (grid && !grid.innerHTML.trim()) {
    grid.innerHTML = FACTION_CARDS.map(f => `
      <div onclick="chooseFaction('${f.id}')" class="group relative h-44 rounded-lg overflow-hidden border border-white/15 hover:border-white cursor-pointer transition-all hover:-translate-y-1">
        <img src="${f.img}" class="absolute inset-0 w-full h-full object-cover opacity-45 group-hover:opacity-75 group-hover:scale-105 transition-all" />
        <div class="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
        <div class="absolute bottom-3 left-3 right-3 border-l-4 pl-2.5" style="border-color:${f.color};">
          <h3 class="font-display text-2xl text-white tracking-wider leading-none">${f.title}</h3>
          <p class="font-mono text-[10px] text-zinc-300 uppercase mt-0.5">${f.sub}</p>
        </div>
      </div>
    `).join('');
  }
  openBackdropModal('faction-modal');
}

function chooseFaction(yol) {
  const user = getCurrentUser();
  if (!user) return;
  database.ref('kullanicilar/' + toSafeNick(user)).update({ yol }).then(() => {
    closeBackdropModal('faction-modal');
    showToast('Yolunu seçtin lejyoner!', true);
    setTimeout(() => evaluateAndUnlockAchievements({ ..._liveUserData, yol }, user, false), 350);
  });
}

function openRanksModal() {
  const sInp = document.getElementById('ranks-search-input');
  if (sInp) sInp.value = '';
  if (typeof setRanksGuideFilter === 'function') {
    _ranksGuideUserCtx = { data: _liveUserData || {}, nick: getCurrentUser() || '' };
    setRanksGuideFilter('all');
  } else if (typeof renderModernRanksGuide === 'function') {
    renderModernRanksGuide(_liveUserData || {}, getCurrentUser() || '');
  }
  openBackdropModal('ranks-modal');
}

function filterAddCollections() {
  const q = (document.getElementById('add-coll-search')?.value || '').trim().toLowerCase();
  document.querySelectorAll('#existing-collections > button').forEach(btn => {
    btn.style.display = (!q || btn.textContent.toLowerCase().includes(q)) ? '' : 'none';
  });
}

function closeRanksModal() { closeBackdropModal('ranks-modal'); }

/* ==========================================================================
   COLLECTIONS (ADD TO ARCHIVE)
   ========================================================================== */

function openAddToCollectionModal() {
  if (!currentItem) return;
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);
  const listDiv = document.getElementById('existing-collections');
  listDiv.innerHTML = '<p class="text-xs text-zinc-500 font-mono">Taranıyor...</p>';

  database.ref('koleksiyonlar').once('value').then(snap => {
    listDiv.innerHTML = '';
    let has = false;
    if (snap.exists()) {
      snap.forEach(c => {
        const col = c.val();
        if (col.ortaklar && col.ortaklar[safeNick]) {
          has = true;
          listDiv.innerHTML += `
            <button onclick="addToCollection('${escapeAttr(c.key)}')" class="w-full text-left kf-surface hover:border-amber-500/60 px-3.5 py-2.5 text-sm font-display tracking-wider text-white flex justify-between items-center">
              <span>+ ${escapeHtml(col.ad)}</span>
              <span class="font-mono text-[10px] text-zinc-400">${col.filmler ? Object.keys(col.filmler).length : 0} KAYIT</span>
            </button>`;
        }
      });
    }
    if (!has) listDiv.innerHTML = '<p class="text-xs text-zinc-500 font-mono">Kayıtlı arşivin yok. Aşağıdan oluştur.</p>';
  });
  openBackdropModal('add-collection-modal');
}

function closeAddToCollectionModal() { closeBackdropModal('add-collection-modal'); }

function createNewCollectionAndAdd() {
  const name = document.getElementById('new-coll-name').value.trim();
  const partnersStr = document.getElementById('new-coll-partners').value.trim();
  const user = getCurrentUser();
  if (!user || !name) { showToast('Arşiv adı gir.'); return; }
  const safeNick = toSafeNick(user);
  const ortaklar = { [safeNick]: true };

  database.ref(`kullanicilar/${safeNick}/followers`).once('value').then(snap => {
    const followers = snap.exists() ? snap.val() : {};
    const rejected = [], added = [];
    if (partnersStr) {
      partnersStr.split(',').forEach(p => {
        const pClean = toSafeNick(p);
        if (pClean && pClean !== safeNick) {
          if (followers[pClean]) { ortaklar[pClean] = true; added.push(pClean); }
          else rejected.push(pClean);
        }
      });
    }
    if (rejected.length > 0) {
      showToast(`HATA: ${rejected.join(', ')} seni takip etmiyor!`, true);
      return;
    }
    const newRef = database.ref('koleksiyonlar').push();
    newRef.set({ ad: name, olusturan: user, ortaklar, tarih: Date.now(), filmler: {} }).then(() => {
      addToCollection(newRef.key);
      document.getElementById('new-coll-name').value = '';
      document.getElementById('new-coll-partners').value = '';
      added.forEach(p => sendNotification(p, 'like', `<strong>${escapeHtml(user)}</strong> seni '${escapeHtml(name)}' arşivine ekledi.`));
    });
  });
}

function addToCollection(colId) {
  if (!currentItem) return;
  database.ref(`koleksiyonlar/${colId}/filmler/${currentItem.id}`).set({
    id: currentItem.id,
    title: currentItem.title || currentItem.name || 'Gizli Kayıt',
    poster_path: currentItem.poster_path || '',
    media_type: currentItem.media_type || 'movie',
    eklenmeTarihi: Date.now()
  }).then(() => {
    showToast('ARŞİVE EKLENDİ.');
    closeAddToCollectionModal();
  });
}

/* ==========================================================================
   KARMA MARKETİ (KARA BORSA) — WITH LIVE PREVIEWS!
   ========================================================================== */

let currentMarketTab = 'themes';
let marketFilterMode = 'all';
let marketUserData = {};
let marketUserRank = 999;

function setMarketFilter(mode) {
  marketFilterMode = mode || 'all';
  document.querySelectorAll('.mf-filter-btn').forEach(btn => {
    const active = btn.id === 'mf-btn-' + marketFilterMode;
    btn.className = `mf-filter-btn px-2.5 py-1 rounded font-mono text-[10px] transition-colors ${active ? 'bg-white text-black font-bold' : 'text-zinc-400 hover:text-white'}`;
  });
  renderMarketItems(currentMarketTab);
}

function openKarmaMarket(initialTab = 'themes') {
  const user = getCurrentUser();
  if (!user) { showToast('Giriş yap!'); return; }
  const safeNick = toSafeNick(user);
  database.ref('kullanicilar').once('value').then(allSnap => {
    if (allSnap.exists()) {
      const ranked = [];
      allSnap.forEach(c => {
        const u = c.val() || {};
        if (c.key === safeNick) marketUserData = u;
        ranked.push({ key: c.key, score: u.infiniteKarma ? 999999999 : (Number(u.karma) || 0) });
      });
      ranked.sort((a, b) => b.score - a.score);
      const idx = ranked.findIndex(u => u.key === safeNick);
      marketUserRank = idx >= 0 ? idx + 1 : 999;
    } else {
      marketUserData = {};
      marketUserRank = 999;
    }
    const searchInp = document.getElementById('market-search-input');
    if (searchInp) searchInp.value = '';
    marketFilterMode = 'all';
    document.querySelectorAll('.mf-filter-btn').forEach(btn => {
      const active = btn.id === 'mf-btn-all';
      btn.className = `mf-filter-btn px-2.5 py-1 rounded font-mono text-[10px] transition-colors ${active ? 'bg-white text-black font-bold' : 'text-zinc-400 hover:text-white'}`;
    });
    document.getElementById('market-karma-display').textContent = formatKarma(marketUserData.karma, marketUserData.infiniteKarma);
    switchMarketTab(initialTab || 'themes');
    openBackdropModal('karma-market-modal');
  });
}

function closeKarmaMarket() { closeBackdropModal('karma-market-modal'); }

function switchMarketTab(tab) {
  currentMarketTab = tab;
  document.querySelectorAll('.market-tab').forEach(b => {
    const active = b.id === 'market-tab-' + tab;
    const isTop3Btn = b.id === 'market-tab-top3';
    b.className = `market-tab kf-market-pill${isTop3Btn ? ' is-baron' : ''}${active ? ' active' : ''}`;
  });
  renderMarketItems(tab);
}

function _marketTierMeta(item, isMilestoneExcl, isFactionExcl) {
  if (isMilestoneExcl) return { label: 'KUPA MİRASI', cls: 'text-[#e2caa0]' };
  if (isFactionExcl) return { label: '1M ZİRVE MİRASI', cls: 'text-amber-300' };
  const p = Number(item.price) || 0;
  if (p >= 150000) return { label: 'EFSANEVİ ARŞİV', cls: 'text-amber-300' };
  if (p >= 50000) return { label: 'ELİT KOLEKSİYON', cls: 'text-[#e2caa0]' };
  if (p >= 15000) return { label: 'NADİR PARÇA', cls: 'text-[#e2caa0]' };
  return { label: 'KLASİK SERİ', cls: 'text-zinc-400' };
}

function renderMarketItems(tab) {
  const content = document.getElementById('market-content');
  if (!content) return;
  const countEl = document.getElementById('market-item-count');
  const searchQuery = (document.getElementById('market-search-input')?.value || '').trim().toLowerCase();
  const matchesSearch = (item) => {
    if (!searchQuery) return true;
    return (item.name || '').toLowerCase().includes(searchQuery)
      || (item.desc || '').toLowerCase().includes(searchQuery)
      || (item.tag || '').toLowerCase().includes(searchQuery);
  };

  /* --- DEDICATED TOP 3 BARONLAR PRESTIGE CATEGORY (EXACT RANK + MIN KARMA FLOOR) --- */
  if (tab === 'top3') {
    const items = (karmaMarketItems.top3 || []).filter(item => {
      if (!matchesSearch(item)) return false;
      if (marketFilterMode === 'owned') return isTop3Unlocked(item, marketUserRank, marketUserData);
      return true;
    });
    if (countEl) countEl.textContent = `${items.length} PRESTİJ PARÇASI`;
    const activeMap = marketUserData.marketAktif || {};
    const rankStr = marketUserRank < 999 ? `#${marketUserRank}` : '—';
    const myKarma = Number(marketUserData.karma) || 0;
    const myMinForRank = TOP3_MIN_KARMA[marketUserRank] || 100000;
    const isBaron = marketUserRank >= 1 && marketUserRank <= 3 && (!!marketUserData.infiniteKarma || myKarma >= myMinForRank);

    const tiers = [
      {
        rank: 1,
        minKarma: TOP3_MIN_KARMA[1],
        badge: '👑 #1 BARON · MİN. 100.000 ⚡',
        title: 'The One-Eyed King',
        sub: 'Yalnızca 1. sıradaki ve en az 100.000 Karmalı barona açılır · Satın alınamaz',
        accent: '#fbbf24',
        borderCls: 'border-amber-400/35 bg-gradient-to-r from-amber-950/35 via-[#130e10] to-transparent'
      },
      {
        rank: 2,
        minKarma: TOP3_MIN_KARMA[2],
        badge: '🥈 #2 BARON · MİN. 50.000 ⚡',
        title: 'The Honorable One',
        sub: 'Yalnızca 2. sıradaki ve en az 50.000 Karmalı barona açılır · 1. sıra kullanamaz',
        accent: '#c084fc',
        borderCls: 'border-[#c8a96e]/45 bg-gradient-to-r from-zinc-900/35 via-[#110c1b] to-transparent'
      },
      {
        rank: 3,
        minKarma: TOP3_MIN_KARMA[3],
        badge: '🥉 #3 BARON · MİN. 25.000 ⚡',
        title: 'Prince of Darkness',
        sub: 'Yalnızca 3. sıradaki ve en az 25.000 Karmalı barona açılır · 1. ve 2. sıra kullanamaz',
        accent: '#fb7185',
        borderCls: 'border-rose-500/35 bg-gradient-to-r from-rose-950/35 via-[#150b12] to-transparent'
      }
    ];

    const slotLabelMap = { themes: 'MEGA TEMA', frames: 'ÇERÇEVE', entrances: 'GİRİŞ ŞOVU' };

    const buildTop3Card = (item) => {
      const slot = item.slot;
      const unlocked = isTop3Unlocked(item, marketUserRank, marketUserData);
      const isActive = activeMap[slot] === item.id;

      let previewHtml = '';
      if (slot === 'themes') {
        const themeImg = typeof window.getThemeArtUrl === 'function' ? window.getThemeArtUrl(item.id) : '';
        previewHtml = `
          <div class="kf-boutique-stage h-36 p-4 flex flex-col justify-between relative overflow-hidden" style="background:${item.previewGradient};">
            ${themeImg ? `<img src="${themeImg}" alt="" loading="lazy" class="absolute inset-0 w-full h-full object-cover opacity-55 transition-transform duration-500 group-hover:scale-105" />` : ''}
            <div class="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/45 to-[#09090b]/35 pointer-events-none"></div>
            <div class="relative z-10 flex items-center justify-between gap-2">
              <span class="font-mono text-[9px] tracking-[0.2em] px-2.5 py-0.5 rounded-full bg-black/75 backdrop-blur" style="color:${item.accentHex};border:1px solid ${item.accentHex}66;">${item.tag}</span>
              <span class="w-2.5 h-2.5 rounded-full" style="background:${item.accentHex};box-shadow:0 0 12px ${item.accentHex};"></span>
            </div>
            <div class="relative z-10 flex items-center justify-between gap-2">
              <div class="font-mono text-xs font-bold tracking-wider truncate" style="color:${item.chatColor};">BARON</div>
              <button type="button" onclick="previewThemeTemporarily('${item.id}')" class="inline-flex items-center gap-1 font-mono text-[10px] px-2.5 py-1 rounded-full bg-black/80 hover:bg-white hover:text-black text-white border border-white/25 backdrop-blur transition-colors shrink-0 cursor-pointer"><i data-lucide="play" class="w-3 h-3 fill-current"></i><span>ÖNİZLE</span></button>
            </div>
          </div>`;
      } else if (slot === 'frames') {
        previewHtml = `
          <div class="kf-boutique-stage h-36 bg-[#07060d] flex items-center justify-center">
            <div class="relative w-20 h-20 rounded-xl bg-zinc-900 flex items-center justify-center" style="border:${item.borderStyle};box-shadow:${item.shadowStyle};transform:scale(0.82);">
              <i data-lucide="user" class="w-9 h-9 text-zinc-600"></i>
              <div class="absolute inset-0 pointer-events-none" style="overflow:visible;">${item.renderOverlay ? item.renderOverlay() : ''}</div>
            </div>
          </div>`;
      } else {
        const entImg = typeof window.getEntranceArtUrl === 'function' ? window.getEntranceArtUrl(item.id) : '';
        previewHtml = `
          <div class="kf-boutique-stage h-36 bg-[#07060b] relative overflow-hidden flex flex-col items-center justify-center gap-2.5">
            ${entImg ? `<img src="${entImg}" alt="" loading="lazy" class="absolute inset-0 w-full h-full object-cover opacity-48" />` : ''}
            <div class="absolute inset-x-0 top-0 h-3 bg-black/90 border-b border-white/10 z-10"></div>
            <div class="absolute inset-x-0 bottom-0 h-3 bg-black/90 border-t border-white/10 z-10"></div>
            <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/70 z-0"></div>
            <button type="button" onclick="previewEntranceShow('${item.id}')" class="relative z-20 inline-flex items-center gap-1.5 font-mono text-[10px] tracking-widest px-4 py-1.5 rounded-full bg-black/80 hover:bg-white hover:text-black text-white border border-white/30 backdrop-blur transition-colors cursor-pointer"><i data-lucide="play" class="w-3 h-3 fill-current"></i><span>JENERİĞİ İZLE</span></button>
          </div>`;
      }

      const actionBtn = unlocked
        ? (isActive
            ? `<button onclick="unequipMarketItem('top3', '${slot}')" class="kf-btn kf-btn-outline-accent w-full py-2.5 text-base rounded-xl">AKTİF · SÖK</button>`
            : `<button onclick="activateMarketItem('top3', '${item.id}', '${slot}')" class="kf-btn w-full py-2.5 text-base rounded-xl bg-gradient-to-r from-amber-300 to-amber-500 text-black hover:brightness-110">🏆 KUŞAN (BARON)</button>`)
        : `<button disabled class="kf-btn kf-btn-ghost w-full py-2.5 text-[10px] font-mono tracking-wider rounded-xl !border-amber-500/25 !text-amber-300/75">🔒 ${escapeHtml(item.exclusiveRankLabel)} · SATIN ALINAMAZ</button>`;

      const statusBadge = isActive
        ? '<span class="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-500 text-black tracking-wider">AKTİF</span>'
        : `<span class="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-wider ${unlocked ? 'bg-amber-400 text-black' : 'bg-white/[0.06] border border-amber-400/35 text-amber-300'}">${unlocked ? '🏆 AÇIK' : slotLabelMap[slot]}</span>`;

      return `
        <div class="kf-boutique-card is-baron ${isActive ? 'is-equipped' : ''}">
          ${previewHtml}
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="font-mono text-[9px] tracking-[0.22em] uppercase font-bold" style="color:${item.accentHex || item.displayColor || '#fbbf24'};">BARON ÖZEL · ${slotLabelMap[slot]}</span>
            ${statusBadge}
          </div>
          <h3 class="font-display text-2xl text-white tracking-wider leading-tight mb-1">${escapeHtml(item.name)}</h3>
          <p class="text-xs text-zinc-400 leading-relaxed mb-4 flex-1">${escapeHtml(item.desc)}</p>
          <div class="pt-3 border-t border-white/[0.07]">${actionBtn}</div>
        </div>`;
    };

    let topHtml = `
      <div class="rounded-2xl p-5 md:p-6 mb-7 border border-amber-400/35 bg-gradient-to-r from-amber-950/35 via-[#130d16] to-rose-950/25 flex flex-wrap items-center justify-between gap-4 shadow-[0_20px_50px_-24px_rgba(245,158,11,0.35)]">
        <div class="max-w-2xl">
          <p class="font-mono text-[10px] tracking-[0.34em] text-amber-300 uppercase mb-1">BARONLAR KÜRSÜSÜ · ZİRVE AYRICALIKLARI</p>
          <h3 class="font-editorial italic text-3xl md:text-4xl text-white leading-none">İlk 3 Barona Özel Koleksiyon</h3>
          <p class="text-xs text-zinc-400 mt-2 leading-relaxed">Karma ile satın alınamaz. Liderlik kürsüsünde ilk 3 sıraya çıkanlar temayı, çerçeveyi ve giriş şovunu anında kuşanır; herkes önizleyebilir.</p>
        </div>
        <div class="bg-black/65 border border-amber-400/40 rounded-xl px-5 py-3 text-center shrink-0">
          <p class="font-mono text-[9px] text-zinc-400 tracking-[0.26em] uppercase">SENİN SIRAN</p>
          <p class="font-display text-4xl ${isBaron ? 'text-amber-300' : 'text-zinc-200'} leading-none mt-0.5">${rankStr}</p>
          <p class="font-mono text-[9px] ${isBaron ? 'text-emerald-400' : 'text-zinc-500'} mt-1">${isBaron ? 'BARON YETKİSİ AKTİF' : (marketUserRank <= 3 ? `BARAJ: ${myMinForRank.toLocaleString('tr-TR')} ⚡` : 'İLK 3 + BARAJ GEREKLİ')}</p>
        </div>
      </div>`;

    tiers.forEach(tier => {
      const tierItems = items.filter(i => i.exclusiveTopRank === tier.rank);
      if (!tierItems.length) return;
      const tierHasKarma = !!marketUserData.infiniteKarma || myKarma >= tier.minKarma;
      const tierUnlocked = marketUserRank === tier.rank && tierHasKarma;
      const lockText = marketUserRank === tier.rank && !tierHasKarma
        ? `🔒 BARAJ: ${tier.minKarma.toLocaleString('tr-TR')} ⚡`
        : `🔒 SADECE #${tier.rank} SIRA`;
      topHtml += `
        <div class="mb-8 pb-7 border-b border-white/[0.08] last:border-b-0 last:mb-0 last:pb-0">
          <div class="flex flex-wrap items-center justify-between gap-3 mb-4 px-4 py-3 rounded-xl border ${tier.borderCls}">
            <div>
              <span class="font-mono text-[9px] font-bold tracking-[0.24em] uppercase" style="color:${tier.accent};">${tier.badge}</span>
              <h4 class="font-editorial italic text-2xl md:text-3xl text-white leading-tight mt-0.5">${tier.title}</h4>
              <p class="text-[11px] text-zinc-400 mt-0.5">${tier.sub}</p>
            </div>
            <span class="font-mono text-[10px] font-bold px-3 py-1 rounded-full ${tierUnlocked ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-300' : 'bg-black/60 border border-white/10 text-zinc-400'}">${tierUnlocked ? '✓ ERİŞİM AÇIK' : lockText}</span>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">${tierItems.map(buildTop3Card).join('')}</div>
        </div>`;
    });

    content.innerHTML = items.length ? topHtml : '<p class="text-center font-mono text-xs text-zinc-500 py-12">Bu filtreye uyan Top 3 ürünü yok.</p>';
    if (window.gsap) {
      gsap.from(content.querySelectorAll('.kf-boutique-card'), {
        y: 14, opacity: 0, duration: 0.3, stagger: 0.03, ease: 'power2.out', clearProps: 'transform,opacity'
      });
    }
    return;
  }

  const purchases = (marketUserData.marketSatinAlimlar || {})[tab] || {};
  const activeItem = (marketUserData.marketAktif || {})[tab] || null;
  const demoUserNick = escapeHtml((getCurrentUser() || 'LEJYONER').toUpperCase());

  const filterItem = (item) => {
    if (!matchesSearch(item)) return false;
    const isFactionExcl = !!item.exclusiveFaction;
    const isMilestoneExcl = !!item.milestoneReq;
    const isExclusive = isFactionExcl || isMilestoneExcl;
    const owned = isFactionExcl
      ? isCapstoneUnlocked(item, marketUserData)
      : isMilestoneExcl
        ? isMilestoneCosmeticUnlocked(item, marketUserData)
        : !!purchases[item.id];
    const canAfford = !isExclusive && (marketUserData.infiniteKarma || (marketUserData.karma || 0) >= item.price);
    if (marketFilterMode === 'owned') return owned;
    if (marketFilterMode === 'affordable') return !owned && canAfford;
    return true;
  };

  const items = (karmaMarketItems[tab] || []).filter(filterItem);
  if (countEl) countEl.textContent = `${items.length} PARÇA`;
  const standardItems = items.filter(i => !i.exclusiveFaction && !i.milestoneReq);
  const milestoneItems = items.filter(i => !!i.milestoneReq);
  const capstoneItems = items.filter(i => !!i.exclusiveFaction);

  const buildCard = (item) => {
    const isFactionExcl = !!item.exclusiveFaction;
    const isMilestoneExcl = !!item.milestoneReq;
    const isExclusive = isFactionExcl || isMilestoneExcl;
    const capstoneOpen = isFactionExcl && isCapstoneUnlocked(item, marketUserData);
    const milestoneOpen = isMilestoneExcl && isMilestoneCosmeticUnlocked(item, marketUserData);
    const owned = isFactionExcl ? capstoneOpen : isMilestoneExcl ? milestoneOpen : !!purchases[item.id];
    const isActive = activeItem === item.id;
    const canAfford = !isExclusive && (marketUserData.infiniteKarma || (marketUserData.karma || 0) >= item.price);
    const tier = _marketTierMeta(item, isMilestoneExcl, isFactionExcl);

    let previewHtml = '';
    if (tab === 'themes') {
      const themeImg = typeof window.getThemeArtUrl === 'function' ? window.getThemeArtUrl(item.id) : '';
      previewHtml = `
        <div class="kf-boutique-stage h-36 p-4 flex flex-col justify-between relative overflow-hidden" style="background:${item.previewGradient};">
          ${themeImg ? `<img src="${themeImg}" alt="" loading="lazy" class="absolute inset-0 w-full h-full object-cover opacity-58 transition-transform duration-500" />` : ''}
          <div class="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/45 to-[#09090b]/35 pointer-events-none"></div>
          <div class="relative z-10 flex items-center justify-between gap-2">
            <span class="font-mono text-[9px] tracking-[0.2em] px-2.5 py-0.5 rounded-full bg-black/75 backdrop-blur" style="color:${item.accentHex};border:1px solid ${item.accentHex}55;">${item.tag}</span>
            <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${item.accentHex};box-shadow:0 0 12px ${item.accentHex};"></span>
          </div>
          <div class="relative z-10 flex items-center justify-between gap-2">
            <div class="font-mono text-xs font-bold tracking-wider truncate" style="color:${item.chatColor};">${demoUserNick}</div>
            <button type="button" onclick="previewThemeTemporarily('${item.id}')" class="inline-flex items-center gap-1 font-mono text-[10px] px-2.5 py-1 rounded-full bg-black/80 hover:bg-white hover:text-black text-white border border-white/25 backdrop-blur transition-colors shrink-0 cursor-pointer"><i data-lucide="play" class="w-3 h-3 fill-current"></i><span>ÖNİZLE</span></button>
          </div>
        </div>`;
    } else if (tab === 'frames') {
      previewHtml = `
        <div class="kf-boutique-stage h-36 bg-[#07060d] flex items-center justify-center">
          <div class="relative w-20 h-20 rounded-xl bg-zinc-900 flex items-center justify-center" style="border:${item.borderStyle};box-shadow:${item.shadowStyle};transform:scale(0.82);">
            <i data-lucide="user" class="w-9 h-9 text-zinc-600"></i>
            <div class="absolute inset-0 pointer-events-none" style="overflow:visible;">${item.renderOverlay ? item.renderOverlay() : ''}</div>
          </div>
        </div>`;
    } else if (tab === 'nameEffects') {
      previewHtml = `
        <div class="kf-boutique-stage h-32 bg-[#06050c] px-4 flex flex-col items-center justify-center gap-1.5">
          <span class="font-mono text-[9px] text-zinc-500 tracking-[0.28em] uppercase">CANLI İSİM AURASI</span>
          <span class="font-display text-4xl tracking-[0.12em] leading-none ${item.cssClass}">${demoUserNick}</span>
        </div>`;
    } else if (tab === 'clickFx') {
      previewHtml = `
        <div onclick="triggerClickVfxAt(event.clientX, event.clientY, '${item.id}')" class="kf-boutique-stage h-32 bg-[#07060e] hover:border-[#c8a96e]/45 flex flex-col items-center justify-center gap-2.5 cursor-pointer select-none transition-colors">
          <span class="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/15 flex items-center justify-center" style="color:${item.accentHex || '#d4b06a'};box-shadow:0 0 22px -6px ${item.accentHex || '#d4b06a'};"><i data-lucide="sparkles" class="w-5 h-5"></i></span>
          <span class="font-mono text-[10px] tracking-widest px-3.5 py-1 rounded-full bg-white/10 text-white border border-white/15">DOKUN &amp; TEST ET</span>
        </div>`;
    } else if (tab === 'badges') {
      previewHtml = `
        <div class="kf-boutique-stage h-32 bg-[#07050e] px-4 flex flex-col items-center justify-center gap-2.5">
          <span class="font-mono text-[9px] text-zinc-500 tracking-[0.26em] uppercase">PROFİL & SOHBET MÜHRÜ</span>
          <div class="flex items-center gap-2">
            <span class="font-display text-2xl text-white tracking-wider">${demoUserNick}</span>
            ${renderUserBadgeHtml(item.id)}
          </div>
        </div>`;
    } else if (tab === 'chatBubbles') {
      previewHtml = `
        <div class="kf-boutique-stage h-32 bg-[#06040b] p-3.5 flex items-center justify-center">
          <div class="w-full p-2.5 rounded-xl ${item.cssClass}">
            <div class="flex items-center justify-between text-[10px] font-mono mb-0.5">
              <span class="font-bold text-white">${demoUserNick}</span>
              <span class="text-zinc-400">23:59</span>
            </div>
            <p class="text-[11px] text-zinc-100 truncate">Gece seansına hazır mıyız tayfa?</p>
          </div>
        </div>`;
    } else {
      const entImg = typeof window.getEntranceArtUrl === 'function' ? window.getEntranceArtUrl(item.id) : '';
      previewHtml = `
        <div class="kf-boutique-stage h-36 bg-[#07060b] relative overflow-hidden flex flex-col items-center justify-center gap-2">
          ${entImg ? `<img src="${entImg}" alt="" loading="lazy" class="absolute inset-0 w-full h-full object-cover opacity-50" />` : ''}
          <div class="absolute inset-x-0 top-0 h-3 bg-black/90 border-b border-white/10 z-10"></div>
          <div class="absolute inset-x-0 bottom-0 h-3 bg-black/90 border-t border-white/10 z-10"></div>
          <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/70 z-0"></div>
          <span class="relative z-20 w-24 h-[1px]" style="background:linear-gradient(90deg,transparent,${item.displayColor || '#d4b06a'},transparent);"></span>
          <button type="button" onclick="previewEntranceShow('${item.id}')" class="relative z-20 inline-flex items-center gap-1.5 font-mono text-[10px] tracking-widest px-4 py-1.5 rounded-full bg-black/80 hover:bg-white hover:text-black text-white border border-white/30 backdrop-blur transition-colors cursor-pointer"><i data-lucide="play" class="w-3 h-3 fill-current"></i><span>JENERİĞİ İZLE</span></button>
        </div>`;
    }

    let actionBtn = '';
    if (isMilestoneExcl) {
      if (milestoneOpen) {
        actionBtn = isActive
          ? `<button onclick="unequipMarketItem('${tab}')" class="kf-btn kf-btn-outline-accent w-full py-2.5 text-base rounded-xl">AKTİF · SÖK</button>`
          : `<button onclick="activateMarketItem('${tab}', '${item.id}')" class="kf-btn w-full py-2.5 text-base rounded-xl bg-white text-black hover:bg-white/15">🏆 KUŞAN (KUPA ÖDÜLÜ)</button>`;
      } else {
        actionBtn = `<button disabled class="kf-btn kf-btn-ghost w-full py-2.5 text-[10px] font-mono tracking-wider rounded-xl !border-white/15 !text-[#e2caa0]/80">🔒 ${escapeHtml(item.exclusiveMilestoneLabel)} · SATIN ALINAMAZ</button>`;
      }
    } else if (isFactionExcl) {
      if (capstoneOpen) {
        actionBtn = isActive
          ? `<button onclick="unequipMarketItem('${tab}')" class="kf-btn kf-btn-outline-accent w-full py-2.5 text-base rounded-xl">AKTİF · SÖK</button>`
          : `<button onclick="activateMarketItem('${tab}', '${item.id}')" class="kf-btn w-full py-2.5 text-base rounded-xl bg-amber-400 text-black hover:bg-amber-300">👑 KUŞAN (AÇIK)</button>`;
      } else {
        actionBtn = `<button disabled class="kf-btn kf-btn-ghost w-full py-2.5 text-[10px] font-mono tracking-wider rounded-xl !border-amber-500/30 !text-amber-300/80">🔒 ${escapeHtml(item.exclusiveRankLabel)} · SATIN ALINAMAZ</button>`;
      }
    } else if (owned) {
      actionBtn = `
        <div class="flex gap-2">
          ${isActive
            ? `<button onclick="unequipMarketItem('${tab}')" class="kf-btn kf-btn-outline-accent flex-1 py-2.5 text-base rounded-xl">AKTİF · SÖK</button>`
            : `<button onclick="activateMarketItem('${tab}', '${item.id}')" class="kf-btn flex-1 py-2.5 text-base rounded-xl bg-[#c8a96e] text-black font-bold hover:brightness-110">KUŞAN</button>`}
          <button type="button" onclick="openGiftCosmeticModal('', '${tab}', '${item.id}')" title="Bu ürünü arkadaşına hediye et" class="kf-btn kf-btn-ghost px-3 py-2.5 text-sm rounded-xl !border-white/15 hover:!border-[#c8a96e]/45"><i data-lucide="gift" class="w-4 h-4 text-[#d4b06a]"></i></button>
        </div>`;
    } else {
      actionBtn = `
        <div class="flex gap-2">
          <button ${canAfford ? `onclick="buyMarketItem('${tab}', '${item.id}', ${item.price})"` : 'disabled'} class="kf-btn kf-boutique-price-btn flex-1 py-2.5 text-lg rounded-xl"><i data-lucide="zap" class="w-4 h-4"></i><span>${item.price.toLocaleString('tr-TR')}</span></button>
          <button type="button" onclick="openGiftCosmeticModal('', '${tab}', '${item.id}')" title="Bu ürünü arkadaşına hediye et" class="kf-btn kf-btn-ghost px-3 py-2.5 text-sm rounded-xl !border-white/15 hover:!border-[#c8a96e]/45"><i data-lucide="gift" class="w-4 h-4 text-[#d4b06a]"></i></button>
        </div>`;
    }

    let statusPill = '';
    if (isActive) {
      statusPill = '<span class="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-500 text-black tracking-wider">AKTİF</span>';
    } else if (isMilestoneExcl) {
      statusPill = `<span class="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-wider ${milestoneOpen ? 'bg-[#d4b06a] text-black' : 'bg-zinc-900/60 border border-white/15 text-[#e2caa0]'}">${milestoneOpen ? '🏆 AÇIK' : escapeHtml(item.exclusiveMilestoneLabel)}</span>`;
    } else if (isFactionExcl) {
      statusPill = `<span class="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-wider ${capstoneOpen ? 'bg-amber-400 text-black' : 'bg-amber-950/60 border border-amber-500/40 text-amber-300'}">${capstoneOpen ? '👑 AÇIK' : escapeHtml(item.exclusiveRankLabel)}</span>`;
    } else if (owned) {
      statusPill = '<span class="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-white/[0.08] border border-[#c8a96e]/45 text-zinc-200 tracking-wider">SAHİPSİN</span>';
    }

    const cardExtraCls = isActive
      ? 'is-equipped'
      : isMilestoneExcl ? 'is-milestone' : isFactionExcl ? 'is-baron' : '';

    return `
      <div class="kf-boutique-card ${cardExtraCls}">
        ${previewHtml}
        <div class="flex items-center justify-between gap-2 mb-1">
          <span class="font-mono text-[9px] tracking-[0.22em] uppercase font-bold ${tier.cls}">${tier.label}</span>
          ${statusPill}
        </div>
        <h3 class="font-display text-2xl text-white tracking-wider leading-tight mb-1">${escapeHtml(item.name)}</h3>
        <p class="text-xs text-zinc-400 leading-relaxed mb-4 flex-1">${escapeHtml(item.desc)}</p>
        <div class="pt-3 border-t border-white/[0.07]">${actionBtn}</div>
      </div>
    `;
  };

  let html = standardItems.length
    ? `<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">${standardItems.map(buildCard).join('')}</div>`
    : ((!capstoneItems.length && !milestoneItems.length) ? '<p class="text-center font-mono text-xs text-zinc-500 py-12 rounded-2xl border border-dashed border-white/10 bg-black/25">Bu arama veya filtreyle eşleşen parça bulunamadı.</p>' : '');

  if (milestoneItems.length) {
    html += `
      <div class="mt-9 pt-7 border-t border-white/15">
        <div class="mb-5">
          <p class="font-mono text-[10px] tracking-[0.3em] text-[#e2caa0] uppercase mb-0.5">KUPA VİTRİNİ EŞİK ÖDÜLLERİ · SATIN ALINAMAZ</p>
          <h3 class="font-editorial italic text-3xl text-white leading-none">Başarım Mirası Koleksiyonu</h3>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">${milestoneItems.map(buildCard).join('')}</div>
      </div>
    `;
  }

  if (capstoneItems.length) {
    html += `
      <div class="mt-9 pt-7 border-t border-amber-500/25">
        <div class="mb-5">
          <p class="font-mono text-[10px] tracking-[0.3em] text-amber-300 uppercase mb-0.5">1.000.000 KARMA · FRAKSİYON ZİRVE EŞYALARI</p>
          <h3 class="font-editorial italic text-3xl text-white leading-none">Yol Zirvesi Efsaneleri</h3>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">${capstoneItems.map(buildCard).join('')}</div>
      </div>
    `;
  }

  content.innerHTML = html;
  if (window.gsap) {
    gsap.from(content.querySelectorAll('.kf-boutique-card'), {
      y: 14, opacity: 0, duration: 0.3, stagger: 0.025, ease: 'power2.out', clearProps: 'transform,opacity'
    });
  }
}

let _themePreviewTimer = null;
function previewThemeTemporarily(themeId) {
  applyBodyTheme(themeId, true);
  showToast('TEMA ÖNİZLENİYOR (7 SN)...', true);
  if (_themePreviewTimer) clearTimeout(_themePreviewTimer);
  _themePreviewTimer = setTimeout(() => {
    const myTheme = localStorage.getItem('kadavra_my_theme');
    applyBodyTheme(myTheme || null, true);
  }, 7000);
}

function previewEntranceShow(entranceId) {
  playEntranceShow(entranceId, getCurrentUser() || 'LEJYONER');
}

function buyMarketItem(tab, itemId, price) {
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);
  const item = (karmaMarketItems[tab] || []).find(i => i.id === itemId);
  if (!item) return;
  if (!marketUserData.infiniteKarma && (marketUserData.karma || 0) < price) { showToast('Yetersiz karma.'); return; }
  if (!confirm(`${item.name} satın alınsın mı? (${price.toLocaleString('tr-TR')} Karma)`)) return;

  const updates = { [`marketSatinAlimlar/${tab}/${itemId}`]: true };
  if (!marketUserData.infiniteKarma) {
    const newKarma = Math.max(0, (marketUserData.karma || 0) - price);
    updates.karma = newKarma;
    marketUserData.karma = newKarma;
    document.getElementById('market-karma-display').textContent = newKarma.toLocaleString('tr-TR');
    logKarmaEvent('market', -price, `Market: ${item.name}`);
  }
  database.ref('kullanicilar/' + safeNick).update(updates).then(() => {
    if (!marketUserData.marketSatinAlimlar) marketUserData.marketSatinAlimlar = {};
    if (!marketUserData.marketSatinAlimlar[tab]) marketUserData.marketSatinAlimlar[tab] = {};
    marketUserData.marketSatinAlimlar[tab][itemId] = true;
    playSfx('chest_open');
    spawnConfettiBurst(window.innerWidth / 2, window.innerHeight / 2, ['#c084fc', '#facc15', '#ffffff', '#38bdf8'], 75);
    showToast('SATIN ALINDI VE KUŞANILDI!');
    activateMarketItem(tab, itemId);
  });
}

function activateMarketItem(tab, itemId, overrideSlot = null) {
  const user = getCurrentUser();
  if (!user) return;
  const targetSlot = overrideSlot || tab;
  const item = findMarketItemById(targetSlot, itemId);
  if (item && item.exclusiveFaction && !isCapstoneUnlocked(item, marketUserData)) {
    showToast(`KİLİTLİ: ${item.exclusiveRankLabel} (1M Karma gerekli!)`, true);
    return;
  }
  if (item && item.exclusiveTopRank && !isTop3Unlocked(item, marketUserRank, marketUserData)) {
    const reqK = (TOP3_MIN_KARMA[item.exclusiveTopRank] || 25000).toLocaleString('tr-TR');
    showToast(`KİLİTLİ: Sadece #${item.exclusiveTopRank} sıra ve en az ${reqK} ⚡ Karma gerekli!`, true);
    return;
  }
  if (item && item.milestoneReq && !isMilestoneCosmeticUnlocked(item, marketUserData)) {
    showToast(`KİLİTLİ: ${item.exclusiveMilestoneLabel} (Kupa Vitrini'nde ${item.milestoneReq} başarım aç!)`, true);
    return;
  }
  const safeNick = toSafeNick(user);
  const updates = { [`marketAktif/${targetSlot}`]: itemId };
  database.ref('kullanicilar/' + safeNick).update(updates).then(() => {
    if (!marketUserData.marketAktif) marketUserData.marketAktif = {};
    marketUserData.marketAktif[targetSlot] = itemId;
    if (targetSlot === 'themes') applyBodyTheme(itemId);
    if (targetSlot === 'clickFx') setActiveClickVfx(itemId);
    evaluateAndUnlockAchievements(marketUserData, user, false);
    showToast('KUŞANILDI.');
    renderMarketItems(currentMarketTab);
  });
}

function unequipMarketItem(tab, overrideSlot = null) {
  const user = getCurrentUser();
  if (!user) return;
  const targetSlot = overrideSlot || tab;
  const safeNick = toSafeNick(user);
  database.ref('kullanicilar/' + safeNick).update({ [`marketAktif/${targetSlot}`]: null }).then(() => {
    if (marketUserData.marketAktif) marketUserData.marketAktif[targetSlot] = null;
    if (targetSlot === 'themes') applyBodyTheme(null);
    if (targetSlot === 'clickFx') setActiveClickVfx(null);
    showToast('SÖKÜLDÜ.');
    renderMarketItems(currentMarketTab);
  });
}

/* ==========================================================================
   YERALTI ZULASI (KASA / VAULT)
   ========================================================================== */

let kasaInterval = null;
let activeKasaMode = 'normal';
let _kasaDemoTimers = [];

function _clearKasaDemoTimers() {
  _kasaDemoTimers.forEach(t => clearTimeout(t));
  _kasaDemoTimers = [];
}

function openKasaModal(mode = 'normal') {
  _clearKasaDemoTimers();
  activeKasaMode = mode;
  document.getElementById('kasa-anim-container')?.classList.add('hidden');
  document.getElementById('kasa-default-box')?.classList.remove('hidden');
  document.getElementById('kasa-win-banner')?.classList.add('hidden');
  openBackdropModal('kasa-modal');
  checkKasaStatus();
}

function closeKasaModal() {
  _clearKasaDemoTimers();
  closeBackdropModal('kasa-modal');
  clearInterval(kasaInterval);
  activeKasaMode = 'normal';
  const winBanner = document.getElementById('kasa-win-banner');
  if (winBanner) winBanner.classList.add('hidden');
  document.getElementById('kasa-anim-container')?.classList.add('hidden');
  document.getElementById('kasa-default-box')?.classList.remove('hidden');
}

function checkKasaStatus() {
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);
  const btn = document.getElementById('kasa-ac-btn');
  const timerText = document.getElementById('kasa-timer-text');
  const titleEl = document.getElementById('kasa-modal-title');

  if (activeKasaMode === 'streak') {
    titleEl.textContent = '7. GÜN ÖZEL ZULASI';
    titleEl.className = 'font-display text-4xl text-amber-400 tracking-widest mb-1';
    btn.disabled = false;
    btn.textContent = 'ÖZEL ZULAYI PATLAT';
    timerText.classList.add('hidden');
    clearInterval(kasaInterval);
    return;
  }

  titleEl.textContent = 'YERALTI ZULASI';
  titleEl.className = 'font-display text-4xl text-emerald-400 tracking-widest mb-1';

  database.ref(`kullanicilar/${safeNick}/lastKasaTime`).once('value').then(snap => {
    const lastTime = snap.exists() ? snap.val() : 0;
    const cooldown = 12 * 60 * 60 * 1000;

    if (Date.now() - lastTime >= cooldown) {
      btn.disabled = false;
      btn.textContent = 'ZULAYI PATLAT';
      timerText.classList.add('hidden');
      clearInterval(kasaInterval);
    } else {
      btn.disabled = true;
      btn.textContent = 'ZULA SOĞUMADA';
      timerText.classList.remove('hidden');
      clearInterval(kasaInterval);
      const tick = () => {
        const rem = cooldown - (Date.now() - lastTime);
        if (rem <= 0) { checkKasaStatus(); return; }
        const h = Math.floor(rem / 3600000);
        const m = Math.floor((rem % 3600000) / 60000);
        const s = Math.floor((rem % 60000) / 1000);
        timerText.textContent = `SONRAKİ ZULA: ${h}S ${m}D ${s}SN`;
      };
      tick();
      kasaInterval = setInterval(tick, 1000);
    }
  });
}

function kasaAc() {
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);
  const btn = document.getElementById('kasa-ac-btn');
  btn.disabled = true;
  btn.textContent = 'KİLİT KIRILIYOR...';

  const rewards = [
    { amount: 50000, chance: 0.5, name: 'KADAVRA HAZİNESİ', icon: '👑', hex: '#facc15', color: 'text-amber-400', bg: 'bg-gradient-to-b from-amber-900/50 to-black border-amber-400 shadow-[0_0_24px_rgba(250,204,21,0.45)]' },
    { amount: 10000, chance: 1.5, name: 'Baronun Zulası', icon: '💎', hex: '#ef4444', color: 'text-red-400', bg: 'bg-gradient-to-b from-red-900/50 to-black border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.4)]' },
    { amount: 5000, chance: 8, name: 'Büyük Vurgun', icon: '💰', hex: '#c084fc', color: 'text-[#e2caa0]', bg: 'bg-gradient-to-b from-zinc-900/45 to-black border-white/15' },
    { amount: 1000, chance: 15, name: 'Sıcak Para', icon: '💵', hex: '#38bdf8', color: 'text-sky-400', bg: 'bg-gradient-to-b from-sky-900/40 to-black border-sky-500' },
    { amount: 500, chance: 30, name: 'Harçlık', icon: '🪙', hex: '#4ade80', color: 'text-emerald-400', bg: 'bg-gradient-to-b from-emerald-900/40 to-black border-emerald-500' },
    { amount: 250, chance: 45, name: 'Bozukluk', icon: '🪙', hex: '#a1a1aa', color: 'text-zinc-300', bg: 'bg-gradient-to-b from-zinc-800/60 to-black border-zinc-600' }
  ];

  const rand = Math.random() * 100;
  let acc = 0, won = rewards[rewards.length - 1];
  for (const r of rewards) { acc += r.chance; if (rand <= acc) { won = r; break; } }

  const defBox = document.getElementById('kasa-default-box');
  const container = document.getElementById('kasa-anim-container');
  const track = document.getElementById('kasa-track');
  const wheel = document.getElementById('kasa-lock-wheel');
  const lid = document.getElementById('kasa-lid-group');
  const glow = document.getElementById('kasa-inner-glow');
  const flash = document.getElementById('kasa-flash');
  const chestSvg = document.getElementById('kasa-icon');
  const winBanner = document.getElementById('kasa-win-banner');
  if (winBanner) winBanner.classList.add('hidden');

  // ACT 1: Hydraulic Lock Spin + Escalating Chest Shake + Lid Blast Open!
  playSfx('vault', 0.75);
  if (window.gsap && wheel && lid && chestSvg) {
    const tl = gsap.timeline();
    tl.to(wheel, { rotation: 540, duration: 0.75, ease: 'power2.in' }, 0)
      .to(chestSvg, { x: -4, duration: 0.05, repeat: 11, yoyo: true, ease: 'none' }, 0.2)
      .to(glow, { attr: { opacity: 0.95 }, scale: 1.4, transformOrigin: 'center', duration: 0.4 }, 0.6)
      .to(lid, { y: -22, rotation: -14, duration: 0.3, ease: 'back.out(2)' }, 0.82)
      .to(flash, { opacity: 0.85, duration: 0.1 }, 0.85)
      .to(flash, { opacity: 0, duration: 0.35 }, 0.95);
  }

  const startRoller = () => {
    // Reset chest transform cleanly for after-roller reveal
    if (window.gsap && wheel && lid && chestSvg && glow) {
      gsap.set([wheel, lid, chestSvg, glow], { clearProps: 'all' });
    }
    defBox.classList.add('hidden');
    container.classList.remove('hidden');
    btn.textContent = 'ŞANS ÇARKI DÖNÜYOR...';

    track.style.transition = 'none';
    track.style.transform = 'translateX(0px)';
    track.innerHTML = '';

    const totalItems = 62, winIdx = 52;
    for (let i = 0; i < totalItems; i++) {
      const r = i === winIdx ? won : rewards[Math.floor(Math.random() * rewards.length)];
      const el = document.createElement('div');
      el.className = `w-24 h-24 flex-shrink-0 flex flex-col items-center justify-center border-2 rounded-lg mx-1.5 ${r.bg}`;
      el.innerHTML = `<span class="text-3xl">${r.icon}</span><span class="text-xs font-mono font-extrabold ${r.color} mt-1">${r.amount.toLocaleString('tr-TR')}</span>`;
      track.appendChild(el);
    }

    // Realistic progressively decelerating roulette tick sound!
    const tickTimes = [100, 190, 290, 400, 520, 660, 820, 1000, 1210, 1460, 1750, 2090, 2490, 2960, 3520, 4180, 4880];
    tickTimes.forEach(ms => setTimeout(() => playSfx('tick', 0.55), ms));

    void track.offsetWidth;
    const itemPitch = 108; // 96px + 12px margin
    const finalX = -((winIdx * itemPitch) + 54 - (container.offsetWidth / 2) + (Math.floor(Math.random() * 44) - 22));
    track.style.transition = 'transform 5.2s cubic-bezier(0.12, 0.88, 0.14, 1)';
    track.style.transform = `translateX(${finalX}px)`;

    // ACT 3: Grand Rarity Reveal + Rolling Counter + Confetti Explosion!
    setTimeout(() => {
      playSfx('chest_open');
      const winEl = track.children[winIdx];
      if (winEl) winEl.classList.add('ring-2', 'ring-white', 'scale-110', 'transition-transform');

      const rect = container.getBoundingClientRect();
      spawnConfettiBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, [won.hex, '#ffffff', '#facc15', '#4ade80'], won.amount >= 5000 ? 110 : 70);

      setTimeout(() => {
        container.classList.add('hidden');
        defBox.classList.remove('hidden');
        if (winBanner) {
          document.getElementById('kasa-win-icon').textContent = won.icon;
          document.getElementById('kasa-win-title').textContent = won.name;
          const amtEl = document.getElementById('kasa-win-amount');
          winBanner.classList.remove('hidden');
          if (window.gsap) {
            const counter = { val: 0 };
            gsap.fromTo(winBanner, { scale: 0.65, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(1.7)' });
            gsap.to(counter, {
              val: won.amount, duration: 0.9, ease: 'power2.out',
              onUpdate: () => { amtEl.textContent = `+${Math.round(counter.val).toLocaleString('tr-TR')} KARMA`; }
            });
          } else {
            amtEl.textContent = `+${won.amount.toLocaleString('tr-TR')} KARMA`;
          }
        }

        database.ref(`kullanicilar/${safeNick}`).once('value').then(snap => {
          if (!snap.exists()) return;
          const u = snap.val();
          const finalAmount = Math.round(won.amount * getKarmaMultiplier(u, user));
          const updates = {};
          if (!u.infiniteKarma) updates.karma = (u.karma || 0) + finalAmount;
          if (activeKasaMode === 'streak') {
            updates['dailyData/hasStreakKasa'] = false;
            logKarmaEvent('kasa', finalAmount, `7. Gün Zula: ${won.name}`);
          } else {
            updates.lastKasaTime = Date.now();
            logKarmaEvent('kasa', finalAmount, `Yeraltı Zulası: ${won.name}`);
          }
          database.ref(`kullanicilar/${safeNick}`).update(updates).then(() => {
            incrementUserStat('kasaOpens', 1);
            incrementUserStat('kasaMaxWin', 0, won.amount);
            const vipTxt = finalAmount > won.amount ? ' (💎 VIP +%20)' : '';
            showToast(`ZULADAN +${finalAmount.toLocaleString('tr-TR')} KARMA KAZANDIN!${vipTxt}`, true);
            setTimeout(() => {
              if (winBanner) winBanner.classList.add('hidden');
              if (activeKasaMode === 'streak') { closeKasaModal(); openDailyModal(); }
              else checkKasaStatus();
            }, 2200);
          });
        });
      }, 900);
    }, 5300);
  };

  setTimeout(startRoller, 1080);
}

/* ==========================================================================
   DAILY RACON & 7-DAY STREAK
   ========================================================================== */

const dailyTaskPool = [
  { id: 't1', desc: 'Bir üyenin duvarına racon kes.', karma: 15 },
  { id: 't2', desc: 'Kulüp sohbetine 3 mesaj gönder.', karma: 15 },
  { id: 't3', desc: 'Herhangi bir film/diziye not bırak.', karma: 20 },
  { id: 't4', desc: 'Tayfa akışından 3 kişiyi şukula.', karma: 10 },
  { id: 't5', desc: 'Zar atarak rastgele bir film aç.', karma: 10 },
  { id: 't6', desc: 'Hedef listene yeni bir yapım ekle.', karma: 10 }
];

async function checkDailyStatus() {
  const user = getCurrentUser();
  if (!user) return null;
  const safeNick = toSafeNick(user);
  try {
    const snap = await database.ref(`kullanicilar/${safeNick}`).once('value');
    const userData = snap.exists() ? snap.val() : {};
    const dailyData = userData.dailyData || { streak: 0, lastLoginDate: '', tasks: [], loginBonusClaimed: false };

    const today = new Date();
    const todayStr = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    const yest = new Date(); yest.setDate(yest.getDate() - 1);
    const yestStr = `${yest.getFullYear()}-${yest.getMonth() + 1}-${yest.getDate()}`;

    const isNewDay = dailyData.lastLoginDate !== todayStr;
    const needsTasks = !dailyData.tasks || dailyData.tasks.length === 0;

    if (isNewDay) {
      if (dailyData.lastLoginDate === yestStr) {
        dailyData.streak = (dailyData.streak || 0) + 1;
        if (dailyData.streak > 7) dailyData.streak = 1;
        dailyData.totalStreak = (dailyData.totalStreak || Math.max(1, (dailyData.streak || 1) - 1)) + 1;
      } else {
        dailyData.streak = 1;
        dailyData.totalStreak = 1;
      }
      dailyData.lastLoginDate = todayStr;
      dailyData.loginBonusClaimed = false;
      const prevMax = Number((userData.stats || {}).maxStreak) || 0;
      const nextMax = Math.max(prevMax, dailyData.totalStreak || dailyData.streak || 1);
      await database.ref(`kullanicilar/${safeNick}/stats/maxStreak`).set(nextMax);
    } else if (!dailyData.totalStreak && dailyData.streak) {
      dailyData.totalStreak = dailyData.streak;
      const prevMax = Number((userData.stats || {}).maxStreak) || 0;
      if (dailyData.totalStreak > prevMax) {
        await database.ref(`kullanicilar/${safeNick}/stats/maxStreak`).set(dailyData.totalStreak);
      }
    }

    if (isNewDay || needsTasks) {
      const shuffled = [...dailyTaskPool].sort(() => 0.5 - Math.random());
      dailyData.tasks = shuffled.slice(0, 3).map(t => ({ ...t, done: false, progress: 0 }));
      await database.ref(`kullanicilar/${safeNick}/dailyData`).set(dailyData);
    }
    return dailyData;
  } catch (e) {
    return null;
  }
}

async function openDailyModal() {
  openBackdropModal('daily-modal');
  const tasksBox = document.getElementById('daily-tasks-container');
  tasksBox.innerHTML = '<p class="text-center text-zinc-400 font-mono text-xs py-4">Senkronize ediliyor...</p>';

  const daily = await checkDailyStatus();
  if (!daily) { tasksBox.innerHTML = '<p class="text-center text-red-400 font-mono text-xs">Sunucuya ulaşılamadı.</p>'; return; }

  const streakBox = document.getElementById('streak-days-container');
  streakBox.innerHTML = '';
  for (let i = 1; i <= 7; i++) {
    const isPast = i < daily.streak;
    const isToday = i === daily.streak;
    const rewardLabel = i === 7 ? 'ZULA' : `+${i * 50}`;
    const label = i === 7 ? '🎁' : `G${i}`;
    if (isPast || (isToday && daily.loginBonusClaimed)) {
      streakBox.innerHTML += `
        <div class="daily-day-card h-14 rounded-lg flex flex-col items-center justify-center bg-gradient-to-b from-sky-500/25 to-sky-900/35 border border-sky-400/60 text-sky-300 relative overflow-hidden">
          <span class="font-mono text-xs font-extrabold">${label}</span>
          <span class="font-mono text-[9px] text-emerald-300 font-bold">✓ ALINDI</span>
        </div>`;
    } else if (isToday && !daily.loginBonusClaimed) {
      streakBox.innerHTML += `
        <button onclick="claimDailyBonus(event, ${daily.streak})" class="daily-day-card h-14 rounded-lg flex flex-col items-center justify-center bg-gradient-to-b from-amber-300 to-amber-500 text-black border-2 border-yellow-200 hover:scale-105 transition-transform shadow-[0_0_22px_rgba(251,191,36,0.75)] cursor-pointer relative overflow-hidden">
          <span class="font-mono text-xs font-black leading-none">${label}</span>
          <span class="font-mono text-[9px] font-extrabold mt-0.5">${rewardLabel}</span>
        </button>`;
    } else {
      streakBox.innerHTML += `
        <div class="daily-day-card h-14 rounded-lg flex flex-col items-center justify-center bg-white/[0.03] text-zinc-500 border border-white/10">
          <span class="font-mono text-xs font-bold">${label}</span>
          <span class="font-mono text-[9px] text-zinc-600">${rewardLabel}</span>
        </div>`;
    }
  }

  if (window.gsap) {
    gsap.from(streakBox.querySelectorAll('.daily-day-card'), {
      y: 16, scale: 0.85, opacity: 0, duration: 0.35, stagger: 0.045, ease: 'back.out(1.6)', clearProps: 'transform,opacity'
    });
  }

  document.getElementById('streak-kasa-btn')?.remove();
  document.getElementById('daily-demo-replay-btn')?.remove();
  if (daily.hasStreakKasa) {
    const btn = document.createElement('button');
    btn.id = 'streak-kasa-btn';
    btn.className = 'kf-btn w-full mt-4 py-2.5 text-lg bg-amber-400 text-black hover:bg-amber-300';
    btn.textContent = '🎁 7. GÜN ÖZEL ZULASINI PATLAT';
    btn.onclick = () => { closeDailyModal(); openKasaModal('streak'); };
    document.getElementById('streak-card').appendChild(btn);
  }

  tasksBox.innerHTML = '';
  (daily.tasks || []).forEach(t => {
    const target = (t.id === 't2' || t.id === 't4') ? 3 : 1;
    const cur = t.progress || 0;
    const pct = Math.min(100, Math.round((cur / target) * 100));
    tasksBox.innerHTML += `
      <div class="kf-surface p-3.5">
        <div class="flex items-center justify-between gap-3 mb-2">
          <span class="text-sm text-zinc-200">${escapeHtml(t.desc)} <span class="text-amber-400 font-mono text-xs ml-1">+${t.karma}</span></span>
          <span class="font-mono text-[10px] px-2 py-0.5 rounded ${t.done ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-zinc-400'}">${t.done ? 'TAMAM' : `${cur}/${target}`}</span>
        </div>
        <div class="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
          <div class="h-full ${t.done ? 'bg-emerald-500' : 'bg-sky-500'} transition-all" style="width:${pct}%;"></div>
        </div>
      </div>
    `;
  });
}

function closeDailyModal() { closeBackdropModal('daily-modal'); }

function claimDailyBonus(event, currentStreak) {
  const btn = event.currentTarget;
  const user = getCurrentUser();
  if (!user || btn.disabled) return;
  btn.disabled = true;
  const rect = btn.getBoundingClientRect();
  const safeNick = toSafeNick(user);
  const reward = currentStreak * 50;

  database.ref(`kullanicilar/${safeNick}`).once('value').then(snap => {
    const u = snap.val() || {};
    const finalReward = Math.round(reward * getKarmaMultiplier(u, user));
    const updates = { 'dailyData/loginBonusClaimed': true };
    if (!u.infiniteKarma) updates.karma = (u.karma || 0) + finalReward;
    if (currentStreak === 7) updates['dailyData/hasStreakKasa'] = true;

    database.ref(`kullanicilar/${safeNick}`).update(updates).then(() => {
      logKarmaEvent('admin', finalReward, `${currentStreak}. Gün Giriş Bonusu`);
      playSfx(currentStreak === 7 ? 'chest_open' : 'coin');
      spawnConfettiBurst(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
        currentStreak === 7 ? ['#facc15', '#38bdf8', '#ffffff', '#c084fc'] : ['#facc15', '#4ade80', '#ffffff'],
        currentStreak === 7 ? 95 : 55
      );
      if (window.gsap) {
        gsap.fromTo(btn, { scale: 1.35 }, { scale: 1, duration: 0.45, ease: 'elastic.out(1.2, 0.5)' });
      }
      btn.innerHTML = '<span class="font-mono text-xs font-black">✓</span><span class="font-mono text-[9px] font-bold">ALINDI</span>';
      showMojaveFloatingKarma(finalReward);
      if (currentStreak === 7) showToast('7 GÜNLÜK SERİ! ÖZEL ZULA KAZANDIN!', true);
      else showToast(`GÜNLÜK RACON ALINDI: +${finalReward} KARMA!`);
      setTimeout(() => openDailyModal(), 950);
    });
  });
}

/* ==========================================================================
   MOJAVE CASINO (ALL 4 GAMES BUG-FIXED & POLISHED)
   ========================================================================== */

let mojaveStreak = 0;
let isRouletteSpinning = false;
let isDiceRolling = false;
let isRusRolling = false;
let pvpListener = null;
let _casinoFeedRef = null;
let _mojaveTimers = [];

function _clearMojaveTimers() {
  _mojaveTimers.forEach(t => { clearTimeout(t); clearInterval(t); });
  _mojaveTimers = [];
  isRouletteSpinning = false;
  isDiceRolling = false;
  isRusRolling = false;
}

function openMojaveCasino() {
  const user = getCurrentUser();
  if (!user) { showToast('Giriş yap!'); return; }
  const safeNick = toSafeNick(user);
  _clearMojaveTimers();
  database.ref('kullanicilar/' + safeNick).once('value').then(snap => {
    const d = snap.exists() ? snap.val() : {};
    document.getElementById('mojave-karma-display').textContent = formatKarma(d.karma, d.infiniteKarma);
    openBackdropModal('mojave-modal');
    switchCasinoGame('rulet');
    listenCasinoLiveFeed();
  });
}

function closeMojaveCasino() {
  closeBackdropModal('mojave-modal');
  _clearMojaveTimers();
  if (_casinoFeedRef) {
    _casinoFeedRef.off('value');
    _casinoFeedRef = null;
  }
  if (pvpListener) {
    database.ref('yeralti_kumarhane/duellolar').off('value', pvpListener);
    pvpListener = null;
  }
}

function setQuickBet(inputId, mode) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const cur = parseInt(input.value, 10) || 0;
  const user = getCurrentUser();
  if (typeof mode === 'number') {
    input.value = mode;
    return;
  }
  if (mode === 'half') { input.value = Math.max(10, Math.floor(cur / 2)); return; }
  if (mode === 'double') { input.value = Math.max(20, cur * 2); return; }
  if (mode === 'max' && user) {
    database.ref(`kullanicilar/${toSafeNick(user)}/karma`).once('value').then(s => {
      input.value = s.val() || 0;
    });
  }
}

function renderQuickBetChips(inputId) {
  return `
    <div class="flex flex-wrap justify-center gap-1.5 mb-4">
      ${[100, 500, 1000, 5000].map(v => `<button type="button" onclick="setQuickBet('${inputId}', ${v})" class="px-2.5 py-1 rounded bg-amber-950/40 hover:bg-amber-600/30 border border-amber-700/40 font-mono text-[11px] text-amber-300 transition-colors">${v >= 1000 ? (v / 1000) + 'K' : v}</button>`).join('')}
      <button type="button" onclick="setQuickBet('${inputId}', 'half')" class="px-2.5 py-1 rounded bg-white/5 hover:bg-white/15 border border-white/15 font-mono text-[11px] text-zinc-300">1/2</button>
      <button type="button" onclick="setQuickBet('${inputId}', 'double')" class="px-2.5 py-1 rounded bg-white/5 hover:bg-white/15 border border-white/15 font-mono text-[11px] text-zinc-300">2X</button>
      <button type="button" onclick="setQuickBet('${inputId}', 'max')" class="px-2.5 py-1 rounded bg-red-900/40 hover:bg-red-700/50 border border-red-600/40 font-mono text-[11px] text-red-300">MAX</button>
    </div>
  `;
}

function switchCasinoGame(game) {
  _clearMojaveTimers();
  document.querySelectorAll('.casino-tab').forEach(b => {
    const active = b.id === 'casino-tab-' + game;
    const isRed = game === 'rus' || game === 'pvp';
    b.className = `casino-tab kf-btn px-3 sm:px-4 py-2 text-sm sm:text-lg border ${
      active
        ? (isRed ? 'bg-red-600/20 border-red-500 text-red-400' : 'bg-amber-600/20 border-amber-500 text-amber-400')
        : 'bg-white/[0.02] border-white/10 text-zinc-400 hover:text-white'
    }`;
  });

  const area = document.getElementById('mojave-game-area');
  area.style.background = '';
  area.style.animation = '';

  if (game === 'rulet') {
    area.innerHTML = `
      <div class="w-full max-w-2xl flex flex-col items-center">
        <div class="w-full relative overflow-hidden border-2 border-amber-600/60 bg-black h-24 rounded-lg flex items-center mb-6 shadow-[inset_0_0_30px_rgba(0,0,0,1)]">
          <div class="absolute left-1/2 top-0 bottom-0 w-0.5 bg-white z-20 -translate-x-1/2 shadow-[0_0_12px_#fff]"></div>
          <div id="roulette-track" class="flex" style="transform:translateX(0px);"></div>
        </div>
        <input type="number" id="rulet-bet-amount" placeholder="BAHİS MİKTARI (KARMA)..." class="kf-input text-center text-xl !text-amber-400 mb-3 max-w-md" />
        ${renderQuickBetChips('rulet-bet-amount')}
        <div class="w-full grid grid-cols-3 gap-3">
          <button onclick="playLucky38('red')" class="kf-btn py-4 text-xl bg-red-700 hover:bg-red-600 text-white">KIRMIZI (2X)</button>
          <button onclick="playLucky38('green')" class="kf-btn py-4 text-xl bg-emerald-600 hover:bg-emerald-500 text-white">YEŞİL (14X)</button>
          <button onclick="playLucky38('black')" class="kf-btn py-4 text-xl bg-zinc-800 hover:bg-zinc-700 text-white border border-white/15">SİYAH (2X)</button>
        </div>
      </div>
    `;
    setTimeout(initRouletteTrack, 60);
  } else if (game === 'zar') {
    area.innerHTML = `
      <div class="w-full max-w-xl flex flex-col items-center">
        <div class="w-full bg-black/70 border border-red-900/50 rounded-lg py-5 px-4 mb-5 flex flex-col items-center">
          <div class="flex gap-8 mb-2">
            <div id="dice-1" class="text-[84px] text-white leading-none" style="filter:drop-shadow(0 0 18px rgba(239,68,68,0.65));">⚅</div>
            <div id="dice-2" class="text-[84px] text-white leading-none" style="filter:drop-shadow(0 0 18px rgba(239,68,68,0.65));">⚅</div>
          </div>
          <div id="dice-result-text" class="text-2xl font-display text-red-400 tracking-widest uppercase mt-2">MASAYA ZAR AT!</div>
        </div>
        <input type="number" id="zar-bet-amount" placeholder="BAHİS MİKTARI (KARMA)..." class="kf-input text-center text-lg !text-amber-400 mb-3 max-w-md" />
        ${renderQuickBetChips('zar-bet-amount')}
        <div class="w-full grid grid-cols-3 gap-3">
          <button onclick="playDevilDice('alt')" class="kf-btn kf-btn-ghost py-3.5 text-lg">7 ALT (2X)</button>
          <button onclick="playDevilDice('yedi')" class="kf-btn kf-btn-primary py-3.5 text-xl">TAM 7 (5X)</button>
          <button onclick="playDevilDice('ust')" class="kf-btn kf-btn-ghost py-3.5 text-lg">7 ÜST (2X)</button>
        </div>
      </div>
    `;
  } else if (game === 'rus') {
    const user = getCurrentUser();
    const safeNick = toSafeNick(user);
    database.ref(`kullanicilar/${safeNick}`).once('value').then(snap => {
      const u = snap.val() || {};
      const myKarma = u.karma || 0;
      area.innerHTML = `
        <div class="w-full max-w-lg flex flex-col items-center text-center">
          <div id="rus-gun-icon" class="mb-4 relative w-24 h-24 rounded-full bg-[#121216] border-2 border-[#c93b3b]/80 flex items-center justify-center shadow-[0_0_32px_rgba(201,59,59,0.4)]">
            <div class="absolute inset-2 rounded-full border border-dashed border-white/15"></div>
            <span class="absolute top-2.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#c93b3b] shadow-[0_0_10px_#c93b3b]"></span>
            <span class="absolute bottom-2.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-zinc-800 border border-white/15"></span>
            <span class="absolute top-6 right-3.5 w-2.5 h-2.5 rounded-full bg-zinc-800 border border-white/15"></span>
            <span class="absolute bottom-6 right-3.5 w-2.5 h-2.5 rounded-full bg-zinc-800 border border-white/15"></span>
            <span class="absolute top-6 left-3.5 w-2.5 h-2.5 rounded-full bg-zinc-800 border border-white/15"></span>
            <span class="absolute bottom-6 left-3.5 w-2.5 h-2.5 rounded-full bg-zinc-800 border border-white/15"></span>
            <i data-lucide="crosshair" class="w-7 h-7 text-zinc-200"></i>
          </div>
          <h3 class="text-3xl font-display text-red-500 tracking-widest mb-3">RUS RULETİ</h3>
          <div class="bg-black/70 border border-red-900/50 rounded-lg p-4 mb-5 font-mono text-xs text-zinc-300 leading-relaxed">
            Mevcut tüm servetini (<span class="text-amber-400 font-bold">${u.infiniteKarma ? '∞' : myKarma.toLocaleString('tr-TR')} KARMA</span>) masaya koyarsın.
            Tetiği çekersen <span class="text-emerald-400 font-bold">%75 şansla +%30 kazanırsın</span>;
            <span class="text-red-500 font-bold">%25 şansla her şey sıfırlanır</span>.
          </div>
          <button onclick="playRussianRoulette(${myKarma}, ${!!u.infiniteKarma})" class="kf-btn kf-btn-primary px-8 py-4 text-2xl">TETİĞİ ÇEK</button>
        </div>
      `;
    });
  } else if (game === 'pvp') {
    renderPvPLobby();
  }
}

function createRouletteItem(type) {
  const div = document.createElement('div');
  div.style.cssText = 'width:84px;min-width:84px;flex-shrink:0;';
  div.className = `h-24 flex justify-center items-center font-display text-3xl border-r border-black/50 ${
    type === 'red' ? 'bg-red-700 text-white' : (type === 'black' ? 'bg-zinc-900 text-zinc-200' : 'bg-emerald-600 text-white')
  }`;
  div.textContent = type === 'green' ? '★' : (type === 'red' ? '♦' : '♠');
  return div;
}

function initRouletteTrack() {
  const track = document.getElementById('roulette-track');
  if (!track) return;
  track.innerHTML = '';
  for (let i = 0; i < 30; i++) {
    const t = Math.random() < 0.05 ? 'green' : (Math.random() < 0.5 ? 'red' : 'black');
    track.appendChild(createRouletteItem(t));
  }
  track.style.transition = 'none';
  track.style.transform = 'translateX(0px)';
}

function playLucky38(color) {
  if (isRouletteSpinning) return;
  const amount = parseInt(document.getElementById('rulet-bet-amount')?.value, 10);
  if (!amount || amount < 10) { showToast('En az 10 Karma basmalısın.'); return; }
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);

  database.ref(`kullanicilar/${safeNick}`).once('value').then(snap => {
    const u = snap.val() || {};
    if (!u.infiniteKarma && (u.karma || 0) < amount) { showToast('Yetersiz karma!'); return; }

    isRouletteSpinning = true;
    if (!u.infiniteKarma) {
      const cur = (u.karma || 0) - amount;
      database.ref(`kullanicilar/${safeNick}`).update({ karma: cur });
      document.getElementById('mojave-karma-display').textContent = cur.toLocaleString('tr-TR');
    }
    showMojaveFloatingKarma(-amount);
    broadcastCasinoLiveFeed(`🎰 ${user}, Lucky 38'de ${color.toUpperCase()} rengine ${amount.toLocaleString('tr-TR')} bastı.`);
    playSfx('tick', 0.9);

    const rand = Math.random();
    let chanceGreen = 0.05;
    let chancePicked = 0.475;
    if (mojaveStreak >= 2) { chancePicked = 0.22; chanceGreen = 0.09; }
    else if (mojaveStreak <= -3) { chancePicked = 0.68; chanceGreen = 0.02; }

    let winningColor = 'black';
    if (rand < chanceGreen) winningColor = 'green';
    else if (color === 'red') winningColor = rand < (chanceGreen + chancePicked) ? 'red' : 'black';
    else if (color === 'black') winningColor = rand < (chanceGreen + chancePicked) ? 'black' : 'red';
    else winningColor = Math.random() < 0.5 ? 'red' : 'black';

    const track = document.getElementById('roulette-track');
    track.innerHTML = '';
    const winIdx = 68, total = 86;
    for (let i = 0; i < total; i++) {
      let t = Math.random() < 0.05 ? 'green' : (Math.random() < 0.5 ? 'red' : 'black');
      if (i === winIdx) t = winningColor;
      track.appendChild(createRouletteItem(t));
    }

    const itemW = 84;
    const cW = track.parentElement ? (track.parentElement.offsetWidth || 520) : 520;
    const offset = Math.floor(Math.random() * 48) - 24;
    const finalX = -((winIdx * itemW) + (itemW / 2) - (cW / 2) + offset);

    track.style.transition = 'none';
    track.style.transform = 'translateX(0px)';
    void track.offsetWidth;

    _mojaveTimers.push(setTimeout(() => {
      if (!document.body.contains(track)) { isRouletteSpinning = false; return; }
      track.style.transition = 'transform 4s cubic-bezier(0.15, 0.9, 0.15, 1)';
      track.style.transform = `translateX(${finalX}px)`;
      [120, 250, 410, 610, 860, 1180, 1580, 2080, 2700, 3420].forEach(ms => _mojaveTimers.push(setTimeout(() => playSfx('tick', 0.45), ms)));

      _mojaveTimers.push(setTimeout(() => {
        isRouletteSpinning = false;
        const mult = color === winningColor ? (winningColor === 'green' ? 14 : 2) : 0;
        if (mult > 0) {
          mojaveStreak = mojaveStreak > 0 ? mojaveStreak + 1 : 1;
          const win = amount * mult;
          if (!u.infiniteKarma) {
            database.ref(`kullanicilar/${safeNick}`).once('value').then(ws => {
              const next = (ws.val()?.karma || 0) + win;
              database.ref(`kullanicilar/${safeNick}`).update({ karma: next });
              const disp = document.getElementById('mojave-karma-display');
              if (disp) disp.textContent = next.toLocaleString('tr-TR');
            });
          }
          showMojaveFloatingKarma(win);
          playSfx(winningColor === 'green' ? 'chest_open' : 'win');
          if (track.parentElement && document.body.contains(track)) {
            const rRect = track.parentElement.getBoundingClientRect();
            spawnConfettiBurst(
              rRect.left + rRect.width / 2,
              rRect.top + rRect.height / 2,
              winningColor === 'green' ? ['#4ade80', '#facc15', '#ffffff'] : ['#facc15', '#ef4444', '#ffffff'],
              winningColor === 'green' ? 110 : 60
            );
          }
          showToast(`VURGUN! +${win.toLocaleString('tr-TR')} KARMA`, true);
          if (winningColor === 'green' || win >= 5000) {
            if (typeof triggerCinemaMemeOverlay === 'function') triggerCinemaMemeOverlay('mission_passed', `+${win.toLocaleString('tr-TR')} ⚡ KARMA`);
          }
          if (winningColor === 'green') incrementUserStat('luckyGreenWins', 1);
          broadcastCasinoLiveFeed(`💰 ${user}, Lucky 38'den +${win.toLocaleString('tr-TR')} Karma vurdu!`);
        } else {
          mojaveStreak = mojaveStreak < 0 ? mojaveStreak - 1 : -1;
          playSfx('lose');
          if (amount >= 2500) {
            if (typeof triggerCinemaMemeOverlay === 'function') triggerCinemaMemeOverlay('wasted', `-${amount.toLocaleString('tr-TR')} ⚡ KASA ALDI`);
            if (typeof unlockSecretAchievement === 'function') unlockSecretAchievement('sec_wasted');
          }
          showToast(`Çark ${winningColor.toUpperCase()} geldi. Kasa kazandı.`);
          broadcastCasinoLiveFeed(`💀 ${user}, masada ${amount.toLocaleString('tr-TR')} Karma bıraktı.`);
        }
      }, 4150));
    }, 50));
  });
}

function playDevilDice(prediction) {
  if (isDiceRolling) return;
  const amount = parseInt(document.getElementById('zar-bet-amount')?.value, 10);
  if (!amount || amount < 10) { showToast('En az 10 Karma basmalısın.'); return; }
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);

  database.ref(`kullanicilar/${safeNick}`).once('value').then(snap => {
    const u = snap.val() || {};
    if (!u.infiniteKarma && (u.karma || 0) < amount) { showToast('Yetersiz karma!'); return; }

    isDiceRolling = true;
    if (!u.infiniteKarma) {
      const cur = (u.karma || 0) - amount;
      database.ref(`kullanicilar/${safeNick}`).update({ karma: cur });
      document.getElementById('mojave-karma-display').textContent = cur.toLocaleString('tr-TR');
    }
    showMojaveFloatingKarma(-amount);
    playSfx('dice');

    const faces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
    const d1 = document.getElementById('dice-1');
    const d2 = document.getElementById('dice-2');
    const resText = document.getElementById('dice-result-text');

    resText.textContent = 'ZARLAR DÖNÜYOR...';
    d1.style.animation = 'diceShake 0.14s linear infinite';
    d2.style.animation = 'diceShake 0.14s linear infinite reverse';

    const iv = setInterval(() => {
      if (!document.body.contains(d1)) { clearInterval(iv); return; }
      d1.textContent = faces[Math.floor(Math.random() * 6)];
      d2.textContent = faces[Math.floor(Math.random() * 6)];
    }, 75);
    _mojaveTimers.push(iv);

    _mojaveTimers.push(setTimeout(() => {
      clearInterval(iv);
      if (!document.body.contains(d1)) { isDiceRolling = false; return; }
      d1.style.animation = 'none';
      d2.style.animation = 'none';
      const r1 = Math.floor(Math.random() * 6) + 1;
      const r2 = Math.floor(Math.random() * 6) + 1;
      const total = r1 + r2;
      d1.textContent = faces[r1 - 1];
      d2.textContent = faces[r2 - 1];

      let mult = 0;
      if (prediction === 'alt' && total < 7) mult = 2;
      else if (prediction === 'ust' && total > 7) mult = 2;
      else if (prediction === 'yedi' && total === 7) mult = 5;

      if (window.gsap) {
        gsap.fromTo([d1, d2], { y: -38, scale: 1.35, rotation: -22 }, { y: 0, scale: 1, rotation: 0, duration: 0.5, ease: 'bounce.out' });
      }
      if (mult > 0) {
        playSfx('win');
        const dRect = d1.getBoundingClientRect();
        spawnConfettiBurst(dRect.left + 70, dRect.top + 30, ['#facc15', '#4ade80', '#ffffff'], 55);
        const win = amount * mult;
        resText.textContent = `TOPLAM ${total} — KAZANDIN! (+${win.toLocaleString('tr-TR')})`;
        resText.className = 'text-2xl font-display text-emerald-400 tracking-widest uppercase mt-2';
        if (!u.infiniteKarma) {
          database.ref(`kullanicilar/${safeNick}`).once('value').then(ws => {
            const next = (ws.val()?.karma || 0) + win;
            database.ref(`kullanicilar/${safeNick}`).update({ karma: next });
            document.getElementById('mojave-karma-display').textContent = next.toLocaleString('tr-TR');
          });
        }
        showMojaveFloatingKarma(win);
        if ((prediction === 'yedi' && total === 7) || win >= 5000) {
          if (typeof triggerCinemaMemeOverlay === 'function') triggerCinemaMemeOverlay('mission_passed', `ZAR ${total} · +${win.toLocaleString('tr-TR')} ⚡`);
        }
        if (prediction === 'yedi' && total === 7) incrementUserStat('diceSevenWins', 1);
        broadcastCasinoLiveFeed(`🔥 ${user}, Şeytanın Zarından +${win.toLocaleString('tr-TR')} Karma aldı! (Zar: ${total})`);
      } else {
        playSfx('lose');
        if (amount >= 2500) {
          if (typeof triggerCinemaMemeOverlay === 'function') triggerCinemaMemeOverlay('wasted', `ZAR ${total} · -${amount.toLocaleString('tr-TR')} ⚡`);
          if (typeof unlockSecretAchievement === 'function') unlockSecretAchievement('sec_wasted');
        }
        resText.textContent = `TOPLAM ${total} — KASA ALDI`;
        resText.className = 'text-2xl font-display text-red-500 tracking-widest uppercase mt-2';
        broadcastCasinoLiveFeed(`💀 ${user}, Şeytanın Zarında ${amount.toLocaleString('tr-TR')} Karma kaybetti.`);
      }
      isDiceRolling = false;
    }, 2200));
  });
}

function playRussianRoulette(currentKarma, isInfinite = false) {
  if (isRusRolling) return;
  if (!isInfinite && currentKarma <= 0) { showToast('Cüzdanında karma yok.'); return; }
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);

  isRusRolling = true;
  const icon = document.getElementById('rus-gun-icon');
  const svg = icon ? icon.querySelector('svg') : null;
  const survived = Math.random() < 0.75;

  // Authentic Revolver Cylinder Spin Physics with Decelerating Clicks!
  [0, 120, 260, 440, 660, 930, 1260].forEach(ms => _mojaveTimers.push(setTimeout(() => playSfx('tick', 0.65), ms)));
  if (window.gsap && svg) {
    const finalAngle = survived ? (1080 + 60 * (1 + Math.floor(Math.random() * 5))) : 1080;
    gsap.fromTo(svg, { rotation: 0 }, { rotation: finalAngle, duration: 1.85, ease: 'power3.out' });
  } else if (icon) {
    icon.style.animation = 'diceShake 0.1s infinite';
  }

  _mojaveTimers.push(setTimeout(() => {
    const area = document.getElementById('mojave-game-area');
    if (!area || !document.getElementById('mojave-modal')?.classList.contains('open')) { isRusRolling = false; return; }
    if (survived) {
      playSfx('click_chamber');
      const profit = Math.max(100, Math.floor(currentKarma * 0.3));
      const finalKarma = currentKarma + profit;
      if (!isInfinite) {
        database.ref(`kullanicilar/${safeNick}`).update({ karma: finalKarma });
        document.getElementById('mojave-karma-display').textContent = finalKarma.toLocaleString('tr-TR');
      }
      setTimeout(() => {
        showMojaveFloatingKarma(profit);
        playSfx('win');
        const aRect = area.getBoundingClientRect();
        spawnConfettiBurst(aRect.left + aRect.width / 2, aRect.top + aRect.height / 2, ['#4ade80', '#facc15', '#ffffff'], 70);
        area.innerHTML = `
          <div class="text-center">
            <div class="text-6xl mb-3">🛡️</div>
            <h3 class="text-4xl font-display text-emerald-400 tracking-widest mb-2">BOŞ KOVAN — HAYATTASIN</h3>
            <p class="font-mono text-sm text-amber-400 mb-6">+${profit.toLocaleString('tr-TR')} KARMA KÂR ETTİN</p>
            <button onclick="switchCasinoGame('rus')" class="kf-btn kf-btn-ghost px-7 py-3 text-xl">TEKRAR DENE</button>
          </div>`;
        broadcastCasinoLiveFeed(`🍀 ${user}, Rus Ruletinden sağ çıktı ve servetini %30 büyüttü!`);
        if (profit >= 2000 && typeof triggerCinemaMemeOverlay === 'function') {
          triggerCinemaMemeOverlay('mission_passed', `HAYATTASIN · +${profit.toLocaleString('tr-TR')} ⚡`);
        }
        incrementUserStat('rusSurvives', 1);
        isRusRolling = false;
      }, 360);
    } else {
      if (!isInfinite) {
        database.ref(`kullanicilar/${safeNick}`).update({ karma: 0 });
        document.getElementById('mojave-karma-display').textContent = '0';
      }
      showMojaveFloatingKarma(-currentKarma);
      playSfx('shot');
      if (typeof triggerCinemaMemeOverlay === 'function') {
        triggerCinemaMemeOverlay(Math.random() < 0.5 ? 'wasted' : 'youdied', 'RUS RULETİ · SERVET SIFIRLANDI');
      }
      if (typeof unlockSecretAchievement === 'function') unlockSecretAchievement('sec_wasted');
      area.style.background = 'radial-gradient(circle, rgba(220,38,38,0.55) 0%, rgba(69,10,10,0.85) 100%)';
      if (window.gsap) gsap.fromTo(area, { x: -12 }, { x: 0, duration: 0.45, ease: 'elastic.out(2, 0.25)' });
      area.innerHTML = `
        <div class="text-center">
          <div class="text-7xl mb-3">💀</div>
          <h3 class="text-6xl font-display text-white tracking-widest mb-2" style="text-shadow:0 0 36px #ef4444;">BUM.</h3>
          <p class="font-mono text-xs text-red-200 mb-6">TÜM SERVETİN SIFIRLANDI.</p>
          <button onclick="switchCasinoGame('rus')" class="kf-btn kf-btn-outline-accent px-7 py-3 text-xl">MASADAN KALK</button>
        </div>`;
      broadcastCasinoLiveFeed(`☠️ ${user} Rus Ruletinde tüm servetini (${currentKarma.toLocaleString('tr-TR')}) kaybetti!`);
      isRusRolling = false;
    }
  }, 2050));
}

function broadcastCasinoLiveFeed(msg) {
  database.ref('yeralti_kumarhane/live_feed').push({ text: String(msg || ''), timestamp: Date.now() }).catch(() => {});
}

function listenCasinoLiveFeed() {
  if (_casinoFeedRef) _casinoFeedRef.off('value');
  _casinoFeedRef = database.ref('yeralti_kumarhane/live_feed').limitToLast(24);
  _casinoFeedRef.on('value', snap => {
    const box = document.getElementById('mojave-live-feed');
    if (!box) return;
    if (!snap.exists()) {
      box.innerHTML = '<p class="text-zinc-500 text-center py-6">Masa sessiz...</p>';
      return;
    }
    const msgs = [];
    snap.forEach(c => {
      const v = c.val();
      if (v && typeof v === 'object' && v.text) msgs.push(v);
    });
    msgs.sort((a, b) => (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0));
    if (!msgs.length) {
      box.innerHTML = '<p class="text-zinc-500 text-center py-6">Masa sessiz...</p>';
      return;
    }
    box.innerHTML = msgs.map(m => {
      const time = new Date(Number(m.timestamp) || Date.now()).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
      return `
        <div class="border-b border-amber-900/25 pb-2 text-zinc-300 leading-relaxed break-words">
          <span class="text-amber-500 font-bold mr-1">[${time}]</span> ${escapeHtml(m.text)}
        </div>`;
    }).join('');
    box.scrollTop = 0;
  }, err => {
    console.error('Casino live feed error:', err);
    const box = document.getElementById('mojave-live-feed');
    if (box) box.innerHTML = '<p class="text-red-400 text-center py-6">Canlı akış yüklenemedi.</p>';
  });
}

/* PvP Coin Flip */
function renderPvPLobby() {
  const area = document.getElementById('mojave-game-area');
  area.innerHTML = `
    <div class="w-full max-w-xl flex flex-col gap-4 h-full">
      <div class="bg-black/70 border border-red-900/50 rounded-lg p-4">
        <h3 class="font-display text-xl text-red-400 tracking-widest mb-3">YENİ DÜELLO MASASI AÇ</h3>
        <div class="flex flex-col sm:flex-row gap-2.5">
          <input type="number" id="pvp-bet-amount" placeholder="MİKTAR (KARMA)" class="kf-input text-xs flex-1" />
          <select id="pvp-side-select" class="kf-input text-xs sm:w-28 bg-[#121218] cursor-pointer">
            <option value="Yazı">YAZI</option>
            <option value="Tura">TURA</option>
          </select>
          <button onclick="createPvPMatch()" class="kf-btn kf-btn-primary px-5 py-2 text-lg">AÇ</button>
        </div>
      </div>
      <div class="bg-black/40 border border-white/10 rounded-lg p-4 flex-1 flex flex-col min-h-[200px]">
        <h3 class="font-display text-lg text-zinc-400 tracking-widest mb-3">AÇIK MASALAR</h3>
        <div id="pvp-matches-list" class="flex-1 space-y-2.5 overflow-y-auto scrollbar-thin pr-1"></div>
      </div>
    </div>
  `;
  listenPvPMatches();
}

function createPvPMatch() {
  const amount = parseInt(document.getElementById('pvp-bet-amount')?.value, 10);
  const side = document.getElementById('pvp-side-select')?.value || 'Yazı';
  const user = getCurrentUser();
  if (!user || !amount || amount < 10) { showToast('En az 10 Karma ile masa açabilirsin.'); return; }
  const safeNick = toSafeNick(user);

  database.ref(`kullanicilar/${safeNick}`).once('value').then(snap => {
    const u = snap.val() || {};
    if (!u.infiniteKarma && (u.karma || 0) < amount) { showToast('Yetersiz karma.'); return; }
    if (!u.infiniteKarma) {
      const next = (u.karma || 0) - amount;
      database.ref(`kullanicilar/${safeNick}`).update({ karma: next });
      document.getElementById('mojave-karma-display').textContent = next.toLocaleString('tr-TR');
    }
    const ref = database.ref('yeralti_kumarhane/duellolar').push();
    ref.set({ host: user, hostSafe: safeNick, amount, hostSide: side, status: 'waiting', timestamp: Date.now() });
    showToast('DÜELLO MASASI AÇILDI');
    document.getElementById('pvp-bet-amount').value = '';
    broadcastCasinoLiveFeed(`⚔️ ${user}, ${amount.toLocaleString('tr-TR')} Karmalık düello açtı!`);

    const hListener = ref.on('value', ms => {
      if (!ms.exists()) return;
      const m = ms.val();
      if (m.status === 'finished') {
        ref.off('value', hListener);
        playCoinFlipShow(m.host, m.challenger, m.hostSide, m.winner === m.host, m.amount * 2, true);
      }
    });
  });
}

function listenPvPMatches() {
  if (pvpListener) database.ref('yeralti_kumarhane/duellolar').off('value', pvpListener);
  pvpListener = database.ref('yeralti_kumarhane/duellolar').on('value', snap => {
    const list = document.getElementById('pvp-matches-list');
    if (!list) return;
    list.innerHTML = '';
    const me = getCurrentUser();
    const matches = [];
    if (snap.exists()) {
      snap.forEach(c => { if (c.val().status === 'waiting') matches.push({ ...c.val(), key: c.key }); });
    }
    matches.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

    if (!matches.length) {
      list.innerHTML = '<p class="text-center text-zinc-500 font-mono text-xs py-6">Şu an açık masa yok.</p>';
      return;
    }

    matches.forEach(m => {
      const isMe = m.host.toLowerCase() === me.toLowerCase();
      list.innerHTML += `
        <div class="kf-surface p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p class="font-display text-xl text-white tracking-wider">${escapeHtml(m.host)}</p>
            <p class="font-mono text-[10px] text-zinc-400">SEÇİM: <span class="text-red-400 font-bold">${escapeHtml(m.hostSide)}</span></p>
          </div>
          <div class="flex items-center gap-3">
            <span class="font-mono text-sm font-bold text-amber-400">${m.amount.toLocaleString('tr-TR')} KARMA</span>
            ${isMe
              ? `<button onclick="cancelPvPMatch('${escapeAttr(m.key)}', ${m.amount})" class="kf-btn kf-btn-ghost px-3 py-1.5 text-sm">İPTAL</button>`
              : `<button onclick="joinPvPMatch('${escapeAttr(m.key)}', '${escapeAttr(m.host)}', ${m.amount}, '${escapeAttr(m.hostSide)}')" class="kf-btn kf-btn-primary px-4 py-1.5 text-sm">MEYDAN OKU</button>`
            }
          </div>
        </div>
      `;
    });
  });
}

function cancelPvPMatch(key, amount) {
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);
  database.ref(`kullanicilar/${safeNick}`).once('value').then(snap => {
    const d = snap.val() || {};
    if (!d.infiniteKarma) {
      const next = (d.karma || 0) + amount;
      database.ref(`kullanicilar/${safeNick}`).update({ karma: next });
      document.getElementById('mojave-karma-display').textContent = next.toLocaleString('tr-TR');
    }
    database.ref(`yeralti_kumarhane/duellolar/${key}`).remove();
    showToast('Masa iptal edildi, karma iade edildi.');
  });
}

function joinPvPMatch(key, hostNick, amount, hostSide) {
  const chal = getCurrentUser();
  if (!chal) return;
  const chalSafe = toSafeNick(chal);
  database.ref(`kullanicilar/${chalSafe}`).once('value').then(snap => {
    const u = snap.val() || {};
    if (!u.infiniteKarma && (u.karma || 0) < amount) { showToast('Yetersiz karma!'); return; }
    if (!u.infiniteKarma) {
      const next = (u.karma || 0) - amount;
      database.ref(`kullanicilar/${chalSafe}`).update({ karma: next });
      document.getElementById('mojave-karma-display').textContent = next.toLocaleString('tr-TR');
    }
    showMojaveFloatingKarma(-amount);

    const isHostWinner = Math.random() < 0.5;
    const winnerNick = isHostWinner ? hostNick : chal;
    const loserNick = isHostWinner ? chal : hostNick;
    const winnerSafe = isHostWinner ? toSafeNick(hostNick) : chalSafe;
    const winAmount = amount * 2;

    database.ref(`kullanicilar/${winnerSafe}`).once('value').then(ws => {
      const wd = ws.val() || {};
      if (!wd.infiniteKarma) {
        database.ref(`kullanicilar/${winnerSafe}`).update({ karma: (wd.karma || 0) + winAmount });
      }
    });

    database.ref(`yeralti_kumarhane/duellolar/${key}`).update({
      status: 'finished', challenger: chal, winner: winnerNick, loser: loserNick, finishedAt: Date.now()
    });
    incrementUserStat('pvpWins', 1, null, winnerNick);
    broadcastCasinoLiveFeed(`🔥 DÜELLO: ${winnerNick}, ${loserNick}'i yendi (+${winAmount.toLocaleString('tr-TR')} Karma)!`);
    playCoinFlipShow(hostNick, chal, hostSide, isHostWinner, winAmount, false);
  });
}

function playCoinFlipShow(hostNick, chalNick, hostSide, isHostWinner, winAmount, isMeHost, isDemo = false) {
  const winningSide = isHostWinner ? hostSide : (hostSide === 'Yazı' ? 'Tura' : 'Yazı');
  const finalRot = winningSide === 'Yazı' ? 2160 : 2340;
  document.getElementById('coin-flip-style')?.remove();
  const style = document.createElement('style');
  style.id = 'coin-flip-style';
  style.textContent = `
    @keyframes coinFlip3D {
      0%   { transform: translateY(0px) rotateX(0deg) rotateZ(0deg) scale(0.95); }
      38%  { transform: translateY(-135px) rotateX(1080deg) rotateZ(12deg) scale(1.28); }
      72%  { transform: translateY(-22px) rotateX(1980deg) rotateZ(-6deg) scale(1.06); }
      86%  { transform: translateY(-34px) rotateX(${finalRot - 90}deg) rotateZ(3deg) scale(1.04); }
      100% { transform: translateY(0px) rotateX(${finalRot}deg) rotateZ(0deg) scale(1); }
    }
    @keyframes coinShadowPulse {
      0%   { transform: scale(1); opacity: 0.65; }
      38%  { transform: scale(0.38); opacity: 0.22; }
      72%  { transform: scale(0.92); opacity: 0.55; }
      86%  { transform: scale(0.75); opacity: 0.42; }
      100% { transform: scale(1.08); opacity: 0.72; }
    }
  `;
  document.head.appendChild(style);

  const area = document.getElementById('mojave-game-area');
  area.innerHTML = `
    <div class="flex flex-col items-center justify-center py-6 text-center relative w-full">
      ${isDemo ? '<span class="font-mono text-[10px] tracking-[0.35em] px-3 py-1 rounded bg-sky-500/15 border border-sky-400/40 text-sky-300 mb-4 uppercase">SANDBOX TEST MODU · KARMADAN DÜŞÜLMEZ</span>' : ''}
      <div style="perspective:1100px;width:138px;height:138px;margin-bottom:0.75rem;position:relative;">
        <div class="w-full h-full relative" style="transform-style:preserve-3d;animation:coinFlip3D 2.55s cubic-bezier(0.24,0.08,0.22,1) forwards;">
          <!-- OBVERSE: EMBOSSED GOLD NCR COIN (YAZI) -->
          <div class="absolute inset-0 rounded-full overflow-hidden border-[3px] border-[#fef08a] shadow-[0_0_32px_rgba(212,176,106,0.55),inset_0_0_18px_rgba(66,32,6,0.55)] flex flex-col items-center justify-center" style="backface-visibility:hidden;background:radial-gradient(circle at 32% 26%, #fef08a 0%, #d4b06a 46%, #8f6b2c 84%, #422006 100%);">
            <div class="absolute inset-2 rounded-full border border-dashed border-[#422006]/70 pointer-events-none"></div>
            <i data-lucide="star" class="w-4 h-4 text-[#422006] fill-current mb-0.5"></i>
            <span class="font-display text-4xl tracking-[0.14em] text-[#291403] leading-none">YAZI</span>
            <span class="font-mono text-[9px] font-extrabold tracking-[0.2em] text-[#422006] mt-0.5">NCR · 2281</span>
          </div>
          <!-- REVERSE: EMBOSSED PLATINUM LUCKY 38 COIN (TURA) -->
          <div class="absolute inset-0 rounded-full overflow-hidden border-[3px] border-[#f8fafc] shadow-[0_0_32px_rgba(226,232,240,0.45),inset_0_0_18px_rgba(15,23,42,0.5)] flex flex-col items-center justify-center" style="backface-visibility:hidden;transform:rotateX(180deg);background:radial-gradient(circle at 32% 26%, #ffffff 0%, #cbd5e1 48%, #64748b 85%, #1e293b 100%);">
            <div class="absolute inset-2 rounded-full border border-dashed border-[#334155]/70 pointer-events-none"></div>
            <i data-lucide="spade" class="w-4 h-4 text-[#0f172a] fill-current mb-0.5"></i>
            <span class="font-display text-4xl tracking-[0.14em] text-[#0f172a] leading-none">TURA</span>
            <span class="font-mono text-[9px] font-extrabold tracking-[0.2em] text-[#334155] mt-0.5">LUCKY 38</span>
          </div>
        </div>
      </div>
      <!-- Dynamic Ground Shadow -->
      <div class="w-28 h-3.5 rounded-full bg-black/80 blur-sm mb-5" style="animation:coinShadowPulse 2.55s cubic-bezier(0.24,0.08,0.22,1) forwards;"></div>
      <h3 class="font-display text-3xl text-white tracking-widest">PARA HAVADA...</h3>
      <p class="font-mono text-xs text-amber-400 mt-1">${escapeHtml(hostNick)} VS ${escapeHtml(chalNick)}</p>
    </div>
  `;
  playSfx('coin', 0.9);
  setTimeout(() => playSfx('tick', 0.65), 950);
  setTimeout(() => playSfx('coin', 0.8), 2150);

  setTimeout(() => {
    const iWon = isMeHost ? isHostWinner : !isHostWinner;
    area.innerHTML = `
      <div id="coin-result-panel" class="text-center py-4">
        ${isDemo ? '<span class="inline-block font-mono text-[10px] tracking-[0.3em] px-3 py-0.5 rounded bg-sky-500/15 border border-sky-400/40 text-sky-300 mb-3">TEST SİMÜLASYONU</span>' : ''}
        <div class="text-7xl mb-3" style="filter:drop-shadow(0 0 22px ${iWon ? 'rgba(250,204,21,0.75)' : 'rgba(239,68,68,0.65)'});">${iWon ? '👑' : '💀'}</div>
        <h3 class="font-display text-5xl ${iWon ? 'text-emerald-400' : 'text-red-500'} tracking-widest mb-2">${iWon ? 'KAZANDIN!' : 'KAYBETTİN'}</h3>
        <p class="font-mono text-xs text-zinc-300 mb-6">
          Sonuç: <span class="text-amber-400 font-bold">${winningSide.toUpperCase()}</span>
          ${iWon ? ` · +${winAmount.toLocaleString('tr-TR')} KARMA${isDemo ? ' (DEMO)' : ''}` : ''}
        </p>
        <div class="flex flex-wrap justify-center gap-3">
          ${isDemo
            ? `<button onclick="runDemoCoinFlipTest()" class="kf-btn kf-btn-primary px-6 py-2.5 text-lg">TEKRAR AT (DEMO)</button>
               <button onclick="closeMojaveCasino(); openTestStudioModal();" class="kf-btn kf-btn-ghost px-6 py-2.5 text-lg">STÜDYOYA DÖN</button>`
            : `<button onclick="renderPvPLobby()" class="kf-btn kf-btn-ghost px-7 py-2.5 text-lg">LOBİYE DÖN</button>`
          }
        </div>
      </div>
    `;
    const resPanel = document.getElementById('coin-result-panel');
    if (window.gsap && resPanel) {
      gsap.fromTo(resPanel, { scale: 0.72, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(1.7)' });
    }
    if (iWon) {
      showMojaveFloatingKarma(winAmount);
      playSfx('win');
      const aRect = area.getBoundingClientRect();
      spawnConfettiBurst(aRect.left + aRect.width / 2, aRect.top + aRect.height / 2, ['#facc15', '#4ade80', '#ffffff', '#f59e0b'], 85);
    } else {
      playSfx('lose');
    }
    if (!isDemo) {
      const me = getCurrentUser();
      if (me) {
        database.ref(`kullanicilar/${toSafeNick(me)}`).once('value').then(s => {
          if (s.exists()) document.getElementById('mojave-karma-display').textContent = formatKarma(s.val().karma, s.val().infiniteKarma);
        });
      }
    }
  }, 2650);
}

/* ==========================================================================
   LEADERBOARD, KARMA INFO, OBSERVER & ADMIN PANEL
   ========================================================================== */

let _leaderboardUsersCache = [];

function openLeaderboard() {
  const list = document.getElementById('leaderboard-list');
  const sInp = document.getElementById('leaderboard-search-input');
  if (sInp) sInp.value = '';
  list.innerHTML = '<p class="text-center text-zinc-500 font-mono text-xs py-10">Kürsü hazırlanıyor...</p>';
  openBackdropModal('leaderboard-modal');

  database.ref('kullanicilar').once('value').then(snap => {
    if (!snap.exists()) return;
    const users = [];
    snap.forEach(c => {
      const u = c.val();
      if (!u || (u.banned && u.banned.active)) return;
      const nick = u.displayNick || c.key.replace(/_/g, '.');
      users.push({
        safeKey: c.key,
        nick,
        karma: u.infiniteKarma ? 999999999 : (u.karma || 0),
        displayKarma: formatKarma(u.karma, u.infiniteKarma),
        pp: u.pp || getAvatar(c.key),
        nameAura: (u.marketAktif || {}).nameEffects || null,
        userBadge: (u.marketAktif || {}).badges || null,
        vipCustomTag: getVipStatus(u, nick).isVip ? (u.vipCustomTag || '') : ''
      });
    });
    users.sort((a, b) => b.karma - a.karma);
    _leaderboardUsersCache = users;
    renderLeaderboardList();
  });
}

function renderLeaderboardList() {
  const list = document.getElementById('leaderboard-list');
  if (!list) return;
  const users = _leaderboardUsersCache;
  const meSafe = toSafeNick(getCurrentUser());
  const q = (document.getElementById('leaderboard-search-input')?.value || '').trim().toLowerCase();

  const titles = {
    1: 'THE ONE-EYED KING',
    2: 'THE HONORABLE ONE',
    3: 'PRINCE OF DARKNESS',
    4: 'LORD OF THE ABYSS',
    5: 'GRAND ARCHITECT'
  };

  if (q) {
    const matches = users.map((u, idx) => ({ ...u, rank: idx + 1 })).filter(u => u.nick.toLowerCase().includes(q));
    if (!matches.length) {
      list.innerHTML = `<p class="text-center font-mono text-xs text-zinc-500 py-10">“${escapeHtml(q)}” ile eşleşen üye bulunamadı.</p>`;
      return;
    }
    list.innerHTML = `<div class="rounded-xl border border-white/10 bg-black/30 divide-y divide-white/[0.06] overflow-hidden">${matches.map(u => {
      const isMe = u.safeKey === meSafe;
      const auraCls = getNameAuraClass(u.nameAura);
      const badgeHtml = renderUserBadgeHtml(u.userBadge, u.vipCustomTag);
      return `
        <div onclick="openProfilePage('${escapeAttr(u.nick)}')" class="px-4 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${isMe ? 'bg-white/[0.08]' : 'hover:bg-white/[0.04]'}">
          <div class="flex items-center gap-3.5 min-w-0">
            <span class="font-mono text-xs font-bold w-9 text-center ${u.rank <= 3 ? 'text-amber-300' : 'text-zinc-400'}">#${u.rank}</span>
            <img src="${escapeAttr(u.pp)}" onerror="this.src='${getAvatar(u.nick)}'" class="w-10 h-10 rounded-lg object-cover border border-white/15 shrink-0 bg-zinc-900" />
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <p class="font-display text-xl text-white tracking-wider truncate leading-none ${auraCls}">${escapeHtml(u.nick)}</p>
                ${badgeHtml}
                ${isMe ? `<span class="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-white/[0.08] border border-[#c8a96e]/45 text-zinc-200">SEN</span>` : ''}
              </div>
              <p class="font-mono text-[9px] text-zinc-500 uppercase mt-0.5">${titles[u.rank] || 'KULÜP ÜYESİ'} · ${users.length} KİŞİ ARASINDA</p>
            </div>
          </div>
          <span class="font-display text-xl text-zinc-200 shrink-0">${u.displayKarma} <span class="font-mono text-[10px] text-zinc-500">⚡</span></span>
        </div>`;
    }).join('')}</div>`;
    return;
  }

  const top3 = users.slice(0, 3);
  const rest = users.slice(3, 10);
  const myRankIdx = users.findIndex(u => u.safeKey === meSafe);

  const podiumOrder = [
    { idx: 1, rank: 2, orderCls: 'order-2 sm:order-1 sm:mt-5', medal: '🥈', accent: 'text-[#e2caa0]', ring: 'border-[#c8a96e]/45 shadow-[0_0_24px_rgba(192,132,252,0.3)]', cardBg: 'bg-gradient-to-b from-zinc-900/35 via-[#110d1e] to-[#0a0812] border border-[#c8a96e]/45 hover:border-[#c8a96e]/45' },
    { idx: 0, rank: 1, orderCls: 'order-1 sm:order-2', medal: '👑', accent: 'text-amber-300', ring: 'border-amber-400/85 shadow-[0_0_32px_rgba(251,191,36,0.42)]', cardBg: 'bg-gradient-to-b from-amber-500/18 via-zinc-900/30 to-[#0a0812] border border-amber-400/50 hover:border-amber-300 shadow-[0_14px_40px_-14px_rgba(251,191,36,0.35)]' },
    { idx: 2, rank: 3, orderCls: 'order-3 sm:order-3 sm:mt-7', medal: '🥉', accent: 'text-rose-300', ring: 'border-rose-400/65 shadow-[0_0_22px_rgba(244,63,94,0.28)]', cardBg: 'bg-gradient-to-b from-rose-950/35 via-[#130b14] to-[#0a0812] border border-rose-500/35 hover:border-rose-400/70' }
  ];

  let html = '';

  if (top3.length) {
    html += `<div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5 items-end">`;
    podiumOrder.forEach(cfg => {
      const u = top3[cfg.idx];
      if (!u) return;
      const minBaronK = TOP3_MIN_KARMA[cfg.rank] || 0;
      const meetsFloor = u.karma >= minBaronK;
      const isMe = u.safeKey === meSafe;
      const auraCls = getNameAuraClass(u.nameAura);
      const badgeHtml = renderUserBadgeHtml(u.userBadge, u.vipCustomTag);
      const avatarSize = cfg.rank === 1 ? 'w-20 h-20' : 'w-16 h-16';

      html += `
        <div onclick="openProfilePage('${escapeAttr(u.nick)}')" class="kf-podium-card ${cfg.cardBg} ${cfg.orderCls}">
          <div class="flex items-center justify-between mb-2">
            <span class="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/55 border border-white/10 ${cfg.accent}">${cfg.medal} #${cfg.rank}</span>
            ${isMe ? `<span class="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-white/[0.08] border border-[#c8a96e]/45 text-zinc-200">SEN</span>` : ''}
          </div>
          <div class="relative inline-block mb-2.5">
            <img src="${escapeAttr(u.pp)}" onerror="this.src='${getAvatar(u.nick)}'" class="${avatarSize} rounded-2xl object-cover border-2 ${cfg.ring} mx-auto bg-zinc-900" />
          </div>
          <p class="font-display text-2xl sm:text-[1.65rem] text-white tracking-wider truncate leading-none ${auraCls}">${escapeHtml(u.nick)}</p>
          ${badgeHtml ? `<div class="flex justify-center mt-1">${badgeHtml}</div>` : ''}
          <p class="font-mono text-[9px] ${meetsFloor ? cfg.accent : 'text-zinc-500'} tracking-wider uppercase truncate mt-1.5" title="${meetsFloor ? titles[cfg.rank] : `Baron barajı: ${minBaronK.toLocaleString('tr-TR')}`}">
            ${meetsFloor ? titles[cfg.rank] : `BARAJ: ${(minBaronK / 1000).toFixed(0)}K ⚡`}
          </p>
          <div class="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-center gap-1.5">
            <span class="font-display text-2xl ${cfg.accent} leading-none">${u.displayKarma}</span>
            <span class="font-mono text-[9px] text-zinc-500">⚡</span>
          </div>
        </div>`;
    });
    html += `</div>`;
  }

  if (rest.length) {
    html += `<div class="rounded-xl border border-white/10 bg-black/30 divide-y divide-white/[0.06] overflow-hidden">`;
    rest.forEach((u, i) => {
      const rank = i + 4;
      const isMe = u.safeKey === meSafe;
      const auraCls = getNameAuraClass(u.nameAura);
      const badgeHtml = renderUserBadgeHtml(u.userBadge, u.vipCustomTag);
      const subLabel = titles[rank] || 'ELİT LEJYONER';
      html += `
        <div onclick="openProfilePage('${escapeAttr(u.nick)}')" class="px-4 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${isMe ? 'bg-white/[0.08] hover:bg-white/[0.08]' : 'hover:bg-white/[0.04]'}">
          <div class="flex items-center gap-3.5 min-w-0">
            <span class="font-mono text-xs font-bold w-7 text-center text-zinc-500">#${rank}</span>
            <img src="${escapeAttr(u.pp)}" onerror="this.src='${getAvatar(u.nick)}'" class="w-10 h-10 rounded-lg object-cover border border-white/15 shrink-0 bg-zinc-900" />
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <p class="font-display text-xl text-white tracking-wider truncate leading-none ${auraCls}">${escapeHtml(u.nick)}</p>
                ${badgeHtml}
                ${isMe ? `<span class="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-white/[0.08] border border-[#c8a96e]/45 text-zinc-200">SEN</span>` : ''}
              </div>
              <p class="font-mono text-[9px] text-zinc-500 tracking-wider uppercase mt-0.5">${subLabel}</p>
            </div>
          </div>
          <span class="font-display text-xl text-zinc-200 shrink-0">${u.displayKarma} <span class="font-mono text-[10px] text-zinc-500">⚡</span></span>
        </div>`;
    });
    html += `</div>`;
  }

  if (myRankIdx >= 10) {
    const me = users[myRankIdx];
    html += `
      <div class="mt-3 px-4 py-2.5 rounded-xl bg-zinc-900/35 border border-[#c8a96e]/45 flex items-center justify-between font-mono text-xs">
        <span class="text-zinc-200">SENİN SIRAN: <strong class="text-white">#${myRankIdx + 1}</strong> / ${users.length}</span>
        <span class="text-amber-300 font-bold">${me.displayKarma} ⚡</span>
      </div>`;
  }

  list.innerHTML = html || '<p class="text-center font-mono text-xs text-zinc-500 py-8">Henüz sıralama kaydı yok.</p>';
}

function closeLeaderboard() { closeBackdropModal('leaderboard-modal'); }

let _karmaHistoryCache = [];
let _karmaHistoryFilter = 'all';

function setKarmaHistoryFilter(mode) {
  _karmaHistoryFilter = mode || 'all';
  ['all', 'in', 'out'].forEach(k => {
    const b = document.getElementById('kh-filter-' + k);
    if (b) {
      b.className = k === _karmaHistoryFilter
        ? 'px-2.5 py-1 rounded-lg font-mono text-[10px] bg-white text-black font-bold cursor-pointer'
        : 'px-2.5 py-1 rounded-lg font-mono text-[10px] text-zinc-400 hover:text-white cursor-pointer';
    }
  });
  renderKarmaHistoryFeed();
}

function renderKarmaHistoryFeed() {
  const feed = document.getElementById('karma-history-feed');
  if (!feed) return;
  const q = (document.getElementById('karma-history-search')?.value || '').trim().toLowerCase();
  const filtered = _karmaHistoryCache.filter(l => {
    const amt = Number(l.amount) || 0;
    if (_karmaHistoryFilter === 'in' && amt < 0) return false;
    if (_karmaHistoryFilter === 'out' && amt >= 0) return false;
    if (q && !(String(l.detail || '').toLowerCase().includes(q) || String(l.type || '').toLowerCase().includes(q))) return false;
    return true;
  });
  if (!filtered.length) {
    feed.innerHTML = '<p class="text-zinc-500 font-mono text-xs text-center py-6">Eşleşen işlem kaydı bulunamadı.</p>';
    return;
  }
  feed.innerHTML = filtered.map(l => {
    const dt = new Date(l.timestamp).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    const amt = l.amount || 0;
    return `
      <div class="kf-surface p-3 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <span class="text-xl">${l.icon || '⚡'}</span>
          <div class="min-w-0">
            <p class="text-xs text-zinc-200 font-medium truncate">${escapeHtml(l.detail || 'İşlem')}</p>
            <p class="text-[10px] font-mono text-zinc-500">${dt}</p>
          </div>
        </div>
        <span class="font-mono text-xs font-bold shrink-0 ${amt >= 0 ? 'text-emerald-400' : 'text-red-400'}">${amt >= 0 ? '+' : ''}${amt.toLocaleString('tr-TR')}</span>
      </div>`;
  }).join('');
}

function openKarmaInfo() {
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);
  const feed = document.getElementById('karma-history-feed');
  const sInp = document.getElementById('karma-history-search');
  if (sInp) sInp.value = '';
  _karmaHistoryFilter = 'all';
  ['all', 'in', 'out'].forEach(k => {
    const b = document.getElementById('kh-filter-' + k);
    if (b) b.className = k === 'all' ? 'px-2.5 py-1 rounded-lg font-mono text-[10px] bg-white text-black font-bold cursor-pointer' : 'px-2.5 py-1 rounded-lg font-mono text-[10px] text-zinc-400 hover:text-white cursor-pointer';
  });
  feed.innerHTML = '<p class="text-zinc-500 font-mono text-xs text-center py-6">Kayıtlar çekiliyor...</p>';
  openBackdropModal('karma-info-modal');

  database.ref(`kullanicilar/${safeNick}`).once('value').then(s => {
    if (s.exists()) document.getElementById('karma-total-display').textContent = formatKarma(s.val().karma, s.val().infiniteKarma);
  });

  database.ref(`kullanicilar/${safeNick}/karmaHistory`).limitToLast(50).once('value').then(snap => {
    _karmaHistoryCache = [];
    if (snap.exists()) {
      snap.forEach(c => { if (c.val() && c.val().timestamp) _karmaHistoryCache.push(c.val()); });
      _karmaHistoryCache.sort((a, b) => b.timestamp - a.timestamp);
    }
    renderKarmaHistoryFeed();
  });
}

function closeKarmaInfo() { closeBackdropModal('karma-info-modal'); }

/* Observer Announcements */
let isFirstAnnLoad = true;
let latestAnnTimestamp = 0;

window.filterObserverFeed = function() {
  const q = (document.getElementById('observer-search-input')?.value || '').trim().toLowerCase();
  document.querySelectorAll('#announcements-feed > article').forEach(art => {
    art.style.display = (!q || art.textContent.toLowerCase().includes(q)) ? '' : 'none';
  });
};

window.filterAdminUsersList = function() {
  const q = (document.getElementById('admin-user-search')?.value || '').trim().toLowerCase();
  document.querySelectorAll('#admin-user-list > .kf-surface').forEach(card => {
    card.style.display = (!q || card.textContent.toLowerCase().includes(q)) ? '' : 'none';
  });
};

window.filterTestStudio = function() {
  const q = (document.getElementById('test-studio-search')?.value || '').trim().toLowerCase();
  document.querySelectorAll('#test-studio-body button').forEach(btn => {
    btn.style.display = (!q || btn.textContent.toLowerCase().includes(q)) ? '' : 'none';
  });
};

window.openObserverModal = function() {
  if (!getCurrentUser()) { showToast('Önce giriş yap!'); return; }
  const sInp = document.getElementById('observer-search-input');
  if (sInp) { sInp.value = ''; filterObserverFeed(); }
  if (typeof markObserverSeen === 'function') markObserverSeen();
  openBackdropModal('observer-modal');
};

window.closeObserverModal = function() { closeBackdropModal('observer-modal'); };

window.postAnnouncement = function() {
  const inp = document.getElementById('announcement-input');
  const text = inp.value.trim();
  if (!text) return;
  database.ref('sistem_duyurulari').push({ text, timestamp: Date.now() });
  inp.value = '';
  showToast('OBSERVER MÜDAHALESİ TAMAMLANDI', true);
};

window.deleteAnnouncement = function(key) {
  if (confirm('Bu protokolü sil?')) {
    database.ref(`sistem_duyurulari/${key}`).remove();
    showToast('Protokol silindi.');
  }
};

function listenAnnouncements() {
  database.ref('sistem_duyurulari').limitToLast(12).on('value', snap => {
    const feed = document.getElementById('announcements-feed');
    if (!feed) return;
    feed.innerHTML = '';
    if (!snap.exists()) {
      feed.innerHTML = '<p class="text-center text-zinc-500 font-mono text-xs py-6">Sistem stabil. Yeni protokol yok.</p>';
      return;
    }

    const ann = [];
    snap.forEach(c => ann.push({ ...c.val(), _key: c.key }));

    const newest = ann[ann.length - 1];
    if (newest) {
      if (isFirstAnnLoad) {
        if (typeof onObserverAnnouncementEvent === 'function') onObserverAnnouncementEvent(newest, true);
      } else if (newest.timestamp > latestAnnTimestamp) {
        if (typeof onObserverAnnouncementEvent === 'function') {
          onObserverAnnouncementEvent(newest, false);
        } else {
          playSfx('observer');
          showToast('DİKKAT: OBSERVER SİSTEME MÜDAHALE ETTİ!', true);
        }
      }
      latestAnnTimestamp = newest.timestamp;
    }
    isFirstAnnLoad = false;

    ann.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    const isAdm = isAdminUser(getCurrentUser());

    ann.forEach((item, idx) => {
      const protoNum = String(ann.length - idx).padStart(3, '0');
      const dt = new Date(item.timestamp).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      feed.innerHTML += `
        <article class="kf-surface p-5 md:p-6 border-red-900/40 relative overflow-hidden">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-4 border-b border-white/10 pb-3">
            <div class="flex items-center gap-2.5">
              <span class="px-2 py-0.5 rounded bg-red-600/20 border border-red-500/40 font-mono text-[10px] font-bold text-red-400 tracking-widest">PROTOKOL #${protoNum}</span>
              <span class="font-display text-lg text-white tracking-[0.18em]">OBSERVER DİREKTİFİ</span>
            </div>
            <div class="flex items-center gap-3">
              <span class="font-mono text-[10px] text-zinc-400">${dt}</span>
              ${isAdm ? `<button onclick="deleteAnnouncement('${escapeAttr(item._key)}')" class="font-mono text-[10px] text-zinc-500 hover:text-red-400 border border-white/10 hover:border-red-500/40 px-2 py-0.5 rounded transition-colors">SİL</button>` : ''}
            </div>
          </div>
          <div class="observer-body space-y-1">${formatObserverText(item.text)}</div>
        </article>
      `;
    });
  });
}

/* Admin Panel — Exact Key Resolution + Live Trophy Strip + Fixed VIP/Trophy Revoke */
async function _adminResolveUserKey(rawNick) {
  const trimmed = String(rawNick || '').trim();
  if (!trimmed) return null;
  const inp = document.getElementById('admin-target-nick');
  const cachedKey = inp && inp.dataset ? inp.dataset.exactKey : '';
  const cachedLabel = inp && inp.dataset ? inp.dataset.exactLabel : '';
  if (cachedKey && cachedLabel === trimmed) {
    const s = await database.ref('kullanicilar/' + cachedKey).once('value');
    if (s.exists()) return { key: cachedKey, data: s.val() || {} };
  }
  const safe = toSafeNick(trimmed);
  const direct = await database.ref('kullanicilar/' + safe).once('value');
  if (direct.exists()) return { key: safe, data: direct.val() || {} };
  if (typeof resolveAccountKeyByNick === 'function') {
    const viaAlias = await resolveAccountKeyByNick(trimmed);
    if (viaAlias) return viaAlias;
  }
  // Fallback case-insensitive & displayNick scan
  const allSnap = await database.ref('kullanicilar').once('value');
  if (allSnap.exists()) {
    let found = null;
    allSnap.forEach(c => {
      if (found) return;
      const k = c.key;
      const val = c.val() || {};
      const dn = String(val.displayNick || '').trim();
      if (
        k === trimmed || k.toLowerCase() === trimmed.toLowerCase() ||
        toSafeNick(k) === safe || toSafeNick(k.replace(/_/g, '.')) === safe ||
        (dn && (dn.toLowerCase() === trimmed.toLowerCase() || toSafeNick(dn) === safe))
      ) {
        found = { key: k, data: val };
      }
    });
    if (found) return found;
  }
  return null;
}

window._adminSelectTarget = function(exactKey, displayNick) {
  const detay = document.getElementById('admin-detay-' + exactKey);
  if (detay) detay.classList.toggle('hidden');
  const inp = document.getElementById('admin-target-nick');
  if (inp) {
    inp.value = displayNick;
    inp.dataset.exactKey = exactKey;
    inp.dataset.exactLabel = displayNick;
  }
};

function switchAdminTab(tab) {
  ['karma', 'ban', 'yetki'].forEach(k => {
    const pane = document.getElementById('admin-pane-' + k);
    const btn = document.getElementById('admin-tab-' + k);
    if (pane) pane.classList.toggle('hidden', k !== tab);
    if (btn) btn.classList.toggle('active', k === tab);
  });
}

function openAdminPanel() {
  switchAdminTab('karma');
  const admS = document.getElementById('admin-user-search');
  if (admS) admS.value = '';
  database.ref('kullanicilar').once('value').then(snap => {
    let html = '';
    snap.forEach(child => {
      const u = child.val() || {};
      const exactKey = child.key;
      const keyLabel = exactKey.replace(/_/g, '.');
      const nick = u.displayNick || keyLabel;
      const oldIdTag = (u.displayNick && toSafeNick(u.displayNick) !== exactKey)
        ? `<span class="ml-1.5 text-[10px] font-mono text-zinc-500">(@${escapeHtml(exactKey)})</span>`
        : '';
      const date = u.sonGiris ? new Date(u.sonGiris).toLocaleString('tr-TR') : 'Bilinmiyor';
      const vipSt = getVipStatus(u, nick);
      const vipBadge = vipSt.isVip
        ? `<span class="ml-1.5 text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/[0.08] border border-[#c8a96e]/45 text-zinc-200">💎 VIP ${vipSt.allThreeDone ? '(3/3)' : '(ADMİN)'}</span>`
        : (u.vipRevoked ? '<span class="ml-1.5 text-[9px] font-mono px-1.5 py-0.5 rounded bg-red-950/60 border border-red-500/40 text-red-300">VIP İPTAL</span>' : '');
      const banBadge = (u.banned && u.banned.active)
        ? `<span class="ml-1.5 text-[9px] font-mono px-1.5 py-0.5 rounded bg-red-700/40 border border-red-500 text-red-200 font-bold">⚰️ BANLI (${escapeHtml(u.banned.mode || '503')})</span>`
        : '';
      const achIds = Object.keys(u.achievements || {});
      const achCount = achIds.length;
      const unlockedPills = achIds.length
        ? achIds.map(aid => {
            const cat = (typeof ACHIEVEMENTS_CATALOG !== 'undefined') ? ACHIEVEMENTS_CATALOG.find(a => a.id === aid) : null;
            const lbl = cat ? `${cat.icon} ${cat.name}` : aid;
            return `<button type="button" onclick="event.stopPropagation(); adminQuickRevokeAchievement('${escapeAttr(exactKey)}', '${escapeAttr(aid)}', '${escapeAttr(nick)}')" title="Tıkla: Bu başarımı kullanıcıdan anında al" class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-900/60 border border-white/15 hover:border-red-400 hover:bg-red-950/50 text-[10px] text-zinc-200 hover:text-red-200 transition-colors">${escapeHtml(lbl)} <span class="text-red-400 font-bold">✕</span></button>`;
          }).join('')
        : '<span class="text-zinc-500">Açık başarım yok.</span>';
      html += `
        <div class="kf-surface p-3.5">
          <div class="flex justify-between items-center cursor-pointer gap-2" onclick="_adminSelectTarget('${escapeAttr(exactKey)}', '${escapeAttr(nick)}')">
            <span class="font-display text-xl text-white tracking-wider truncate">${escapeHtml(nick)}${oldIdTag} ▾${vipBadge}${banBadge}</span>
            <span class="font-mono text-xs text-amber-400 font-bold shrink-0">🏆 ${achCount} · ⚡ ${formatKarma(u.karma, u.infiniteKarma)}</span>
          </div>
          <p class="font-mono text-[10px] text-zinc-500 mt-1">Son giriş: ${date}</p>
          <div id="admin-detay-${escapeAttr(exactKey)}" class="hidden mt-3 pt-3 border-t border-white/10 space-y-1.5 text-xs font-mono text-zinc-400">
            <p><span class="text-red-400">ANAHTAR:</span> ${escapeHtml(exactKey)} · <span class="text-red-400">ŞİFRE:</span> ${escapeHtml(u.sifre || 'Yok')}</p>
            <p><span class="text-red-400">REF:</span> ${escapeHtml(u.refKodu || 'Yok')} · <span class="text-red-400">YOL:</span> ${escapeHtml(u.yol || 'Seçilmemiş')}</p>
            <p><span class="text-red-400">IP:</span> ${escapeHtml(u.ip || 'Bilinmiyor')}</p>
            <p class="truncate"><span class="text-red-400">CİHAZ:</span> ${escapeHtml(u.cihaz || 'Bilinmiyor')}</p>
            <div class="pt-2 border-t border-white/10">
              <p class="text-[10px] text-[#e2caa0] mb-1.5">AÇIK BAŞARIMLAR (Kaldırmak için üstüne tıkla):</p>
              <div class="flex flex-wrap gap-1">${unlockedPills}</div>
            </div>
            <button onclick="openProfilePage('${escapeAttr(nick)}')" class="mt-2 font-mono text-[10px] text-sky-400 hover:underline">→ Profilini Aç</button>
          </div>
        </div>
      `;
    });
    document.getElementById('admin-user-list').innerHTML = html || '<p class="text-zinc-500 text-xs font-mono">Kullanıcı yok.</p>';
  });

  database.ref('referanslar').once('value').then(snap => {
    let rHtml = '';
    if (snap.exists()) {
      snap.forEach(c => {
        rHtml += `
          <div class="flex justify-between items-center bg-black/50 border border-white/10 rounded px-3 py-2">
            <span class="text-zinc-200">${escapeHtml(c.key)}</span>
            <div class="flex items-center gap-3">
              <span class="text-emerald-400 text-[10px]">AKTİF</span>
              <button onclick="adminDeleteRefCode('${escapeAttr(c.key)}')" class="text-zinc-500 hover:text-red-400 font-bold">✕</button>
            </div>
          </div>`;
      });
    } else {
      rHtml = '<p class="text-zinc-500">Aktif anahtar yok.</p>';
    }
    document.getElementById('admin-ref-list').innerHTML = rHtml;
  });

  // Populate Admin Trophy Grant/Revoke Selector (Kurucu Mirası & Özel başarımlar en üstte)
  const achSelect = document.getElementById('admin-ach-select');
  if (achSelect && Array.isArray(ACHIEVEMENTS_CATALOG)) {
    const prevVal = achSelect.value;
    const tierTr = { common: 'Sıradan', rare: 'Nadir', epic: 'Epik', legendary: 'Efsanevi', mythic: 'Mitik' };
    const sortedAchs = [...ACHIEVEMENTS_CATALOG].sort((a, b) => (b.adminOnly ? 1 : 0) - (a.adminOnly ? 1 : 0));
    achSelect.innerHTML = sortedAchs.map(a =>
      `<option value="${escapeAttr(a.id)}">${a.adminOnly ? '[ADMİN] ' : ''}${a.icon} ${escapeHtml(a.name)} (${tierTr[a.tier] || a.tier})</option>`
    ).join('');
    if (prevVal) achSelect.value = prevVal;
  }

  refreshAdminListUI();
  if (typeof refreshAdminBannedList === 'function') refreshAdminBannedList();
  openBackdropModal('admin-modal');
}

function closeAdminPanel() { closeBackdropModal('admin-modal'); }

async function adminSetKarma() {
  const nick = document.getElementById('admin-target-nick').value.trim();
  const val = parseInt(document.getElementById('admin-karma-val').value.trim(), 10);
  if (!nick || isNaN(val)) return;
  const target = await _adminResolveUserKey(nick);
  if (!target) { showToast('Kullanıcı bulunamadı.'); return; }
  logKarmaEvent('admin', val, 'İstihbarat Merkezi Müdahalesi', target.key);
  await database.ref('kullanicilar/' + target.key).update({ karma: val, infiniteKarma: false });
  showToast(`${nick} karması ${val} yapıldı.`);
  document.getElementById('admin-karma-val').value = '';
  openAdminPanel();
}

async function adminSetInfiniteKarma() {
  const nick = document.getElementById('admin-target-nick').value.trim();
  if (!nick) return;
  const target = await _adminResolveUserKey(nick);
  if (!target) { showToast('Kullanıcı bulunamadı.'); return; }
  await database.ref('kullanicilar/' + target.key).update({ infiniteKarma: true });
  showToast(`${nick} artık Onur Konuğu (∞)`);
  openAdminPanel();
}

window.adminToggleVipGrant = async function(grant) {
  if (!isAdminUser(getCurrentUser())) { showToast('SADECE ADMİNLER ERİŞEBİLİR.', true); return; }
  const nick = document.getElementById('admin-target-nick').value.trim();
  if (!nick) { showToast('Önce soldan hedef kod adını seç.'); return; }
  const target = await _adminResolveUserKey(nick);
  if (!target) { showToast(`"${nick}" kullanıcısı bulunamadı.`, true); return; }
  const u = target.data || {};
  const curVip = getVipStatus(u, nick);
  const payload = grant
    ? { vipGranted: true, vipRevoked: null }
    : { vipGranted: false, vipRevoked: curVip.allThreeDone ? true : null };
  await database.ref('kullanicilar/' + target.key).update(payload);
  showToast(grant ? `💎 ${nick} artık KADAVRA VIP!` : `✓ ${nick} VIP statüsü kaldırıldı!`, true);
  if (grant) sendNotification(nick, 'like', '<strong>İstihbarat Merkezi</strong> sana 💎 <strong>KADAVRA VIP</strong> statüsü tanımladı!');
  openAdminPanel();
};

async function adminSetCustomRole() {
  const nick = document.getElementById('admin-target-nick').value.trim();
  const role = document.getElementById('admin-custom-role').value.trim();
  if (!nick || !role) return;
  const target = await _adminResolveUserKey(nick);
  if (!target) { showToast('Kullanıcı bulunamadı.'); return; }
  await database.ref('kullanicilar/' + target.key).update({ adminRol: role });
  showToast('Özel unvan verildi.');
  document.getElementById('admin-custom-role').value = '';
  openAdminPanel();
}

async function adminClearCustomRole() {
  const nick = document.getElementById('admin-target-nick').value.trim();
  if (!nick) return;
  const target = await _adminResolveUserKey(nick);
  if (!target) { showToast('Kullanıcı bulunamadı.'); return; }
  await database.ref('kullanicilar/' + target.key).update({ adminRol: null });
  showToast('Özel unvan kaldırıldı.');
  openAdminPanel();
}

window.adminChangeUserNick = async function() {
  if (!isAdminUser(getCurrentUser())) { showToast('SADECE ADMİNLER ERİŞEBİLİR.', true); return; }
  const targetNick = document.getElementById('admin-target-nick')?.value.trim();
  const newNick = document.getElementById('admin-new-nick')?.value.trim();
  if (!targetNick) { showToast('Önce soldan hedef kod adını seç.'); return; }
  if (!newNick) { showToast('Yeni kod adını gir.'); return; }
  const res = await executeNicknameChange(targetNick, newNick, { isAdminFree: true });
  if (!res.ok) { showToast(res.error, true); return; }
  const inp = document.getElementById('admin-new-nick');
  if (inp) inp.value = '';
  showToast(`✓ ${res.oldDisplay} → ${res.displayNick} olarak güncellendi!`, true);
  if (typeof sendNotification === 'function') {
    sendNotification(res.accountKey, 'like', `<strong>İstihbarat Merkezi</strong> kod adını <strong>${escapeHtml(res.displayNick)}</strong> olarak güncelledi. Hem eski hem yeni adınla giriş yapabilirsin.`);
  }
  openAdminPanel();
};

window.adminGrantAchievement = async function() {
  if (!isAdminUser(getCurrentUser())) { showToast('SADECE ADMİNLER ERİŞEBİLİR.', true); return; }
  const nick = document.getElementById('admin-target-nick').value.trim();
  const achId = document.getElementById('admin-ach-select')?.value;
  if (!nick) { showToast('Önce soldan hedef kod adını seç.'); return; }
  if (!achId) { showToast('Verilecek başarımı seç.'); return; }
  const ach = ACHIEVEMENTS_CATALOG.find(a => a.id === achId);
  if (!ach) return;
  const target = await _adminResolveUserKey(nick);
  if (!target) { showToast(`"${nick}" kullanıcısı bulunamadı.`, true); return; }
  await database.ref(`kullanicilar/${target.key}`).update({
    [`achievements/${achId}`]: { unlockedAt: Date.now(), grantedByAdmin: true },
    [`revokedAchievements/${achId}`]: null
  });
  sendNotification(nick, 'like', `<strong>İstihbarat Merkezi</strong> sana <strong>${ach.icon} ${escapeHtml(ach.name)}</strong> başarımını takdim etti!`);
  showToast(`🏆 "${ach.name}" başarımı ${nick} dosyasına verildi!`, true);
  openAdminPanel();
};

window.adminRevokeAchievement = async function() {
  if (!isAdminUser(getCurrentUser())) { showToast('SADECE ADMİNLER ERİŞEBİLİR.', true); return; }
  const nick = document.getElementById('admin-target-nick').value.trim();
  const achId = document.getElementById('admin-ach-select')?.value;
  if (!nick) { showToast('Önce soldan hedef kod adını seç.'); return; }
  if (!achId) return;
  const ach = ACHIEVEMENTS_CATALOG.find(a => a.id === achId);
  const target = await _adminResolveUserKey(nick);
  if (!target) { showToast(`"${nick}" kullanıcısı bulunamadı.`, true); return; }
  // Hem başarımı sil hem revokedAchievements içine yaz ki sayfayı yenileyince otomatik geri açılmasın!
  await database.ref(`kullanicilar/${target.key}`).update({
    [`achievements/${achId}`]: null,
    [`revokedAchievements/${achId}`]: true
  });
  showToast(`✓ "${ach ? ach.name : achId}" başarımı ${nick} dosyasından kalıcı olarak alındı!`, true);
  openAdminPanel();
};

window.adminQuickRevokeAchievement = async function(exactKey, achId, nick) {
  if (!isAdminUser(getCurrentUser())) { showToast('SADECE ADMİNLER ERİŞEBİLİR.', true); return; }
  const ach = ACHIEVEMENTS_CATALOG.find(a => a.id === achId);
  if (!confirm(`"${nick}" kullanıcısından "${ach ? ach.name : achId}" başarımı alınsın mı?`)) return;
  await database.ref(`kullanicilar/${exactKey}`).update({
    [`achievements/${achId}`]: null,
    [`revokedAchievements/${achId}`]: true
  });
  showToast(`✓ "${ach ? ach.name : achId}" başarımı ${nick} dosyasından alındı!`, true);
  openAdminPanel();
};

window.adminGrantFounderToAll = function() {
  if (!isAdminUser(getCurrentUser())) { showToast('SADECE ADMİNLER ERİŞEBİLİR.', true); return; }
  if (!confirm('Kulüpteki tüm mevcut üyelere "🏛️ Sezon 1 Kurucu Mirası" başarımı verilsin mi?')) return;
  database.ref('kullanicilar').once('value').then(snap => {
    if (!snap.exists()) return;
    const updates = {};
    let count = 0;
    const now = Date.now();
    snap.forEach(c => {
      updates[`${c.key}/achievements/ach_season1`] = { unlockedAt: now, grantedByAdmin: true };
      updates[`${c.key}/revokedAchievements/ach_season1`] = null;
      count++;
    });
    database.ref('kullanicilar').update(updates).then(() => {
      showToast(`🏛️ Sezon 1 Kurucu Mirası ${count} üyeye geri verildi!`, true);
      openAdminPanel();
    });
  });
};

window.adminResetUserAchievements = async function() {
  if (!isAdminUser(getCurrentUser())) { showToast('SADECE ADMİNLER ERİŞEBİLİR.', true); return; }
  const nick = document.getElementById('admin-target-nick').value.trim();
  if (!nick) { showToast('Önce soldan hedef kod adını seç.'); return; }
  if (!confirm(`"${nick}" kullanıcısının TÜM başarımları, kupa eşiği ödül kayıtları, istatistik sayaçları ve seans oy sayacı sıfırlanacak. Emin misin?`)) return;
  const target = await _adminResolveUserKey(nick);
  if (!target) { showToast(`"${nick}" kullanıcısı bulunamadı.`, true); return; }
  await database.ref('kullanicilar/' + target.key).update({
    achievements: null,
    revokedAchievements: null,
    milestoneClaims: null,
    stats: null,
    votedMovieRounds: null
  });
  if (target.key === toSafeNick(getCurrentUser())) _initialAchSynced = true;
  showToast(`🏆 ${nick} başarımları ve sayaçları sıfırlandı!`, true);
  openAdminPanel();
};

window.adminResetAllAchievements = function() {
  if (!isAdminUser(getCurrentUser())) { showToast('SADECE ADMİNLER ERİŞEBİLİR.', true); return; }
  if (!confirm('DİKKAT: Kulüpteki TÜM üyelerin başarımları, kupa eşiği kayıtları ve sayaçları sıfırlanacak! Devam etmek istiyor musun?')) return;
  if (!confirm('SON ONAY: Tüm üyelerin kupa vitrini temizlensin mi?')) return;
  database.ref('kullanicilar').once('value').then(snap => {
    if (!snap.exists()) return;
    const updates = {};
    snap.forEach(c => {
      updates[`${c.key}/achievements`] = null;
      updates[`${c.key}/revokedAchievements`] = null;
      updates[`${c.key}/milestoneClaims`] = null;
      updates[`${c.key}/stats`] = null;
      updates[`${c.key}/votedMovieRounds`] = null;
    });
    database.ref('kullanicilar').update(updates).then(() => {
      _initialAchSynced = true;
      showToast('⚠️ TÜM KULÜBÜN BAŞARIMLARI SIFIRLANDI!', true);
      openAdminPanel();
    });
  });
};

window.adminResetUserMarket = async function() {
  if (!isAdminUser(getCurrentUser())) { showToast('SADECE ADMİNLER ERİŞEBİLİR.', true); return; }
  const nick = document.getElementById('admin-target-nick').value.trim();
  if (!nick) { showToast('Önce soldan hedef kod adını seç.'); return; }
  if (!confirm(`"${nick}" kullanıcısının Kara Borsa'dan satın aldığı TÜM kozmetikler ve kuşanılmış tema/çerçeve/giriş şovları sıfırlanacak. Emin misin?`)) return;
  const target = await _adminResolveUserKey(nick);
  if (!target) { showToast(`"${nick}" kullanıcısı bulunamadı.`, true); return; }
  await database.ref('kullanicilar/' + target.key).update({
    marketSatinAlimlar: null,
    marketAktif: null,
    ozelRol: null
  });
  if (target.key === toSafeNick(getCurrentUser())) {
    localStorage.removeItem('kadavra_my_theme');
    localStorage.removeItem('kadavra_my_clickfx');
    applyBodyTheme(null);
    setActiveClickVfx(null, false);
  }
  showToast(`🛒 ${nick} mağaza satın alımları ve aktif kozmetikleri sıfırlandı!`, true);
  openAdminPanel();
};

window.adminResetAllMarket = function() {
  if (!isAdminUser(getCurrentUser())) { showToast('SADECE ADMİNLER ERİŞEBİLİR.', true); return; }
  if (!confirm('DİKKAT: Kulüpteki TÜM üyelerin Kara Borsa satın alımları ve aktif kozmetikleri sıfırlanacak! Devam etmek istiyor musun?')) return;
  if (!confirm('SON ONAY: Tüm kulübün mağaza envanteri temizlensin mi?')) return;
  database.ref('kullanicilar').once('value').then(snap => {
    if (!snap.exists()) return;
    const updates = {};
    snap.forEach(c => {
      updates[`${c.key}/marketSatinAlimlar`] = null;
      updates[`${c.key}/marketAktif`] = null;
      updates[`${c.key}/ozelRol`] = null;
    });
    database.ref('kullanicilar').update(updates).then(() => {
      localStorage.removeItem('kadavra_my_theme');
      localStorage.removeItem('kadavra_my_clickfx');
      applyBodyTheme(null);
      setActiveClickVfx(null, false);
      showToast('⚠️ TÜM KULÜBÜN KARA BORSA ENVANTERİ SIFIRLANDI!', true);
      openAdminPanel();
    });
  });
};

function adminAddRefCode() {
  const code = document.getElementById('admin-new-ref').value.trim();
  if (!code) return;
  database.ref('referanslar/' + code).set(true);
  showToast(`Referans kodu eklendi: ${code}`);
  document.getElementById('admin-new-ref').value = '';
  openAdminPanel();
}

function adminDeleteRefCode(code) {
  if (confirm(`'${code}' kodunu sil?`)) {
    database.ref('referanslar/' + code).remove();
    showToast('Kod silindi.');
    openAdminPanel();
  }
}

function adminGrantAccess() {
  const nick = document.getElementById('admin-grant-nick').value.trim();
  if (!nick) return;
  database.ref(`sistem/adminler/${toSafeNick(nick)}`).set(true).then(() => {
    showToast('Admin yetkisi verildi.');
    document.getElementById('admin-grant-nick').value = '';
    refreshAdminListUI();
  });
}

function adminRevokeAccess() {
  const nick = document.getElementById('admin-grant-nick').value.trim();
  if (!nick) return;
  const safeNick = toSafeNick(nick);
  if (FOUNDER_ADMINS.includes(safeNick)) { showToast('Kurucuların yetkisi alınamaz.'); return; }
  database.ref(`sistem/adminler/${safeNick}`).remove().then(() => {
    showToast('Admin yetkisi alındı.');
    document.getElementById('admin-grant-nick').value = '';
    refreshAdminListUI();
  });
}

function refreshAdminListUI() {
  const div = document.getElementById('admin-current-list');
  if (!div) return;
  div.innerHTML = adminler.map(a => `<span class="px-2 py-0.5 rounded bg-red-600/15 border border-red-600/35 text-red-300">👑 ${escapeHtml(a)}</span>`).join('');
}

/* ==========================================================================
   VFX & ANİMASYON TEST STÜDYOSU (/test zula, gorev, yazitura, film, menu)
   — ZERO FIREBASE MUTATIONS! SAFE SANDBOX PREVIEWS! —
   ========================================================================== */

window.openTestStudioModal = function() {
  if (!isAdminUser(getCurrentUser())) {
    showToast('VFX TEST STÜDYOSU SADECE ADMİNLERE AÇIKTIR.', true);
    return;
  }
  const tsInp = document.getElementById('test-studio-search');
  if (tsInp) tsInp.value = '';
  const body = document.getElementById('test-studio-body');
  if (!body) return;

  const systemTests = [
    { icon: 'vault', title: 'Yeraltı Zulası Sandığı', code: '/test zula', desc: 'Hidrolik kilit açılışı, hologram çark ve ödül patlaması', fn: 'runDemoKasaTest()', cls: 'border-emerald-500/40 hover:border-emerald-400 bg-emerald-950/15' },
    { icon: 'calendar-check', title: 'Günlük Görev & 7. Gün', code: '/test gorev', desc: '7. gün altın konfeti şelalesi, damga ve görev dolumu', fn: 'runDemoDailyTest()', cls: 'border-sky-500/40 hover:border-sky-400 bg-sky-950/15' },
    { icon: 'coins', title: '3D Yazı Tura Düellosu', code: '/test yazitura', desc: 'Kabartmalı altın NCR / Lucky 38 3D para atışı ve konfeti', fn: 'runDemoCoinFlipTest()', cls: 'border-white/15 hover:border-[#c8a96e]/45 bg-zinc-900/15' },
    { icon: 'clapperboard', title: '35mm Film Açılış Perdesi', code: '/test film', desc: 'Sinema projektörü geri sayım radarı ve ikiz perde açılışı', fn: 'runDemoFilmIntroTest()', cls: 'border-rose-500/40 hover:border-rose-400 bg-rose-950/15' }
  ];

  const newAndTopEntrances = [
    ['🩸 Bloodborne', 'bloodborne', '#f43f5e'],
    ['⏱️ ZA WARUDO', 'dio', '#facc15'],
    ['🕷️ Spider-Verse', 'spider', '#38bdf8'],
    ['🌫️ Silent Hill', 'silenthill', '#ea580c'],
    ['🌴 Hotline Miami', 'hotline', '#ec4899'],
    ['⚠️ Evangelion NERV', 'eva', '#f97316'],
    ['🎭 MF DOOM', 'doom', '#4ade80'],
    ['🏍️ Akira Slide', 'akira', '#ef4444'],
    ['⚡ Sandevistan', 'sandevistan', '#facc15'],
    ['👑 #1 One-Eyed King', 'top1', '#f43f5e'],
    ['🪽 #2 Honorable One', 'top2', '#c084fc'],
    ['🦇 #3 Prince of Dark', 'top3', '#a855f7'],
    ['🏆 Platin Plaket (%100)', 'platin', '#e879f9']
  ];

  const classicEntrances = [
    ['🌑 Berserk Eclipse', 'berserk'],
    ['🌆 Blade Runner', 'bladerunner'],
    ['🧪 Heisenberg', 'heisenberg'],
    ['🎩 Wonder of U', 'wonder'],
    ['🌀 Tusk Act 4', 'tusk'],
    ['⚡ TF2 Meet The', 'uber'],
    ['🫠 Arkham Clayface', 'clayface'],
    ['☢️ Fallout Nuke', 'nuke'],
    ['🌌 Infinite Void', 'void'],
    ['🩸 Kan Yağmuru', 'kan'],
    ['🟩 Matrix', 'matrix'],
    ['🦇 Batman', 'batman'],
    ['✨ Hyperspace (1M)', 'sw'],
    ['⚙️ Vault 13 (1M)', 'vault'],
    ['💿 Platinum 808 (1M)', 'rap'],
    ['💍 Eye of Sauron (1M)', 'lotr'],
    ['🐉 Ice & Fire (1M)', 'got'],
    ['🌹 Godfather (1M)', 'mafia'],
    ['🏹 Requiem GER (1M)', 'ger'],
    ['🏛️ Ave Caesar (1M)', 'caesar'],
    ['🏜️ Shai-Hulud Dune (1M)', 'dune'],
    ['⚔️ Musashi Ronin (1M)', 'samurai'],
    ['🕳️ Gargantua Void (1M)', 'cosmic'],
    ['🐍 Big Boss Codec (1M)', 'mgs']
  ];

  const allThemesForStudio = [
    ...(karmaMarketItems.themes || []),
    ...(karmaMarketItems.top3 || []).filter(i => i.slot === 'themes')
  ];

  body.innerHTML = `
    <div>
      <p class="font-mono text-[10px] tracking-[0.3em] text-sky-400 uppercase mb-3">SİSTEM ANİMASYONLARI (KARMA & SÜRE ETKİLENMEZ)</p>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        ${systemTests.map(t => `
          <button type="button" onclick="${t.fn}" class="text-left p-4 rounded-xl border transition-all hover:-translate-y-0.5 flex items-start gap-3.5 ${t.cls}">
            <span class="w-10 h-10 rounded-lg bg-black/50 border border-white/15 flex items-center justify-center text-[#d4b06a] shrink-0"><i data-lucide="${t.icon}" class="w-5 h-5"></i></span>
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-2">
                <h3 class="font-display text-xl text-white tracking-wider leading-none">${t.title}</h3>
                <code class="font-mono text-[10px] px-2 py-0.5 rounded bg-black/70 text-zinc-200 border border-white/15 shrink-0">${t.code}</code>
              </div>
              <p class="text-[11px] text-zinc-400 mt-1.5 leading-snug">${t.desc}</p>
            </div>
          </button>
        `).join('')}
      </div>
    </div>

    <div>
      <p class="font-mono text-[10px] tracking-[0.3em] text-[#e2caa0] uppercase mb-3">36 MEGA TEMA CANLI ÖNİZLEME VİTRİNİ (10 SN)</p>
      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
        ${allThemesForStudio.map(th => {
          const tImg = typeof window.getThemeArtUrl === 'function' ? window.getThemeArtUrl(th.id) : '';
          return `
            <button type="button" onclick="closeTestStudioModal(); previewThemeTemporarily('${th.id}')" class="relative h-16 rounded-lg overflow-hidden border border-white/15 hover:border-[#d4b06a] text-left p-2.5 flex flex-col justify-end transition-all cursor-pointer group">
              ${tImg ? `<img src="${tImg}" alt="" loading="lazy" class="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:scale-105 transition-transform" />` : ''}
              <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent"></div>
              <span class="relative z-10 font-mono text-[9px] font-bold tracking-wider truncate" style="color:${th.accentHex || '#e2caa0'};">${escapeHtml(th.name)}</span>
            </button>`;
        }).join('')}
      </div>
    </div>

    <div>
      <p class="font-mono text-[10px] tracking-[0.3em] text-amber-400 uppercase mb-3">YENİ GİRİŞ ŞOVLARI & 🏆 TOP 3 BARONLAR</p>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        ${newAndTopEntrances.map(([label, code, color]) => `
          <button type="button" onclick="closeTestStudioModal(); testEntrance('${code}')" class="kf-surface p-3 text-left hover:border-white/40 transition-all flex items-center justify-between gap-2">
            <span class="font-display text-lg text-white tracking-wider truncate">${label}</span>
            <code class="font-mono text-[9px] px-1.5 py-0.5 rounded bg-black/70 border border-white/15 shrink-0" style="color:${color};">/test ${code}</code>
          </button>
        `).join('')}
      </div>
    </div>

    <div>
      <p class="font-mono text-[10px] tracking-[0.3em] text-rose-400 uppercase mb-3">💥 YENİ DOKUNMA / TIKLAMA VFX TESTLERİ (TIKLA & PATLAT)</p>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        ${(karmaMarketItems.clickFx || []).map(fx => `
          <button type="button" onclick="triggerClickVfxAt(event.clientX, event.clientY, '${fx.id}')" class="kf-surface p-2.5 text-center hover:border-white/40 transition-all">
            <span class="text-xl block">${fx.icon}</span>
            <span class="font-mono text-[10px] text-zinc-200 block truncate mt-1">${escapeHtml(fx.name)}</span>
          </button>
        `).join('')}
      </div>
    </div>

    <div>
      <p class="font-mono text-[10px] tracking-[0.3em] text-zinc-400 uppercase mb-3">TÜM KARA BORSA & 1M SON SEVİYE GİRİŞLERİ</p>
      <div class="flex flex-wrap gap-2">
        ${classicEntrances.map(([label, code]) => `
          <button type="button" onclick="closeTestStudioModal(); testEntrance('${code}')" class="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-red-600/25 border border-white/10 hover:border-red-500/50 text-xs font-mono text-zinc-200 transition-colors">
            ${label} <span class="text-zinc-500 ml-1">(${code})</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;

  openBackdropModal('test-studio-modal');
};

window.closeTestStudioModal = function() {
  closeBackdropModal('test-studio-modal');
};

window.runDemoKasaTest = function() {
  if (!isAdminUser(getCurrentUser())) { showToast('SADECE ADMİNLER ERİŞEBİLİR.', true); return; }
  closeTestStudioModal();
  _clearKasaDemoTimers();
  clearInterval(kasaInterval);

  const defBox = document.getElementById('kasa-default-box');
  const container = document.getElementById('kasa-anim-container');
  const track = document.getElementById('kasa-track');
  const wheel = document.getElementById('kasa-lock-wheel');
  const lid = document.getElementById('kasa-lid-group');
  const glow = document.getElementById('kasa-inner-glow');
  const flash = document.getElementById('kasa-flash');
  const chestSvg = document.getElementById('kasa-icon');
  const winBanner = document.getElementById('kasa-win-banner');
  const btn = document.getElementById('kasa-ac-btn');
  const timerText = document.getElementById('kasa-timer-text');
  const titleEl = document.getElementById('kasa-modal-title');

  if (!defBox || !container || !track) return;

  openBackdropModal('kasa-modal');
  container.classList.add('hidden');
  defBox.classList.remove('hidden');
  if (winBanner) winBanner.classList.add('hidden');
  if (timerText) timerText.classList.add('hidden');
  if (titleEl) {
    titleEl.textContent = 'YERALTI ZULASI [TEST MODU]';
    titleEl.className = 'font-display text-4xl text-sky-400 tracking-widest mb-1';
  }
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'KİLİT KIRILIYOR (DEMO)...';
  }

  const rewards = [
    { amount: 50000, name: 'KADAVRA HAZİNESİ', icon: '👑', hex: '#facc15', color: 'text-amber-400', bg: 'bg-gradient-to-b from-amber-900/50 to-black border-amber-400 shadow-[0_0_24px_rgba(250,204,21,0.45)]' },
    { amount: 10000, name: 'Baronun Zulası', icon: '💎', hex: '#ef4444', color: 'text-red-400', bg: 'bg-gradient-to-b from-red-900/50 to-black border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.4)]' },
    { amount: 5000, name: 'Büyük Vurgun', icon: '💰', hex: '#c084fc', color: 'text-[#e2caa0]', bg: 'bg-gradient-to-b from-zinc-900/45 to-black border-white/15' },
    { amount: 1000, name: 'Sıcak Para', icon: '💵', hex: '#38bdf8', color: 'text-sky-400', bg: 'bg-gradient-to-b from-sky-900/40 to-black border-sky-500' },
    { amount: 500, name: 'Harçlık', icon: '🪙', hex: '#4ade80', color: 'text-emerald-400', bg: 'bg-gradient-to-b from-emerald-900/40 to-black border-emerald-500' },
    { amount: 250, name: 'Bozukluk', icon: '🪙', hex: '#a1a1aa', color: 'text-zinc-300', bg: 'bg-gradient-to-b from-zinc-800/60 to-black border-zinc-600' }
  ];
  // Demo'da görsel şöleni tam göstermek için üst kademe ödüllerden seç
  const won = rewards[Math.floor(Math.random() * 3)];

  // ACT 1: Hidrolik kilit + sarsılma + kapak patlaması
  playSfx('vault', 0.75);
  if (window.gsap && wheel && lid && chestSvg) {
    gsap.set([wheel, lid, chestSvg, glow], { clearProps: 'all' });
    const tl = gsap.timeline();
    tl.to(wheel, { rotation: 540, duration: 0.75, ease: 'power2.in' }, 0)
      .to(chestSvg, { x: -4, duration: 0.05, repeat: 11, yoyo: true, ease: 'none' }, 0.2)
      .to(glow, { attr: { opacity: 0.95 }, scale: 1.4, transformOrigin: 'center', duration: 0.4 }, 0.6)
      .to(lid, { y: -22, rotation: -14, duration: 0.3, ease: 'back.out(2)' }, 0.82)
      .to(flash, { opacity: 0.85, duration: 0.1 }, 0.85)
      .to(flash, { opacity: 0, duration: 0.35 }, 0.95);
  }

  _kasaDemoTimers.push(setTimeout(() => {
    if (window.gsap && wheel && lid && chestSvg && glow) {
      gsap.set([wheel, lid, chestSvg, glow], { clearProps: 'all' });
    }
    defBox.classList.add('hidden');
    container.classList.remove('hidden');
    if (btn) btn.textContent = 'ŞANS ÇARKI DÖNÜYOR (DEMO)...';

    track.style.transition = 'none';
    track.style.transform = 'translateX(0px)';
    track.innerHTML = '';

    const totalItems = 62, winIdx = 52;
    for (let i = 0; i < totalItems; i++) {
      const r = i === winIdx ? won : rewards[Math.floor(Math.random() * rewards.length)];
      const el = document.createElement('div');
      el.className = `w-24 h-24 flex-shrink-0 flex flex-col items-center justify-center border-2 rounded-lg mx-1.5 ${r.bg}`;
      el.innerHTML = `<span class="text-3xl">${r.icon}</span><span class="text-xs font-mono font-extrabold ${r.color} mt-1">${r.amount.toLocaleString('tr-TR')}</span>`;
      track.appendChild(el);
    }

    const tickTimes = [100, 190, 290, 400, 520, 660, 820, 1000, 1210, 1460, 1750, 2090, 2490, 2960, 3520, 4180, 4880];
    tickTimes.forEach(ms => _kasaDemoTimers.push(setTimeout(() => playSfx('tick', 0.55), ms)));

    void track.offsetWidth;
    const itemPitch = 108;
    const finalX = -((winIdx * itemPitch) + 54 - (container.offsetWidth / 2) + (Math.floor(Math.random() * 40) - 20));
    track.style.transition = 'transform 5.2s cubic-bezier(0.12, 0.88, 0.14, 1)';
    track.style.transform = `translateX(${finalX}px)`;

    _kasaDemoTimers.push(setTimeout(() => {
      playSfx('chest_open');
      const winEl = track.children[winIdx];
      if (winEl) winEl.classList.add('ring-2', 'ring-white', 'scale-110', 'transition-transform');
      const rect = container.getBoundingClientRect();
      spawnConfettiBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, [won.hex, '#ffffff', '#facc15', '#4ade80'], 110);

      _kasaDemoTimers.push(setTimeout(() => {
        container.classList.add('hidden');
        defBox.classList.remove('hidden');
        if (winBanner) {
          document.getElementById('kasa-win-icon').textContent = won.icon;
          document.getElementById('kasa-win-title').textContent = `${won.name} (TEST)`;
          const amtEl = document.getElementById('kasa-win-amount');
          winBanner.classList.remove('hidden');
          if (window.gsap) {
            const counter = { val: 0 };
            gsap.fromTo(winBanner, { scale: 0.65, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(1.7)' });
            gsap.to(counter, {
              val: won.amount, duration: 0.9, ease: 'power2.out',
              onUpdate: () => { amtEl.textContent = `+${Math.round(counter.val).toLocaleString('tr-TR')} KARMA`; }
            });
          } else {
            amtEl.textContent = `+${won.amount.toLocaleString('tr-TR')} KARMA`;
          }
        }
        showToast(`TEST TAMAMLANDI (+${won.amount.toLocaleString('tr-TR')} DEMO — KARMA DEĞİŞMEDİ)`, true);

        _kasaDemoTimers.push(setTimeout(() => {
          if (winBanner) winBanner.classList.add('hidden');
          checkKasaStatus();
        }, 2800));
      }, 900));
    }, 5300));
  }, 1080));
};

window.runDemoDailyTest = function() {
  if (!isAdminUser(getCurrentUser())) { showToast('SADECE ADMİNLER ERİŞEBİLİR.', true); return; }
  closeTestStudioModal();
  openBackdropModal('daily-modal');

  const streakBox = document.getElementById('streak-days-container');
  const tasksBox = document.getElementById('daily-tasks-container');
  const streakCard = document.getElementById('streak-card');
  if (!streakBox || !tasksBox) return;

  document.getElementById('streak-kasa-btn')?.remove();
  document.getElementById('daily-demo-replay-btn')?.remove();

  streakBox.innerHTML = '';
  for (let i = 1; i <= 7; i++) {
    if (i < 7) {
      streakBox.innerHTML += `
        <div class="daily-day-card h-14 rounded-lg flex flex-col items-center justify-center bg-gradient-to-b from-sky-500/25 to-sky-900/35 border border-sky-400/60 text-sky-300">
          <span class="font-mono text-xs font-extrabold">G${i}</span>
          <span class="font-mono text-[9px] text-emerald-300 font-bold">✓ ALINDI</span>
        </div>`;
    } else {
      streakBox.innerHTML += `
        <button id="demo-day7-btn" type="button" onclick="triggerDemoDay7Claim(this)" class="daily-day-card h-14 rounded-lg flex flex-col items-center justify-center bg-gradient-to-b from-amber-300 to-amber-500 text-black border-2 border-yellow-200 hover:scale-105 transition-transform shadow-[0_0_24px_rgba(251,191,36,0.85)] cursor-pointer">
          <span class="font-mono text-xs font-black leading-none">🎁</span>
          <span class="font-mono text-[9px] font-extrabold mt-0.5">ZULA</span>
        </button>`;
    }
  }

  tasksBox.innerHTML = [
    { desc: 'Kulüp sohbetine 3 mesaj gönder.', karma: 15, target: '3/3' },
    { desc: 'Herhangi bir film/diziye not bırak.', karma: 20, target: '1/1' },
    { desc: 'Zar atarak rastgele bir film aç.', karma: 10, target: '1/1' }
  ].map((t, idx) => `
    <div class="kf-surface p-3.5">
      <div class="flex items-center justify-between gap-3 mb-2">
        <span class="text-sm text-zinc-200">${t.desc} <span class="text-amber-400 font-mono text-xs ml-1">+${t.karma}</span></span>
        <span id="demo-task-badge-${idx}" class="font-mono text-[10px] px-2 py-0.5 rounded bg-white/5 text-zinc-400">0/${t.target.split('/')[1]}</span>
      </div>
      <div class="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
        <div id="demo-task-bar-${idx}" class="h-full bg-sky-500 transition-all duration-700" style="width:15%;"></div>
      </div>
    </div>
  `).join('');

  if (streakCard) {
    const replay = document.createElement('button');
    replay.id = 'daily-demo-replay-btn';
    replay.className = 'kf-btn w-full mt-4 py-2 text-base bg-sky-500/20 hover:bg-sky-500 text-sky-300 hover:text-black border border-sky-400/50';
    replay.textContent = '🔄 GÜNLÜK ÖDÜL TESTİNİ TEKRARLA (DEMO)';
    replay.onclick = () => runDemoDailyTest();
    streakCard.appendChild(replay);
  }

  if (window.gsap) {
    gsap.from(streakBox.querySelectorAll('.daily-day-card'), {
      y: 18, scale: 0.84, opacity: 0, duration: 0.36, stagger: 0.05, ease: 'back.out(1.6)', clearProps: 'transform,opacity'
    });
  }

  // Animate daily tasks completing + auto-fire Day 7 Golden Fountain!
  [0, 1, 2].forEach(idx => {
    setTimeout(() => {
      const bar = document.getElementById(`demo-task-bar-${idx}`);
      const badge = document.getElementById(`demo-task-badge-${idx}`);
      if (bar) { bar.style.width = '100%'; bar.className = 'h-full bg-emerald-500 transition-all duration-500'; }
      if (badge) { badge.textContent = '✓ TAMAM (DEMO)'; badge.className = 'font-mono text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold'; }
      playSfx('tick', 0.45);
    }, 320 + idx * 210);
  });

  setTimeout(() => {
    const day7Btn = document.getElementById('demo-day7-btn');
    if (day7Btn && !day7Btn.dataset.claimed) triggerDemoDay7Claim(day7Btn);
  }, 980);
};

window.triggerDemoDay7Claim = function(btn) {
  if (!btn || btn.dataset.claimed) return;
  btn.dataset.claimed = '1';
  const rect = btn.getBoundingClientRect();
  playSfx('chest_open');
  spawnConfettiBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, ['#facc15', '#38bdf8', '#ffffff', '#c084fc', '#4ade80'], 100);
  if (window.gsap) {
    gsap.fromTo(btn, { scale: 1.42 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1.2, 0.45)' });
  }
  btn.innerHTML = '<span class="font-mono text-xs font-black">✓</span><span class="font-mono text-[9px] font-bold">ALINDI</span>';
  showMojaveFloatingKarma(350);
  showToast('7. GÜN ÖDÜL ANİMASYONU TEST EDİLDİ (DEMO — KARMA DEĞİŞMEDİ)', true);
};

window.runDemoCoinFlipTest = function() {
  if (!isAdminUser(getCurrentUser())) { showToast('SADECE ADMİNLER ERİŞEBİLİR.', true); return; }
  closeTestStudioModal();
  const user = getCurrentUser() || 'LEJYONER';
  openBackdropModal('mojave-modal');
  document.querySelectorAll('.casino-tab').forEach(b => {
    const active = b.id === 'casino-tab-pvp';
    b.className = `casino-tab kf-btn px-3 sm:px-4 py-2 text-sm sm:text-lg border ${
      active ? 'bg-red-600/20 border-red-500 text-red-400' : 'bg-white/[0.02] border-white/10 text-zinc-400 hover:text-white'
    }`;
  });
  const isWin = Math.random() < 0.68;
  playCoinFlipShow(user, 'MR. HOUSE', 'Yazı', isWin, 50000, true, true);
};

window.runDemoFilmIntroTest = function() {
  if (!isAdminUser(getCurrentUser())) { showToast('SADECE ADMİNLER ERİŞEBİLİR.', true); return; }
  closeTestStudioModal();
  _isDemoFilmIntro = true;
  const overlay = document.getElementById('player-overlay');
  const loader = document.getElementById('player-loader');
  const logoImg = document.getElementById('player-movie-logo');
  const titleText = document.getElementById('player-movie-title');
  const badge = document.getElementById('player-telemetry-badge');
  const cL = document.getElementById('player-curtain-l');
  const cR = document.getElementById('player-curtain-r');
  const stage = document.getElementById('player-intro-stage');
  const frame = document.getElementById('player-frame');

  if (!overlay || !loader) return;
  if (frame) frame.src = '';
  overlay.classList.remove('hidden');
  overlay.classList.add('flex', 'controls-awake');
  document.body.style.overflow = 'hidden';

  loader.classList.remove('crt-off');
  loader.style.display = 'flex';
  if (cL) cL.style.transform = 'translateX(0%)';
  if (cR) cR.style.transform = 'translateX(0%)';
  if (stage) { stage.style.opacity = '1'; stage.style.transform = 'scale(1)'; }
  if (badge) badge.textContent = '35MM PROJEKTÖR // TEST MODU // DEMO REEL';
  if (logoImg) logoImg.classList.add('hidden');
  if (titleText) {
    titleText.textContent = 'KADAVRAFLIX // 35MM';
    titleText.classList.remove('hidden');
  }

  if (_playerLoaderTimer1) clearTimeout(_playerLoaderTimer1);
  if (_playerLoaderTimer2) clearTimeout(_playerLoaderTimer2);

  _startPlayerProjectorCanvas(2350);
  playSfx('projector', 0.85);
  if (window.gsap && stage) {
    _playerIntroGsapTl = gsap.timeline();
    _playerIntroGsapTl.from(stage, { scale: 0.84, opacity: 0, duration: 0.55, ease: 'power3.out' }, 0.05);
  }
  _playerLoaderTimer1 = setTimeout(() => skipPlayerLoader(), 2450);
};

/* Mobile Touch Swipe on Hero Carousel */
function setupHeroTouchSwipe() {
  const hero = document.getElementById('hero');
  if (!hero || hero.dataset.swipeReady) return;
  hero.dataset.swipeReady = '1';
  let startX = 0, startY = 0;

  hero.addEventListener('touchstart', e => {
    if (!e.touches || !e.touches.length) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });

  hero.addEventListener('touchend', e => {
    if (!heroItems.length || !e.changedTouches || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      heroIndex = dx < 0
        ? (heroIndex + 1) % heroItems.length
        : (heroIndex - 1 + heroItems.length) % heroItems.length;
      renderHero(heroItems[heroIndex]);
      renderHeroDots();
    }
  }, { passive: true });
}

/* ==========================================================================
   🎬 GECENİN SEANSI — CANLI KULÜP OYLAMASI (2X KARMA + VIP 2X OY)
   ========================================================================== */

let _movieNightSeeding = false;

async function _seedDefaultMovieNightRound() {
  if (_movieNightSeeding) return;
  _movieNightSeeding = true;
  try {
    const ids = [550, 335984, 670]; // Fight Club, Blade Runner 2049, Oldboy
    const movies = await Promise.all(ids.map(id => tmdb(`/movie/${id}`).catch(() => null)));
    const candidates = movies.filter(m => m && m.id && m.poster_path).map(m => ({
      id: m.id,
      title: m.title || m.original_title || 'Kült Film',
      poster_path: m.poster_path || '',
      backdrop_path: m.backdrop_path || '',
      vote_average: m.vote_average || 8.0,
      year: (m.release_date || '').slice(0, 4) || ''
    }));
    if (candidates.length >= 2) {
      await database.ref('gecenin_seansi').set({
        roundId: 'round_' + Date.now(),
        createdAt: Date.now(),
        candidates,
        votes: {}
      });
    }
  } catch (e) {
  } finally {
    _movieNightSeeding = false;
  }
}

function listenMovieNight() {
  if (_movieNightListenerAttached) return;
  _movieNightListenerAttached = true;

  database.ref('gecenin_seansi').on('value', snap => {
    const grid = document.getElementById('movie-night-grid');
    if (!grid) return;
    if (!snap.exists() || !snap.val().candidates || !snap.val().candidates.length) {
      _seedDefaultMovieNightRound();
      return;
    }

    const data = snap.val();
    const candidates = Array.isArray(data.candidates) ? data.candidates : Object.values(data.candidates);
    const votesMap = data.votes || {};
    _movieNightRoundId = data.roundId || 'round_default';

    const me = getCurrentUser();
    const mySafe = me ? toSafeNick(me) : '';
    const myVote = mySafe && votesMap[mySafe] ? votesMap[mySafe] : null;

    const scores = {};
    let totalWeight = 0;
    candidates.forEach(c => { scores[String(c.id)] = 0; });
    Object.values(votesMap).forEach(v => {
      if (!v || !v.movieId) return;
      const w = Number(v.weight) || 1;
      const key = String(v.movieId);
      if (scores[key] !== undefined) {
        scores[key] += w;
        totalWeight += w;
      }
    });

    let leaderId = candidates[0] ? String(candidates[0].id) : null;
    let maxScore = -1;
    candidates.forEach(c => {
      const sc = scores[String(c.id)] || 0;
      if (sc > maxScore) { maxScore = sc; leaderId = String(c.id); }
    });
    _movieNightWinnerId = leaderId;

    const isVip = getVipStatus(_liveUserData, me).isVip;

    grid.innerHTML = candidates.map(c => {
      const cid = String(c.id);
      const sc = scores[cid] || 0;
      const pct = totalWeight > 0 ? Math.round((sc / totalWeight) * 100) : 0;
      const isLeader = cid === leaderId && totalWeight > 0;
      const isMyPick = myVote && String(myVote.movieId) === cid;
      const poster = c.poster_path ? `${IMG_BASE}w342${c.poster_path}` : '';

      return `
        <div class="relative rounded-xl overflow-hidden border transition-all p-3.5 flex gap-3.5 ${
          isLeader
            ? 'border-[#c8a96e]/45 bg-gradient-to-br from-zinc-800/90 to-zinc-900/95 shadow-[0_0_26px_rgba(192,38,211,0.22)]'
            : 'border-white/10 bg-black/45 hover:border-[#c8a96e]/45'
        }">
          <div onclick="searchSelect(${c.id}, 'movie')" class="w-20 sm:w-24 aspect-[2/3] rounded-lg overflow-hidden bg-zinc-900 border border-white/15 shrink-0 cursor-pointer group relative">
            ${poster ? `<img src="${poster}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform" />` : ''}
            ${isLeader ? '<span class="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-white text-black font-mono text-[8px] font-bold shadow">2X KARMA</span>' : ''}
          </div>
          <div class="flex-1 min-w-0 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between gap-1.5 mb-1">
                <span class="font-mono text-[10px] ${isLeader ? 'text-[#e2caa0] font-bold' : 'text-zinc-400'}">${isLeader ? '🔥 GECENİN LİDERİ' : (c.year || 'KÜLT SEÇKİ')}</span>
                <span class="font-mono text-[10px] text-amber-400 font-bold">★ ${c.vote_average ? Number(c.vote_average).toFixed(1) : '8.0'}</span>
              </div>
              <h3 onclick="searchSelect(${c.id}, 'movie')" class="font-display text-2xl text-white tracking-wider leading-tight truncate cursor-pointer hover:text-[#e2caa0] transition-colors">${escapeHtml(c.title)}</h3>
              <div class="mt-2.5">
                <div class="flex items-center justify-between font-mono text-[10px] mb-1">
                  <span class="text-zinc-400">${sc} OY PUANI</span>
                  <span class="text-[#e2caa0] font-bold">${pct}%</span>
                </div>
                <div class="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                  <div class="h-full rounded-full transition-all duration-500 ${isLeader ? 'bg-gradient-to-r from-[#c8a96e] to-[#f0ddb4]' : 'bg-white/35'}" style="width:${pct}%;"></div>
                </div>
              </div>
            </div>
            <div class="flex items-center gap-2 mt-3">
              <button type="button" onclick="voteMovieNight(${c.id})" class="kf-btn flex-1 py-1.5 text-sm ${
                isMyPick
                  ? 'bg-emerald-600/30 border border-emerald-400 text-emerald-200'
                  : 'kf-btn-primary'
              }">${isMyPick ? '✓ OYUN BURADA' : (isVip ? '🗳️ OY VER (2X)' : '🗳️ OY VER')}</button>
              <button type="button" onclick="searchSelect(${c.id}, 'movie')" class="kf-btn kf-btn-ghost px-2.5 py-1.5 text-xs">🎬</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  });
}

window.voteMovieNight = function(movieId) {
  const user = getCurrentUser();
  if (!user) { showToast('Oy vermek için giriş yapmalısın.'); return; }
  const safeNick = toSafeNick(user);
  const roundId = _movieNightRoundId || 'round_default';
  const vip = getVipStatus(_liveUserData, user);
  const weight = vip.isVip ? 2 : 1;

  database.ref(`gecenin_seansi/votes/${safeNick}`).set({
    user,
    movieId: Number(movieId),
    weight,
    timestamp: Date.now()
  }).then(() => {
    playSfx('coin');
    showToast(vip.isVip ? '💎 VIP OYUN KAYDEDİLDİ (2X AĞIRLIK)!' : 'GECENİN SEANSI OYUN KAYDEDİLDİ!', true);

    // Count sessionVotes once per unique round so members progress honestly toward 20-vote VIP!
    const roundFlagRef = database.ref(`kullanicilar/${safeNick}/votedMovieRounds/${roundId}`);
    roundFlagRef.once('value').then(s => {
      if (!s.exists()) {
        roundFlagRef.set(Date.now());
        incrementUserStat('sessionVotes', 1);
      }
    });
  });
};

window.adminStartNewMovieNightRound = async function() {
  if (!isAdminUser(getCurrentUser())) { showToast('SADECE ADMİNLER YENİ TUR BAŞLATABİLİR.', true); return; }
  showToast('Yeni kült film üçlüsü seçiliyor...');
  try {
    const page = Math.floor(Math.random() * 8) + 1;
    const data = await tmdb('/movie/top_rated', { page });
    const pool = (data.results || []).filter(m => m.poster_path && m.backdrop_path && (m.vote_average || 0) >= 7.5);
    const shuffled = pool.sort(() => 0.5 - Math.random()).slice(0, 3);
    if (shuffled.length < 3) { showToast('Yeterli aday bulunamadı, tekrar dene.'); return; }

    const candidates = shuffled.map(m => ({
      id: m.id,
      title: m.title || m.original_title || 'Kült Film',
      poster_path: m.poster_path || '',
      backdrop_path: m.backdrop_path || '',
      vote_average: m.vote_average || 8.0,
      year: (m.release_date || '').slice(0, 4) || ''
    }));
    await database.ref('gecenin_seansi').set({
      roundId: 'round_' + Date.now(),
      createdAt: Date.now(),
      candidates,
      votes: {}
    });
    playSfx('win');
    showToast('🎬 YENİ GECENİN SEANSI TURU BAŞLATILDI!', true);
  } catch (e) {
    showToast('TMDB bağlantısında sorun oluştu.');
  }
};

/* ==========================================================================
   💎 KADAVRA VIP MERKEZİ MODALI (ÜCRETSİZ, EMEĞE DAYALI)
   ========================================================================== */

window.openVipModal = function() {
  const user = getCurrentUser();
  if (!user) { showToast('Önce giriş yapmalısın.'); return; }
  const body = document.getElementById('vip-modal-body');
  if (!body) return;
  body.innerHTML = '<p class="text-center font-mono text-xs text-zinc-400 py-8">VIP durumu kontrol ediliyor...</p>';
  openBackdropModal('vip-modal');

  database.ref(`kullanicilar/${toSafeNick(user)}`).once('value').then(snap => {
    const d = snap.val() || {};
    _liveUserData = d;
    const vip = getVipStatus(d, user);

    const progressCard = (icon, title, sub, cur, goal, done) => {
      const pct = Math.min(100, Math.round((cur / goal) * 100));
      return `
        <div class="kf-surface p-4 ${done ? '!border-emerald-400/60 bg-emerald-950/15' : '!border-white/15'}">
          <div class="flex items-center justify-between gap-2 mb-1.5">
            <span class="font-display text-xl text-white tracking-wider">${icon} ${title}</span>
            <span class="font-mono text-xs font-bold ${done ? 'text-emerald-300' : 'text-[#e2caa0]'}">${done ? '✓ TAMAM' : `${cur} / ${goal}`}</span>
          </div>
          <p class="font-mono text-[10px] text-zinc-400 mb-2.5">${sub}</p>
          <div class="h-2 w-full bg-white/10 rounded-full overflow-hidden">
            <div class="h-full rounded-full transition-all duration-700 ${done ? 'bg-emerald-400' : 'bg-gradient-to-r from-[#c8a96e] to-[#f0ddb4]'}" style="width:${pct}%;"></div>
          </div>
        </div>
      `;
    };

    const unlockReason = vip.allThreeDone
      ? '3/3 Tüm Sadakat Şartları Tamamlanarak Kazanıldı (20 İnceleme + 30 Gün Seri + 20 Seans Oyu)'
      : 'İstihbarat Merkezi / Kurucu Yetkisiyle Aktif';
    const overallPct = Math.round((vip.completedCount / 3) * 100);

    body.innerHTML = `
      <div class="rounded-xl p-5 border ${vip.isVip ? 'border-[#c8a96e]/45 bg-gradient-to-r from-zinc-800/90 to-zinc-900/95 shadow-[0_0_32px_rgba(200,169,110,0.15)]' : 'border-white/15 bg-black/50'}">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex-1 min-w-[220px]">
            <span class="font-mono text-[10px] tracking-[0.3em] uppercase ${vip.isVip ? 'text-emerald-300' : 'text-[#e2caa0]'}">${vip.isVip ? '✓ STATÜN AKTİF' : `🔒 ${vip.completedCount} / 3 GÖREV TAMAMLANDI`}</span>
            <h3 class="font-display text-3xl text-white tracking-widest mt-0.5">${vip.isVip ? 'KADAVRA VIP ÜYESİSİN' : 'ÜÇ GÖREVİ BİRDEN TAMAMLA'}</h3>
            <p class="text-xs text-zinc-300 mt-1">${vip.isVip ? unlockReason : 'Kadavra VIP kesinlikle para ile satılmaz. Aşağıdaki 3 şartın ÜÇÜNÜ BİRDEN tamamladığında anında ve ücretsiz açılır!'}</p>
            ${!vip.isVip ? `
              <div class="mt-3">
                <div class="flex justify-between font-mono text-[10px] text-zinc-200 mb-1">
                  <span>GENEL VIP İLERLEMESİ</span>
                  <span>${vip.completedCount} / 3 (${overallPct}%)</span>
                </div>
                <div class="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                  <div class="h-full rounded-full bg-gradient-to-r from-[#c8a96e] via-[#c8a96e] to-emerald-400 transition-all duration-700" style="width:${overallPct}%;"></div>
                </div>
              </div>
            ` : ''}
          </div>
          ${vip.isVip ? `
            <div class="flex flex-wrap gap-2">
              <button onclick="closeVipModal(); if(!chatOpen) toggleChat(); switchChatRoom('vip');" class="kf-btn kf-btn-primary px-4 py-2 text-base">💎 VIP SALONU</button>
              <button onclick="closeVipModal(); openSettings();" class="kf-btn kf-btn-ghost px-4 py-2 text-base">⚙️ VIP AYARLARI</button>
            </div>
          ` : ''}
        </div>
      </div>

      <div>
        <p class="font-mono text-[10px] tracking-[0.28em] text-zinc-400 uppercase mb-3">AÇILMA ŞARTLARI (ÜÇÜNÜN DE TAMAMLANMASI GEREKLİ)</p>
        <div class="space-y-3">
          ${progressCard('✍️', '20 FİLM / DİZİ İNCELEMESİ', 'Onaylı ya da şukulu olmasına gerek yok — Yeraltından Notlar\'a 20 inceleme bırak.', vip.reviews, vip.reviewsGoal, vip.byReviews)}
          ${progressCard('🔥', '30 GÜNLÜK GİRİŞ SERİSİ', 'Üst üste 30 gün kulübe giriş yaparak demir sadakatini kanıtla.', vip.streak, vip.streakGoal, vip.byStreak)}
          ${progressCard('🗳️', '20 GECENİN FİLMİ OYLAMASI', 'Ana sayfadaki Gecenin Seansı oylamalarına 20 farklı turda katıl.', vip.votes, vip.votesGoal, vip.byVotes)}
        </div>
      </div>

      <div>
        <p class="font-mono text-[10px] tracking-[0.28em] text-[#e2caa0] uppercase mb-3">💎 KADAVRA VIP AYRICALIKLARI</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div class="kf-surface p-3.5"><strong class="text-[#e2caa0] block mb-0.5">💬 Gizli VIP Salonu</strong><span class="text-zinc-400">Kulüp sohbetinde yalnızca VIP üyelere açık gizli sohbet odası.</span></div>
          <div class="kf-surface p-3.5"><strong class="text-[#e2caa0] block mb-0.5">⚡ +%20 Karma Çarpanı</strong><span class="text-zinc-400">İzleme, inceleme, şuku, günlük bonus ve zulada kalıcı +%20 ekstra Karma.</span></div>
          <div class="kf-surface p-3.5"><strong class="text-[#e2caa0] block mb-0.5">🗳️ 2X Seans Oyu</strong><span class="text-zinc-400">Gecenin Seansı oylamalarında oyun 2 puan değerinde sayılır.</span></div>
          <div class="kf-surface p-3.5"><strong class="text-[#e2caa0] block mb-0.5">🖼️ Çift Kozmetik Katman</strong><span class="text-zinc-400">Mega Tema arka planı üstüne ayrı Avatar Çerçevesini birlikte tak.</span></div>
          <div class="kf-surface p-3.5"><strong class="text-[#e2caa0] block mb-0.5">🏷️ Özel 1 Kelimelik VIP Mühür</strong><span class="text-zinc-400">Ayarlardan kendine özel elmas mühür kelimesi yaz (sohbet & profilde parlar).</span></div>
          <div class="kf-surface p-3.5"><strong class="text-[#e2caa0] block mb-0.5">🎵 VIP Karşılama & Spektrum</strong><span class="text-zinc-400">Profiline girenlere VIP şeridi açılır ve müzik çalarda canlı spektrum dans eder.</span></div>
        </div>
      </div>
    `;
  });
};

window.closeVipModal = function() { closeBackdropModal('vip-modal'); };

/* ==========================================================================
   🏆 62-TROPHY KUPA VİTRİNİ MODALI (KARMA SIFIRLANSA BİLE KALICI!)
   ========================================================================== */

window.openAchievementsModal = function() {
  const user = getCurrentUser();
  if (!user) { showToast('Önce giriş yapmalısın.'); return; }
  const achInp = document.getElementById('ach-search-input');
  if (achInp) achInp.value = '';
  openBackdropModal('achievements-modal');

  database.ref(`kullanicilar/${toSafeNick(user)}`).once('value').then(snap => {
    const d = snap.val() || {};
    _liveUserData = d;
    evaluateAndUnlockAchievements(d, user, true);
    // Re-read slightly merged state so newly unlocked appear immediately (respecting admin revokes!)
    const unlockedMap = { ...(d.achievements || {}) };
    const revokedMap = d.revokedAchievements || {};
    const ctx = buildAchievementContext(d, user);
    ACHIEVEMENTS_CATALOG.forEach(a => {
      if (!unlockedMap[a.id] && !revokedMap[a.id] && !a.adminOnly && a.check(ctx)) unlockedMap[a.id] = { unlockedAt: Date.now() };
    });
    _liveUserData = { ...d, achievements: unlockedMap };
    _activeAchCategory = 'all';
    renderAchievementsModalUI();
  });
};

window.closeAchievementsModal = function() { closeBackdropModal('achievements-modal'); };

window.setAchCategory = function(catId) {
  _activeAchCategory = catId || 'all';
  renderAchievementsModalUI();
};

window.claimAchievementMilestone = function(msId) {
  const user = getCurrentUser();
  if (!user) return;
  const ms = ACHIEVEMENT_MILESTONES.find(m => m.id === msId);
  if (!ms) return;
  const safeNick = toSafeNick(user);

  database.ref('kullanicilar/' + safeNick).once('value').then(snap => {
    const d = snap.val() || {};
    const unlockedCount = Object.keys(d.achievements || {}).length;
    const claims = d.milestoneClaims || {};
    if (claims[msId]) {
      showToast('Bu eşik ödülünü zaten aldın.');
      return;
    }
    if (unlockedCount < ms.count) {
      showToast(`Bu ödül için ${ms.count} başarım gerekli (Şu an: ${unlockedCount}).`, true);
      return;
    }

    const updates = { [`milestoneClaims/${msId}`]: Date.now() };
    if (!d.infiniteKarma && ms.karma > 0) {
      updates.karma = (Number(d.karma) || 0) + ms.karma;
    }
    (ms.cosmetics || []).forEach(c => {
      updates[`marketSatinAlimlar/${c.slot}/${c.id}`] = true;
    });

    database.ref('kullanicilar/' + safeNick).update(updates).then(() => {
      if (!d.infiniteKarma && ms.karma > 0) {
        logKarmaEvent('milestone', ms.karma, `Kupa Eşiği (${ms.count}): ${ms.title}`);
      }
      playSfx('chest_open');
      const isPlatinum = ms.count >= 62;
      spawnConfettiBurst(
        window.innerWidth / 2,
        window.innerHeight / 2,
        isPlatinum ? ['#e879f9', '#facc15', '#38bdf8', '#ffffff', '#f43f5e'] : ['#c084fc', '#facc15', '#ffffff', '#34d399'],
        isPlatinum ? 160 : 85
      );
      if (isPlatinum) {
        playEntranceShow('ent-ach-platinum', user);
      }
      showToast(`🏆 ${ms.title} ÖDÜLÜ ALINDI! +${ms.karma.toLocaleString('tr-TR')} KARMA + ÖZEL KOZMETİK!`, true);

      // Update local state immediately and re-render
      const nextClaims = { ...claims, [msId]: Date.now() };
      const nextPurchased = { ...(d.marketSatinAlimlar || {}) };
      (ms.cosmetics || []).forEach(c => {
        nextPurchased[c.slot] = { ...(nextPurchased[c.slot] || {}), [c.id]: true };
      });
      _liveUserData = {
        ...d,
        karma: d.infiniteKarma ? d.karma : ((Number(d.karma) || 0) + ms.karma),
        milestoneClaims: nextClaims,
        marketSatinAlimlar: nextPurchased
      };
      renderAchievementsModalUI();
    });
  });
};

function renderAchievementsModalUI() {
  const msBar = document.getElementById('ach-milestones-bar');
  const bar = document.getElementById('ach-filter-bar');
  const grid = document.getElementById('achievements-grid');
  const countEl = document.getElementById('ach-count-display');
  if (!bar || !grid) return;

  const unlockedMap = (_liveUserData && _liveUserData.achievements) ? _liveUserData.achievements : {};
  const claimsMap = (_liveUserData && _liveUserData.milestoneClaims) ? _liveUserData.milestoneClaims : {};
  const totalCount = ACHIEVEMENTS_CATALOG.length;
  const unlockedTotal = ACHIEVEMENTS_CATALOG.filter(a => !!unlockedMap[a.id]).length;
  if (countEl) countEl.textContent = `${unlockedTotal} / ${totalCount}`;

  // Render Milestone Reward Track (10, 20, 25, 30, 45, 62/62 %100 Platin)
  if (msBar && Array.isArray(ACHIEVEMENT_MILESTONES)) {
    msBar.innerHTML = `
      <div class="rounded-xl p-3 sm:p-3.5 bg-gradient-to-r from-zinc-800/90 to-zinc-900/95 border border-white/15">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <p class="font-mono text-[10px] tracking-[0.22em] text-[#e2caa0] font-bold uppercase">🎁 KUPA EŞİĞİ ÖDÜLLERİ (KUPA AÇTIKÇA TOPLA)</p>
          <p class="font-mono text-[9px] text-zinc-400">Kupa Başı Anlık Karma: Sıradan +250 · Nadir +750 · Epik +2.000 · Efsanevi +5.000 · Mitik +12.000 ⚡</p>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
          ${ACHIEVEMENT_MILESTONES.map(ms => {
            const reached = unlockedTotal >= ms.count;
            const claimed = !!claimsMap[ms.id];
            const pct = Math.min(100, Math.round((unlockedTotal / ms.count) * 100));
            const cosText = (ms.cosmetics || []).map(c => c.label).join(' + ');
            const isPlat = ms.count >= 62;
            let btnHtml = '';
            if (claimed) {
              btnHtml = '<span class="block text-center font-mono text-[9px] font-bold py-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">✓ ÖDÜL ALINDI</span>';
            } else if (reached) {
              btnHtml = `<button type="button" onclick="claimAchievementMilestone('${ms.id}')" class="w-full py-1.5 rounded font-mono text-[10px] font-bold bg-zinc-200 text-black hover:bg-[#d4b06a] text-white shadow-[0_0_18px_rgba(200,169,110,0.30)] animate-pulse cursor-pointer">🎁 ÖDÜLÜ AL</button>`;
            } else {
              btnHtml = `
                <div class="space-y-1">
                  <div class="flex justify-between font-mono text-[9px] text-zinc-400">
                    <span>🔒 ${unlockedTotal}/${ms.count}</span>
                    <span>%${pct}</span>
                  </div>
                  <div class="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                    <div class="h-full rounded-full ${isPlat ? 'bg-gradient-to-r from-[#c8a96e] via-amber-300 to-sky-400' : 'bg-zinc-200 text-black'}" style="width:${pct}%;"></div>
                  </div>
                </div>`;
            }
            return `
              <div class="rounded-lg p-2.5 border flex flex-col justify-between gap-2 ${
                claimed
                  ? 'bg-emerald-950/20 border-emerald-500/40'
                  : reached
                    ? 'bg-zinc-900/35 border-[#c8a96e]/45 shadow-[0_0_20px_rgba(200,169,110,0.12)]'
                    : isPlat
                      ? 'bg-black/55 border-amber-400/35'
                      : 'bg-black/45 border-white/10'
              }">
                <div>
                  <div class="flex items-center justify-between gap-1">
                    <span class="text-base leading-none">${ms.icon}</span>
                    <span class="font-mono text-[10px] font-bold ${isPlat ? 'text-amber-300' : 'text-[#e2caa0]'}">${ms.count} KUPA</span>
                  </div>
                  <p class="font-display text-sm text-white tracking-wider leading-tight mt-1 truncate" title="${escapeAttr(ms.title)}">${escapeHtml(ms.title)}</p>
                  <p class="font-mono text-[9px] text-amber-300 font-bold mt-0.5">+${ms.karma.toLocaleString('tr-TR')} ⚡</p>
                  <p class="text-[9px] text-zinc-400 leading-tight mt-0.5 line-clamp-2" title="${escapeAttr(cosText)}">${escapeHtml(cosText)}</p>
                </div>
                ${btnHtml}
              </div>`;
          }).join('')}
        </div>
      </div>`;
  }

  bar.innerHTML = ACHIEVEMENT_CATEGORIES.map(c => {
    const active = _activeAchCategory === c.id;
    const catList = c.id === 'all' ? ACHIEVEMENTS_CATALOG : ACHIEVEMENTS_CATALOG.filter(a => a.cat === c.id);
    const catUnlocked = catList.filter(a => !!unlockedMap[a.id]).length;
    return `
      <button type="button" onclick="setAchCategory('${c.id}')" class="px-3 py-1.5 rounded-lg font-mono text-[10px] sm:text-[11px] border transition-colors ${
        active
          ? 'bg-white/[0.08] border-[#c8a96e]/45 text-white font-bold shadow-[0_0_16px_rgba(200,169,110,0.17)]'
          : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white'
      }">${c.label} <span class="opacity-75">(${catUnlocked}/${catList.length})</span></button>
    `;
  }).join('');

  const tierLabels = {
    common: ['SIRADAN', 'text-zinc-300'],
    rare: ['NADİR', 'text-sky-300'],
    epic: ['EPİK', 'text-[#e2caa0]'],
    legendary: ['EFSANEVİ', 'text-amber-300'],
    mythic: ['MİTİK', 'text-[#e2caa0]']
  };

  const achQ = (document.getElementById('ach-search-input')?.value || '').trim().toLowerCase();
  let list = (_activeAchCategory === 'all' ? [...ACHIEVEMENTS_CATALOG] : ACHIEVEMENTS_CATALOG.filter(a => a.cat === _activeAchCategory));
  if (achQ) {
    list = list.filter(a => {
      const isUnlocked = !!unlockedMap[a.id];
      if (a.secret && !isUnlocked) {
        return ('gizli başarım ' + (a.hint || '')).toLowerCase().includes(achQ);
      }
      return (a.name || '').toLowerCase().includes(achQ) || (a.desc || '').toLowerCase().includes(achQ);
    });
  }
  list.sort((a, b) => (unlockedMap[b.id] ? 1 : 0) - (unlockedMap[a.id] ? 1 : 0));
  if (!list.length) {
    grid.innerHTML = `<p class="col-span-full text-center font-mono text-xs text-zinc-500 py-10">“${escapeHtml(achQ)}” ile eşleşen kupa bulunamadı.</p>`;
    return;
  }

  grid.innerHTML = list.map(a => {
    const info = unlockedMap[a.id];
    const isUnlocked = !!info;
    const isSecretHidden = !!(a.secret && !isUnlocked);
    const [tLabel, tCol] = tierLabels[a.tier] || tierLabels.common;
    const karmaVal = (typeof TROPHY_KARMA_REWARDS !== 'undefined' && TROPHY_KARMA_REWARDS[a.tier]) ? TROPHY_KARMA_REWARDS[a.tier] : 250;
    const dt = (isUnlocked && info.unlockedAt)
      ? new Date(info.unlockedAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' })
      : 'KİLİTLİ';
    const shownIcon = isUnlocked ? a.icon : (isSecretHidden ? '❓' : '🔒');
    const shownName = isSecretHidden ? 'GİZLİ BAŞARIM' : a.name;
    const shownDesc = isSecretHidden ? `🕵️ İpucu: ${a.hint || 'Keşfedilmeyi bekliyor...'}` : a.desc;
    return `
      <div class="rounded-xl p-3.5 border transition-all flex gap-3 items-start ${
        isUnlocked
          ? `bg-[#120b1f] trophy-${a.tier}`
          : (isSecretHidden ? 'bg-black/55 border-white/15 opacity-75' : 'bg-black/40 border-white/10 opacity-55 grayscale-[0.45]')
      }">
        <div class="w-11 h-11 rounded-lg bg-black/60 border border-white/15 flex items-center justify-center text-2xl shrink-0">${shownIcon}</div>
        <div class="min-w-0 flex-1">
          <div class="flex items-center justify-between gap-2">
            <h4 class="font-display text-xl text-white tracking-wider truncate leading-none">${escapeHtml(shownName)}${a.secret && isUnlocked ? ' <span class="font-mono text-[8px] px-1.5 py-0.5 rounded bg-white/[0.08] text-[#e2caa0] align-middle">GİZLİ</span>' : ''}</h4>
            <span class="font-mono text-[9px] font-bold ${tCol} shrink-0">${tLabel}</span>
          </div>
          <p class="text-[11px] ${isSecretHidden ? 'text-zinc-200/75 italic' : 'text-zinc-400'} leading-snug mt-1">${escapeHtml(shownDesc)}</p>
          <div class="flex items-center justify-between gap-2 mt-2">
            <p class="font-mono text-[9px] ${isUnlocked ? 'text-emerald-400' : 'text-zinc-500'}">${isUnlocked ? `✓ AÇILDI · ${dt}` : (a.adminOnly ? '🏛️ ADMİN / SEZON MİRASI' : (isSecretHidden ? '🕵️ GİZLİ KEŞİF' : 'HENÜZ KAZANILMADI'))}</p>
            <span class="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 shrink-0">+${karmaVal.toLocaleString('tr-TR')} ⚡</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/* ==========================================================================
   🍿 BİRLİKTE İZLE (KADAVRAFLIX SYNC EKLENTİSİ + SİNEMA ODASI + CANLI SOHBET)
   ========================================================================== */

let _wpLobbyRef = null;
let _wpActiveCode = null;
let _wpMembersRef = null;
let _wpSyncRef = null;
let _wpExtSyncRef = null;
let _wpChatRef = null;
let _wpReactRef = null;
let _wpReactInit = true;
let _wpClockInterval = null;
let _wpCountdownInterval = null;
let _wpKarmaInterval = null;
let _wpSyncCache = null;

// Kadavraflix Sync Browser Extension Bridge State
let _wpExtInstalled = false;
let _wpExtVersion = '';
let _wpExtVideoReady = false;
let _wpExtSyncState = null;       // { playing, currentTime, playbackRate, updatedAt, updatedBy, seq }
let _wpExtLastPushedSeq = 0;
let _wpExtDriftInterval = null;
let _wpExtDriftTick = 0;
let _wpExtMutedToastShown = false;
let _wpLobbyTutorialUserToggled = false;

function _formatClockHms(totalSec) {
  const s = Math.max(0, Math.floor(Number(totalSec) || 0));
  const hh = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

function _wpPostToExtension(payload) {
  try {
    window.postMessage({ source: 'KDF_PAGE', ...payload }, '*');
  } catch (e) {}
}

function _wpUpdateExtensionUI() {
  const lobbyStatus = document.getElementById('wp-lobby-ext-status');
  const lobbySteps = document.getElementById('wp-lobby-tutorial-steps');
  const lobbyBtn = document.getElementById('wp-lobby-tutorial-btn');
  const roomBtn = document.getElementById('wp-ext-status-btn');

  if (lobbyStatus) {
    if (_wpExtInstalled) {
      lobbyStatus.textContent = `✅ EKLENTİ AKTİF (v${_wpExtVersion || '1.0'})`;
      lobbyStatus.className = 'font-mono text-[10px] font-bold px-2.5 py-1 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-300';
      // Kullanıcı manuel açmadıysa eklenti zaten kurulu olduğu için kurulum adımlarını kompakt kapat
      if (lobbySteps && !_wpLobbyTutorialUserToggled) {
        lobbySteps.classList.add('hidden');
        if (lobbyBtn) lobbyBtn.textContent = '📖 KURULUM ADIMLARI ▸';
      }
    } else {
      lobbyStatus.textContent = '⚠️ KURULU DEĞİL';
      lobbyStatus.className = 'font-mono text-[10px] font-bold px-2.5 py-1 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200';
      if (lobbySteps && !_wpLobbyTutorialUserToggled) {
        lobbySteps.classList.remove('hidden');
        if (lobbyBtn) lobbyBtn.textContent = '📖 KURULUM ADIMLARI ▾';
      }
    }
  }

  if (roomBtn) {
    if (_wpExtInstalled && _wpExtVideoReady) {
      roomBtn.textContent = '⚡ EKLENTİ BAĞLI · TAM SENKRON';
      roomBtn.className = 'kf-btn px-3 py-1.5 text-xs sm:text-sm bg-emerald-600/30 hover:bg-emerald-600 text-emerald-100 border border-emerald-400/60 shadow-[0_0_16px_rgba(16,185,129,0.35)]';
    } else if (_wpExtInstalled) {
      roomBtn.textContent = '✅ EKLENTİ HAZIR · VİDEOYU AÇ';
      roomBtn.className = 'kf-btn px-3 py-1.5 text-xs sm:text-sm bg-white/[0.08] hover:bg-white/15 text-zinc-200 border border-[#c8a96e]/45';
    } else {
      roomBtn.textContent = '🧩 EKLENTİ KUR';
      roomBtn.className = 'kf-btn px-3 py-1.5 text-xs sm:text-sm bg-white/[0.08] hover:bg-white/15 text-zinc-200 border border-[#c8a96e]/45';
    }
  }
}

function _wpUpdateExtSyncHud(st) {
  if (!st) return;
  const timerEl = document.getElementById('wp-sync-timer');
  const pillEl = document.getElementById('wp-sync-status-pill');
  const pauseBtn = document.getElementById('wp-pause-btn');

  const rate = Number(st.playbackRate) || 1;
  const elapsed = st.playing ? Math.max(0, (Date.now() - (Number(st.updatedAt) || Date.now())) / 1000) * rate : 0;
  const liveTime = Math.max(0, (Number(st.currentTime) || 0) + elapsed);

  if (timerEl) timerEl.textContent = _formatClockHms(liveTime);
  if (pillEl) {
    if (st.playing) {
      pillEl.textContent = '⚡ EKLENTİ SENKRON';
      pillEl.className = 'font-mono text-[9px] px-2 py-0.5 rounded bg-emerald-500/25 text-emerald-300 border border-emerald-400/40';
    } else {
      pillEl.textContent = '⏸ DURDURULDU';
      pillEl.className = 'font-mono text-[9px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300';
    }
  }
  if (pauseBtn) pauseBtn.textContent = st.playing ? '⏸ DURDUR' : '▶ OYNAT';
}

function _wpSendStateToExtension(st, mode = 'APPLY_SYNC') {
  if (!st || !_wpExtInstalled || !_wpActiveCode) return;
  const rate = Number(st.playbackRate) || 1;
  const elapsed = st.playing ? Math.max(0, (Date.now() - (Number(st.updatedAt) || Date.now())) / 1000) * rate : 0;
  const targetTime = Math.max(0, (Number(st.currentTime) || 0) + elapsed);
  _wpPostToExtension({
    type: mode,
    playing: !!st.playing,
    targetTime,
    playbackRate: rate,
    updatedBy: st.updatedBy || ''
  });
}

function _wpStartExtDriftLoop() {
  if (_wpExtDriftInterval) clearInterval(_wpExtDriftInterval);
  _wpExtDriftTick = 0;
  _wpExtDriftInterval = setInterval(() => {
    if (!_wpActiveCode || !_wpExtSyncState) return;
    _wpExtDriftTick++;
    _wpUpdateExtSyncHud(_wpExtSyncState);
    if (_wpExtInstalled && _wpExtVideoReady && _wpExtSyncState.playing && (_wpExtDriftTick % 4 === 0)) {
      _wpSendStateToExtension(_wpExtSyncState, 'DRIFT_CHECK');
    }
  }, 1000);
}

// Listen for messages from the Kadavraflix Sync Browser Extension (bridge.js)
window.addEventListener('message', (ev) => {
  if (ev.source !== window) return;
  const data = ev.data;
  if (!data || data.source !== 'KDF_EXT') return;

  if (data.type === 'EXT_READY') {
    _wpExtInstalled = true;
    _wpExtVersion = String(data.version || '1.0');
    _wpUpdateExtensionUI();
    if (_wpActiveCode) {
      _wpPostToExtension({ type: 'ROOM_STATE', active: true });
      _wpPostToExtension({ type: 'REQUEST_STATUS' });
    }
    return;
  }

  if (data.type === 'VIDEO_DETECTED' || data.type === 'VIDEO_READY') {
    _wpExtInstalled = true;
    _wpExtVideoReady = true;
    _wpUpdateExtensionUI();
    // Geç katılan veya oynatıcıyı yeni açan üyeyi anında odanın canlı saniyesine geçir!
    if (_wpActiveCode && _wpExtSyncState && data.type === 'VIDEO_READY') {
      _wpSendStateToExtension(_wpExtSyncState, 'APPLY_SYNC');
    }
    return;
  }

  if (data.type === 'AUTOPLAY_MUTED') {
    if (!_wpExtMutedToastShown) {
      _wpExtMutedToastShown = true;
      showToast('🔇 Tarayıcı otomatik oynatmayı sessiz başlattı — oynatıcıdan sesi açabilirsin!', true);
    }
    return;
  }

  if (data.type === 'PLAYER_EVENT' && _wpActiveCode) {
    _wpExtInstalled = true;
    _wpExtVideoReady = true;
    _wpUpdateExtensionUI();

    const user = getCurrentUser() || 'Üye';
    const seq = Date.now() + Math.floor(Math.random() * 1000);
    _wpExtLastPushedSeq = seq;
    const payload = {
      playing: !!data.playing,
      currentTime: Math.max(0, Number(data.currentTime) || 0),
      playbackRate: Number(data.playbackRate) || 1,
      updatedAt: Date.now(),
      updatedBy: user,
      seq
    };
    _wpExtSyncState = payload;
    if (_wpClockInterval) { clearInterval(_wpClockInterval); _wpClockInterval = null; }
    if (_wpCountdownInterval) { clearInterval(_wpCountdownInterval); _wpCountdownInterval = null; }
    document.getElementById('wp-countdown-banner')?.classList.add('hidden');
    _wpUpdateExtSyncHud(payload);
    database.ref(`watch_rooms/${_wpActiveCode}/extSync`).set(payload).catch(() => {});
  }
});

window.wpToggleLobbyTutorial = function() {
  const steps = document.getElementById('wp-lobby-tutorial-steps');
  const btn = document.getElementById('wp-lobby-tutorial-btn');
  if (!steps) return;
  _wpLobbyTutorialUserToggled = true;
  steps.classList.toggle('hidden');
  if (btn) {
    btn.textContent = steps.classList.contains('hidden') ? '📖 KURULUM ADIMLARI ▸' : '📖 KURULUM ADIMLARI ▾';
  }
};

window.wpToggleExtGuide = function() {
  document.getElementById('wp-ext-guide-bar')?.classList.toggle('hidden');
};

window.wpCopyExtensionsUrl = function() {
  const url = 'chrome://extensions';
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(() => {
      showToast('📋 chrome://extensions kopyalandı! Yeni sekmede adres çubuğuna yapıştırıp Enter\'a bas.', true);
    }).catch(() => {
      showToast('Yeni sekmede adres çubuğuna şunu yaz: chrome://extensions', true);
    });
  } else {
    showToast('Yeni sekmede adres çubuğuna şunu yaz: chrome://extensions', true);
  }
};

window.openWatchPartyLobby = function() {
  if (!getCurrentUser()) { showToast('Önce giriş yapmalısın.'); return; }
  openBackdropModal('watch-party-lobby-modal');
  if (document.documentElement.dataset.kdfSyncExt) {
    _wpExtInstalled = true;
    _wpExtVersion = document.documentElement.dataset.kdfSyncExt;
  }
  _wpPostToExtension({ type: 'PING_EXT' });
  _wpUpdateExtensionUI();

  const listEl = document.getElementById('wp-active-rooms-list');
  if (!listEl) return;
  listEl.innerHTML = '<p class="text-center font-mono text-xs text-zinc-500 py-6">Açık seans odaları taranıyor...</p>';

  if (_wpLobbyRef) _wpLobbyRef.off('value');
  _wpLobbyRef = database.ref('watch_rooms');
  _wpLobbyRef.on('value', snap => {
    const rooms = [];
    const now = Date.now();
    if (snap.exists()) {
      snap.forEach(c => {
        const r = c.val();
        if (!r || typeof r !== 'object' || !r.code) {
          database.ref(`watch_rooms/${c.key}`).remove().catch(() => {});
          return;
        }
        const memberCount = (r.members && typeof r.members === 'object') ? Object.keys(r.members).length : 0;
        if (memberCount > 0) {
          rooms.push({ ...r, memberCount });
        } else if (now - (Number(r.createdAt) || 0) > 12000) {
          // 0 kişi kalan terk edilmiş odaları Firebase'den otomatik sil!
          database.ref(`watch_rooms/${c.key}`).remove().catch(() => {});
        }
      });
    }
    rooms.sort((a, b) => (b.memberCount - a.memberCount) || ((b.createdAt || 0) - (a.createdAt || 0)));

    if (!rooms.length) {
      listEl.innerHTML = `
        <div class="kf-surface p-6 text-center space-y-2 border-dashed border-white/15">
          <p class="text-2xl">🍿</p>
          <p class="font-display text-2xl text-white tracking-wider">ŞU AN AÇIK SEANS ODASI YOK</p>
          <p class="font-mono text-[11px] text-zinc-400">Herhangi bir film veya dizi detayına girip <strong class="text-[#e2caa0]">🍿 BİRLİKTE İZLE</strong> butonuna tıklayarak anında oda kurabilir, kodunu arkadaşlarına atabilirsin!</p>
        </div>`;
      return;
    }

    listEl.innerHTML = rooms.map(r => {
      const poster = r.poster_path ? `${IMG_BASE}w185${r.poster_path}` : '';
      const epTag = r.media_type === 'tv' && r.season ? ` · S${r.season} B${r.episode || 1}` : '';
      const isExtSynced = !!(r.extSync && r.extSync.updatedAt);
      return `
        <div class="kf-surface p-3.5 flex items-center gap-3.5 hover:border-[#c8a96e]/45 transition-colors">
          <div class="w-12 h-16 rounded overflow-hidden bg-zinc-900 border border-white/15 shrink-0">
            ${poster ? `<img src="${poster}" class="w-full h-full object-cover" />` : '<div class="w-full h-full flex items-center justify-center text-lg">🎬</div>'}
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-white/[0.08] border border-[#c8a96e]/45 text-zinc-200">${escapeHtml(r.code)}</span>
              <span class="font-mono text-[10px] text-emerald-400">● ${r.memberCount} KİŞİ</span>
              ${isExtSynced ? '<span class="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-600 text-white">⚡ EKLENTİ SENKRON</span>' : ''}
            </div>
            <p class="font-display text-xl text-white tracking-wider truncate mt-1 leading-none">${escapeHtml(r.title || 'Seans')}${escapeHtml(epTag)}</p>
            <p class="font-mono text-[10px] text-zinc-400 mt-0.5">KURUCU: ${escapeHtml(r.host || 'Anonim')}</p>
          </div>
          <button type="button" onclick="enterWatchPartyRoom('${escapeAttr(r.code)}')" class="kf-btn kf-btn-primary px-4 py-2 text-base shrink-0">KATIL →</button>
        </div>
      `;
    }).join('');
  });
};

window.closeWatchPartyLobby = function() {
  closeBackdropModal('watch-party-lobby-modal');
  if (_wpLobbyRef) {
    _wpLobbyRef.off('value');
    _wpLobbyRef = null;
  }
};

window.joinWatchPartyByCode = function() {
  const inp = document.getElementById('wp-join-code-input');
  if (!inp) return;
  let code = inp.value.trim().toUpperCase().replace(/\s+/g, '');
  if (!code) { showToast('Oda kodu gir (Örn: KDF-482).'); return; }
  if (!code.startsWith('KDF-') && /^\d{3,4}$/.test(code)) code = 'KDF-' + code;
  inp.value = '';
  enterWatchPartyRoom(code);
};

window.createWatchPartyFromModal = async function() {
  const user = getCurrentUser();
  if (!user) { showToast('Oda kurmak için giriş yapmalısın.'); return; }
  if (!currentItem) { showToast('Önce bir film veya dizi seç.'); return; }

  if (!currentItem.imdb_id) {
    try {
      const details = await tmdb(`/${currentItem.media_type}/${currentItem.id}`, { append_to_response: 'external_ids' });
      currentItem.imdb_id = details.imdb_id || (details.external_ids && details.external_ids.imdb_id);
    } catch (e) {}
  }
  if (!currentItem.imdb_id) {
    showToast('Bu dosya için oynatıcı kodu (IMDb) eksik.');
    return;
  }

  let season = 1, episode = 1;
  if (currentItem.media_type === 'tv') {
    const activeTab = document.querySelector('.season-tab.active');
    if (activeTab && activeTab.dataset.season) season = parseInt(activeTab.dataset.season, 10) || 1;
  }

  const code = 'KDF-' + String(Math.floor(100 + Math.random() * 900));
  const title = currentItem.title || currentItem.name || 'Yeraltı Seansı';
  const safeNick = toSafeNick(user);

  await database.ref(`watch_rooms/${code}`).set({
    code,
    host: user,
    createdAt: Date.now(),
    movieId: currentItem.id,
    imdb_id: currentItem.imdb_id,
    media_type: currentItem.media_type || 'movie',
    season,
    episode,
    title,
    poster_path: currentItem.poster_path || '',
    members: {
      [safeNick]: { nick: user, joinedAt: Date.now() }
    },
    syncState: {
      status: 'ready',
      elapsedSec: 0,
      startedAt: 0,
      targetTime: 0,
      updatedBy: user
    }
  });

  await database.ref(`watch_rooms/${code}/chat`).push({
    system: true,
    text: `🍿 ${user} odayı açtı! Kadavraflix Sync eklentisi kuruluysa bir kişi oynat/durdur/sar yaptığında herkes anında aynı saniyeye geçer (Kurulum için üstteki "🧩 EKLENTİ KUR" butonuna basın).`,
    timestamp: Date.now()
  });

  closeModal();
  showToast(`SEANS ODASI KURULDU: ${code}`, true);
  enterWatchPartyRoom(code);
};

window.enterWatchPartyRoom = function(rawCode) {
  const user = getCurrentUser();
  if (!user) { showToast('Önce giriş yapmalısın.'); return; }
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) return;

  database.ref(`watch_rooms/${code}`).once('value').then(snap => {
    if (!snap.exists()) {
      showToast(`"${code}" kodlu aktif seans odası bulunamadı.`, true);
      return;
    }
    const room = snap.val();
    closeWatchPartyLobby();
    closeModal();
    closePlayer();
    if (_wpActiveCode) leaveWatchParty(true);

    _wpActiveCode = code;
    _wpReactInit = true;
    _wpExtVideoReady = false;
    _wpExtSyncState = null;
    _wpExtMutedToastShown = false;
    document.getElementById('wp-ext-guide-bar')?.classList.add('hidden');
    if (document.documentElement.dataset.kdfSyncExt) {
      _wpExtInstalled = true;
      _wpExtVersion = document.documentElement.dataset.kdfSyncExt;
    }
    _wpUpdateExtensionUI();
    _wpPostToExtension({ type: 'PING_EXT' });
    _wpPostToExtension({ type: 'ROOM_STATE', active: true });

    const safeNick = toSafeNick(user);
    const roomRef = database.ref(`watch_rooms/${code}`);

    // Register presence with automatic cleanup on tab close
    const myMemberRef = database.ref(`watch_rooms/${code}/members/${safeNick}`);
    myMemberRef.set({ nick: user, joinedAt: Date.now() });
    try { myMemberRef.onDisconnect().remove(); } catch (e) {}
    if (typeof setPresenceActivity === 'function') setPresenceActivity('odada', room.title || code);

    // Show fullscreen split Watch Party overlay & pause heavy ambient theme canvas
    const overlay = document.getElementById('watch-party-overlay');
    if (overlay) {
      overlay.classList.remove('hidden');
      overlay.classList.add('flex');
    }
    document.body.style.overflow = 'hidden';
    document.body.classList.add('watching-movie');
    stopAmbientThemeCanvas();

    const epTag = room.media_type === 'tv' && room.season ? ` · S${room.season} B${room.episode || 1}` : '';
    const titleEl = document.getElementById('wp-room-title');
    const codeEl = document.getElementById('wp-room-code');
    if (titleEl) titleEl.textContent = (room.title || 'SEANS ODASI') + epTag;
    if (codeEl) codeEl.textContent = code;

    // Cache current room metadata & setup Host Episode Switcher for TV shows
    window._wpRoomMeta = {
      code,
      host: room.host || '',
      movieId: room.movieId || '',
      imdb_id: room.imdb_id || '',
      media_type: room.media_type || 'movie',
      title: room.title || 'SEANS ODASI',
      season: Number(room.season) || 1,
      episode: Number(room.episode) || 1
    };
    _wpSyncEpisodeSwitcherUI();

    // Load EXACT untouched streamimdb.ru embed URL
    const frame = document.getElementById('wp-player-frame');
    if (frame) {
      const embedUrl = room.media_type === 'tv'
        ? `https://streamimdb.ru/embed/tv?imdb=${room.imdb_id}&season=${room.season || 1}&episode=${room.episode || 1}`
        : `https://streamimdb.ru/embed/movie?imdb=${room.imdb_id}`;
      frame.src = embedUrl;
    }

    // Live TV Episode Change Listener (when host steps episode, everyone in the room moves together!)
    if (window._wpEpisodeRef) { try { window._wpEpisodeRef.off('value'); } catch (e) {} window._wpEpisodeRef = null; }
    if (room.media_type === 'tv') {
      window._wpEpisodeRef = database.ref(`watch_rooms/${code}/episodeState`);
      window._wpEpisodeRef.on('value', (epSnap) => {
        const ep = epSnap.val();
        if (!ep || !window._wpRoomMeta || window._wpRoomMeta.code !== code) return;
        const nextS = Number(ep.season) || 1;
        const nextE = Number(ep.episode) || 1;
        if (nextS === window._wpRoomMeta.season && nextE === window._wpRoomMeta.episode) return;
        window._wpRoomMeta.season = nextS;
        window._wpRoomMeta.episode = nextE;
        _wpSyncEpisodeSwitcherUI();
        const tEl = document.getElementById('wp-room-title');
        if (tEl) tEl.textContent = `${window._wpRoomMeta.title} · S${nextS} B${nextE}`;
        const f = document.getElementById('wp-player-frame');
        if (f && window._wpRoomMeta.imdb_id) {
          f.src = `https://streamimdb.ru/embed/tv?imdb=${window._wpRoomMeta.imdb_id}&season=${nextS}&episode=${nextE}`;
        }
        showToast(`📺 Bölüm güncellendi: S${nextS} B${nextE}`, true);
      });
    }

    // Track achievement stat & midnight watch
    incrementUserStat('watchPartyJoined', 1);
    const hr = new Date().getHours();
    if (hr >= 0 && hr < 5) incrementUserStat('midnightWatch', 1);

    // Announce join to room chat
    database.ref(`watch_rooms/${code}/chat`).push({
      system: true,
      text: `⚡ ${user} odaya katıldı!`,
      timestamp: Date.now()
    });

    // 1. Live Members Listener + Auto-Delete Empty Room on Disconnect!
    _wpMembersRef = database.ref(`watch_rooms/${code}/members`);
    _wpMembersRef.on('value', mSnap => {
      const members = [];
      const memberKeys = [];
      if (mSnap.exists()) {
        mSnap.forEach(c => {
          if (c.val() && c.val().nick) {
            members.push(c.val().nick);
            memberKeys.push(c.key);
          }
        });
      }
      const cntEl = document.getElementById('wp-member-count');
      const pillsEl = document.getElementById('wp-members-pills');
      if (cntEl) cntEl.textContent = `${members.length} KİŞİ`;
      if (pillsEl) {
        pillsEl.innerHTML = members.map(nick =>
          `<span class="font-mono text-[10px] px-2 py-0.5 rounded-full bg-white/[0.08] border border-[#c8a96e]/45 text-zinc-200 whitespace-nowrap">● ${escapeHtml(nick)}</span>`
        ).join('');
      }
      // If I am the ONLY member in this room, arm whole-room deletion on abrupt tab close!
      try {
        if (memberKeys.length === 1 && memberKeys[0] === safeNick) {
          roomRef.onDisconnect().remove();
        } else if (memberKeys.length > 1) {
          roomRef.onDisconnect().cancel().then(() => {
            myMemberRef.onDisconnect().remove();
          }).catch(() => {});
        }
      } catch (e) {}
    });

    // 2. Fallback 3-2-1 Sync Clock Listener (for non-extension / mobile viewers)
    _wpSyncRef = database.ref(`watch_rooms/${code}/syncState`);
    _wpSyncRef.on('value', sSnap => {
      const st = sSnap.val() || { status: 'ready', elapsedSec: 0, startedAt: 0, targetTime: 0 };
      _wpSyncCache = st;
      if (!_wpExtSyncState) _applyWatchPartySyncUI(st);
    });

    // 3. Kadavraflix Sync Browser Extension Real-Time Iframe Playback Sync!
    _wpExtSyncRef = database.ref(`watch_rooms/${code}/extSync`);
    _wpExtSyncRef.on('value', eSnap => {
      const st = eSnap.val();
      if (!st) return;
      _wpExtSyncState = st;
      if (_wpClockInterval) { clearInterval(_wpClockInterval); _wpClockInterval = null; }
      if (_wpCountdownInterval) { clearInterval(_wpCountdownInterval); _wpCountdownInterval = null; }
      document.getElementById('wp-countdown-banner')?.classList.add('hidden');
      _wpUpdateExtSyncHud(st);
      if (st.seq && st.seq === _wpExtLastPushedSeq) return;
      _wpSendStateToExtension(st, 'APPLY_SYNC');
    });
    _wpStartExtDriftLoop();

    // 4. Live Dedicated Room Chat Listener (Fixed Block Scroller + shrink-0 + Fast Join)
    _wpChatRef = database.ref(`watch_rooms/${code}/chat`).limitToLast(80);
    _wpChatRef.on('value', cSnap => {
      const box = document.getElementById('wp-chat-messages');
      const listEl = document.getElementById('wp-chat-messages-list') || box;
      if (!box || !listEl) return;

      const wasNearBottom = (box.scrollHeight - box.scrollTop - box.clientHeight) < 160;
      const msgs = [];
      if (cSnap.exists()) {
        cSnap.forEach(c => {
          const v = c.val();
          if (v && typeof v === 'object') msgs.push(v);
        });
      }
      msgs.sort((a, b) => (Number(a.timestamp) || 0) - (Number(b.timestamp) || 0));

      const parts = [];
      msgs.forEach(msg => {
        try {
          if (msg.system) {
            parts.push(`<div class="shrink-0 text-center font-mono text-[10px] text-[#e2caa0]/90 bg-zinc-900/30 border border-white/15 rounded-md px-2.5 py-1.5">${escapeHtml(msg.text || '')}</div>`);
            return;
          }
          const msgUser = String(msg.user || 'Üye');
          const isMe = msgUser === user;
          const dt = new Date(Number(msg.timestamp) || Date.now()).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
          const auraCls = getNameAuraClass(msg.nameAura);
          const badgeHtml = renderUserBadgeHtml(msg.userBadge, msg.vipCustomTag || '');
          const bubbleCls = getChatBubbleClass(msg.chatBubble);
          const bgStyle = bubbleCls || (isMe ? 'bg-zinc-900/40 border-white/15' : 'bg-white/[0.04] border-white/10');
          parts.push(`
            <div class="shrink-0 p-2.5 rounded-lg border max-w-[92%] ${bgStyle} ${isMe ? 'self-end' : 'self-start'}">
              <div class="flex items-center justify-between gap-2 mb-0.5">
                <span class="inline-flex items-center gap-1 flex-wrap">
                  <strong class="font-display text-sm tracking-wider text-zinc-200 ${auraCls}">${escapeHtml(msgUser)}</strong>
                  ${badgeHtml}
                </span>
                <span class="font-mono text-[9px] text-zinc-400 shrink-0">${dt}</span>
              </div>
              <p class="text-xs text-zinc-100 break-words leading-snug">${formatSpoilerText(msg.text || '')}</p>
            </div>`);
        } catch (e) {}
      });

      listEl.innerHTML = parts.length
        ? parts.join('')
        : '<p class="text-center font-mono text-[11px] text-zinc-500 py-6">Oda sohbeti hazır. İlk mesajı gönder!</p>';
      _scrollBoxToBottom(box, wasNearBottom || parts.length <= 3);
    }, err => {
      console.error('WatchParty chat error:', err);
    });

    // 5. Live Floating Emoji Reactions Listener
    _wpReactRef = database.ref(`watch_rooms/${code}/reactions`).limitToLast(1);
    _wpReactRef.on('child_added', rSnap => {
      if (_wpReactInit) { _wpReactInit = false; return; }
      const r = rSnap.val();
      if (!r || !r.emoji || (Date.now() - (r.timestamp || 0) > 8000)) return;
      _spawnWatchPartyFloatingEmoji(r.emoji, r.user);
    });

    // 6. Watch Karma Tick inside Watch Party (with VIP + Gecenin Seansı 2X!)
    if (_wpKarmaInterval) clearInterval(_wpKarmaInterval);
    let _wpKarmaTicks = 0;
    window._wpKarmaPendingAmt = 0;
    window._wpKarmaPendingMins = 0;
    window._wpKarmaPendingTitle = room.title || code;
    window._flushWpKarmaLog = () => {
      const amt = Math.round(window._wpKarmaPendingAmt || 0);
      const mins = Math.round(window._wpKarmaPendingMins || 0);
      if (amt > 0) {
        logKarmaEvent('izleme', amt, `Birlikte İzle: ${window._wpKarmaPendingTitle || code} (${mins} dk · +25%)`);
        window._wpKarmaPendingAmt = 0;
        window._wpKarmaPendingMins = 0;
      }
    };
    _wpKarmaInterval = setInterval(() => {
      if (!_wpActiveCode) return;
      _wpKarmaTicks++;
      database.ref(`kullanicilar/${safeNick}`).once('value').then(uSnap => {
        if (uSnap.exists() && !uSnap.val().infiniteKarma) {
          const u = uSnap.val();
          const isMovieNight = !!(_movieNightWinnerId && String(room.movieId) === String(_movieNightWinnerId));
          const baseGain = Math.min(750, 450 + Math.floor((u.watchTicks || 0) * 3));
          const gain = Math.round(baseGain * 1.25 * getKarmaMultiplier(u, user, isMovieNight));
          database.ref(`kullanicilar/${safeNick}`).update({
            karma: (u.karma || 0) + gain,
            watchTicks: (u.watchTicks || 0) + 1
          });
          window._wpKarmaPendingAmt = (window._wpKarmaPendingAmt || 0) + gain;
          window._wpKarmaPendingMins = (window._wpKarmaPendingMins || 0) + 2;
          if (_wpKarmaTicks === 1 || _wpKarmaTicks % 5 === 0) {
            window._flushWpKarmaLog();
          }
        }
      });
    }, 120000);
  });
};

function _applyWatchPartySyncUI(st) {
  if (_wpClockInterval) { clearInterval(_wpClockInterval); _wpClockInterval = null; }
  if (_wpCountdownInterval) { clearInterval(_wpCountdownInterval); _wpCountdownInterval = null; }

  const timerEl = document.getElementById('wp-sync-timer');
  const pillEl = document.getElementById('wp-sync-status-pill');
  const pauseBtn = document.getElementById('wp-pause-btn');
  const banner = document.getElementById('wp-countdown-banner');
  const digit = document.getElementById('wp-countdown-digit');

  const startLiveClock = (baseSec, startedAt) => {
    const tick = () => {
      const elapsed = (Number(baseSec) || 0) + Math.max(0, (Date.now() - startedAt) / 1000);
      if (timerEl) timerEl.textContent = _formatClockHms(elapsed);
    };
    tick();
    _wpClockInterval = setInterval(tick, 1000);
    if (pillEl) {
      pillEl.textContent = '● CANLI SENKRON';
      pillEl.className = 'font-mono text-[9px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300';
    }
    if (pauseBtn) pauseBtn.textContent = '⏸ MOLA';
  };

  if (st.status === 'countdown' && st.targetTime) {
    if (st.targetTime - Date.now() <= -2500) {
      banner?.classList.add('hidden');
      startLiveClock(st.elapsedSec || 0, st.targetTime);
      return;
    }
    let lastShown = null;
    const step = () => {
      const remMs = st.targetTime - Date.now();
      if (remMs <= 0) {
        clearInterval(_wpCountdownInterval);
        _wpCountdownInterval = null;
        if (digit) digit.textContent = 'BAŞLAT!';
        playSfx('win', 0.75);
        setTimeout(() => { banner?.classList.add('hidden'); }, 850);
        startLiveClock(st.elapsedSec || 0, st.targetTime);
        return;
      }
      const sec = Math.ceil(remMs / 1000);
      if (banner) banner.classList.remove('hidden');
      if (digit && sec !== lastShown) {
        lastShown = sec;
        digit.textContent = String(sec);
        playSfx('tick', 0.75);
      }
      if (pillEl) {
        pillEl.textContent = `⏳ GERİ SAYIM (${sec})`;
        pillEl.className = 'font-mono text-[9px] px-2 py-0.5 rounded bg-white/[0.08] text-zinc-200';
      }
    };
    step();
    _wpCountdownInterval = setInterval(step, 150);
  } else if (st.status === 'playing') {
    banner?.classList.add('hidden');
    startLiveClock(st.elapsedSec || 0, st.startedAt || Date.now());
  } else if (st.status === 'paused') {
    banner?.classList.add('hidden');
    if (timerEl) timerEl.textContent = _formatClockHms(st.elapsedSec || 0);
    if (pillEl) {
      pillEl.textContent = '⏸ MOLADA';
      pillEl.className = 'font-mono text-[9px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300';
    }
    if (pauseBtn) pauseBtn.textContent = '▶ DEVAM';
  } else {
    banner?.classList.add('hidden');
    if (timerEl) timerEl.textContent = '00:00:00';
    if (pillEl) {
      pillEl.textContent = 'HAZIR';
      pillEl.className = 'font-mono text-[9px] px-2 py-0.5 rounded bg-white/[0.08] text-zinc-200';
    }
    if (pauseBtn) pauseBtn.textContent = '⏸ MOLA';
  }
}

window.wpTriggerSyncStart = function() {
  if (!_wpActiveCode) return;
  const user = getCurrentUser() || 'Üye';
  const targetTime = Date.now() + 3300;
  database.ref(`watch_rooms/${_wpActiveCode}/syncState`).set({
    status: 'countdown',
    elapsedSec: 0,
    startedAt: targetTime,
    targetTime,
    updatedBy: user
  });
  database.ref(`watch_rooms/${_wpActiveCode}/chat`).push({
    system: true,
    text: `🎬 ${user} 3-2-1 senkron geri sayımı başlattı! "BAŞLAT!" yazınca herkes aynı anda oynatsın!`,
    timestamp: Date.now()
  });
};

window.wpToggleSyncPause = function() {
  if (!_wpActiveCode) return;
  const user = getCurrentUser() || 'Üye';

  // Eklenti bağlıysa üst bardan direkt iframe videosunu oynat / durdur!
  if (_wpExtInstalled && _wpExtVideoReady) {
    _wpPostToExtension({ type: 'TOGGLE_PLAY' });
    return;
  }

  const st = _wpSyncCache || { status: 'ready', elapsedSec: 0, startedAt: 0 };

  if (st.status === 'playing' || st.status === 'countdown') {
    const startRef = st.status === 'countdown' ? (st.targetTime || Date.now()) : (st.startedAt || Date.now());
    const currentElapsed = (Number(st.elapsedSec) || 0) + Math.max(0, (Date.now() - startRef) / 1000);
    database.ref(`watch_rooms/${_wpActiveCode}/syncState`).set({
      status: 'paused',
      elapsedSec: Math.floor(currentElapsed),
      startedAt: 0,
      targetTime: 0,
      updatedBy: user
    });
    database.ref(`watch_rooms/${_wpActiveCode}/chat`).push({
      system: true,
      text: `⏸ ${user} seansı ${_formatClockHms(currentElapsed)} anında duraklattı.`,
      timestamp: Date.now()
    });
  } else {
    const resumeAt = Date.now() + 3200;
    const baseSec = Number(st.elapsedSec) || 0;
    database.ref(`watch_rooms/${_wpActiveCode}/syncState`).set({
      status: 'countdown',
      elapsedSec: baseSec,
      startedAt: resumeAt,
      targetTime: resumeAt,
      updatedBy: user
    });
    database.ref(`watch_rooms/${_wpActiveCode}/chat`).push({
      system: true,
      text: `▶ ${user} ${_formatClockHms(baseSec)} anından devam etmek için 3-2-1 başlattı!`,
      timestamp: Date.now()
    });
  }
};

window.wpCopyRoomLink = function() {
  if (!_wpActiveCode) return;
  const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  const shareText = isHttp
    ? `${window.location.origin}${window.location.pathname}?room=${_wpActiveCode}`
    : _wpActiveCode;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(shareText).then(() => {
      showToast(isHttp ? `ODA DAVET LİNKİ KOPYALANDI (${_wpActiveCode})!` : `ODA KODU KOPYALANDI: ${_wpActiveCode}`, true);
    }).catch(() => showToast(`ODA KODU: ${_wpActiveCode}`, true));
  } else {
    showToast(`ODA KODU: ${_wpActiveCode}`, true);
  }
};

window.wpToggleChatPane = function() {
  document.getElementById('wp-chat-pane')?.classList.toggle('hidden');
};

window.wpSendChat = function() {
  if (!_wpActiveCode) return;
  const inp = document.getElementById('wp-chat-input');
  const text = (inp?.value || '').trim();
  if (!text) return;
  const user = getCurrentUser() || 'Anonim';
  const d = _liveUserData || {};
  const isVip = !!getVipStatus(d, user).isVip;
  inp.value = '';
  database.ref(`watch_rooms/${_wpActiveCode}/chat`).push({
    user: String(user),
    text: String(text),
    timestamp: Date.now(),
    nameAura: (d.marketAktif && d.marketAktif.nameEffects) ? d.marketAktif.nameEffects : null,
    userBadge: (d.marketAktif && d.marketAktif.badges) ? d.marketAktif.badges : null,
    chatBubble: (d.marketAktif && d.marketAktif.chatBubbles) ? d.marketAktif.chatBubbles : null,
    vipCustomTag: isVip ? String(d.vipCustomTag || '') : ''
  }).then(() => {
    _scrollBoxToBottom(document.getElementById('wp-chat-messages'), true);
  }).catch(err => {
    console.error('WatchParty send error:', err);
    showToast('Oda mesajı gönderilemedi.', true);
  });
};

window.wpSendReaction = function(emoji) {
  if (!_wpActiveCode) return;
  const user = getCurrentUser() || 'Üye';
  database.ref(`watch_rooms/${_wpActiveCode}/reactions`).push({
    emoji,
    user,
    timestamp: Date.now()
  });
};

function _spawnWatchPartyFloatingEmoji(emoji, user) {
  const overlay = document.getElementById('watch-party-overlay');
  if (!overlay || overlay.classList.contains('hidden')) return;
  const el = document.createElement('div');
  el.className = 'wp-floating-emoji flex flex-col items-center';
  el.style.left = `${14 + Math.random() * 54}%`;
  el.style.bottom = '72px';
  el.innerHTML = `<span>${escapeHtml(emoji)}</span><span class="font-mono text-[9px] text-zinc-200 bg-black/70 px-1.5 rounded">${escapeHtml(user || '')}</span>`;
  overlay.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

window.leaveWatchParty = function(silent = false) {
  const code = _wpActiveCode;
  const user = getCurrentUser();

  // Notify Kadavraflix Sync Extension that room closed
  _wpPostToExtension({ type: 'ROOM_STATE', active: false });
  document.getElementById('wp-ext-guide-bar')?.classList.add('hidden');
  if (_wpExtDriftInterval) { clearInterval(_wpExtDriftInterval); _wpExtDriftInterval = null; }
  _wpExtVideoReady = false;
  _wpExtSyncState = null;
  _wpExtMutedToastShown = false;
  _wpUpdateExtensionUI();

  _wpActiveCode = null;
  _wpSyncCache = null;

  if (_wpMembersRef) { _wpMembersRef.off('value'); _wpMembersRef = null; }
  if (_wpSyncRef) { _wpSyncRef.off('value'); _wpSyncRef = null; }
  if (_wpExtSyncRef) { _wpExtSyncRef.off('value'); _wpExtSyncRef = null; }
  if (window._wpEpisodeRef) { window._wpEpisodeRef.off('value'); window._wpEpisodeRef = null; }
  window._wpRoomMeta = null;
  document.getElementById('wp-ep-switcher')?.classList.add('hidden');
  if (_wpChatRef) { _wpChatRef.off('value'); _wpChatRef = null; }
  if (_wpReactRef) { _wpReactRef.off('child_added'); _wpReactRef = null; }
  if (_wpClockInterval) { clearInterval(_wpClockInterval); _wpClockInterval = null; }
  if (_wpCountdownInterval) { clearInterval(_wpCountdownInterval); _wpCountdownInterval = null; }
  if (typeof window._flushWpKarmaLog === 'function') window._flushWpKarmaLog();
  if (_wpKarmaInterval) { clearInterval(_wpKarmaInterval); _wpKarmaInterval = null; }

  if (code && user) {
    const safeNick = toSafeNick(user);
    const roomRef = database.ref(`watch_rooms/${code}`);
    try { roomRef.onDisconnect().cancel(); } catch (e) {}

    database.ref(`watch_rooms/${code}/members/${safeNick}`).remove().then(() => {
      // Odada 0 kişi kaldıysa odayı anında tamamen sil!
      database.ref(`watch_rooms/${code}/members`).once('value').then(mSnap => {
        if (!mSnap.exists() || mSnap.numChildren() === 0) {
          roomRef.remove().catch(() => {});
        } else if (!silent) {
          database.ref(`watch_rooms/${code}/chat`).push({
            system: true,
            text: `👋 ${user} odadan ayrıldı.`,
            timestamp: Date.now()
          });
        }
      });
    });
  }

  const overlay = document.getElementById('watch-party-overlay');
  if (overlay) {
    overlay.classList.add('hidden');
    overlay.classList.remove('flex');
  }
  const frame = document.getElementById('wp-player-frame');
  if (frame) frame.src = '';
  document.getElementById('wp-countdown-banner')?.classList.add('hidden');
  document.body.style.overflow = '';
  document.body.classList.remove('watching-movie');
  if (typeof setPresenceActivity === 'function') setPresenceActivity('geziyor', '');
  if (document.body.dataset.theme && !document.getElementById('theme-ambient-canvas')) {
    startAmbientThemeCanvas(document.body.dataset.theme);
  }
  if (!silent && code) showToast('Seans odasından çıkıldı.');
};

/* ==========================================================================
   BOOT SEQUENCE (FIXED: autoLoginCheck NOW ACTUALLY RUNS!)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  syncSfxIcon(_sfxMuted);
  setupHeroTouchSwipe();
  startLoginAmbientCanvas();
  autoLoginCheck();
  if (document.documentElement.dataset.kdfSyncExt) {
    _wpExtInstalled = true;
    _wpExtVersion = document.documentElement.dataset.kdfSyncExt;
  }
  _wpPostToExtension({ type: 'PING_EXT' });
  setTimeout(() => _wpPostToExtension({ type: 'PING_EXT' }), 700);
});


/* ==========================================================================
   WATCH PARTY HOST EPISODE SWITCHER (REAL-TIME TV EPISODE STEPPING)
   ========================================================================== */

function _wpSyncEpisodeSwitcherUI() {
  const box = document.getElementById('wp-ep-switcher');
  const lbl = document.getElementById('wp-ep-label');
  const prevBtn = document.getElementById('wp-ep-prev-btn');
  const nextBtn = document.getElementById('wp-ep-next-btn');
  const meta = window._wpRoomMeta;
  if (!box) return;
  if (!meta || meta.media_type !== 'tv') {
    box.classList.add('hidden');
    return;
  }
  box.classList.remove('hidden');
  if (lbl) lbl.textContent = `S${meta.season} B${meta.episode}`;
  const me = getCurrentUser();
  const isHostOrAdmin = !!(me && (toSafeNick(me) === toSafeNick(meta.host) || isAdminUser(me)));
  if (prevBtn) prevBtn.classList.toggle('hidden', !isHostOrAdmin);
  if (nextBtn) nextBtn.classList.toggle('hidden', !isHostOrAdmin);
}

window.wpStepEpisode = async function(delta) {
  const meta = window._wpRoomMeta;
  const me = getCurrentUser();
  if (!meta || !_wpActiveCode || meta.media_type !== 'tv') return;
  const isHostOrAdmin = !!(me && (toSafeNick(me) === toSafeNick(meta.host) || isAdminUser(me)));
  if (!isHostOrAdmin) {
    showToast('Sadece oda sahibi bölümü değiştirebilir.');
    return;
  }

  let nextS = meta.season;
  let nextE = meta.episode + (delta > 0 ? 1 : -1);

  try {
    if (meta.movieId && typeof tmdb === 'function') {
      const seasonData = await tmdb(`/tv/${meta.movieId}/season/${meta.season}`);
      const epCount = (seasonData && Array.isArray(seasonData.episodes)) ? seasonData.episodes.length : 0;
      if (delta > 0 && epCount > 0 && nextE > epCount) {
        // Move to next season if it exists
        const showData = await tmdb(`/tv/${meta.movieId}`);
        const maxSeasons = Number(showData?.number_of_seasons) || meta.season;
        if (meta.season < maxSeasons) {
          nextS = meta.season + 1;
          nextE = 1;
        } else {
          showToast('Dizinin son bölümündesiniz.');
          return;
        }
      } else if (delta < 0 && nextE < 1) {
        if (meta.season > 1) {
          nextS = meta.season - 1;
          const prevSeasonData = await tmdb(`/tv/${meta.movieId}/season/${nextS}`);
          nextE = (prevSeasonData && Array.isArray(prevSeasonData.episodes) && prevSeasonData.episodes.length)
            ? prevSeasonData.episodes.length
            : 1;
        } else {
          showToast('İlk bölümdesiniz.');
          return;
        }
      }
    } else if (nextE < 1) {
      showToast('İlk bölümdesiniz.');
      return;
    }
  } catch (e) {
    if (nextE < 1) { showToast('İlk bölümdesiniz.'); return; }
  }

  const code = _wpActiveCode;
  await database.ref(`watch_rooms/${code}`).update({
    season: nextS,
    episode: nextE,
    episodeState: { season: nextS, episode: nextE, updatedAt: Date.now(), updatedBy: getDisplayNick(me) },
    syncState: { status: 'ready', elapsedSec: 0, startedAt: 0, targetTime: 0, updatedBy: getDisplayNick(me) }
  });
  await database.ref(`watch_rooms/${code}/chat`).push({
    system: true,
    text: `📺 ${getDisplayNick(me)} bölümü değiştirdi: S${nextS} B${nextE}`,
    timestamp: Date.now()
  });
};
