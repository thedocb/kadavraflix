/* ==========================================================================
   📊 KADAVRAFLIX 2026 WRAPPED — INTERACTIVE STORY + 1080x1920 INSTAGRAM PNG
   Works seamlessly on BOTH index.html and profile.html!
   ========================================================================== */

const WRAPPED_TMDB_GENRES_TR = {
  28: 'Aksiyon', 12: 'Macera', 16: 'Animasyon', 35: 'Komedi', 80: 'Suç',
  99: 'Belgesel', 18: 'Dram', 10751: 'Aile', 14: 'Fantastik', 36: 'Tarih',
  27: 'Korku', 10402: 'Müzik', 9648: 'Gizem', 10749: 'Romantik',
  878: 'Bilim Kurgu', 10770: 'TV Filmi', 53: 'Gerilim', 10752: 'Savaş',
  37: 'Western', 10759: 'Aksiyon & Macera', 10765: 'Bilim Kurgu & Fantazi',
  10768: 'Savaş & Politik'
};

const WRAPPED_THEMES = {
  amethyst: {
    label: '🔮 Gece Ametisti',
    bgStops: ['#090414', '#1d0a38', '#08040f'],
    orb1: 'rgba(192, 38, 211, 0.38)',
    orb2: 'rgba(244, 63, 94, 0.30)',
    accent: '#e879f9',
    accent2: '#f43f5e',
    border: 'rgba(232, 121, 249, 0.55)',
    cardBg: 'rgba(20, 10, 38, 0.78)',
    barFrom: '#9333ea',
    barTo: '#f43f5e',
    cssBg: 'linear-gradient(155deg, #16082c 0%, #090512 52%, #1d081c 100%)'
  },
  noir: {
    label: '🩸 35mm Noir',
    bgStops: ['#0c0305', '#2a070d', '#060406'],
    orb1: 'rgba(229, 9, 20, 0.42)',
    orb2: 'rgba(245, 158, 11, 0.22)',
    accent: '#fb7185',
    accent2: '#ef4444',
    border: 'rgba(244, 63, 94, 0.6)',
    cardBg: 'rgba(26, 8, 12, 0.80)',
    barFrom: '#dc2626',
    barTo: '#f97316',
    cssBg: 'linear-gradient(155deg, #27070c 0%, #0a0406 55%, #1c0b07 100%)'
  },
  platinum: {
    label: '🏆 Platin Altın',
    bgStops: ['#09080f', '#1c172e', '#0a0806'],
    orb1: 'rgba(250, 204, 21, 0.34)',
    orb2: 'rgba(56, 189, 248, 0.26)',
    accent: '#fde047',
    accent2: '#38bdf8',
    border: 'rgba(250, 204, 21, 0.58)',
    cardBg: 'rgba(20, 18, 28, 0.82)',
    barFrom: '#f59e0b',
    barTo: '#38bdf8',
    cssBg: 'linear-gradient(155deg, #1b1507 0%, #0b0a14 54%, #091724 100%)'
  }
};

let _wrappedStats = null;
let _wrappedSlideIdx = 0;
let _wrappedThemeKey = 'amethyst';
let _wrappedStoryBlob = null;
let _wrappedTouchStartX = 0;

function _ensureWrappedModalDom() {
  if (document.getElementById('wrapped-2026-modal')) return;
  const wrap = document.createElement('div');
  wrap.id = 'wrapped-2026-modal';
  wrap.className = 'kf-modal-backdrop z-[5600] hidden';
  wrap.onclick = (e) => { if (e.target === wrap) closeWrapped2026Modal(); };
  wrap.innerHTML = `
    <div class="wrapped-story-shell bg-[#0a0514]" id="wrapped-story-shell">
      <!-- Top Segmented Story Progress Bar -->
      <div class="px-3.5 pt-3 pb-2 flex items-center gap-1.5 z-30 shrink-0" id="wrapped-progress-bars">
        <div class="h-1 flex-1 rounded-full bg-white/20 overflow-hidden"><div class="h-full bg-white transition-all duration-300" data-wbar="0" style="width:0%"></div></div>
        <div class="h-1 flex-1 rounded-full bg-white/20 overflow-hidden"><div class="h-full bg-white transition-all duration-300" data-wbar="1" style="width:0%"></div></div>
        <div class="h-1 flex-1 rounded-full bg-white/20 overflow-hidden"><div class="h-full bg-white transition-all duration-300" data-wbar="2" style="width:0%"></div></div>
        <div class="h-1 flex-1 rounded-full bg-white/20 overflow-hidden"><div class="h-full bg-white transition-all duration-300" data-wbar="3" style="width:0%"></div></div>
        <div class="h-1 flex-1 rounded-full bg-white/20 overflow-hidden"><div class="h-full bg-white transition-all duration-300" data-wbar="4" style="width:0%"></div></div>
      </div>

      <!-- Top Header Strip -->
      <div class="px-4 pb-2 flex items-center justify-between gap-2 z-30 shrink-0">
        <div class="flex items-center gap-2">
          <span class="px-2 py-0.5 rounded bg-fuchsia-600/35 border border-fuchsia-400/50 font-mono text-[10px] font-bold text-fuchsia-200 tracking-widest">2026 WRAPPED</span>
          <span id="wrapped-header-nick" class="font-display text-lg text-white tracking-wider truncate">KADAVRAFLIX</span>
        </div>
        <button type="button" onclick="closeWrapped2026Modal()" class="w-8 h-8 rounded-full bg-black/55 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center text-sm cursor-pointer">✕</button>
      </div>

      <!-- Main Slide Body -->
      <div id="wrapped-slide-stage" class="flex-1 min-h-0 overflow-y-auto scrollbar-thin px-5 pb-4 flex flex-col justify-center relative z-20"></div>

      <!-- Bottom Navigation Controls -->
      <div class="px-4 py-3 bg-black/55 border-t border-white/10 flex items-center justify-between gap-2 z-30 shrink-0">
        <button type="button" id="wrapped-prev-btn" onclick="wrappedStepSlide(-1)" class="kf-btn kf-btn-ghost px-3.5 py-1.5 text-xs">← GERİ</button>
        <span id="wrapped-slide-counter" class="font-mono text-[10px] text-zinc-400 tracking-widest">1 / 5</span>
        <button type="button" id="wrapped-next-btn" onclick="wrappedStepSlide(1)" class="kf-btn kf-btn-primary px-4 py-1.5 text-xs">İLERİ →</button>
      </div>
    </div>
  `;
  document.body.appendChild(wrap);

  const shell = document.getElementById('wrapped-story-shell');
  if (shell) {
    shell.addEventListener('touchstart', (e) => {
      _wrappedTouchStartX = e.touches && e.touches[0] ? e.touches[0].clientX : 0;
    }, { passive: true });
    shell.addEventListener('touchend', (e) => {
      const endX = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : 0;
      const dx = endX - _wrappedTouchStartX;
      if (Math.abs(dx) > 55) {
        wrappedStepSlide(dx < 0 ? 1 : -1);
      }
    }, { passive: true });
  }
}

function _wrappedPickArchetype(s) {
  if (s.trophyCount >= 35 || s.topPercent <= 5) {
    return { icon: '👑', name: 'YERALTI ARŞİV EFSANESİ', motto: 'Kulübün en derin kasasındaki 35mm makaraların tartışmasız hakimi.' };
  }
  if (s.reviewCount >= 10 || s.totalSukus >= 10) {
    return { icon: '✍️', name: 'KÜLT ELEŞTİRİ CELLADI', motto: 'Tek bir cümlesiyle Oscar adayını yerin dibine sokar, gizli cevheri yüceltir.' };
  }
  if (s.midnightWatch >= 4) {
    return { icon: '🌙', name: 'GECEYARISI SİNEMA HAYALETİ', motto: 'Şehir uyurken ekran ışığında yaşayan hakiki gece seansı müdavimi.' };
  }
  if (s.watchPartyJoined >= 3) {
    return { icon: '🍿', name: 'SEANS ODASI KAPTANI', motto: 'Tek başına izlemek ona göre değil; patlamış mısır ve oda sohbeti onun alanı.' };
  }
  if (s.topGenres[0] && /Bilim Kurgu|Fantastik/i.test(s.topGenres[0].name)) {
    return { icon: '🚀', name: 'DİSTOPYA & KOZMİK KAHİN', motto: 'Gerçek dünya sıkıcı geldiğinde ışınlanacak evren her zaman hazır.' };
  }
  if (s.topGenres[0] && /Korku|Gerilim|Suç/i.test(s.topGenres[0].name)) {
    return { icon: '🩸', name: 'KARANLIK GERİLİM AVCISI', motto: 'Nabız yükselmeden film başlamış sayılmaz; karanlık koridorların müdavimi.' };
  }
  if (s.mojaveTotal >= 5) {
    return { icon: '🎰', name: 'MOJAVE ŞANS TANRISI', motto: 'Sinema kadar çarkın dönüşünü de seviyor; kasa bile ondan çekiniyor.' };
  }
  return { icon: '🎞️', name: '35MM SİNEFİL GEZGİNİ', motto: 'Tür tanımadan iyi hikâyenin peşinden giden gerçek yeraltı sinemaseveri.' };
}

async function _computeWrapped2026Stats(targetNick) {
  const safeNick = toSafeNick(targetNick);
  const [usersSnap, reviewsSnap, listsSnap] = await Promise.all([
    database.ref('kullanicilar').once('value'),
    database.ref('yeralti_incelemeler').once('value'),
    database.ref('kullanici_listeleri').once('value')
  ]);

  let userData = null;
  const allMembers = [];
  if (usersSnap.exists()) {
    usersSnap.forEach(c => {
      const val = c.val() || {};
      const k = c.key;
      const effectiveKarma = val.infiniteKarma ? 999999999 : (Number(val.karma) || 0);
      allMembers.push({ key: k, karma: effectiveKarma });
      if (k === safeNick || k.toLowerCase() === targetNick.toLowerCase() || toSafeNick(k) === safeNick) {
        userData = val;
      }
    });
  }
  userData = userData || {};

  // Club rank & percentile
  allMembers.sort((a, b) => b.karma - a.karma);
  const totalMembers = Math.max(1, allMembers.length);
  const myIdx = allMembers.findIndex(m => m.key === safeNick || toSafeNick(m.key) === safeNick);
  const clubRank = myIdx >= 0 ? (myIdx + 1) : totalMembers;
  const topPercent = Math.max(1, Math.min(99, Math.round((clubRank / totalMembers) * 100)));

  // Watch history & watchlist items
  const histItems = Object.values(userData.history || {}).filter(Boolean);
  histItems.sort((a, b) => (Number(b.watchedAt || b.timestamp) || 0) - (Number(a.watchedAt || a.timestamp) || 0));
  const wlItems = Object.values(userData.watchlist || {}).filter(Boolean);
  const moviesCount = histItems.filter(i => (i.media_type || 'movie') !== 'tv').length;
  const tvCount = histItems.filter(i => i.media_type === 'tv').length;
  const watchedCount = histItems.length;
  const estHours = Math.round(moviesCount * 2.05 + tvCount * 4.8);

  // Genre & Decade extraction (with smart TMDB hydration for up to 8 recent items missing genre_ids)
  const genreCounts = {};
  const decadeCounts = {};
  const sampleItems = histItems.length ? histItems.slice(0, 24) : wlItems.slice(0, 12);
  const needHydrate = sampleItems.filter(i => (!i.genre_ids || !i.genre_ids.length) && i.id).slice(0, 6);

  if (needHydrate.length && typeof tmdb === 'function') {
    await Promise.all(needHydrate.map(async item => {
      try {
        const mType = item.media_type === 'tv' ? 'tv' : 'movie';
        const det = await tmdb(`/${mType}/${item.id}`);
        if (det) {
          if (Array.isArray(det.genres)) item._hydratedGenres = det.genres.map(g => g.id);
          if (!item.release_date && !item.first_air_date) item._hydratedDate = det.release_date || det.first_air_date || '';
        }
      } catch (e) {}
    }));
  }

  sampleItems.forEach(item => {
    const gIds = (Array.isArray(item.genre_ids) && item.genre_ids.length) ? item.genre_ids : (item._hydratedGenres || []);
    gIds.forEach(gid => {
      const name = WRAPPED_TMDB_GENRES_TR[gid];
      if (name) genreCounts[name] = (genreCounts[name] || 0) + 1;
    });
    const dateStr = item.release_date || item.first_air_date || item._hydratedDate || '';
    const yr = parseInt(String(dateStr).slice(0, 4), 10);
    if (yr >= 1950 && yr <= 2030) {
      const dec = Math.floor(yr / 10) * 10;
      const lbl = dec >= 2020 ? "2020'ler" : dec === 2010 ? "2010'lar" : dec === 2000 ? "2000'ler" : dec === 1990 ? "90'lar Altın Çağı" : "Klasikler (80'ler & Öncesi)";
      decadeCounts[lbl] = (decadeCounts[lbl] || 0) + 1;
    }
  });

  const sortedGenres = Object.entries(genreCounts).sort((a, b) => b[1] - a[1]);
  const totalGenreHits = sortedGenres.reduce((acc, [, v]) => acc + v, 0) || 1;
  let topGenres = sortedGenres.slice(0, 3).map(([name, cnt]) => ({
    name,
    pct: Math.max(12, Math.round((cnt / totalGenreHits) * 100))
  }));
  if (!topGenres.length) {
    topGenres = [
      { name: 'Kült Sinema', pct: 48 },
      { name: 'Gerilim & Gizem', pct: 31 },
      { name: 'Bilim Kurgu', pct: 21 }
    ];
  }
  const favDecade = Object.entries(decadeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "2010'lar & Modern Kült";

  // Reviews authored by targetNick
  let myReviews = [];
  if (reviewsSnap.exists()) {
    reviewsSnap.forEach(mNode => {
      mNode.forEach(rNode => {
        const rv = rNode.val();
        if (rv && (rv.authorSafe === safeNick || toSafeNick(rv.author) === safeNick)) {
          const votes = rv.voters ? Object.keys(rv.voters).length : 0;
          myReviews.push({ ...rv, votes });
        }
      });
    });
  }
  myReviews.sort((a, b) => (b.votes - a.votes) || ((b.timestamp || 0) - (a.timestamp || 0)));
  const topReview = myReviews[0] || null;
  const totalSukus = myReviews.reduce((acc, r) => acc + r.votes, 0);

  // Curated lists count
  let myListsCount = 0;
  if (listsSnap.exists()) {
    listsSnap.forEach(c => {
      const l = c.val();
      if (l && l.authorSafe === safeNick) myListsCount++;
    });
  }

  const stats = userData.stats || {};
  const vip = getVipStatus(userData, targetNick);
  const rankTitle = typeof calculateFinalRank === 'function' ? calculateFinalRank(userData, targetNick) : 'LEJYONER';
  const trophyCount = Object.keys(userData.achievements || {}).length;
  const totalTrophies = (typeof ACHIEVEMENTS_CATALOG !== 'undefined') ? ACHIEVEMENTS_CATALOG.length : 62;
  const topPosters = (histItems.length ? histItems : wlItems).filter(i => i.poster_path).slice(0, 4);

  const result = {
    nick: targetNick,
    safeNick,
    pp: userData.pp || '',
    isVip: vip.isVip,
    rankTitle,
    karma: Number(userData.karma) || 0,
    infiniteKarma: !!userData.infiniteKarma,
    karmaDisplay: formatKarma(userData.karma, userData.infiniteKarma),
    clubRank,
    totalMembers,
    topPercent,
    watchedCount,
    moviesCount,
    tvCount,
    estHours,
    topGenres,
    favDecade,
    topPosters,
    reviewCount: Math.max(myReviews.length, Number(stats.reviewCount) || 0),
    topReview,
    totalSukus: Math.max(totalSukus, Number(stats.reviewLikesReceived) || 0),
    trophyCount,
    totalTrophies,
    maxStreak: vip.streak,
    watchPartyJoined: Number(stats.watchPartyJoined) || 0,
    midnightWatch: Number(stats.midnightWatch) || 0,
    quizWins: Number(stats.quizWins) || 0,
    mojaveTotal: (Number(stats.luckyGreenWins) || 0) + (Number(stats.diceSevenWins) || 0) + (Number(stats.rusSurvives) || 0) + (Number(stats.pvpWins) || 0),
    myListsCount
  };
  result.archetype = _wrappedPickArchetype(result);
  return result;
}

window.openWrapped2026Modal = async function(nickOverride = null) {
  const user = nickOverride || getCurrentUser();
  if (!user) { showToast('2026 Wrapped görmek için giriş yapmalısın.'); return; }
  _ensureWrappedModalDom();
  openBackdropModal('wrapped-2026-modal');

  const hdrNick = document.getElementById('wrapped-header-nick');
  const stage = document.getElementById('wrapped-slide-stage');
  if (hdrNick) hdrNick.textContent = String(user).toUpperCase();
  if (stage) {
    stage.innerHTML = `
      <div class="text-center space-y-3 py-12">
        <div class="text-5xl animate-bounce">🎬</div>
        <p class="font-display text-3xl text-white tracking-widest">2026 ARŞİVİN DERLENİYOR...</p>
        <p class="font-mono text-[11px] text-fuchsia-300">İzleme geçmişi, tür DNA'sı ve kulüp yüzdeliğin hesaplanıyor</p>
      </div>`;
  }

  try {
    _wrappedStats = await _computeWrapped2026Stats(user);
    _wrappedSlideIdx = 0;
    _wrappedStoryBlob = null;
    if (typeof playSfx === 'function') playSfx('win', 0.65);
    _renderWrappedSlide();
  } catch (e) {
    console.error('Wrapped error:', e);
    if (stage) stage.innerHTML = '<p class="text-center font-mono text-xs text-red-400">Wrapped verisi yüklenirken sorun oluştu.</p>';
  }
};

window.closeWrapped2026Modal = function() {
  closeBackdropModal('wrapped-2026-modal');
};

window.wrappedStepSlide = function(delta) {
  if (!_wrappedStats) return;
  const next = _wrappedSlideIdx + delta;
  if (next < 0) return;
  if (next > 4) {
    closeWrapped2026Modal();
    return;
  }
  _wrappedSlideIdx = next;
  if (typeof playSfx === 'function') playSfx('tick', 0.45);
  _renderWrappedSlide();
};

window.wrappedSelectTheme = function(tKey) {
  if (!WRAPPED_THEMES[tKey]) return;
  _wrappedThemeKey = tKey;
  _wrappedStoryBlob = null;
  if (typeof playSfx === 'function') playSfx('tick', 0.45);
  _renderWrappedSlide();
};

function _renderWrappedSlide() {
  const s = _wrappedStats;
  if (!s) return;
  const theme = WRAPPED_THEMES[_wrappedThemeKey] || WRAPPED_THEMES.amethyst;
  const shell = document.getElementById('wrapped-story-shell');
  const stage = document.getElementById('wrapped-slide-stage');
  const counter = document.getElementById('wrapped-slide-counter');
  const prevBtn = document.getElementById('wrapped-prev-btn');
  const nextBtn = document.getElementById('wrapped-next-btn');

  if (shell) shell.style.background = theme.cssBg;
  if (counter) counter.textContent = `${_wrappedSlideIdx + 1} / 5`;
  if (prevBtn) prevBtn.disabled = _wrappedSlideIdx === 0;
  if (nextBtn) nextBtn.textContent = _wrappedSlideIdx === 4 ? 'KAPAT ✓' : 'İLERİ →';

  document.querySelectorAll('[data-wbar]').forEach(bar => {
    const idx = parseInt(bar.dataset.wbar, 10);
    bar.style.width = idx <= _wrappedSlideIdx ? '100%' : '0%';
  });

  if (!stage) return;

  if (_wrappedSlideIdx === 0) {
    stage.innerHTML = `
      <div class="wrapped-slide-anim text-center space-y-5 my-auto py-4">
        <p class="font-mono text-[10px] tracking-[0.42em] text-fuchsia-300 uppercase">KADAVRAFLIX · YERALTI SİNEMA ÖZETİ</p>
        <div class="relative mx-auto w-28 h-28 rounded-full p-1 bg-gradient-to-br from-fuchsia-500 via-purple-500 to-rose-500 shadow-[0_0_45px_rgba(217,70,239,0.55)]">
          <img src="${escapeAttr(s.pp || getAvatar(s.nick))}" onerror="this.src='${getAvatar(s.nick)}'" class="w-full h-full rounded-full object-cover bg-zinc-950" />
          ${s.isVip ? '<span class="absolute -bottom-1 right-0 px-2 py-0.5 rounded-full bg-fuchsia-600 border border-white/40 font-mono text-[9px] font-bold text-white shadow-lg">💎 VIP</span>' : ''}
        </div>
        <div>
          <h2 class="font-display text-5xl text-white tracking-wider leading-none">${escapeHtml(s.nick.toUpperCase())}</h2>
          <p class="font-mono text-[11px] text-purple-200 mt-1.5 uppercase tracking-widest">${escapeHtml(s.rankTitle)}</p>
        </div>
        <div class="rounded-2xl p-5 bg-black/50 border border-fuchsia-400/40 shadow-[0_0_35px_rgba(192,38,211,0.22)] space-y-2">
          <span class="font-mono text-[9px] tracking-[0.35em] text-zinc-400 uppercase">2026 SİNEMA ARKETİPİN</span>
          <div class="text-4xl leading-none">${s.archetype.icon}</div>
          <h3 class="font-display text-3xl text-fuchsia-300 tracking-wider leading-none">${escapeHtml(s.archetype.name)}</h3>
          <p class="text-xs text-zinc-300 leading-relaxed">${escapeHtml(s.archetype.motto)}</p>
        </div>
      </div>`;
    return;
  }

  if (_wrappedSlideIdx === 1) {
    stage.innerHTML = `
      <div class="wrapped-slide-anim space-y-5 my-auto py-3">
        <div class="text-center">
          <p class="font-mono text-[10px] tracking-[0.35em] text-fuchsia-300 uppercase">2026 EKRAN KARNESİ</p>
          <h3 class="font-display text-6xl text-white leading-none mt-1">${s.watchedCount} <span class="text-fuchsia-400 text-4xl">YAPIM</span></h3>
          <p class="font-mono text-xs text-zinc-300 mt-1.5">🎬 ${s.moviesCount} Film · 📺 ${s.tvCount} Dizi · ⏱️ Yaklaşık <strong class="text-amber-300">${s.estHours} Saat</strong></p>
        </div>
        <div class="rounded-xl p-4 bg-black/50 border border-white/15 space-y-3">
          <p class="font-mono text-[10px] tracking-[0.28em] text-purple-300 uppercase">SİNEMATİK DNA · FAVORİ TÜRLERİN</p>
          ${s.topGenres.map((g, idx) => `
            <div>
              <div class="flex justify-between text-xs font-mono mb-1">
                <span class="text-white font-bold">#${idx + 1} ${escapeHtml(g.name)}</span>
                <span class="text-fuchsia-300">%${g.pct}</span>
              </div>
              <div class="h-2.5 w-full bg-white/10 rounded-full overflow-hidden">
                <div class="h-full rounded-full" style="width:${g.pct}%;background:linear-gradient(90deg,${theme.barFrom},${theme.barTo});"></div>
              </div>
            </div>
          `).join('')}
        </div>
        <div class="rounded-xl p-3.5 bg-purple-950/35 border border-purple-400/35 text-center">
          <p class="font-mono text-[9px] text-zinc-400 tracking-widest uppercase">EN SEVDİĞİN SİNEMA DÖNEMİ</p>
          <p class="font-display text-2xl text-white tracking-wider mt-0.5">📼 ${escapeHtml(s.favDecade)}</p>
        </div>
      </div>`;
    return;
  }

  if (_wrappedSlideIdx === 2) {
    const posterGrid = s.topPosters.length
      ? `<div class="grid grid-cols-4 gap-2">
          ${s.topPosters.map(p => `
            <div class="rounded-lg overflow-hidden border border-white/15 bg-zinc-900 aspect-[2/3]">
              <img src="${IMG_BASE}w342${p.poster_path}" class="w-full h-full object-cover" alt="${escapeAttr(p.title || p.name || '')}" />
            </div>
          `).join('')}
        </div>`
      : '<p class="text-center font-mono text-[11px] text-zinc-400 py-4 bg-black/40 rounded-lg border border-dashed border-white/10">İzleme geçmişine film ekledikçe 2026 afiş duvarın burada parlayacak!</p>';

    const reviewCard = s.topReview
      ? `<div class="rounded-xl p-4 bg-black/55 border border-rose-500/35 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono text-[9px] text-rose-300 tracking-widest uppercase">✍️ EN ÇOK ŞUKU ALAN NOTUN</span>
            <span class="font-mono text-[10px] font-bold text-amber-300">👍 ${s.topReview.votes} ŞUKU</span>
          </div>
          <p class="font-display text-xl text-white tracking-wider leading-none">${escapeHtml(s.topReview.movieTitle || 'Film Notu')}</p>
          <p class="text-xs text-zinc-300 italic leading-relaxed line-clamp-3">"${escapeHtml((s.topReview.text || '').replace(/\|\|/g, ''))}"</p>
        </div>`
      : `<div class="rounded-xl p-4 bg-black/45 border border-white/10 text-center space-y-1">
          <p class="font-mono text-[10px] text-zinc-400">✍️ TOPLAM İNCELEME: <strong class="text-white">${s.reviewCount}</strong> · ALINAN ŞUKU: <strong class="text-amber-300">${s.totalSukus}</strong></p>
          <p class="text-[11px] text-zinc-400">Yeraltından Notlar'a inceleme bırakarak 2026 alıntı kartını doldurabilirsin!</p>
        </div>`;

    stage.innerHTML = `
      <div class="wrapped-slide-anim space-y-4 my-auto py-3">
        <div class="text-center">
          <p class="font-mono text-[10px] tracking-[0.35em] text-fuchsia-300 uppercase">2026 AFİŞ DUVARIN</p>
          <h3 class="font-display text-3xl text-white tracking-widest mt-0.5">İZ BIRAKAN YAPIMLAR</h3>
        </div>
        ${posterGrid}
        ${reviewCard}
        <div class="grid grid-cols-2 gap-2.5 text-center font-mono">
          <div class="bg-black/45 rounded-lg p-2.5 border border-white/10">
            <p class="text-lg font-bold text-white">${s.reviewCount}</p>
            <p class="text-[9px] text-zinc-400">YAZILAN İNCELEME</p>
          </div>
          <div class="bg-black/45 rounded-lg p-2.5 border border-white/10">
            <p class="text-lg font-bold text-fuchsia-300">${s.myListsCount}</p>
            <p class="text-[9px] text-zinc-400">ÖZEL SEÇKİ LİSTESİ</p>
          </div>
        </div>
      </div>`;
    return;
  }

  if (_wrappedSlideIdx === 3) {
    stage.innerHTML = `
      <div class="wrapped-slide-anim space-y-4 my-auto py-3 text-center">
        <p class="font-mono text-[10px] tracking-[0.35em] text-amber-300 uppercase">KULÜP HİYERARŞİSİ</p>
        <div class="rounded-2xl p-5 bg-gradient-to-br from-purple-950/75 via-black/70 to-rose-950/60 border border-fuchsia-400/55 shadow-[0_0_40px_rgba(217,70,239,0.28)]">
          <p class="font-mono text-[10px] text-zinc-300 tracking-widest uppercase">KULÜBÜN EN SEÇKİN</p>
          <p class="font-display text-7xl text-white leading-none mt-1" style="text-shadow:0 0 28px #e879f9;">TOP %${s.topPercent}</p>
          <p class="font-mono text-xs text-fuchsia-200 mt-2">Sıralama: <strong>#${s.clubRank}</strong> / ${s.totalMembers} Üye</p>
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div class="rounded-xl p-3 bg-black/50 border border-white/10">
            <p class="font-display text-3xl text-amber-300 leading-none">⚡ ${escapeHtml(s.karmaDisplay)}</p>
            <p class="font-mono text-[9px] text-zinc-400 mt-1">TOPLAM KARMA</p>
          </div>
          <div class="rounded-xl p-3 bg-black/50 border border-white/10">
            <p class="font-display text-3xl text-fuchsia-300 leading-none">🏆 ${s.trophyCount}/${s.totalTrophies}</p>
            <p class="font-mono text-[9px] text-zinc-400 mt-1">AÇILAN KUPA</p>
          </div>
          <div class="rounded-xl p-3 bg-black/50 border border-white/10">
            <p class="font-display text-3xl text-emerald-300 leading-none">🔥 ${s.maxStreak} GÜN</p>
            <p class="font-mono text-[9px] text-zinc-400 mt-1">REKOR SERİ</p>
          </div>
          <div class="rounded-xl p-3 bg-black/50 border border-white/10">
            <p class="font-display text-3xl text-sky-300 leading-none">🍿 ${s.watchPartyJoined}</p>
            <p class="font-mono text-[9px] text-zinc-400 mt-1">BİRLİKTE SEANS</p>
          </div>
        </div>
        <p class="font-mono text-[10px] text-zinc-300">Son slaytta <strong class="text-fuchsia-300">1080×1920 Instagram Story</strong> kartın hazır! →</p>
      </div>`;
    return;
  }

  // SLIDE 5: LIVE 1080x1920 INSTAGRAM STORY EXPORT & SHARE!
  stage.innerHTML = `
    <div class="wrapped-slide-anim flex flex-col items-center gap-3 my-auto py-1">
      <div class="flex flex-wrap items-center justify-center gap-1.5">
        ${Object.entries(WRAPPED_THEMES).map(([k, t]) => `
          <button type="button" onclick="wrappedSelectTheme('${k}')" class="px-2.5 py-1 rounded-full font-mono text-[10px] border transition-colors cursor-pointer ${
            _wrappedThemeKey === k
              ? 'bg-fuchsia-600/40 border-fuchsia-300 text-white font-bold'
              : 'bg-black/45 border-white/15 text-zinc-400 hover:text-white'
          }">${t.label}</button>
        `).join('')}
      </div>

      <div class="relative rounded-xl overflow-hidden border border-white/25 shadow-[0_16px_48px_rgba(0,0,0,0.85)] bg-black" style="width:232px;height:412px;">
        <canvas id="wrapped-story-canvas" width="1080" height="1920" class="w-full h-full block"></canvas>
      </div>

      <div class="w-full space-y-2">
        <button type="button" onclick="wrappedShareInstagramStory()" class="kf-btn w-full py-2.5 text-base bg-gradient-to-r from-fuchsia-600 via-rose-500 to-amber-500 text-white hover:brightness-110 shadow-[0_0_24px_rgba(232,121,249,0.45)]">📲 INSTAGRAM STORY'DE PAYLAŞ</button>
        <div class="grid grid-cols-2 gap-2">
          <button type="button" onclick="wrappedDownloadStoryPng()" class="kf-btn kf-btn-primary py-2 text-xs">⬇️ PNG İNDİR (HD)</button>
          <button type="button" onclick="wrappedCopyTextSummary()" class="kf-btn kf-btn-ghost py-2 text-xs">📋 METNİ KOPYALA</button>
        </div>
      </div>
    </div>`;

  _renderWrappedStoryCanvas(s, _wrappedThemeKey);
}

function _loadCorsSafeImage(url, timeoutMs = 2600) {
  return new Promise(resolve => {
    if (!url) { resolve(null); return; }
    let done = false;
    const finish = (val) => { if (!done) { done = true; resolve(val); } };
    const timer = setTimeout(() => finish(null), timeoutMs);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { clearTimeout(timer); finish(img); };
    img.onerror = () => { clearTimeout(timer); finish(null); };
    img.src = url;
  });
}

function _canvasRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function _canvasWrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  const words = String(text || '').split(/\s+/);
  let line = '';
  let lineNum = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      lineNum++;
      if (lineNum >= maxLines) {
        ctx.fillText(line.slice(0, Math.max(0, line.length - 1)) + '…', x, y);
        return;
      }
      ctx.fillText(line, x, y);
      line = words[i];
      y += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, y);
}

async function _renderWrappedStoryCanvas(s, themeKey) {
  const canvas = document.getElementById('wrapped-story-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = 1080, H = 1920;
  const t = WRAPPED_THEMES[themeKey] || WRAPPED_THEMES.amethyst;

  // 1. Rich Cinematic Background
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, t.bgStops[0]);
  bgGrad.addColorStop(0.5, t.bgStops[1]);
  bgGrad.addColorStop(1, t.bgStops[2]);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Ambient Neon Orbs
  const orb1 = ctx.createRadialGradient(220, 320, 40, 220, 320, 540);
  orb1.addColorStop(0, t.orb1);
  orb1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = orb1;
  ctx.fillRect(0, 0, W, H);

  const orb2 = ctx.createRadialGradient(880, 1480, 40, 880, 1480, 560);
  orb2.addColorStop(0, t.orb2);
  orb2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = orb2;
  ctx.fillRect(0, 0, W, H);

  // 35mm Film Sprocket Holes on Left & Right Margins
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let sy = 56; sy < H - 56; sy += 64) {
    _canvasRoundRect(ctx, 18, sy, 22, 34, 5); ctx.fill();
    _canvasRoundRect(ctx, W - 40, sy, 22, 34, 5); ctx.fill();
  }

  // Outer Luxury Cinema Frame
  ctx.strokeStyle = t.border;
  ctx.lineWidth = 3;
  _canvasRoundRect(ctx, 58, 58, W - 116, H - 116, 36);
  ctx.stroke();

  // 2. Top Branding Header
  ctx.textAlign = 'center';
  ctx.fillStyle = t.accent;
  ctx.font = 'bold 26px "JetBrains Mono", monospace';
  ctx.fillText('KADAVRAFLIX  ·  YERALTI SİNEMA KULÜBÜ', W / 2, 134);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 96px "Bebas Neue", Impact, sans-serif';
  ctx.fillText('2026 WRAPPED', W / 2, 232);

  // 3. Avatar + Nick + Archetype Card
  _canvasRoundRect(ctx, 96, 268, W - 192, 310, 28);
  ctx.fillStyle = t.cardBg;
  ctx.fill();
  ctx.strokeStyle = t.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  const avImg = await _loadCorsSafeImage(s.pp);
  const avX = 216, avY = 423, avR = 88;
  ctx.save();
  ctx.beginPath();
  ctx.arc(avX, avY, avR + 6, 0, Math.PI * 2);
  const ringGrad = ctx.createLinearGradient(avX - avR, avY - avR, avX + avR, avY + avR);
  ringGrad.addColorStop(0, t.accent);
  ringGrad.addColorStop(1, t.accent2);
  ctx.fillStyle = ringGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(avX, avY, avR, 0, Math.PI * 2);
  ctx.clip();
  if (avImg) {
    ctx.drawImage(avImg, avX - avR, avY - avR, avR * 2, avR * 2);
  } else {
    ctx.fillStyle = '#180d2c';
    ctx.fillRect(avX - avR, avY - avR, avR * 2, avR * 2);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 96px "Bebas Neue", Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(s.nick || 'K').charAt(0).toUpperCase(), avX, avY + 6);
  }
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px "Bebas Neue", Impact, sans-serif';
  const nickLabel = (s.isVip ? '💎 ' : '') + String(s.nick || '').toUpperCase().slice(0, 16);
  ctx.fillText(nickLabel, 338, 368);

  ctx.fillStyle = '#d4d4d8';
  ctx.font = 'bold 24px "JetBrains Mono", monospace';
  ctx.fillText(String(s.rankTitle || 'LEJYONER').toUpperCase().slice(0, 28), 338, 410);

  // Archetype Pill
  _canvasRoundRect(ctx, 338, 434, 608, 108, 18);
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = t.accent;
  ctx.font = 'bold 20px "JetBrains Mono", monospace';
  ctx.fillText('2026 SİNEMA ARKETİPİ', 364, 468);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px "Bebas Neue", Impact, sans-serif';
  ctx.fillText(`${s.archetype.icon} ${s.archetype.name}`, 364, 518);

  // 4. 2x2 KPI Stat Grid
  const kpis = [
    { val: String(s.watchedCount), sub: 'İZLENEN YAPIM', col: '#ffffff' },
    { val: `${s.estHours} SAAT`, sub: 'SİNEMA MARATONU', col: t.accent },
    { val: `TOP %${s.topPercent}`, sub: `KULÜP SIRASI #${s.clubRank}`, col: '#34d399' },
    { val: `${s.trophyCount} / ${s.totalTrophies}`, sub: 'AÇILAN KUPA', col: '#fde047' }
  ];
  kpis.forEach((k, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = 96 + col * 456;
    const by = 612 + row * 188;
    _canvasRoundRect(ctx, bx, by, 432, 164, 24);
    ctx.fillStyle = t.cardBg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = k.col;
    ctx.font = 'bold 70px "Bebas Neue", Impact, sans-serif';
    ctx.fillText(k.val, bx + 216, by + 94);
    ctx.fillStyle = '#a1a1aa';
    ctx.font = 'bold 22px "JetBrains Mono", monospace';
    ctx.fillText(k.sub, bx + 216, by + 136);
  });

  // 5. Top 3 Favorite Genres Bar Chart
  _canvasRoundRect(ctx, 96, 1004, W - 192, 294, 26);
  ctx.fillStyle = t.cardBg;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = t.accent;
  ctx.font = 'bold 24px "JetBrains Mono", monospace';
  ctx.fillText(`SİNEMATİK DNA  ·  FAVORİ DÖNEM: ${s.favDecade.toUpperCase()}`, 132, 1054);

  s.topGenres.slice(0, 3).forEach((g, idx) => {
    const gy = 1106 + idx * 62;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px "Outfit", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`#${idx + 1} ${g.name}`, 132, gy);
    ctx.fillStyle = t.accent;
    ctx.font = 'bold 26px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`%${g.pct}`, W - 132, gy);

    _canvasRoundRect(ctx, 132, gy + 14, W - 264, 18, 9);
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fill();

    const barW = Math.max(48, ((W - 264) * Math.min(100, g.pct)) / 100);
    _canvasRoundRect(ctx, 132, gy + 14, barW, 18, 9);
    const bGrad = ctx.createLinearGradient(132, 0, 132 + barW, 0);
    bGrad.addColorStop(0, t.barFrom);
    bGrad.addColorStop(1, t.barTo);
    ctx.fillStyle = bGrad;
    ctx.fill();
  });

  // 6. Top 3 Watched Movie Posters Row (CORS-safe TMDB w342 with graceful fallback)
  const postersToDraw = s.topPosters.slice(0, 3);
  const loadedPosters = await Promise.all(postersToDraw.map(p => _loadCorsSafeImage(`${IMG_BASE}w342${p.poster_path}`)));

  ctx.textAlign = 'left';
  ctx.fillStyle = '#a1a1aa';
  ctx.font = 'bold 22px "JetBrains Mono", monospace';
  ctx.fillText('2026 İZ BIRAKANLAR', 102, 1344);

  for (let i = 0; i < 3; i++) {
    const px = 96 + i * 304;
    const py = 1364;
    const pw = 280;
    const ph = 316;
    _canvasRoundRect(ctx, px, py, pw, ph, 20);
    ctx.save();
    ctx.clip();
    const pImg = loadedPosters[i];
    if (pImg) {
      ctx.drawImage(pImg, px, py, pw, ph);
      const fade = ctx.createLinearGradient(0, py + ph - 100, 0, py + ph);
      fade.addColorStop(0, 'rgba(0,0,0,0)');
      fade.addColorStop(1, 'rgba(0,0,0,0.88)');
      ctx.fillStyle = fade;
      ctx.fillRect(px, py + ph - 100, pw, 100);
    } else {
      ctx.fillStyle = t.cardBg;
      ctx.fillRect(px, py, pw, ph);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.font = 'bold 72px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🎬', px + pw / 2, py + 150);
    }
    const pTitle = postersToDraw[i] ? (postersToDraw[i].title || postersToDraw[i].name || '') : `SEANS #${i + 1}`;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px "Bebas Neue", Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(pTitle).toUpperCase().slice(0, 22), px + pw / 2, py + ph - 22);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2;
    _canvasRoundRect(ctx, px, py, pw, ph, 20);
    ctx.stroke();
  }

  // 7. Footer Stamp + Karma/Streak Strip
  _canvasRoundRect(ctx, 96, 1708, W - 192, 118, 22);
  ctx.fillStyle = 'rgba(0,0,0,0.58)';
  ctx.fill();
  ctx.strokeStyle = t.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px "JetBrains Mono", monospace';
  ctx.fillText(`⚡ ${s.karmaDisplay} KARMA   ·   🔥 ${s.maxStreak} GÜN SERİ   ·   ✍️ ${s.reviewCount} NOT`, W / 2, 1758);
  ctx.fillStyle = t.accent;
  ctx.font = 'bold 24px "JetBrains Mono", monospace';
  ctx.fillText('kadavraflix.xyz  ·  SEN DE YERALTI ÖZETİNİ ÇIKAR', W / 2, 1802);

  // Pre-build PNG blob for 1-click Share / Download
  try {
    canvas.toBlob(blob => { _wrappedStoryBlob = blob; }, 'image/png', 1.0);
  } catch (e) {
    _wrappedStoryBlob = null;
  }
}

async function _getWrappedPngBlob() {
  if (_wrappedStoryBlob) return _wrappedStoryBlob;
  const canvas = document.getElementById('wrapped-story-canvas');
  if (!canvas) return null;
  return new Promise(resolve => {
    try {
      canvas.toBlob(b => {
        _wrappedStoryBlob = b;
        resolve(b);
      }, 'image/png', 1.0);
    } catch (e) {
      resolve(null);
    }
  });
}

window.wrappedDownloadStoryPng = async function() {
  const blob = await _getWrappedPngBlob();
  if (!blob) { showToast('Story görseli hazırlanıyor, 1 saniye sonra tekrar dene.'); return; }
  const nick = _wrappedStats ? toSafeNick(_wrappedStats.nick) : 'kadavra';
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kadavraflix-2026-wrapped-${nick}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  if (typeof playSfx === 'function') playSfx('win', 0.7);
  if (typeof spawnConfettiBurst === 'function') {
    spawnConfettiBurst(window.innerWidth / 2, window.innerHeight / 2, ['#e879f9', '#f43f5e', '#facc15', '#ffffff'], 70);
  }
  showToast('📸 1080×1920 Instagram Story PNG indirildi!', true);
};

window.wrappedShareInstagramStory = async function() {
  const blob = await _getWrappedPngBlob();
  if (!blob) { showToast('Story görseli hazırlanıyor, 1 saniye sonra tekrar dene.'); return; }
  const nick = _wrappedStats ? toSafeNick(_wrappedStats.nick) : 'kadavra';
  const file = new File([blob], `kadavraflix-2026-wrapped-${nick}.png`, { type: 'image/png' });

  // Native Mobile Share Sheet (Opens Instagram Stories directly on iOS & Android!)
  if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
    try {
      await navigator.share({
        files: [file],
        title: 'Kadavraflix 2026 Wrapped',
        text: `🎬 Kadavraflix 2026 Wrapped özetim çıktı! (${_wrappedStats.archetype.name} · TOP %${_wrappedStats.topPercent}) kadavraflix.xyz`
      });
      showToast('✨ Paylaşım penceresi açıldı!', true);
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }

  // Desktop fallback: download crisp 1080x1920 PNG + friendly tip
  await wrappedDownloadStoryPng();
  showToast('📲 Masaüstündesin: 1080×1920 Story PNG indirildi — Instagram Hikayeler\'e direkt atabilirsin!', true);
};

window.wrappedCopyTextSummary = function() {
  const s = _wrappedStats;
  if (!s) return;
  const txt = [
    `🎬 KADAVRAFLIX 2026 WRAPPED — ${s.nick.toUpperCase()}`,
    `${s.archetype.icon} Arketip: ${s.archetype.name}`,
    `📺 ${s.watchedCount} Yapım (~${s.estHours} Saat) | Favori Tür: ${s.topGenres[0]?.name || 'Kült'}`,
    `🏆 Kulübün En İyi %${s.topPercent} Diliminde (#${s.clubRank}) · ${s.trophyCount}/${s.totalTrophies} Kupa`,
    `⚡ ${s.karmaDisplay} Karma · 🔥 ${s.maxStreak} Gün Seri`,
    `🔗 kadavraflix.xyz`
  ].join('\n');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => showToast('📋 2026 Wrapped özeti kopyalandı!', true));
  } else {
    showToast('Kopyalama desteklenmiyor.');
  }
};
