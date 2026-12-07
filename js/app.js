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

/* ==========================================================================
   MODAL HELPERS & KEYBOARD SHORTCUTS
   ========================================================================== */

function openBackdropModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('hidden');
  requestAnimationFrame(() => {
    el.classList.add('open');
    const panel = el.querySelector('.kf-modal-panel, .mojave-panel');
    if (window.gsap && panel) {
      gsap.fromTo(panel, { y: 26, scale: 0.94, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.34, ease: 'power3.out', clearProps: 'transform,opacity' });
    }
  });
}

function closeBackdropModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('open');
  setTimeout(() => {
    if (!el.classList.contains('open')) el.classList.add('hidden');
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
  if (wrap && !e.target.closest('#profile-menu-wrap')) {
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
    closeModal();
    closeSettings();
    closeAdminPanel();
    closeRanksModal();
    closeKarmaInfo();
    closeAddToCollectionModal();
    closeLeaderboard();
    closeKarmaMarket();
    closeMojaveCasino();
    closeDailyModal();
    closeKasaModal();
    closeObserverModal();
    closeMemberPeek();
    closeTestStudioModal();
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
      ctx.fillStyle = a.red ? 'rgba(229, 9, 20, 0.55)' : 'rgba(255, 255, 255, 0.25)';
      ctx.fill();

      for (let j = i + 1; j < dots.length; j++) {
        const b = dots[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(229, 9, 20, ${(1 - dist / 130) * 0.14})`;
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
    tabRegister.className = 'py-2.5 rounded font-display text-xl tracking-widest transition-all bg-red-600 text-white';
    tabLogin.className = 'py-2.5 rounded font-display text-xl tracking-widest transition-all text-zinc-400 hover:text-white';
  } else {
    refWrap.classList.add('hidden');
    btn.textContent = 'MEKANA GİR';
    tabLogin.className = 'py-2.5 rounded font-display text-xl tracking-widest transition-all bg-red-600 text-white';
    tabRegister.className = 'py-2.5 rounded font-display text-xl tracking-widest transition-all text-zinc-400 hover:text-white';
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
    database.ref('referanslar/' + ref).once('value').then(refSnap => {
      if (!refSnap.exists()) {
        showAuthError('REFERANS KODU GEÇERSİZ.');
        return;
      }
      database.ref('kullanicilar/' + safeNick).once('value').then(snap => {
        if (snap.exists()) {
          showAuthError('BU KOD ADI ZATEN KULLANIMDA.');
        } else {
          database.ref('kullanicilar/' + safeNick).set({ sifre: pass, refKodu: ref, karma: 0 });
          database.ref('referanslar/' + ref).remove();
          girisBasarili(nick, pass, false);
        }
      });
    });
  } else {
    database.ref('kullanicilar/' + safeNick).once('value').then(snap => {
      if (!snap.exists()) {
        showAuthError('SİCİL BULUNAMADI.');
      } else if (snap.val().sifre !== pass) {
        showAuthError('PAROLA HATALI.');
      } else {
        girisBasarili(nick, pass, false);
      }
    });
  }
}

function autoLoginCheck() {
  const savedUser = localStorage.getItem('kadavra_vip_user');
  const savedPass = localStorage.getItem('kadavra_vip_pass');
  if (savedUser && savedPass) {
    const safeNick = toSafeNick(savedUser);
    database.ref('kullanicilar/' + safeNick).once('value').then(snap => {
      if (snap.exists() && snap.val().sifre === savedPass) {
        girisBasarili(savedUser, savedPass, true);
      }
    });
  }
}

function syncAdminUI(user) {
  const isAdm = isAdminUser(user);
  const navAdminBtn = document.getElementById('nav-admin-btn');
  const adminBox = document.getElementById('admin-announcement-box');
  if (navAdminBtn) navAdminBtn.classList.toggle('hidden', !isAdm);
  if (adminBox) adminBox.classList.toggle('hidden', !isAdm);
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
    const badge = document.getElementById('profile-badge');
    const nameEl = document.getElementById('dropdown-user-name');
    const karmaEl = document.getElementById('dropdown-user-karma');
    if (nameEl) nameEl.textContent = user.toUpperCase();
    if (karmaEl) karmaEl.textContent = `${formatKarma(d.karma, d.infiniteKarma)} KARMA`;
    if (badge) {
      if (d.pp) {
        badge.innerHTML = `<img src="${escapeAttr(d.pp)}" alt="${escapeAttr(user)}" class="w-full h-full object-cover" />`;
      } else {
        badge.textContent = user.charAt(0).toUpperCase();
      }
    }
    if ((d.karma || 0) >= 500 && !d.yol) {
      openFactionModal();
    }
  });

  syncAdminUI(user);
  onAdminsUpdated(() => syncAdminUI(user));

  const loginScreen = document.getElementById('login-screen');
  if (loginScreen) {
    stopLoginAmbientCanvas();
    if (isAuto) {
      loginScreen.classList.add('hidden');
      showToast(`SİSTEME BAĞLANILDI: ${user.toUpperCase()}`);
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

  // Broadcast entrance show on manual login
  if (!isAuto) {
    database.ref('yeralti_girisler').push({ user, timestamp: Date.now() });
  }

  listenEntrances();
  listenTayfa();
  listenChat();
  listenNotifications();
  listenAnnouncements();
  checkDailyStatus();
  init();
  handleDeepLinkOpen();
}

function logoutUser() {
  if (confirm('Mekandan çıkıyorsun. Emin misin?')) {
    localStorage.removeItem('kadavra_vip_user');
    localStorage.removeItem('kadavra_vip_pass');
    localStorage.removeItem('kadavra_my_theme');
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
   V.I.P ENTRANCE BROADCAST LISTENER (FIXED & ACTIVE)
   ========================================================================== */

let isInitialEntranceLoad = true;
let _entranceListenerAttached = false;

function listenEntrances() {
  if (_entranceListenerAttached) return;
  _entranceListenerAttached = true;

  database.ref('yeralti_girisler').limitToLast(1).on('child_added', snap => {
    if (isInitialEntranceLoad) {
      isInitialEntranceLoad = false;
      return;
    }
    const data = snap.val();
    if (!data || !data.user) return;
    const pOverlay = document.getElementById('player-overlay');
    const isPlayerOpen = pOverlay && !pOverlay.classList.contains('hidden');
    if (Date.now() - data.timestamp > 12000 || isPlayerOpen) return;

    const safeName = toSafeNick(data.user);
    database.ref(`kullanicilar/${safeName}/marketAktif/entrances`).once('value').then(entrSnap => {
      let activeEntrance = entrSnap.val();
      if (!activeEntrance) {
        if (safeName === 'fraude') activeEntrance = 'batman';
        else if (['kadavra', 'doc_b', 'arda'].includes(safeName)) activeEntrance = 'matrix';
        else return;
      }
      playEntranceShow(activeEntrance, data.user);
    });
  });
}

/* ==========================================================================
   DEEP LINK HANDLER (?open=movie:123 or ?open=tv:456 from profile.html)
   ========================================================================== */

async function handleDeepLinkOpen() {
  const params = new URLSearchParams(window.location.search);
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
        const nick = c.key.replace(/_/g, '.');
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

  const card = document.createElement('div');
  card.className = `${compact ? 'w-[248px] flex-shrink-0 scroll-snap-align-start' : 'w-full'} kf-surface overflow-hidden flex flex-col hover:border-red-500/60 group cursor-pointer transition-all hover:-translate-y-1`;
  card.onclick = () => openProfilePage(m.nick);

  card.innerHTML = `
    <div class="h-20 relative overflow-hidden" style="${bannerStyle}">
      <div class="absolute inset-0 bg-gradient-to-t from-[#111117] via-black/35 to-transparent"></div>
      <div class="absolute top-2 right-2 flex items-center gap-1.5">
        ${hasMusic ? '<span title="Profil Müziği Var" class="px-1.5 py-0.5 rounded bg-black/75 border border-white/15 text-[10px]">🎵</span>' : ''}
        ${themeMeta ? `<span title="${escapeAttr(themeMeta.name)}" class="px-1.5 py-0.5 rounded bg-black/75 border border-white/15 text-[10px]">${themeMeta.icon}</span>` : ''}
      </div>
    </div>
    <div class="px-4 pb-4 -mt-7 relative z-10 flex-1 flex flex-col">
      <div class="flex items-end justify-between gap-2 mb-2.5">
        <div class="relative">
          <img src="${escapeAttr(pp)}" onerror="this.src='${getAvatar(m.nick)}'" alt="${escapeAttr(m.nick)}" class="w-14 h-14 rounded-lg object-cover border-2 border-[#111117] bg-zinc-900 shadow-lg" />
          ${recentlyOnline ? '<span title="Son 24 saatte aktif" class="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#111117]"></span>' : ''}
        </div>
        <span class="font-mono text-[11px] font-bold text-amber-400 bg-black/60 border border-amber-500/30 px-2 py-0.5 rounded">⚡ ${formatKarma(d.karma, d.infiniteKarma)}</span>
      </div>
      <h3 class="font-display text-2xl text-white tracking-wider truncate leading-none group-hover:text-red-400 transition-colors">${escapeHtml(m.nick)}</h3>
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
      <h3 class="font-display text-4xl text-white tracking-wider leading-none">${escapeHtml(found.nick)}</h3>
      <p class="font-mono text-xs text-red-400 font-bold tracking-wider uppercase mt-1">${escapeHtml(rank)} · 📍 ${escapeHtml(d.loc || 'Yeraltı')}</p>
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
      ? 'h-1.5 w-8 rounded-full bg-red-600 transition-all'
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
    <span class="inline-flex items-center gap-1 bg-amber-500/15 border border-amber-500/40 text-amber-400 px-2.5 py-0.5 rounded font-bold">★ ${rating}</span>
    ${year ? `<span class="text-zinc-300">${year}</span>` : ''}
    <span class="px-2 py-0.5 rounded bg-red-600/20 border border-red-500/40 text-red-400">${type === 'tv' ? 'DİZİ' : 'FİLM'}</span>
  `;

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
  ['home', 'movies', 'series', 'members', 'reviews', 'search'].forEach(v => {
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
  if (hero) hero.classList.toggle('hidden', viewName === 'reviews' || viewName === 'search' || viewName === 'members');

  if (viewName === 'home') {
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

  const div = document.createElement('div');
  div.className = 'media-card group';
  div.innerHTML = `
    <div class="media-card-poster-wrap">
      ${extra.topLeftBadge || ''}
      ${extra.topRightAction || ''}
      <img class="media-card-img" src="${IMG_BASE}w342${item.poster_path}" alt="${escapeAttr(title)}" loading="lazy" />
      <div class="media-card-overlay"></div>
      <div class="media-card-play">
        <div class="media-card-play-circle">
          <svg class="w-5 h-5 fill-current ml-0.5" viewBox="0 0 24 24"><polygon points="6 3 20 12 6 21 6 3"/></svg>
        </div>
      </div>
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
    btnLeft.innerHTML = '<svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m15 18-6-6 6-6"/></svg>';
    btnLeft.onclick = () => track.scrollBy({ left: -640, behavior: 'smooth' });

    const btnRight = document.createElement('button');
    btnRight.className = 'slider-nav-btn right right-0';
    btnRight.innerHTML = '<svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m9 18 6-6-6-6"/></svg>';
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

function saveToHistory(item, type, episode = null) {
  const user = getCurrentUser();
  if (!user) return;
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
    media_type: type,
    watchedAt: Date.now()
  };
  if (episode) {
    histData.lastSeason = episode.season_number;
    histData.lastEpisode = episode.episode_number;
  }
  database.ref(`kullanicilar/${safeNick}/history/tmdb_${item.id}`).set(histData);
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
    snap.forEach(c => { if (c.val() && c.val().poster_path) hist.push(c.val()); });
    hist.sort((a, b) => (b.watchedAt || 0) - (a.watchedAt || 0));
    if (!hist.length) { section.classList.add('hidden'); return; }

    section.classList.remove('hidden');
    row.innerHTML = '';
    hist.slice(0, 15).forEach(item => {
      const epBadge = (item.media_type === 'tv' && item.lastSeason)
        ? `<span class="absolute top-2 left-2 z-20 bg-red-600 text-white font-mono text-[10px] font-bold px-2 py-0.5 rounded shadow">S${item.lastSeason} B${item.lastEpisode}</span>`
        : '';
      const delBtn = `<button onclick="event.stopPropagation(); removeFromHistory('tmdb_${item.id}')" title="Geçmişten Kaldır" class="absolute top-2 right-2 z-30 w-6 h-6 rounded bg-black/80 border border-white/20 hover:bg-red-600 hover:border-red-500 text-white text-xs font-mono opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">✕</button>`;
      const card = createMediaCard(item, item.media_type || 'movie', { topLeftBadge: epBadge, topRightAction: delBtn });
      card.addEventListener('click', () => openModal(item, item.media_type || 'movie'));
      row.appendChild(card);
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

async function openModal(item, type) {
  currentItem = { ...item, media_type: type };
  const overlay = document.getElementById('modal-overlay');
  document.getElementById('modal-box').scrollTop = 0;

  document.getElementById('modal-title').textContent = item.title || item.name || '';
  document.getElementById('modal-desc').textContent = item.overview || 'Konu detayı bulunamadı...';
  document.getElementById('modal-bg-img').src = item.backdrop_path ? `${IMG_BASE}original${item.backdrop_path}` : '';
  document.getElementById('modal-poster').src = item.poster_path ? `${IMG_BASE}w500${item.poster_path}` : '';

  const year = (item.release_date || item.first_air_date || '').slice(0, 4);
  const rating = item.vote_average ? item.vote_average.toFixed(1) : '–';
  document.getElementById('modal-meta').innerHTML = `
    <span class="bg-amber-500/15 border border-amber-500/40 text-amber-400 px-2.5 py-1 rounded font-bold">★ ${rating}</span>
    ${year ? `<span class="bg-white/5 border border-white/10 text-zinc-300 px-2.5 py-1 rounded">${year}</span>` : ''}
    <span class="bg-red-600/20 border border-red-500/40 text-red-400 px-2.5 py-1 rounded">${type === 'tv' ? 'DİZİ' : 'FİLM'}</span>
  `;

  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  checkWatchlistStatus(item.id);
  setReviewScore(0);
  document.getElementById('review-text-input').value = '';
  updateReviewCounter();
  loadMovieReviews(item.id);

  document.getElementById('modal-seasons-wrap').classList.add('hidden');
  document.getElementById('modal-cast').textContent = 'Taranıyor...';
  const trailerBtn = document.getElementById('modal-trailer-btn');
  trailerBtn.classList.add('hidden');

  try {
    const details = await tmdb(`/${type}/${item.id}`, {
      append_to_response: 'external_ids,credits,videos,images',
      include_image_language: 'en,tr,null'
    });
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
    if (details.videos && details.videos.results) {
      const trailer = details.videos.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
      if (trailer) {
        trailerBtn.classList.remove('hidden');
        trailerBtn.onclick = () => window.open(`https://www.youtube.com/watch?v=${trailer.key}`, '_blank');
      }
    }
    if (type === 'tv' && details.seasons) {
      currentSeasons = details.seasons.filter(s => s.season_number > 0);
      if (currentSeasons.length > 0) {
        document.getElementById('modal-seasons-wrap').classList.remove('hidden');
        renderSeasonTabs(item.id);
      }
    }
  } catch (e) {
    document.getElementById('modal-cast').textContent = 'Bilinmiyor';
  }
}

function closeModal() {
  const overlay = document.getElementById('modal-overlay');
  if (!overlay || !overlay.classList.contains('open')) return;
  overlay.classList.remove('open');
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
    else { ref.set(Date.now()); showToast('İZLENDİ İŞARETLENDİ'); }
    const activeTab = document.querySelector('.season-tab.active');
    if (activeTab && activeTab.dataset.season) {
      loadEpisodes(showId, parseInt(activeTab.dataset.season, 10));
    }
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

function openPlayer(item, episode) {
  _isDemoFilmIntro = false;
  const imdb = item.imdb_id;
  if (!imdb) {
    showToast('Bu dosya için oynatıcı kodu (IMDb) eksik.');
    return;
  }

  saveToHistory(item, item.media_type, episode);
  broadcastToTayfa(item, episode);

  const overlay = document.getElementById('player-overlay');
  overlay.classList.remove('hidden');
  overlay.classList.add('flex', 'controls-awake');
  document.body.style.overflow = 'hidden';
  document.body.classList.add('watching-movie');

  // Keep top-left exit button brightly visible for 4s on entry so it's immediately clear
  if (_playerWakeTimer) clearTimeout(_playerWakeTimer);
  _playerWakeTimer = setTimeout(() => overlay.classList.remove('controls-awake'), 4000);

  // AAA 35mm Underground Cinema Projector Intro + Aperture Curtain Reveal
  const loader = document.getElementById('player-loader');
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

  const epTag = (item.media_type === 'tv' && episode) ? ` // S${episode.season_number} E${episode.episode_number}` : '';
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

  if (_playerLoaderTimer1) clearTimeout(_playerLoaderTimer1);
  if (_playerLoaderTimer2) clearTimeout(_playerLoaderTimer2);

  _startPlayerProjectorCanvas(2350);
  playSfx('projector', 0.85);

  if (window.gsap && stage) {
    _playerIntroGsapTl = gsap.timeline();
    _playerIntroGsapTl.from(stage, { scale: 0.84, opacity: 0, duration: 0.55, ease: 'power3.out' }, 0.05);
  }

  _playerLoaderTimer1 = setTimeout(() => {
    skipPlayerLoader();
  }, 2450);

  // EXACT ORIGINAL IFRAME EMBED URLS (UNTOUCHED)
  let url = '';
  if (item.media_type === 'tv') {
    const s = episode ? episode.season_number : 1;
    const e = episode ? episode.episode_number : 1;
    url = `https://streamimdb.ru/embed/tv?imdb=${imdb}&season=${s}&episode=${e}`;
  } else {
    url = `https://streamimdb.ru/embed/movie?imdb=${imdb}`;
  }
  document.getElementById('player-frame').src = url;

  const user = getCurrentUser();
  if (user) {
    const safeNick = toSafeNick(user);
    watchTicksSession = 0;
    isAFK = false;
    clearInterval(karmaTimer);
    if (window.episodeWatchInterval) clearInterval(window.episodeWatchInterval);
    let secondsWatched = 0;

    if (item.media_type === 'tv' && episode) {
      const epKey = `S${episode.season_number}E${episode.episode_number}`;
      window.episodeWatchInterval = setInterval(() => {
        if (!isAFK) {
          secondsWatched++;
          if (secondsWatched === 600) {
            database.ref(`kullanicilar/${safeNick}/watchedEpisodes/${item.id}/${epKey}`).set(Date.now());
            showToast('BÖLÜM OTOMATİK İZLENDİ İŞARETLENDİ', true);
            clearInterval(window.episodeWatchInterval);
            const activeTab = document.querySelector('.season-tab.active');
            if (activeTab && activeTab.dataset.season) {
              loadEpisodes(item.id, parseInt(activeTab.dataset.season, 10));
            }
          }
        }
      }, 1000);
    }

    karmaTimer = setInterval(() => {
      if (isAFK) return;
      watchTicksSession++;
      if (watchTicksSession % 4 === 0) {
        isAFK = true;
        showAFKCheck();
        return;
      }
      database.ref(`kullanicilar/${safeNick}`).once('value').then(snap => {
        if (snap.exists() && !snap.val().infiniteKarma) {
          const gain = Math.min(300, 10 + ((snap.val().watchTicks || 0) * 2));
          database.ref(`kullanicilar/${safeNick}`).update({
            karma: (snap.val().karma || 0) + gain,
            watchTicks: (snap.val().watchTicks || 0) + 1
          });
        }
      });
    }, 300000);
  }
}

function closePlayer() {
  _isDemoFilmIntro = false;
  const overlay = document.getElementById('player-overlay');
  if (!overlay) return;
  overlay.classList.add('hidden');
  overlay.classList.remove('flex', 'controls-awake');
  document.getElementById('player-frame').src = '';

  const modalOpen = document.getElementById('modal-overlay')?.classList.contains('open');
  if (!modalOpen) document.body.style.overflow = '';
  document.body.classList.remove('watching-movie');

  clearInterval(karmaTimer);
  if (window.episodeWatchInterval) clearInterval(window.episodeWatchInterval);
  if (_playerLoaderTimer1) clearTimeout(_playerLoaderTimer1);
  if (_playerLoaderTimer2) clearTimeout(_playerLoaderTimer2);
  if (_playerWakeTimer) clearTimeout(_playerWakeTimer);
  _stopPlayerProjectorLoop();

  const afkDiv = document.getElementById('afk-check-box');
  if (afkDiv) afkDiv.remove();
}

function showAFKCheck() {
  const overlay = document.getElementById('player-overlay');
  if (!overlay || document.getElementById('afk-check-box')) return;
  const afkDiv = document.createElement('div');
  afkDiv.id = 'afk-check-box';
  afkDiv.className = 'absolute inset-0 z-[11000] bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center';
  afkDiv.innerHTML = `
    <div class="w-20 h-20 rounded-full bg-red-600/20 border border-red-500/50 flex items-center justify-center text-4xl mb-5 animate-pulse">💀</div>
    <h2 class="text-4xl md:text-6xl font-display text-white tracking-widest uppercase mb-3">HAYATTA MISIN LEJYONER?</h2>
    <p class="text-zinc-400 font-mono text-sm mb-8 max-w-md leading-relaxed">Uzun süredir hareketsizlik tespit edildi. Karma akışının sürmesi için burada olduğunu onayla.</p>
    <button onclick="resolveAFK()" class="kf-btn kf-btn-primary px-9 py-4 text-2xl">BURADAYIM, DEVAM ET</button>
  `;
  overlay.appendChild(afkDiv);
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

  if (['enclave', 'wonder of u', 'fight club'].includes(safeQ)) {
    box.classList.add('hidden');
    document.getElementById('search-input').value = '';
    triggerEasterEgg(safeQ);
    return;
  }

  const users = [];
  const media = [];

  try {
    const snap = await database.ref('kullanicilar').once('value');
    if (snap.exists()) {
      snap.forEach(child => {
        const uNick = child.key.replace(/_/g, '.');
        if (uNick.toLowerCase().includes(safeQ)) {
          users.push({ nick: uNick, pp: child.val().pp || getAvatar(uNick), karma: child.val().karma || 0, infiniteKarma: !!child.val().infiniteKarma });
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
          <img src="${escapeAttr(u.pp)}" class="w-9 h-9 rounded object-cover border border-white/15 shrink-0" />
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
  if (['enclave', 'wonder of u', 'fight club'].includes(safeQ)) {
    document.getElementById('search-results').classList.add('hidden');
    document.getElementById('search-input').value = '';
    triggerEasterEgg(safeQ);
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
        const nick = c.key.replace(/_/g, '.');
        if (nick.toLowerCase().includes(safeQ)) {
          users.push({ nick, pp: c.val().pp || getAvatar(nick), karma: c.val().karma || 0, infiniteKarma: !!c.val().infiniteKarma, bio: c.val().bio || '' });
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
          <img src="${escapeAttr(u.pp)}" class="w-16 h-16 rounded-lg object-cover border border-white/15 shrink-0" />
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
  const reviewData = {
    author: user,
    authorSafe: safeNick,
    movieId,
    movieTitle: currentItem.title || currentItem.name || 'Gizli Kayıt',
    moviePoster: currentItem.poster_path || '',
    mediaType: currentItem.media_type || 'movie',
    score,
    text,
    likes: 0,
    timestamp: Date.now()
  };

  database.ref(`yeralti_incelemeler/${movieId}/${safeNick}`).set(reviewData).then(() => {
    showToast('NOTUN YERALTINA KAZINDI! (+500 KARMA)', true);
    document.getElementById('review-text-input').value = '';
    setReviewScore(0);
    updateReviewCounter();

    database.ref(`kullanicilar/${safeNick}`).once('value').then(snap => {
      const u = snap.val() || {};
      if (!u.infiniteKarma) {
        database.ref(`kullanicilar/${safeNick}`).update({ karma: (u.karma || 0) + 500 });
        showMojaveFloatingKarma(500);
        logKarmaEvent('yorum', 500, `Not: ${reviewData.movieTitle}`);
      }
    });
    progressTask('t3');
  });
}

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
    const isAdm = isAdminUser(currentUser);

    reviews.forEach(rev => {
      let stars = '';
      for (let i = 0; i < 5; i++) {
        stars += i < rev.score ? '<span class="text-red-500">★</span>' : '<span class="text-zinc-700">★</span>';
      }
      const date = new Date(rev.timestamp).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
      const canDelete = (rev.author === currentUser) || isAdm;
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
            <div class="flex items-center gap-3">
              <div class="text-base tracking-wider">${stars}</div>
              ${delBtn}
            </div>
          </div>
          <p class="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap break-words">${escapeHtml(rev.text)}</p>
          <p class="text-[10px] text-zinc-500 font-mono mt-3">${date}</p>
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
  if (!confirm('Bu incelemeyi silersen yazardan 500 Karma geri alınır. Emin misin?')) return;
  database.ref(`yeralti_incelemeler/${movieId}/${reviewKey}`).remove().then(() => {
    showToast('NOT SİLİNDİ. KARMA İADE ALINDI.', true);
    database.ref(`kullanicilar/${targetSafeNick}`).once('value').then(snap => {
      if (snap.exists() && !snap.val().infiniteKarma) {
        const newKarma = Math.max(0, (snap.val().karma || 0) - 500);
        database.ref(`kullanicilar/${targetSafeNick}`).update({ karma: newKarma });
        if (toSafeNick(getCurrentUser()) === targetSafeNick) showMojaveFloatingKarma(-500);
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

    all.slice(0, 36).forEach(rev => {
      let stars = '';
      for (let i = 0; i < 5; i++) stars += i < rev.score ? '<span class="text-red-500">★</span>' : '<span class="text-zinc-700">★</span>';
      const date = new Date(rev.timestamp).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
      const posterSrc = rev.moviePoster ? `${IMG_BASE}w185${rev.moviePoster}` : '';
      const mType = rev.mediaType || 'movie';

      const card = document.createElement('div');
      card.className = 'kf-surface p-4 flex gap-4 hover:border-red-500/50 cursor-pointer group';
      card.onclick = () => searchSelect(rev.movieId, mType);
      card.innerHTML = `
        <div class="w-20 h-28 rounded overflow-hidden bg-zinc-900 border border-white/10 shrink-0">
          ${posterSrc ? `<img src="${posterSrc}" class="w-full h-full object-cover group-hover:scale-105 transition-transform" loading="lazy" />` : ''}
        </div>
        <div class="flex-1 min-w-0 flex flex-col">
          <div class="flex items-center justify-between gap-2 mb-1">
            <button onclick="event.stopPropagation(); openProfilePage('${escapeAttr(rev.author)}')" class="font-display text-lg text-white hover:text-red-400 tracking-wider uppercase truncate">${escapeHtml(rev.author)}</button>
            <div class="text-xs shrink-0">${stars}</div>
          </div>
          <p class="text-[11px] text-red-400 font-mono font-semibold truncate mb-1.5">${escapeHtml(rev.movieTitle || 'Gizli Dosya')}</p>
          <p class="text-zinc-400 text-xs leading-relaxed line-clamp-3 flex-1">${escapeHtml(rev.text)}</p>
          <span class="text-[10px] text-zinc-500 font-mono mt-2 text-right">${date}</span>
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

function toggleChat() {
  if (!chatOpen && notifOpen) toggleNotif();
  chatOpen = !chatOpen;
  const sidebar = document.getElementById('chat-sidebar');
  if (chatOpen) {
    sidebar.classList.remove('translate-x-full');
    document.getElementById('chat-notif')?.classList.add('hidden');
    const box = document.getElementById('chat-messages');
    if (box) box.scrollTop = box.scrollHeight;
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

function sendChatMessage() {
  const input = document.getElementById('chat-input');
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
  const safeNick = toSafeNick(user);

  database.ref('kullanicilar/' + safeNick).once('value').then(snap => {
    let vipPrefix = '', vipColor = '', isVip = false, themeId = null, themeColor = null, themePrefix = null;
    if (snap.exists()) {
      const d = snap.val();
      if (d.infiniteKarma) { isVip = true; vipPrefix = d.vipPrefix || '💎'; vipColor = d.vipColor || 'text-amber-400'; }
      const aktifTema = (d.marketAktif || {}).themes || null;
      if (aktifTema) {
        const tData = findMarketItemById('themes', aktifTema);
        if (tData) { themeId = aktifTema; themeColor = tData.chatColor; themePrefix = tData.chatPrefix; }
      }
    }
    database.ref('yeralti_sohbet').push({
      user, text, timestamp: Date.now(), isVip, vipPrefix, vipColor, themeId, themeColor, themePrefix
    });
    input.value = '';
    progressTask('t2');
  });
}

function likeChatMessage(msgKey) {
  const myUser = getCurrentUser();
  if (!myUser) return;
  const safeMe = myUser.replace(/[.#$\[\]]/g, '_');
  database.ref(`yeralti_sohbet/${msgKey}/likes/${safeMe}`).once('value').then(snap => {
    if (snap.exists()) snap.ref.remove();
    else snap.ref.set(true);
  });
}

function deleteChatMessage(msgKey) {
  if (confirm('Mesajı kayıttan sil?')) database.ref(`yeralti_sohbet/${msgKey}`).remove();
}

function listenChat() {
  document.getElementById('chat-btn')?.classList.remove('hidden');
  const currentUser = getCurrentUser();
  const isAdm = isAdminUser(currentUser);

  database.ref('yeralti_sohbet').limitToLast(60).on('value', snap => {
    const box = document.getElementById('chat-messages');
    if (!box) return;
    box.innerHTML = '';

    const msgs = [];
    snap.forEach(c => msgs.push({ ...c.val(), _key: c.key }));
    msgs.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));

    msgs.forEach(msg => {
      const isMe = msg.user === currentUser;
      const msgIsAdmin = isAdminUser(msg.user);
      const canDelete = isMe || isAdm;
      const date = new Date(msg.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
      const likers = msg.likes ? Object.keys(msg.likes) : [];
      const likeCount = likers.length;

      let prefix = msg.vipPrefix || msg.themePrefix || '';
      if (prefix.includes('🔪')) prefix = `<span style="display:inline-block;animation:butcherChop 0.7s infinite ease-in-out;margin-right:3px;">🔪</span>`;
      else if (prefix.includes('💍')) prefix = `<span style="display:inline-block;animation:ringPulse 1.5s infinite;margin-right:3px;">💍</span>`;
      else if (prefix) prefix = escapeHtml(prefix) + ' ';

      let authorHtml = '';
      if (msgIsAdmin) {
        authorHtml = `<button onclick="openProfilePage('${escapeAttr(msg.user)}')" class="font-display text-base tracking-wider text-red-500 hover:underline">👑 ${escapeHtml(msg.user)}</button>`;
      } else if (msg.themeColor) {
        authorHtml = `<button onclick="openProfilePage('${escapeAttr(msg.user)}')" class="font-display text-base tracking-wider hover:underline" style="color:${escapeAttr(msg.themeColor)};">${prefix}${escapeHtml(msg.user)}</button>`;
      } else if (msg.isVip) {
        authorHtml = `<button onclick="openProfilePage('${escapeAttr(msg.user)}')" class="font-display text-base tracking-wider text-amber-400 hover:underline">${prefix}${escapeHtml(msg.user)}</button>`;
      } else {
        authorHtml = `<button onclick="openProfilePage('${escapeAttr(msg.user)}')" class="font-display text-base tracking-wider text-zinc-300 hover:text-red-400 hover:underline">${escapeHtml(msg.user)}</button>`;
      }

      const div = document.createElement('div');
      div.className = `p-3 rounded-lg border group max-w-[88%] ${
        isMe ? 'bg-red-950/20 border-red-900/40 self-end' : 'bg-white/[0.03] border-white/10 self-start'
      }`;
      div.innerHTML = `
        <div class="flex items-center justify-between gap-3 mb-1">
          ${authorHtml}
          <div class="flex items-center gap-2">
            <span class="text-[10px] font-mono text-zinc-500">${date}</span>
            ${canDelete ? `<button onclick="deleteChatMessage('${escapeAttr(msg._key)}')" class="text-zinc-600 hover:text-red-500 text-xs font-mono">✕</button>` : ''}
          </div>
        </div>
        <p class="text-sm text-zinc-200 break-words leading-snug">${escapeHtml(msg.text)}</p>
        <div class="mt-2 flex items-center justify-end gap-2">
          <button onclick="likeChatMessage('${escapeAttr(msg._key)}')" class="text-[10px] font-mono px-2 py-0.5 rounded border border-white/10 hover:border-red-500/60 transition-colors ${likeCount > 0 ? 'text-red-400' : 'text-zinc-500 opacity-0 group-hover:opacity-100'}">ŞUKU ${likeCount > 0 ? `[${likeCount}]` : ''}</button>
        </div>
      `;
      box.appendChild(div);
    });

    if (chatOpen) box.scrollTop = box.scrollHeight;
    else if (!chatFirstLoad && msgs.length > 0) document.getElementById('chat-notif')?.classList.remove('hidden');
    chatFirstLoad = false;
  });
}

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

    if (unread > 0) {
      badge.textContent = unread;
      badge.classList.remove('hidden');
      if (unread > lastUnreadCount) playSfx('notif');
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

function openSettings() {
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);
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
    if (d.infiniteKarma) {
      vipBox.classList.remove('hidden');
      document.getElementById('vip-prefix-input').value = d.vipPrefix || '';
      document.getElementById('vip-color-input').value = d.vipColor || '';
    } else {
      vipBox.classList.add('hidden');
    }
  });
  document.getElementById('admin-btn-container')?.classList.toggle('hidden', !isAdminUser(user));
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
  }
  database.ref('kullanicilar/' + safeNick).update(updates).then(() => {
    showToast('Profil ayarları güncellendi.');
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
  { id: 'lejyon', title: 'ROMA LEJYONU', sub: 'Lejyon', color: '#dc2626', img: 'https://images.unsplash.com/photo-1599839619722-39751411ea63?q=80&w=900&auto=format&fit=crop' }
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
  });
}

function openRanksModal() {
  const grid = document.getElementById('ranks-guide-grid');
  if (grid && !grid.innerHTML.trim()) {
    const titles = {
      none: ['TEMEL YOL', '#a1a1aa'],
      sw: ['GÜCÜN YOLU', '#60a5fa'],
      fo: ['ÇORAK TOPRAKLAR', '#4ade80'],
      rap: ['YERALTI KÜLTÜRÜ', '#facc15'],
      lotr: ['ORTA DÜNYA', '#f59e0b'],
      got: ['DEMİR TAHT', '#38bdf8'],
      mafia: ['CASA NOSTRA', '#fb923c'],
      jojo: ['TUHAF MACERA', '#c084fc'],
      lejyon: ['ROMA LEJYONU', '#f87171']
    };
    const labels = { 0: '0', 500: '500', 1000: '1K', 5000: '5K', 25000: '25K', 100000: '100K', 250000: '250K', 500000: '500K', 1000000: '1M' };
    grid.innerHTML = Object.entries(titles).map(([key, [name, color]]) => {
      const rows = Object.entries(Ranks[key]).map(([thr, rName]) =>
        `<li class="flex items-center gap-2"><span class="w-10 font-bold" style="color:${color};">${labels[thr] || thr}</span><span class="text-zinc-300">${escapeHtml(rName)}</span></li>`
      ).join('');
      return `
        <div class="kf-surface p-4">
          <h3 class="font-display text-xl tracking-widest mb-3 pb-2 border-b border-white/10" style="color:${color};">${name}</h3>
          <ul class="space-y-1 text-xs font-mono">${rows}</ul>
        </div>
      `;
    }).join('');
  }
  openBackdropModal('ranks-modal');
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
let marketUserData = {};
let marketUserRank = 999;

function openKarmaMarket(initialTab = 'themes') {
  const user = getCurrentUser();
  if (!user) { showToast('Giriş yap!'); return; }
  const safeNick = toSafeNick(user);
  Promise.all([
    database.ref('kullanicilar/' + safeNick).once('value'),
    _allMembersCache.length ? Promise.resolve(null) : database.ref('kullanicilar').once('value')
  ]).then(([snap, allSnap]) => {
    marketUserData = snap.exists() ? snap.val() : {};
    if (_allMembersCache.length) {
      const idx = _allMembersCache.findIndex(m => m.safeKey === safeNick);
      marketUserRank = idx >= 0 ? idx + 1 : 999;
    } else if (allSnap && allSnap.exists()) {
      const ranked = [];
      allSnap.forEach(c => {
        const u = c.val() || {};
        ranked.push({ key: c.key, score: u.infiniteKarma ? 999999999 : (Number(u.karma) || 0) });
      });
      ranked.sort((a, b) => b.score - a.score);
      const idx = ranked.findIndex(u => u.key === safeNick);
      marketUserRank = idx >= 0 ? idx + 1 : 999;
    } else {
      marketUserRank = 999;
    }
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
    if (isTop3Btn) {
      b.className = `market-tab kf-btn px-5 py-2 text-lg border shrink-0 ${
        active
          ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-[0_0_22px_rgba(245,158,11,0.28)]'
          : 'bg-amber-950/15 border-amber-500/30 text-amber-300/80 hover:text-amber-200 hover:border-amber-400/55'
      }`;
    } else {
      b.className = `market-tab kf-btn px-5 py-2 text-lg border shrink-0 ${
        active ? 'bg-purple-600/20 border-purple-500 text-white' : 'bg-white/[0.02] border-white/10 text-zinc-400 hover:text-white'
      }`;
    }
  });
  renderMarketItems(tab);
}

function renderMarketItems(tab) {
  const content = document.getElementById('market-content');

  /* --- DEDICATED TOP 3 BARONLAR PRESTIGE CATEGORY --- */
  if (tab === 'top3') {
    const items = karmaMarketItems.top3 || [];
    const activeMap = marketUserData.marketAktif || {};
    const rankStr = marketUserRank < 999 ? `#${marketUserRank}` : '—';
    const isBaron = marketUserRank <= 3;

    const tiers = [
      {
        rank: 1,
        badge: '🥇 #1 SIRALAMA',
        title: 'THE ONE-EYED KING',
        sub: 'SADECE LİDERLİK TABLOSUNDA 1. SIRADAKİ BARONA AÇILIR · SATIN ALINAMAZ',
        accent: '#f43f5e',
        borderCls: 'border-rose-500/45 bg-rose-950/15'
      },
      {
        rank: 2,
        badge: '🥈 İLK 2 SIRALAMA',
        title: 'THE HONORABLE ONE',
        sub: 'LİDERLİK TABLOSUNDA İLK 2\'YE GİREN BARONLARA AÇILIR · SATIN ALINAMAZ',
        accent: '#c084fc',
        borderCls: 'border-purple-400/40 bg-purple-950/15'
      },
      {
        rank: 3,
        badge: '🥉 İLK 3 SIRALAMA',
        title: 'PRINCE OF DARKNESS',
        sub: 'LİDERLİK TABLOSUNDA İLK 3\'E GİREN BARONLARA AÇILIR · SATIN ALINAMAZ',
        accent: '#a855f7',
        borderCls: 'border-violet-500/40 bg-violet-950/15'
      }
    ];

    const slotLabelMap = { themes: 'MEGA TEMA', frames: 'ÇERÇEVE', entrances: 'GİRİŞ ŞOVU' };

    const buildTop3Card = (item) => {
      const slot = item.slot;
      const unlocked = isTop3Unlocked(item, marketUserRank);
      const isActive = activeMap[slot] === item.id;

      let previewHtml = '';
      if (slot === 'themes') {
        previewHtml = `
          <div class="h-28 rounded-md border border-white/15 mb-4 p-4 flex flex-col justify-between relative overflow-hidden" style="background:${item.previewGradient};">
            <div class="flex items-center justify-between">
              <span class="font-mono text-[10px] tracking-widest px-2 py-0.5 rounded bg-black/70" style="color:${item.accentHex};border:1px solid ${item.accentHex}66;">${item.tag}</span>
              <span class="text-2xl">${item.icon}</span>
            </div>
            <div class="flex items-center justify-between gap-2">
              <div class="font-mono text-xs font-bold tracking-wider truncate" style="color:${item.chatColor};">${item.chatPrefix} BARON</div>
              <button type="button" onclick="previewThemeTemporarily('${item.id}')" class="font-mono text-[10px] px-2.5 py-0.5 rounded bg-black/80 hover:bg-white hover:text-black text-white border border-white/25 transition-colors shrink-0">▶ ÖNİZLE</button>
            </div>
          </div>`;
      } else if (slot === 'frames') {
        previewHtml = `
          <div class="h-36 rounded-md bg-[#08080c] border border-white/15 mb-4 flex items-center justify-center relative overflow-hidden">
            <div class="relative w-20 h-20 rounded-lg bg-zinc-900 flex items-center justify-center" style="border:${item.borderStyle};box-shadow:${item.shadowStyle};transform:scale(0.76);">
              <svg class="w-10 h-10 text-zinc-700" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-4.4 0-8 2.2-8 5v1h16v-1c0-2.8-3.6-5-8-5Z"/></svg>
              <div class="absolute inset-0 pointer-events-none" style="overflow:visible;">${item.renderOverlay ? item.renderOverlay() : ''}</div>
            </div>
          </div>`;
      } else {
        previewHtml = `
          <div class="h-28 rounded-md bg-black/80 border border-white/15 mb-4 flex flex-col items-center justify-center gap-2 relative overflow-hidden">
            <span class="text-4xl">${item.icon}</span>
            <button type="button" onclick="previewEntranceShow('${item.id}')" class="font-mono text-[10px] tracking-widest px-3 py-1 rounded bg-white/10 hover:bg-white hover:text-black text-white transition-colors">▶ ÖNİZLE</button>
          </div>`;
      }

      const actionBtn = unlocked
        ? (isActive
            ? `<button onclick="unequipMarketItem('top3', '${slot}')" class="kf-btn kf-btn-outline-accent w-full py-2.5 text-lg">SÖK</button>`
            : `<button onclick="activateMarketItem('top3', '${item.id}', '${slot}')" class="kf-btn w-full py-2.5 text-lg bg-amber-400 text-black hover:bg-amber-300">🏆 KUŞAN (BARON)</button>`)
        : `<button disabled class="kf-btn kf-btn-ghost w-full py-2.5 text-[11px] font-mono tracking-wider !border-amber-600/35 !text-amber-300/80">🔒 ${escapeHtml(item.exclusiveRankLabel)} · SATIN ALINAMAZ</button>`;

      const statusBadge = isActive
        ? '<span class="absolute top-3 right-3 z-20 text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500 text-black">AKTİF</span>'
        : `<span class="absolute top-3 right-3 z-20 text-[9px] font-mono font-bold px-2 py-0.5 rounded ${unlocked ? 'bg-amber-400 text-black' : 'bg-black/85 border border-amber-500/45 text-amber-300'}">${unlocked ? '🏆 KİLİT AÇIK' : slotLabelMap[slot]}</span>`;

      return `
        <div class="kf-surface p-4 flex flex-col relative ${isActive ? '!border-emerald-500/65' : '!border-amber-500/35 bg-amber-950/[0.08]'}">
          ${statusBadge}
          ${previewHtml}
          <p class="font-mono text-[10px] tracking-widest uppercase mb-1" style="color:${item.accentHex || item.displayColor || '#f59e0b'};">${slotLabelMap[slot]}</p>
          <h3 class="font-display text-2xl text-white tracking-wider mb-1">${escapeHtml(item.name)}</h3>
          <p class="text-xs text-zinc-400 leading-relaxed mb-4 flex-1">${escapeHtml(item.desc)}</p>
          ${actionBtn}
        </div>`;
    };

    let topHtml = `
      <div class="kf-surface p-4 md:p-5 mb-7 border-amber-500/45 bg-gradient-to-r from-amber-950/35 via-[#120d08] to-rose-950/25 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p class="font-mono text-[10px] tracking-[0.35em] text-amber-400 uppercase mb-1">BARONLAR TOP 10 · ZİRVE AYRICALIKLARI</p>
          <h3 class="font-display text-3xl md:text-4xl text-white tracking-wider leading-none">İLK 3 BARONA ÖZEL KOLEKSİYON</h3>
          <p class="text-xs text-zinc-400 mt-1">Karma ile satın alınamaz. Liderlik tablosunda ilk 3 sıraya girenler temayı, çerçeveyi ve giriş şovunu anında kuşanır. Herkes önizleyebilir.</p>
        </div>
        <div class="bg-black/70 border border-amber-500/40 rounded-lg px-4 py-2.5 text-center shrink-0">
          <p class="font-mono text-[9px] text-zinc-400 tracking-widest">SENİN SIRAN</p>
          <p class="font-display text-4xl ${isBaron ? 'text-amber-400' : 'text-zinc-200'} leading-none mt-0.5">${rankStr}</p>
          <p class="font-mono text-[9px] ${isBaron ? 'text-emerald-400' : 'text-zinc-500'} mt-1">${isBaron ? 'BARON YETKİSİ AKTİF' : 'İLK 3 GEREKLİ'}</p>
        </div>
      </div>`;

    tiers.forEach(tier => {
      const tierItems = items.filter(i => i.exclusiveTopRank === tier.rank);
      const tierUnlocked = marketUserRank > 0 && marketUserRank <= tier.rank;
      topHtml += `
        <div class="mb-8 pb-7 border-b border-white/10 last:border-b-0 last:mb-0 last:pb-0">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-4 px-3.5 py-2.5 rounded-lg border ${tier.borderCls}">
            <div>
              <div class="flex items-center gap-2.5">
                <span class="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-black/70" style="color:${tier.accent};">${tier.badge}</span>
                <h4 class="font-display text-2xl md:text-3xl text-white tracking-widest leading-none">${tier.title}</h4>
              </div>
              <p class="font-mono text-[10px] text-zinc-400 mt-1">${tier.sub}</p>
            </div>
            <span class="font-mono text-[10px] font-bold px-2.5 py-1 rounded ${tierUnlocked ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300' : 'bg-black/60 border border-white/10 text-zinc-400'}">${tierUnlocked ? '✓ ERİŞİM AÇIK' : '🔒 KİLİTLİ'}</span>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">${tierItems.map(buildTop3Card).join('')}</div>
        </div>`;
    });

    content.innerHTML = topHtml;
    if (window.gsap) {
      gsap.from(content.querySelectorAll('.kf-surface'), {
        y: 16, opacity: 0, duration: 0.34, stagger: 0.035, ease: 'power2.out', clearProps: 'transform,opacity'
      });
    }
    return;
  }

  const items = karmaMarketItems[tab] || [];
  const purchases = (marketUserData.marketSatinAlimlar || {})[tab] || {};
  const activeItem = (marketUserData.marketAktif || {})[tab] || null;

  const standardItems = items.filter(i => !i.exclusiveFaction);
  const capstoneItems = items.filter(i => !!i.exclusiveFaction);

  const buildCard = (item) => {
    const isExclusive = !!item.exclusiveFaction;
    const capstoneOpen = isExclusive && isCapstoneUnlocked(item, marketUserData);
    const owned = isExclusive ? capstoneOpen : !!purchases[item.id];
    const isActive = activeItem === item.id;
    const canAfford = !isExclusive && (marketUserData.infiniteKarma || (marketUserData.karma || 0) >= item.price);

    let previewHtml = '';
    if (tab === 'themes') {
      previewHtml = `
        <div class="h-28 rounded-md border border-white/10 mb-4 p-4 flex flex-col justify-between relative overflow-hidden" style="background:${item.previewGradient};">
          <div class="flex items-center justify-between">
            <span class="font-mono text-[10px] tracking-widest px-2 py-0.5 rounded bg-black/65" style="color:${item.accentHex};border:1px solid ${item.accentHex}55;">${item.tag}</span>
            <span class="text-2xl">${item.icon}</span>
          </div>
          <div class="flex items-center justify-between gap-2">
            <div class="font-mono text-xs font-bold tracking-wider truncate" style="color:${item.chatColor};">${item.chatPrefix} KULLANICI</div>
            <button type="button" onclick="previewThemeTemporarily('${item.id}')" class="font-mono text-[10px] px-2.5 py-0.5 rounded bg-black/80 hover:bg-white hover:text-black text-white border border-white/25 transition-colors shrink-0">▶ ÖNİZLE</button>
          </div>
        </div>`;
    } else if (tab === 'frames') {
      // REAL LIVE MINI-AVATAR FRAME PREVIEW!
      previewHtml = `
        <div class="h-36 rounded-md bg-[#08080c] border border-white/10 mb-4 flex items-center justify-center relative overflow-hidden">
          <div class="relative w-20 h-20 rounded-lg bg-zinc-900 flex items-center justify-center" style="border:${item.borderStyle};box-shadow:${item.shadowStyle};transform:scale(0.76);">
            <svg class="w-10 h-10 text-zinc-700" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-4.4 0-8 2.2-8 5v1h16v-1c0-2.8-3.6-5-8-5Z"/></svg>
            <div class="absolute inset-0 pointer-events-none" style="overflow:visible;">${item.renderOverlay ? item.renderOverlay() : ''}</div>
          </div>
        </div>`;
    } else {
      previewHtml = `
        <div class="h-28 rounded-md bg-black/75 border border-white/10 mb-4 flex flex-col items-center justify-center gap-2 relative overflow-hidden">
          <span class="text-4xl">${item.icon}</span>
          <button type="button" onclick="previewEntranceShow('${item.id}')" class="font-mono text-[10px] tracking-widest px-3 py-1 rounded bg-white/10 hover:bg-white hover:text-black text-white transition-colors">▶ ÖNİZLE</button>
        </div>`;
    }

    let actionBtn = '';
    if (isExclusive) {
      if (capstoneOpen) {
        actionBtn = isActive
          ? `<button onclick="unequipMarketItem('${tab}')" class="kf-btn kf-btn-outline-accent w-full py-2.5 text-lg">SÖK</button>`
          : `<button onclick="activateMarketItem('${tab}', '${item.id}')" class="kf-btn w-full py-2.5 text-lg bg-amber-500 text-black hover:bg-amber-400">👑 KUŞAN (AÇIK)</button>`;
      } else {
        actionBtn = `<button disabled class="kf-btn kf-btn-ghost w-full py-2.5 text-xs font-mono tracking-wider !border-amber-600/35 !text-amber-300/80">🔒 ${escapeHtml(item.exclusiveRankLabel)} · SATIN ALINAMAZ</button>`;
      }
    } else if (owned) {
      actionBtn = isActive
        ? `<button onclick="unequipMarketItem('${tab}')" class="kf-btn kf-btn-outline-accent w-full py-2.5 text-lg">SÖK</button>`
        : `<button onclick="activateMarketItem('${tab}', '${item.id}')" class="kf-btn w-full py-2.5 text-lg bg-purple-600 text-white hover:bg-purple-500">KUŞAN</button>`;
    } else {
      actionBtn = `<button ${canAfford ? `onclick="buyMarketItem('${tab}', '${item.id}', ${item.price})"` : 'disabled'} class="kf-btn ${canAfford ? 'kf-btn-white' : 'kf-btn-ghost'} w-full py-2.5 text-lg">⚡ ${item.price.toLocaleString('tr-TR')} KARMA</button>`;
    }

    let badge = '';
    if (isActive) {
      badge = '<span class="absolute top-3 right-3 z-20 text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500 text-black">AKTİF</span>';
    } else if (isExclusive) {
      badge = `<span class="absolute top-3 right-3 z-20 text-[9px] font-mono font-bold px-2 py-0.5 rounded ${capstoneOpen ? 'bg-amber-400 text-black' : 'bg-black/85 border border-amber-500/50 text-amber-400'}">${capstoneOpen ? '👑 KİLİT AÇIK' : escapeHtml(item.exclusiveRankLabel)}</span>`;
    } else if (owned) {
      badge = '<span class="absolute top-3 right-3 z-20 text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-purple-500 text-white">SAHİPSİN</span>';
    }

    return `
      <div class="kf-surface p-4 flex flex-col relative ${isActive ? '!border-emerald-500/60' : isExclusive ? '!border-amber-600/40 bg-amber-950/10' : owned ? '!border-purple-500/40' : ''}">
        ${badge}
        ${previewHtml}
        <h3 class="font-display text-2xl text-white tracking-wider mb-1">${escapeHtml(item.name)}</h3>
        <p class="text-xs text-zinc-400 leading-relaxed mb-4 flex-1">${escapeHtml(item.desc)}</p>
        ${actionBtn}
      </div>
    `;
  };

  let html = `<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">${standardItems.map(buildCard).join('')}</div>`;

  if (capstoneItems.length) {
    html += `
      <div class="mt-9 pt-7 border-t border-amber-500/30">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <h3 class="font-display text-3xl text-amber-400 tracking-widest leading-none">👑 SON SEVİYE (1M KARMA) EFSANEVİ ÖDÜLLER</h3>
            <p class="font-mono text-[11px] text-zinc-400 mt-1">SATIN ALINAMAZ — YALNIZCA İLGİLİ YOLUN 1.000.000 KARMA ZİRVESİNE ULAŞANLARA AÇILIR</p>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">${capstoneItems.map(buildCard).join('')}</div>
      </div>
    `;
  }

  content.innerHTML = html;
  if (window.gsap) {
    gsap.from(content.querySelectorAll('.kf-surface'), {
      y: 18, opacity: 0, duration: 0.36, stagger: 0.035, ease: 'power2.out', clearProps: 'transform,opacity'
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
  if (item && item.exclusiveTopRank && !isTop3Unlocked(item, marketUserRank)) {
    showToast(`KİLİTLİ: ${item.exclusiveRankLabel} (İlk ${item.exclusiveTopRank} sıraya gir!)`, true);
    return;
  }
  const safeNick = toSafeNick(user);
  const updates = { [`marketAktif/${targetSlot}`]: itemId };
  database.ref('kullanicilar/' + safeNick).update(updates).then(() => {
    if (!marketUserData.marketAktif) marketUserData.marketAktif = {};
    marketUserData.marketAktif[targetSlot] = itemId;
    if (targetSlot === 'themes') applyBodyTheme(itemId);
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
    { amount: 5000, chance: 8, name: 'Büyük Vurgun', icon: '💰', hex: '#c084fc', color: 'text-purple-400', bg: 'bg-gradient-to-b from-purple-900/45 to-black border-purple-500' },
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
          const updates = {};
          if (!u.infiniteKarma) updates.karma = (u.karma || 0) + won.amount;
          if (activeKasaMode === 'streak') {
            updates['dailyData/hasStreakKasa'] = false;
            logKarmaEvent('kasa', won.amount, `7. Gün Zula: ${won.name}`);
          } else {
            updates.lastKasaTime = Date.now();
            logKarmaEvent('kasa', won.amount, `Yeraltı Zulası: ${won.name}`);
          }
          database.ref(`kullanicilar/${safeNick}`).update(updates).then(() => {
            showToast(`ZULADAN +${won.amount.toLocaleString('tr-TR')} KARMA KAZANDIN!`, true);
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
      } else {
        dailyData.streak = 1;
      }
      dailyData.lastLoginDate = todayStr;
      dailyData.loginBonusClaimed = false;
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
    const updates = { 'dailyData/loginBonusClaimed': true };
    if (!u.infiniteKarma) updates.karma = (u.karma || 0) + reward;
    if (currentStreak === 7) updates['dailyData/hasStreakKasa'] = true;

    database.ref(`kullanicilar/${safeNick}`).update(updates).then(() => {
      logKarmaEvent('admin', reward, `${currentStreak}. Gün Giriş Bonusu`);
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
      showMojaveFloatingKarma(reward);
      if (currentStreak === 7) showToast('7 GÜNLÜK SERİ! ÖZEL ZULA KAZANDIN!', true);
      else showToast(`GÜNLÜK RACON ALINDI: +${reward} KARMA!`);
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

function openMojaveCasino() {
  const user = getCurrentUser();
  if (!user) { showToast('Giriş yap!'); return; }
  const safeNick = toSafeNick(user);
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
  database.ref('yeralti_kumarhane/live_feed').off('value');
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
  document.querySelectorAll('.casino-tab').forEach(b => {
    const active = b.id === 'casino-tab-' + game;
    const isRed = game === 'rus' || game === 'pvp';
    b.className = `casino-tab kf-btn px-4 py-2 text-lg border ${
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
          <div id="rus-gun-icon" class="mb-4" style="filter:drop-shadow(0 0 24px rgba(239,68,68,0.55));">
            <svg viewBox="0 0 120 120" class="w-24 h-24 text-zinc-300">
              <circle cx="60" cy="60" r="52" fill="#18181b" stroke="#dc2626" stroke-width="4"/>
              <circle cx="60" cy="60" r="10" fill="#52525b" stroke="#09090b" stroke-width="2"/>
              <circle cx="60" cy="26" r="11" fill="#dc2626" stroke="#fca5a5" stroke-width="2"/>
              <circle cx="89" cy="43" r="11" fill="#09090b" stroke="#3f3f46" stroke-width="2"/>
              <circle cx="89" cy="77" r="11" fill="#09090b" stroke="#3f3f46" stroke-width="2"/>
              <circle cx="60" cy="94" r="11" fill="#09090b" stroke="#3f3f46" stroke-width="2"/>
              <circle cx="31" cy="77" r="11" fill="#09090b" stroke="#3f3f46" stroke-width="2"/>
              <circle cx="31" cy="43" r="11" fill="#09090b" stroke="#3f3f46" stroke-width="2"/>
            </svg>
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
  div.className = `w-[84px] h-24 flex-shrink-0 flex justify-center items-center font-display text-3xl border-r border-black/50 ${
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
    const cW = track.parentElement.offsetWidth;
    const offset = Math.floor(Math.random() * 48) - 24;
    const finalX = -((winIdx * itemW) + (itemW / 2) - (cW / 2) + offset);

    track.style.transition = 'none';
    track.style.transform = 'translateX(0px)';

    setTimeout(() => {
      track.style.transition = 'transform 4s cubic-bezier(0.15, 0.9, 0.15, 1)';
      track.style.transform = `translateX(${finalX}px)`;
      [120, 250, 410, 610, 860, 1180, 1580, 2080, 2700, 3420].forEach(ms => setTimeout(() => playSfx('tick', 0.45), ms));

      setTimeout(() => {
        isRouletteSpinning = false;
        const mult = color === winningColor ? (winningColor === 'green' ? 14 : 2) : 0;
        if (mult > 0) {
          mojaveStreak = mojaveStreak > 0 ? mojaveStreak + 1 : 1;
          const win = amount * mult;
          if (!u.infiniteKarma) {
            database.ref(`kullanicilar/${safeNick}`).once('value').then(ws => {
              const next = (ws.val()?.karma || 0) + win;
              database.ref(`kullanicilar/${safeNick}`).update({ karma: next });
              document.getElementById('mojave-karma-display').textContent = next.toLocaleString('tr-TR');
            });
          }
          showMojaveFloatingKarma(win);
          playSfx(winningColor === 'green' ? 'chest_open' : 'win');
          const rRect = track.parentElement.getBoundingClientRect();
          spawnConfettiBurst(
            rRect.left + rRect.width / 2,
            rRect.top + rRect.height / 2,
            winningColor === 'green' ? ['#4ade80', '#facc15', '#ffffff'] : ['#facc15', '#ef4444', '#ffffff'],
            winningColor === 'green' ? 110 : 60
          );
          showToast(`VURGUN! +${win.toLocaleString('tr-TR')} KARMA`, true);
          broadcastCasinoLiveFeed(`💰 ${user}, Lucky 38'den +${win.toLocaleString('tr-TR')} Karma vurdu!`);
        } else {
          mojaveStreak = mojaveStreak < 0 ? mojaveStreak - 1 : -1;
          playSfx('lose');
          showToast(`Çark ${winningColor.toUpperCase()} geldi. Kasa kazandı.`);
          broadcastCasinoLiveFeed(`💀 ${user}, masada ${amount.toLocaleString('tr-TR')} Karma bıraktı.`);
        }
      }, 4150);
    }, 50);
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
      d1.textContent = faces[Math.floor(Math.random() * 6)];
      d2.textContent = faces[Math.floor(Math.random() * 6)];
    }, 75);

    setTimeout(() => {
      clearInterval(iv);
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
        broadcastCasinoLiveFeed(`🔥 ${user}, Şeytanın Zarından +${win.toLocaleString('tr-TR')} Karma aldı! (Zar: ${total})`);
      } else {
        playSfx('lose');
        resText.textContent = `TOPLAM ${total} — KASA ALDI`;
        resText.className = 'text-2xl font-display text-red-500 tracking-widest uppercase mt-2';
        broadcastCasinoLiveFeed(`💀 ${user}, Şeytanın Zarında ${amount.toLocaleString('tr-TR')} Karma kaybetti.`);
      }
      isDiceRolling = false;
    }, 2200);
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
  [0, 120, 260, 440, 660, 930, 1260].forEach(ms => setTimeout(() => playSfx('tick', 0.65), ms));
  if (window.gsap && svg) {
    const finalAngle = survived ? (1080 + 60 * (1 + Math.floor(Math.random() * 5))) : 1080;
    gsap.fromTo(svg, { rotation: 0 }, { rotation: finalAngle, duration: 1.85, ease: 'power3.out' });
  } else if (icon) {
    icon.style.animation = 'diceShake 0.1s infinite';
  }

  setTimeout(() => {
    const area = document.getElementById('mojave-game-area');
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
        isRusRolling = false;
      }, 360);
    } else {
      if (!isInfinite) {
        database.ref(`kullanicilar/${safeNick}`).update({ karma: 0 });
        document.getElementById('mojave-karma-display').textContent = '0';
      }
      showMojaveFloatingKarma(-currentKarma);
      playSfx('shot');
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
  }, 2050);
}

function broadcastCasinoLiveFeed(msg) {
  database.ref('yeralti_kumarhane/live_feed').push({ text: msg, timestamp: Date.now() });
}

function listenCasinoLiveFeed() {
  database.ref('yeralti_kumarhane/live_feed').off('value');
  database.ref('yeralti_kumarhane/live_feed').orderByChild('timestamp').limitToLast(16).on('value', snap => {
    const box = document.getElementById('mojave-live-feed');
    if (!box) return;
    box.innerHTML = '';
    if (!snap.exists()) {
      box.innerHTML = '<p class="text-zinc-500 text-center py-6">Masa sessiz...</p>';
      return;
    }
    const msgs = [];
    snap.forEach(c => msgs.push(c.val()));
    msgs.reverse();
    msgs.forEach(m => {
      const time = new Date(m.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
      box.innerHTML += `
        <div class="border-b border-amber-900/25 pb-2 text-zinc-300 leading-relaxed">
          <span class="text-amber-500 font-bold mr-1">[${time}]</span> ${escapeHtml(m.text)}
        </div>`;
    });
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
          <div class="absolute inset-0 rounded-full overflow-hidden shadow-[0_0_32px_rgba(250,204,21,0.55)]" style="backface-visibility:hidden;">
            <svg viewBox="0 0 140 140" class="w-full h-full">
              <defs>
                <radialGradient id="coinGoldG" cx="35%" cy="28%" r="72%">
                  <stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="#eab308"/><stop offset="82%" stop-color="#a16207"/><stop offset="100%" stop-color="#422006"/>
                </radialGradient>
              </defs>
              <circle cx="70" cy="70" r="68" fill="url(#coinGoldG)" stroke="#fef9c3" stroke-width="3"/>
              <circle cx="70" cy="70" r="59" fill="none" stroke="#713f12" stroke-width="2" stroke-dasharray="4 3"/>
              <circle cx="70" cy="70" r="52" fill="none" stroke="#fef08a" stroke-width="1" opacity="0.7"/>
              <polygon points="70,18 73,25 80,25 74,29 76,36 70,32 64,36 66,29 60,25 67,25" fill="#422006"/>
              <text x="70" y="80" text-anchor="middle" fill="#291403" font-family="Bebas Neue,sans-serif" font-size="38" letter-spacing="4">YAZI</text>
              <text x="70" y="102" text-anchor="middle" fill="#422006" font-family="JetBrains Mono,monospace" font-size="10" font-weight="800" letter-spacing="2">NCR · 2281</text>
              <path d="M 24 38 Q 62 12 114 34" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.32"/>
            </svg>
          </div>
          <!-- REVERSE: EMBOSSED PLATINUM LUCKY 38 COIN (TURA) -->
          <div class="absolute inset-0 rounded-full overflow-hidden shadow-[0_0_32px_rgba(226,232,240,0.5)]" style="backface-visibility:hidden;transform:rotateX(180deg);">
            <svg viewBox="0 0 140 140" class="w-full h-full">
              <defs>
                <radialGradient id="coinSilverG" cx="35%" cy="28%" r="72%">
                  <stop offset="0%" stop-color="#ffffff"/><stop offset="48%" stop-color="#cbd5e1"/><stop offset="85%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/>
                </radialGradient>
              </defs>
              <circle cx="70" cy="70" r="68" fill="url(#coinSilverG)" stroke="#f8fafc" stroke-width="3"/>
              <circle cx="70" cy="70" r="59" fill="none" stroke="#334155" stroke-width="2" stroke-dasharray="4 3"/>
              <circle cx="70" cy="70" r="52" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.7"/>
              <text x="70" y="34" text-anchor="middle" fill="#0f172a" font-family="serif" font-size="18">♠</text>
              <text x="70" y="80" text-anchor="middle" fill="#0f172a" font-family="Bebas Neue,sans-serif" font-size="38" letter-spacing="4">TURA</text>
              <text x="70" y="102" text-anchor="middle" fill="#334155" font-family="JetBrains Mono,monospace" font-size="10" font-weight="800" letter-spacing="2">LUCKY 38</text>
              <path d="M 24 38 Q 62 12 114 34" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.45"/>
            </svg>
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

function openLeaderboard() {
  const list = document.getElementById('leaderboard-list');
  list.innerHTML = '<p class="text-center text-zinc-500 font-mono text-xs py-6">Sıralama yükleniyor...</p>';
  openBackdropModal('leaderboard-modal');

  database.ref('kullanicilar').once('value').then(snap => {
    if (!snap.exists()) return;
    const users = [];
    snap.forEach(c => {
      const u = c.val();
      users.push({
        nick: c.key.replace(/_/g, '.'),
        karma: u.infiniteKarma ? 999999999 : (u.karma || 0),
        displayKarma: formatKarma(u.karma, u.infiniteKarma),
        pp: u.pp || getAvatar(c.key)
      });
    });
    users.sort((a, b) => b.karma - a.karma);
    const titles = { 1: 'THE ONE-EYED KING', 2: 'THE HONORABLE ONE', 3: 'PRINCE OF DARKNESS', 4: 'LORD OF THE ABYSS', 5: 'GRAND ARCHITECT' };

    list.innerHTML = '';
    users.slice(0, 10).forEach((u, i) => {
      const rank = i + 1;
      const color = rank === 1 ? 'text-amber-400' : rank === 2 ? 'text-zinc-200' : rank === 3 ? 'text-orange-400' : 'text-zinc-500';
      list.innerHTML += `
        <div onclick="openProfilePage('${escapeAttr(u.nick)}')" class="kf-surface p-3.5 flex items-center justify-between hover:border-amber-500/50 cursor-pointer">
          <div class="flex items-center gap-3.5 min-w-0">
            <span class="font-display text-3xl w-9 text-center ${color}">#${rank}</span>
            <img src="${escapeAttr(u.pp)}" class="w-11 h-11 rounded-md object-cover border border-white/15 shrink-0" />
            <div class="min-w-0">
              <p class="font-display text-2xl text-white tracking-wider truncate leading-none">${escapeHtml(u.nick)}</p>
              <p class="font-mono text-[10px] ${color} mt-0.5">${titles[rank] || 'ELİT LEJYONER'}</p>
            </div>
          </div>
          <span class="font-display text-2xl text-amber-400 shrink-0">${u.displayKarma}</span>
        </div>
      `;
    });
  });
}

function closeLeaderboard() { closeBackdropModal('leaderboard-modal'); }

function openKarmaInfo() {
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);
  const feed = document.getElementById('karma-history-feed');
  feed.innerHTML = '<p class="text-zinc-500 font-mono text-xs text-center py-6">Kayıtlar çekiliyor...</p>';
  openBackdropModal('karma-info-modal');

  database.ref(`kullanicilar/${safeNick}`).once('value').then(s => {
    if (s.exists()) document.getElementById('karma-total-display').textContent = formatKarma(s.val().karma, s.val().infiniteKarma);
  });

  database.ref(`kullanicilar/${safeNick}/karmaHistory`).limitToLast(15).once('value').then(snap => {
    feed.innerHTML = '';
    if (!snap.exists()) {
      feed.innerHTML = '<p class="text-zinc-500 font-mono text-xs text-center py-6">Henüz işlem geçmişi yok.</p>';
      return;
    }
    const logs = [];
    snap.forEach(c => { if (c.val() && c.val().timestamp) logs.push(c.val()); });
    logs.sort((a, b) => b.timestamp - a.timestamp);

    logs.forEach(l => {
      const dt = new Date(l.timestamp).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      const amt = l.amount || 0;
      feed.innerHTML += `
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
    });
  });
}

function closeKarmaInfo() { closeBackdropModal('karma-info-modal'); }

/* Observer Announcements */
let isFirstAnnLoad = true;
let latestAnnTimestamp = 0;

window.openObserverModal = function() {
  if (!getCurrentUser()) { showToast('Önce giriş yap!'); return; }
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
    if (!isFirstAnnLoad && newest && newest.timestamp > latestAnnTimestamp) {
      playSfx('observer');
      showToast('DİKKAT: OBSERVER SİSTEME MÜDAHALE ETTİ!', true);
    }
    if (newest) latestAnnTimestamp = newest.timestamp;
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

/* Admin Panel (Fixed HTML & Click-to-Select Target) */
function openAdminPanel() {
  database.ref('kullanicilar').once('value').then(snap => {
    let html = '';
    snap.forEach(child => {
      const u = child.val() || {};
      const nick = child.key.replace(/_/g, '.');
      const date = u.sonGiris ? new Date(u.sonGiris).toLocaleString('tr-TR') : 'Bilinmiyor';
      html += `
        <div class="kf-surface p-3.5">
          <div class="flex justify-between items-center cursor-pointer" onclick="document.getElementById('admin-detay-${escapeAttr(child.key)}').classList.toggle('hidden'); document.getElementById('admin-target-nick').value='${escapeAttr(nick)}';">
            <span class="font-display text-xl text-white tracking-wider">${escapeHtml(nick)} ▾</span>
            <span class="font-mono text-xs text-amber-400 font-bold">⚡ ${formatKarma(u.karma, u.infiniteKarma)}</span>
          </div>
          <p class="font-mono text-[10px] text-zinc-500 mt-1">Son giriş: ${date}</p>
          <div id="admin-detay-${escapeAttr(child.key)}" class="hidden mt-3 pt-3 border-t border-white/10 space-y-1 text-xs font-mono text-zinc-400">
            <p><span class="text-red-400">ŞİFRE:</span> ${escapeHtml(u.sifre || 'Yok')}</p>
            <p><span class="text-red-400">REF:</span> ${escapeHtml(u.refKodu || 'Yok')}</p>
            <p><span class="text-red-400">IP:</span> ${escapeHtml(u.ip || 'Bilinmiyor')}</p>
            <p><span class="text-red-400">YOL:</span> ${escapeHtml(u.yol || 'Seçilmemiş')}</p>
            <p class="truncate"><span class="text-red-400">CİHAZ:</span> ${escapeHtml(u.cihaz || 'Bilinmiyor')}</p>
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

  refreshAdminListUI();
  openBackdropModal('admin-modal');
}

function closeAdminPanel() { closeBackdropModal('admin-modal'); }

function adminSetKarma() {
  const nick = document.getElementById('admin-target-nick').value.trim();
  const val = parseInt(document.getElementById('admin-karma-val').value.trim(), 10);
  if (!nick || isNaN(val)) return;
  const safeNick = toSafeNick(nick);
  database.ref('kullanicilar/' + safeNick).once('value').then(snap => {
    if (!snap.exists()) { showToast('Kullanıcı bulunamadı.'); return; }
    logKarmaEvent('admin', val, 'İstihbarat Merkezi Müdahalesi', nick);
    database.ref('kullanicilar/' + safeNick).update({ karma: val, infiniteKarma: false });
    showToast(`${nick} karması ${val} yapıldı.`);
    document.getElementById('admin-karma-val').value = '';
    openAdminPanel();
  });
}

function adminSetInfiniteKarma() {
  const nick = document.getElementById('admin-target-nick').value.trim();
  if (!nick) return;
  const safeNick = toSafeNick(nick);
  database.ref('kullanicilar/' + safeNick).once('value').then(snap => {
    if (!snap.exists()) { showToast('Kullanıcı bulunamadı.'); return; }
    database.ref('kullanicilar/' + safeNick).update({ infiniteKarma: true });
    showToast(`${nick} artık Onur Konuğu (∞)`);
    openAdminPanel();
  });
}

function adminSetCustomRole() {
  const nick = document.getElementById('admin-target-nick').value.trim();
  const role = document.getElementById('admin-custom-role').value.trim();
  if (!nick || !role) return;
  const safeNick = toSafeNick(nick);
  database.ref('kullanicilar/' + safeNick).once('value').then(snap => {
    if (!snap.exists()) { showToast('Kullanıcı bulunamadı.'); return; }
    database.ref('kullanicilar/' + safeNick).update({ adminRol: role });
    showToast('Özel unvan verildi.');
    document.getElementById('admin-custom-role').value = '';
    openAdminPanel();
  });
}

function adminClearCustomRole() {
  const nick = document.getElementById('admin-target-nick').value.trim();
  if (!nick) return;
  database.ref('kullanicilar/' + toSafeNick(nick)).update({ adminRol: null });
  showToast('Özel unvan kaldırıldı.');
  openAdminPanel();
}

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
  const body = document.getElementById('test-studio-body');
  if (!body) return;

  const systemTests = [
    { icon: '🧰', title: 'Yeraltı Zulası Sandığı', code: '/test zula', desc: 'Hidrolik kilit açılışı, hologram çark ve ödül patlaması', fn: 'runDemoKasaTest()', cls: 'border-emerald-500/40 hover:border-emerald-400 bg-emerald-950/15' },
    { icon: '📅', title: 'Günlük Görev & 7. Gün', code: '/test gorev', desc: '7. gün altın konfeti şelalesi, damga ve görev dolumu', fn: 'runDemoDailyTest()', cls: 'border-sky-500/40 hover:border-sky-400 bg-sky-950/15' },
    { icon: '🪙', title: '3D Yazı Tura Düellosu', code: '/test yazitura', desc: 'Kabartmalı altın NCR / Lucky 38 3D para atışı ve konfeti', fn: 'runDemoCoinFlipTest()', cls: 'border-amber-500/40 hover:border-amber-400 bg-amber-950/15' },
    { icon: '🎞️', title: '35mm Film Açılış Perdesi', code: '/test film', desc: 'Sinema projektörü geri sayım radarı ve ikiz perde açılışı', fn: 'runDemoFilmIntroTest()', cls: 'border-red-500/40 hover:border-red-400 bg-red-950/15' }
  ];

  const newAndTopEntrances = [
    ['🎭 MF DOOM', 'doom', '#4ade80'],
    ['🏍️ Akira Slide', 'akira', '#ef4444'],
    ['⚡ Sandevistan', 'sandevistan', '#facc15'],
    ['👑 #1 One-Eyed King', 'top1', '#f43f5e'],
    ['🪽 #2 Honorable One', 'top2', '#c084fc'],
    ['🦇 #3 Prince of Dark', 'top3', '#a855f7']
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
    ['🏛️ Ave Caesar (1M)', 'caesar']
  ];

  body.innerHTML = `
    <div>
      <p class="font-mono text-[10px] tracking-[0.3em] text-sky-400 uppercase mb-3">SİSTEM ANİMASYONLARI (KARMA & SÜRE ETKİLENMEZ)</p>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        ${systemTests.map(t => `
          <button type="button" onclick="${t.fn}" class="text-left p-4 rounded-xl border transition-all hover:-translate-y-0.5 flex items-start gap-3.5 ${t.cls}">
            <span class="text-3xl shrink-0">${t.icon}</span>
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
    { amount: 5000, name: 'Büyük Vurgun', icon: '💰', hex: '#c084fc', color: 'text-purple-400', bg: 'bg-gradient-to-b from-purple-900/45 to-black border-purple-500' },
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
  closeTestStudioModal();
  const user = getCurrentUser() || 'LEJYONER';
  openBackdropModal('mojave-modal');
  document.querySelectorAll('.casino-tab').forEach(b => {
    const active = b.id === 'casino-tab-pvp';
    b.className = `casino-tab kf-btn px-4 py-2 text-lg border ${
      active ? 'bg-red-600/20 border-red-500 text-red-400' : 'bg-white/[0.02] border-white/10 text-zinc-400 hover:text-white'
    }`;
  });
  const isWin = Math.random() < 0.68;
  playCoinFlipShow(user, 'MR. HOUSE', 'Yazı', isWin, 50000, true, true);
};

window.runDemoFilmIntroTest = function() {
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
   BOOT SEQUENCE (FIXED: autoLoginCheck NOW ACTUALLY RUNS!)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  syncSfxIcon(_sfxMuted);
  setupHeroTouchSwipe();
  startLoginAmbientCanvas();
  autoLoginCheck();
});
