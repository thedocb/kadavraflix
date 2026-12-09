/* ==========================================================================
   🎞️ KADAVRAFLIX 2026 WRAPPED — EDITORIAL 35MM ARCHIVE EDITION
   Criterion / A24 / Letterboxd Print Aesthetic · Zero Public Links
   Live 1080x1920 Instagram Story PNG + Real TMDB Photography + Kodak Grain
   ========================================================================== */

const WRAPPED_TMDB_GENRES_TR = {
  28: 'Aksiyon', 12: 'Macera', 16: 'Animasyon', 35: 'Komedi', 80: 'Suç',
  99: 'Belgesel', 18: 'Dram', 10751: 'Aile', 14: 'Fantastik', 36: 'Tarih',
  27: 'Korku', 10402: 'Müzik', 9648: 'Gizem', 10749: 'Romantik',
  878: 'Bilim Kurgu', 10770: 'TV Filmi', 53: 'Gerilim', 10752: 'Savaş',
  37: 'Western', 10759: 'Aksiyon & Macera', 10765: 'Bilim Kurgu',
  10768: 'Savaş & Politik'
};

const WRAPPED_EDITIONS = {
  kodak: {
    name: 'KODAK 35MM',
    isLight: false,
    bg: '#0A0A0C',
    surface: '#131317',
    surfaceAlpha: 'rgba(18, 18, 22, 0.84)',
    ink: '#F2EDE4',
    muted: '#9A958C',
    rule: 'rgba(242, 237, 228, 0.16)',
    accent: '#D62839',
    accentSoft: 'rgba(214, 40, 57, 0.22)',
    barBg: 'rgba(242, 237, 228, 0.11)',
    barFill: '#F2EDE4',
    barFillTop: '#D62839',
    grainAlpha: 0.055,
    shellBg: '#0A0A0C',
    shellText: 'text-[#F2EDE4]',
    shellMuted: 'text-[#9A958C]',
    shellBorder: 'border-[#F2EDE4]/15',
    cardClass: 'bg-[#141418]/90 border-[#F2EDE4]/12'
  },
  festival: {
    name: 'FESTIVAL PASS',
    isLight: true,
    bg: '#EFE9DD',
    surface: '#E5DEC9',
    surfaceAlpha: 'rgba(229, 222, 204, 0.86)',
    ink: '#151311',
    muted: '#5E584F',
    rule: 'rgba(21, 19, 17, 0.18)',
    accent: '#A61C28',
    accentSoft: 'rgba(166, 28, 40, 0.14)',
    barBg: 'rgba(21, 19, 17, 0.12)',
    barFill: '#151311',
    barFillTop: '#A61C28',
    grainAlpha: 0.045,
    shellBg: '#EFE9DD',
    shellText: 'text-[#151311]',
    shellMuted: 'text-[#5E584F]',
    shellBorder: 'border-[#151311]/15',
    cardClass: 'bg-[#E5DEC9]/80 border-[#151311]/15'
  },
  nocturne: {
    name: 'SILVER HALIDE',
    isLight: false,
    bg: '#08090F',
    surface: '#11131D',
    surfaceAlpha: 'rgba(17, 19, 29, 0.86)',
    ink: '#EAECEF',
    muted: '#8D93A5',
    rule: 'rgba(234, 236, 239, 0.15)',
    accent: '#B8A9E8',
    accentSoft: 'rgba(184, 169, 232, 0.18)',
    barBg: 'rgba(234, 236, 239, 0.10)',
    barFill: '#EAECEF',
    barFillTop: '#B8A9E8',
    grainAlpha: 0.05,
    shellBg: '#08090F',
    shellText: 'text-[#EAECEF]',
    shellMuted: 'text-[#8D93A5]',
    shellBorder: 'border-[#EAECEF]/15',
    cardClass: 'bg-[#11131D]/90 border-[#EAECEF]/12'
  }
};

let _wrappedStats = null;
let _wrappedSlideIdx = 0;
let _wrappedEditionKey = 'kodak';
let _wrappedStoryBlob = null;
let _wrappedTouchStartX = 0;
let _wrappedPickerOpen = false;
let _wrappedPickerSlot = -1;
let _wrappedGrainPatternCanvas = null;

function _ensureWrappedModalDom() {
  if (document.getElementById('wrapped-2026-modal')) return;
  const wrap = document.createElement('div');
  wrap.id = 'wrapped-2026-modal';
  wrap.className = 'kf-modal-backdrop z-[5600] hidden';
  wrap.onclick = (e) => { if (e.target === wrap) closeWrapped2026Modal(); };
  wrap.innerHTML = `
    <div class="wrapped-story-shell" id="wrapped-story-shell">
      <!-- Editorial Segmented Film Progress Rail -->
      <div class="px-4 pt-3.5 pb-2 flex items-center gap-1.5 z-30 shrink-0" id="wrapped-progress-bars">
        <div class="h-[2px] flex-1 bg-current opacity-20 overflow-hidden"><div class="h-full bg-current transition-all duration-300" data-wbar="0" style="width:0%"></div></div>
        <div class="h-[2px] flex-1 bg-current opacity-20 overflow-hidden"><div class="h-full bg-current transition-all duration-300" data-wbar="1" style="width:0%"></div></div>
        <div class="h-[2px] flex-1 bg-current opacity-20 overflow-hidden"><div class="h-full bg-current transition-all duration-300" data-wbar="2" style="width:0%"></div></div>
        <div class="h-[2px] flex-1 bg-current opacity-20 overflow-hidden"><div class="h-full bg-current transition-all duration-300" data-wbar="3" style="width:0%"></div></div>
        <div class="h-[2px] flex-1 bg-current opacity-20 overflow-hidden"><div class="h-full bg-current transition-all duration-300" data-wbar="4" style="width:0%"></div></div>
      </div>

      <!-- Editorial Masthead Bar -->
      <div class="px-4 pb-2.5 flex items-center justify-between gap-2 z-30 shrink-0 border-b border-current/10">
        <div class="flex items-center gap-2 min-w-0">
          <span class="font-mono text-[9px] tracking-[0.26em] uppercase opacity-70">KADAVRAFLIX · ARCHIVE 26</span>
          <span class="opacity-30">/</span>
          <span id="wrapped-header-nick" class="font-mono text-[10px] font-bold tracking-widest uppercase truncate">—</span>
        </div>
        <button type="button" onclick="closeWrapped2026Modal()" class="w-7 h-7 rounded-full border border-current/20 hover:border-current/60 flex items-center justify-center text-xs cursor-pointer transition-colors">✕</button>
      </div>

      <!-- Main Slide Body -->
      <div id="wrapped-slide-stage" class="flex-1 min-h-0 overflow-y-auto scrollbar-thin px-5 py-4 flex flex-col relative z-20"></div>

      <!-- Bottom Editorial Navigation -->
      <div class="px-4 py-3 border-t border-current/12 flex items-center justify-between gap-2 z-30 shrink-0" id="wrapped-footer-nav">
        <button type="button" id="wrapped-prev-btn" onclick="wrappedStepSlide(-1)" class="px-3.5 py-1.5 rounded border border-current/20 hover:border-current/55 font-mono text-[10px] tracking-widest uppercase cursor-pointer transition-colors">← GERİ</button>
        <span id="wrapped-slide-counter" class="font-mono text-[10px] tracking-[0.28em] opacity-65">01 / 05</span>
        <button type="button" id="wrapped-next-btn" onclick="wrappedStepSlide(1)" class="px-4 py-1.5 rounded font-mono text-[10px] font-bold tracking-widest uppercase cursor-pointer transition-colors">İLERİ →</button>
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
      if (_wrappedPickerOpen) return;
      const endX = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : 0;
      const dx = endX - _wrappedTouchStartX;
      if (Math.abs(dx) > 55) wrappedStepSlide(dx < 0 ? 1 : -1);
    }, { passive: true });
  }
}

function _wrappedPickPersona(s) {
  if (s.trophyCount >= 35 || (s.archiveTopPercent <= 10 && s.watchedCount >= 20)) {
    return { code: 'ARCHIVIST', name: 'Baş Arşivci', motto: 'Kulübün en derin kasasındaki 35mm makaraların sessiz küratörü.' };
  }
  if (s.reviewCount >= 8 || s.totalSukus >= 8) {
    return { code: 'CRITIC', name: 'Gece Eleştirmeni', motto: 'Tek bir notla filmi ya kült ilan eder ya da rafa kaldırır.' };
  }
  if (s.midnightWatch >= 3) {
    return { code: 'NOCTURNE', name: 'Geceyarısı Müdavimi', motto: 'Şehir sustuğunda projeksiyon ışığında uyanan hakiki sinefil.' };
  }
  if (s.watchPartyJoined >= 3) {
    return { code: 'HOST', name: 'Seans Kaptanı', motto: 'Sinema onun için karanlık bir salonda birlikte paylaşılan bir ritüel.' };
  }
  const g0 = s.topGenres[0] ? s.topGenres[0].name : '';
  if (/Bilim Kurgu|Fantastik/i.test(g0)) {
    return { code: 'VISIONARY', name: 'Distopya Yolcusu', motto: 'Gerçek dünya dar geldiğinde ışınlanacak evreni hep hazır.' };
  }
  if (/Korku|Gerilim|Suç|Gizem/i.test(g0)) {
    return { code: 'NOIR', name: 'Noir Dedektifi', motto: 'Gölge, gerilim ve karanlık hikâyeler olmadan perde açılmaz.' };
  }
  if (/Dram/i.test(g0)) {
    return { code: 'AUTEUR', name: 'Festival Auteurü', motto: 'Ağır tempolu sahnelerde ve güçlü diyaloglarda nefes alır.' };
  }
  return { code: 'CINEPHILE', name: '35mm Gezgini', motto: 'Tür sınırlarını takmadan iyi sinemanın izini süren yeraltı üyesi.' };
}

function _isValidPosterPath(p) {
  return typeof p === 'string' && p.trim().startsWith('/') && p.trim().length > 6;
}

async function _hydrateMediaItemMeta(item) {
  if (!item || !item.id || typeof tmdb !== 'function') return item;
  const needsPoster = !_isValidPosterPath(item.poster_path);
  const needsBackdrop = !_isValidPosterPath(item.backdrop_path);
  const needsGenres = !Array.isArray(item.genre_ids) || !item.genre_ids.length;
  const needsDate = !item.release_date && !item.first_air_date;
  if (!needsPoster && !needsBackdrop && !needsGenres && !needsDate) return item;
  try {
    const mType = item.media_type === 'tv' ? 'tv' : 'movie';
    const det = await tmdb(`/${mType}/${item.id}`);
    if (det) {
      if (needsPoster && _isValidPosterPath(det.poster_path)) item.poster_path = det.poster_path;
      if (needsBackdrop && _isValidPosterPath(det.backdrop_path)) item.backdrop_path = det.backdrop_path;
      if (needsGenres && Array.isArray(det.genres)) item.genre_ids = det.genres.map(g => g.id);
      if (needsDate) item.release_date = det.release_date || det.first_air_date || '';
      if (!item.vote_average && det.vote_average) item.vote_average = det.vote_average;
      if (!item.title && !item.name) item.title = det.title || det.name || '';
    }
  } catch (e) {}
  return item;
}

async function _computeWrapped2026Stats(targetNick) {
  let safeNick = toSafeNick(targetNick);
  if (typeof resolveAccountKeyByNick === 'function') {
    try {
      const resolved = await resolveAccountKeyByNick(targetNick);
      if (resolved && resolved.key) safeNick = resolved.key;
    } catch (e) {}
  }
  const [usersSnap, reviewsSnap, listsSnap, quickSnap] = await Promise.all([
    database.ref('kullanicilar').once('value'),
    database.ref('yeralti_incelemeler').once('value'),
    database.ref('kullanici_listeleri').once('value'),
    database.ref('hizli_puanlar').once('value')
  ]);

  let userData = null;
  const allKarmaScores = [];
  const allArchiveScores = [];

  if (usersSnap.exists()) {
    usersSnap.forEach(c => {
      const val = c.val() || {};
      const k = c.key;
      const karmaScore = val.infiniteKarma ? 999999999 : (Number(val.karma) || 0);
      const histLen = Object.values(val.history || {}).filter(x => x && !(typeof x.durationWatchedSec === 'number' && x.durationWatchedSec > 0 && x.durationWatchedSec < 120)).length;
      const achLen = Object.keys(val.achievements || {}).length;
      const revLen = Number((val.stats || {}).reviewCount) || 0;
      const archiveScore = (achLen * 15) + (revLen * 10) + (histLen * 2);
      allKarmaScores.push({ key: k, score: karmaScore });
      allArchiveScores.push({ key: k, score: archiveScore });
      if (k === safeNick || k.toLowerCase() === targetNick.toLowerCase() || toSafeNick(k) === safeNick) {
        userData = val;
      }
    });
  }
  userData = userData || {};

  allKarmaScores.sort((a, b) => b.score - a.score);
  allArchiveScores.sort((a, b) => b.score - a.score);
  const totalMembers = Math.max(1, allKarmaScores.length);
  const karmaRankIdx = allKarmaScores.findIndex(m => m.key === safeNick || toSafeNick(m.key) === safeNick);
  const archiveRankIdx = allArchiveScores.findIndex(m => m.key === safeNick || toSafeNick(m.key) === safeNick);
  const clubRank = karmaRankIdx >= 0 ? (karmaRankIdx + 1) : totalMembers;
  const archiveRank = archiveRankIdx >= 0 ? (archiveRankIdx + 1) : totalMembers;
  const karmaTopPercent = Math.max(1, Math.min(99, Math.round((clubRank / totalMembers) * 100)));
  const archiveTopPercent = Math.max(1, Math.min(99, Math.round((archiveRank / totalMembers) * 100)));

  // Reviews by this user
  const myReviews = [];
  if (reviewsSnap.exists()) {
    reviewsSnap.forEach(mNode => {
      mNode.forEach(rNode => {
        const rv = rNode.val();
        if (rv && (rv.authorSafe === safeNick || toSafeNick(rv.author) === safeNick)) {
          const votes = rv.voters ? Object.keys(rv.voters).length : 0;
          myReviews.push({ ...rv, movieId: mNode.key, votes });
        }
      });
    });
  }
  myReviews.sort((a, b) => (b.votes - a.votes) || ((Number(b.score) || 0) - (Number(a.score) || 0)) || ((b.timestamp || 0) - (a.timestamp || 0)));
  const topReview = myReviews[0] || null;
  const totalSukus = myReviews.reduce((acc, r) => acc + r.votes, 0);

  // Quick 1-5★ club ratings by this user
  const myQuickRatings = [];
  if (quickSnap && quickSnap.exists()) {
    quickSnap.forEach(mNode => {
      const q = mNode.child(safeNick).val();
      if (q && q.score) {
        myQuickRatings.push({ ...q, movieId: mNode.key });
      }
    });
  }

  // Unified explicit rating map (1★–5★ from both Reviews & Quick Ratings; newest timestamp wins!)
  const explicitRatingEntryMap = new Map();
  myQuickRatings.forEach(q => {
    const sc = Math.max(0, Math.min(5, Math.round(Number(q.score) || 0)));
    if (sc < 1 || sc > 5) return;
    const key = String(q.movieId);
    const ts = Number(q.ts || q.timestamp || q.updatedAt || 0);
    explicitRatingEntryMap.set(key, {
      id: q.movieId,
      score: sc,
      ts,
      title: q.movieTitle || '',
      poster_path: q.moviePoster || '',
      media_type: q.mediaType || 'movie',
      reviewText: '',
      votes: 0,
      hasReview: false
    });
  });
  myReviews.forEach(rv => {
    const sc = Math.max(0, Math.min(5, Math.round(Number(rv.score) || 0)));
    if (sc < 1 || sc > 5) return;
    const key = String(rv.movieId);
    const ts = Number(rv.timestamp || rv.ts || 0);
    const prev = explicitRatingEntryMap.get(key);
    const useReviewScore = !prev || ts >= (prev.ts || 0);
    explicitRatingEntryMap.set(key, {
      id: rv.movieId,
      score: useReviewScore ? sc : prev.score,
      ts: Math.max(ts, prev?.ts || 0),
      title: rv.movieTitle || prev?.title || '',
      poster_path: rv.moviePoster || prev?.poster_path || '',
      media_type: rv.mediaType || prev?.media_type || 'movie',
      reviewText: String(rv.text || '').replace(/\|\|/g, '').trim() || prev?.reviewText || '',
      votes: Math.max(Number(rv.votes) || 0, Number(prev?.votes) || 0),
      hasReview: true
    });
  });

  const scoreVals = Array.from(explicitRatingEntryMap.values()).map(e => e.score).filter(v => v >= 1 && v <= 5);
  const avgReviewScore = scoreVals.length
    ? (scoreVals.reduce((acc, v) => acc + v, 0) / scoreVals.length)
    : 0;

  // Curated lists by this user
  const myListMovies = [];
  let myListsCount = 0;
  if (listsSnap.exists()) {
    listsSnap.forEach(c => {
      const l = c.val();
      if (l && l.authorSafe === safeNick) {
        myListsCount++;
        Object.values(l.movies || {}).forEach(m => { if (m && m.id) myListMovies.push(m); });
      }
    });
  }

  // Watch history & realistic cinema hours (excluding < 2 min test clicks!)
  const histItems = Object.values(userData.history || {})
    .filter(i => i && !(typeof i.durationWatchedSec === 'number' && i.durationWatchedSec > 0 && i.durationWatchedSec < 120))
    .map(i => ({ ...i }));
  histItems.sort((a, b) => (Number(b.watchedAt || b.timestamp) || 0) - (Number(a.watchedAt || a.timestamp) || 0));
  const wlItems = Object.values(userData.watchlist || {}).filter(Boolean).map(i => ({ ...i }));

  const moviesCount = histItems.filter(i => (i.media_type || 'movie') !== 'tv').length;
  const tvCount = histItems.filter(i => i.media_type === 'tv').length;
  let watchedEpCount = 0;
  Object.values(userData.watchedEpisodes || {}).forEach(showEps => {
    if (showEps && typeof showEps === 'object') watchedEpCount += Object.keys(showEps).length;
  });
  const watchedCount = histItems.length;
  let realMovieHours = 0;
  histItems.filter(i => (i.media_type || 'movie') !== 'tv').forEach(i => {
    if (typeof i.durationWatchedSec === 'number' && i.durationWatchedSec >= 120) {
      realMovieHours += Math.min(3.5, Math.max(0.25, i.durationWatchedSec / 3600));
    } else {
      realMovieHours += 1.95;
    }
  });
  const tvHours = watchedEpCount > 0 ? (watchedEpCount * 0.78) : (tvCount * 2.2);
  const estHours = Math.max(watchedCount > 0 ? 1 : 0, Math.round(realMovieHours + tvHours));

  // Build smart, rating-driven candidate pool:
  // 5★/4★ rise to the top of "İz Bırakanlar", while 1★/2★ remain INCLUDED in Wrapped (pool, DNA, picker & "Yılın Hayal Kırıklığı")!
  const candidateMap = new Map();
  const pushCandidate = (item, priority, scoreBonus = 0, tagOverride = null) => {
    if (!item || !item.id) return;
    const key = String(item.id);
    const explicit = explicitRatingEntryMap.get(key);
    const userScore = explicit ? explicit.score : 0;
    const existing = candidateMap.get(key);
    const rating = Number(item.vote_average) || 0;
    // If user explicitly rated 1★ or 2★, keep it in Wrapped but cap weight below 3★ & unrated watched favorites
    const isLowExplicit = userScore >= 1 && userScore <= 2;
    let effectiveWeight = priority + scoreBonus + rating;
    let effectiveTag = tagOverride || (priority >= 300 ? 'FAVORİN' : priority >= 200 ? 'SEÇKİNDE' : priority >= 120 ? 'LİSTENDE' : 'İZLEDİN');
    if (isLowExplicit) {
      effectiveWeight = Math.min(effectiveWeight, userScore === 2 ? 48 : 30) + (explicit.hasReview ? 4 : 0);
      effectiveTag = userScore === 1 ? '1★ HAYAL KIRIKLIĞI' : '2★ SARMADI';
    }

    const incomingTitle = item.title || item.name || item.movieTitle || '';
    const incomingPoster = item.poster_path || item.moviePoster || '';
    const incomingBackdrop = item.backdrop_path || '';
    const incomingGenres = Array.isArray(item.genre_ids) && item.genre_ids.length ? item.genre_ids : [];
    const incomingDate = item.release_date || item.first_air_date || '';

    if (!existing) {
      candidateMap.set(key, {
        id: item.id,
        title: incomingTitle,
        poster_path: incomingPoster,
        backdrop_path: incomingBackdrop,
        media_type: item.media_type || item.mediaType || 'movie',
        vote_average: rating,
        genre_ids: incomingGenres,
        release_date: incomingDate,
        userScore,
        sourceTag: effectiveTag,
        _weight: effectiveWeight
      });
    } else {
      // Always merge missing rich metadata (poster, backdrop, genres, date) without disturbing rating rank
      if (!existing.title && incomingTitle) existing.title = incomingTitle;
      if (!_isValidPosterPath(existing.poster_path) && _isValidPosterPath(incomingPoster)) existing.poster_path = incomingPoster;
      if (!_isValidPosterPath(existing.backdrop_path) && _isValidPosterPath(incomingBackdrop)) existing.backdrop_path = incomingBackdrop;
      if ((!existing.genre_ids || !existing.genre_ids.length) && incomingGenres.length) existing.genre_ids = incomingGenres;
      if (!existing.release_date && incomingDate) existing.release_date = incomingDate;
      if (!existing.vote_average && rating) existing.vote_average = rating;
      if (userScore) existing.userScore = userScore;
      if (effectiveWeight > existing._weight) {
        existing._weight = effectiveWeight;
        existing.sourceTag = effectiveTag;
      }
    }
  };

  // Priority 1: User's own reviewed films (ALL 1★–5★ kept; 5★/4★ lead, 1★/2★ kept at lower rank)
  myReviews.forEach(rv => {
    const sc = Math.max(0, Math.min(5, Math.round(Number(rv.score) || 0)));
    if (sc < 1) return;
    const basePrio = sc === 5 ? 420 : sc === 4 ? 340 : sc === 3 ? 200 : sc === 2 ? 42 : 24;
    const tag = sc === 5 ? '5★ BAŞYAPIT' : sc === 4 ? '4★ İNCELEME' : sc === 3 ? '3★ İNCELEDİN' : sc === 2 ? '2★ SARMADI' : '1★ HAYAL KIRIKLIĞI';
    pushCandidate({
      id: rv.movieId,
      title: rv.movieTitle,
      poster_path: rv.moviePoster,
      media_type: rv.mediaType || 'movie',
      vote_average: sc * 2
    }, basePrio, sc * 20 + (rv.votes || 0) * 6, tag);
  });

  // Priority 1.5: User's Quick 1-5★ Rated films (ALL 1★–5★ kept)
  myQuickRatings.forEach(q => {
    const sc = Math.max(0, Math.min(5, Math.round(Number(q.score) || 0)));
    if (sc < 1) return;
    const basePrio = sc === 5 ? 395 : sc === 4 ? 315 : sc === 3 ? 175 : sc === 2 ? 36 : 18;
    const tag = sc === 5 ? '5★ BAŞYAPIT' : sc === 4 ? '4★ FAVORİN' : sc === 3 ? '3★ PUANLADIN' : sc === 2 ? '2★ SARMADI' : '1★ HAYAL KIRIKLIĞI';
    pushCandidate({
      id: q.movieId,
      title: q.movieTitle,
      poster_path: q.moviePoster,
      media_type: q.mediaType || 'movie',
      vote_average: sc * 2
    }, basePrio, sc * 18, tag);
  });

  // Priority 2: User's Curated Lists
  myListMovies.forEach(m => pushCandidate(m, 210, 10));

  // Priority 3: Watchlist & Verified Real Watch History (longer watch duration gets higher priority)
  wlItems.forEach(m => pushCandidate(m, 120, (Number(m.vote_average) || 0) * 2));
  histItems.forEach(m => {
    const durBonus = (typeof m.durationWatchedSec === 'number' && m.durationWatchedSec >= 1800) ? 28 : 0;
    pushCandidate(m, 65, (Number(m.vote_average) || 0) * 3 + durBonus);
  });

  // Build dedicated Low-Rated ("Yılın Hayal Kırıklığı") showcase from all 1★–2★ rated titles
  const lowRatedList = [];
  explicitRatingEntryMap.forEach((entry, key) => {
    if (entry.score <= 2) {
      const cand = candidateMap.get(key);
      lowRatedList.push({
        id: entry.id,
        title: entry.title || cand?.title || '',
        poster_path: _isValidPosterPath(entry.poster_path) ? entry.poster_path : (cand?.poster_path || ''),
        backdrop_path: cand?.backdrop_path || '',
        media_type: entry.media_type || cand?.media_type || 'movie',
        genre_ids: cand?.genre_ids || [],
        release_date: cand?.release_date || '',
        score: entry.score,
        userScore: entry.score,
        reviewText: entry.reviewText || '',
        votes: entry.votes || 0,
        hasReview: !!entry.hasReview,
        ts: entry.ts || 0
      });
    }
  });
  lowRatedList.sort((a, b) =>
    (a.score - b.score) ||
    ((b.reviewText ? 1 : 0) - (a.reviewText ? 1 : 0)) ||
    (b.votes - a.votes) ||
    (b.ts - a.ts)
  );

  const rankedCandidates = Array.from(candidateMap.values()).sort((a, b) => b._weight - a._weight);

  // Hydrate top 12 candidates AND top 3 lowest-rated picks via TMDB so posters, backdrops & genres are 100% present!
  const hydrateTargets = new Map();
  rankedCandidates.slice(0, 12).forEach(c => hydrateTargets.set(String(c.id), c));
  lowRatedList.slice(0, 3).forEach(l => {
    const existingCand = candidateMap.get(String(l.id));
    hydrateTargets.set(String(l.id), existingCand || l);
  });
  await Promise.all(Array.from(hydrateTargets.values()).map(_hydrateMediaItemMeta));

  // Sync hydrated TMDB metadata back into lowRatedList items
  lowRatedList.forEach(l => {
    const c = candidateMap.get(String(l.id));
    if (c) {
      if (!l.title && c.title) l.title = c.title;
      if (!_isValidPosterPath(l.poster_path) && _isValidPosterPath(c.poster_path)) l.poster_path = c.poster_path;
      if (!_isValidPosterPath(l.backdrop_path) && _isValidPosterPath(c.backdrop_path)) l.backdrop_path = c.backdrop_path;
      if ((!l.genre_ids || !l.genre_ids.length) && Array.isArray(c.genre_ids)) l.genre_ids = c.genre_ids;
      if (!l.release_date && c.release_date) l.release_date = c.release_date;
    }
  });
  const lowestRated = lowRatedList[0] || null;

  // Filter valid poster pool
  const validPool = rankedCandidates.filter(c => _isValidPosterPath(c.poster_path));

  // Check if user saved custom Wrapped 2026 picks in localStorage!
  const savedPicksKey = `kdf_wrapped26_picks_${safeNick}`;
  let chosenTop3 = [];
  try {
    const saved = JSON.parse(localStorage.getItem(savedPicksKey) || '[]');
    if (Array.isArray(saved) && saved.length) {
      chosenTop3 = saved.filter(p => p && _isValidPosterPath(p.poster_path)).slice(0, 3);
    }
  } catch (e) {}

  if (chosenTop3.length < 3) {
    for (const c of validPool) {
      if (chosenTop3.length >= 3) break;
      if (!chosenTop3.some(x => String(x.id) === String(c.id))) chosenTop3.push(c);
    }
  }

  // Hydrate backdrop for #1 hero pick if missing
  if (chosenTop3[0]) await _hydrateMediaItemMeta(chosenTop3[0]);

  // Compute Cinematic DNA (Top 3 Normalized to 100% — includes all watched & rated films, 1★–5★!)
  const genreCounts = {};
  const decadeCounts = {};
  const dnaSample = rankedCandidates.slice(0, 36);
  dnaSample.forEach(item => {
    (item.genre_ids || []).forEach(gid => {
      const name = WRAPPED_TMDB_GENRES_TR[gid];
      if (name) genreCounts[name] = (genreCounts[name] || 0) + 1;
    });
    const yr = parseInt(String(item.release_date || '').slice(0, 4), 10);
    if (yr >= 1950 && yr <= 2030) {
      const dec = Math.floor(yr / 10) * 10;
      const lbl = dec >= 2020 ? "2020'ler" : dec === 2010 ? "2010'lar" : dec === 2000 ? "2000'ler" : dec === 1990 ? "90'lar" : "Klasikler";
      decadeCounts[lbl] = (decadeCounts[lbl] || 0) + 1;
    }
  });

  const rawTop3 = Object.entries(genreCounts).sort((a, b) => b[1] - a[1]).slice(0, 3);
  let topGenres = [];
  if (rawTop3.length) {
    const sumTop3 = rawTop3.reduce((acc, [, c]) => acc + c, 0) || 1;
    let remaining = 100;
    topGenres = rawTop3.map(([name, count], idx) => {
      const pct = idx === rawTop3.length - 1 ? Math.max(1, remaining) : Math.max(1, Math.round((count / sumTop3) * 100));
      remaining -= pct;
      return { name, count, pct };
    });
  } else {
    topGenres = [
      { name: 'Dram', count: 0, pct: 46 },
      { name: 'Gerilim', count: 0, pct: 32 },
      { name: 'Bilim Kurgu', count: 0, pct: 22 }
    ];
  }

  const favDecade = Object.entries(decadeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "2010'lar";
  const stats = userData.stats || {};
  const vip = getVipStatus(userData, targetNick);
  const rankTitle = typeof calculateFinalRank === 'function' ? calculateFinalRank(userData, targetNick) : 'LEJYONER';
  const trophyCount = Object.keys(userData.achievements || {}).length;
  const totalTrophies = (typeof ACHIEVEMENTS_CATALOG !== 'undefined') ? ACHIEVEMENTS_CATALOG.length : 62;
  const karmaNum = Number(userData.karma) || 0;
  const hasActiveKarma = !!userData.infiniteKarma || karmaNum > 0;

  const result = {
    nick: (userData && userData.displayNick) || (typeof getDisplayNick === 'function' ? getDisplayNick(safeNick) : '') || targetNick,
    safeNick,
    pp: userData.pp || '',
    isVip: vip.isVip,
    rankTitle,
    karma: karmaNum,
    infiniteKarma: !!userData.infiniteKarma,
    hasActiveKarma,
    karmaDisplay: formatKarma(userData.karma, userData.infiniteKarma),
    clubRank,
    archiveRank,
    totalMembers,
    displayRank: hasActiveKarma ? clubRank : archiveRank,
    displayTopPercent: hasActiveKarma ? karmaTopPercent : archiveTopPercent,
    archiveTopPercent,
    rankBasisLabel: hasActiveKarma ? 'KULÜP SIRALAMASI' : 'ARŞİV & KUPA DİLİMİ',
    watchedCount,
    moviesCount,
    tvCount,
    watchedEpCount,
    estHours,
    topGenres,
    favDecade,
    featuredTop3: chosenTop3,
    posterPool: validPool,
    lowestRated,
    lowRatedList: lowRatedList.slice(0, 6),
    lowRatedCount: lowRatedList.length,
    totalRatedCount: scoreVals.length,
    reviewCount: Math.max(myReviews.length, Number(stats.reviewCount) || 0),
    avgReviewScore,
    topReview,
    totalSukus: Math.max(totalSukus, Number(stats.reviewLikesReceived) || 0),
    trophyCount,
    totalTrophies,
    maxStreak: vip.streak,
    watchPartyJoined: Number(stats.watchPartyJoined) || 0,
    midnightWatch: Number(stats.midnightWatch) || 0,
    myListsCount,
    serialNo: String(Math.max(1, (hasActiveKarma ? clubRank : archiveRank))).padStart(4, '0')
  };
  result.persona = _wrappedPickPersona(result);
  return result;
}

window.openWrapped2026Modal = async function(nickOverride = null) {
  const user = nickOverride || getCurrentUser();
  if (!user) { showToast('2026 Wrapped görmek için giriş yapmalısın.'); return; }
  _ensureWrappedModalDom();
  openBackdropModal('wrapped-2026-modal');

  const hdrNick = document.getElementById('wrapped-header-nick');
  const stage = document.getElementById('wrapped-slide-stage');
  const shell = document.getElementById('wrapped-story-shell');
  const ed = WRAPPED_EDITIONS[_wrappedEditionKey] || WRAPPED_EDITIONS.kodak;
  if (shell) {
    shell.style.background = ed.shellBg;
    shell.style.color = ed.ink;
  }
  if (hdrNick) hdrNick.textContent = (typeof getDisplayNick === 'function' ? getDisplayNick(user) : String(user)).toUpperCase();
  if (stage) {
    stage.innerHTML = `
      <div class="my-auto text-center space-y-3 py-12">
        <p class="font-mono text-[10px] tracking-[0.4em] opacity-60 uppercase">KADAVRAFLIX · 35MM ARCHIVE</p>
        <p class="font-editorial italic text-4xl">2026 dosyası basılıyor...</p>
        <p class="font-mono text-[10px] opacity-55">Afişler ve sinematik DNA hazırlanıyor</p>
      </div>`;
  }

  try {
    _wrappedStats = await _computeWrapped2026Stats(user);
    if (hdrNick && _wrappedStats && _wrappedStats.nick) {
      hdrNick.textContent = String(_wrappedStats.nick).toUpperCase();
    }
    _wrappedSlideIdx = 0;
    _wrappedPickerOpen = false;
    _wrappedStoryBlob = null;
    if (typeof playSfx === 'function') playSfx('tick', 0.6);
    _renderWrappedSlide();
  } catch (e) {
    console.error('Wrapped error:', e);
    if (stage) stage.innerHTML = '<p class="text-center font-mono text-xs text-red-400 my-auto">Wrapped verisi hazırlanırken sorun oluştu.</p>';
  }
};

window.closeWrapped2026Modal = function() {
  _wrappedPickerOpen = false;
  closeBackdropModal('wrapped-2026-modal');
};

window.wrappedStepSlide = function(delta) {
  if (!_wrappedStats) return;
  _wrappedPickerOpen = false;
  const next = _wrappedSlideIdx + delta;
  if (next < 0) return;
  if (next > 4) { closeWrapped2026Modal(); return; }
  _wrappedSlideIdx = next;
  if (typeof playSfx === 'function') playSfx('tick', 0.4);
  _renderWrappedSlide();
};

window.wrappedSelectEdition = function(edKey) {
  if (!WRAPPED_EDITIONS[edKey]) return;
  _wrappedEditionKey = edKey;
  _wrappedStoryBlob = null;
  if (typeof playSfx === 'function') playSfx('tick', 0.4);
  _renderWrappedSlide();
};

/* --- INTERACTIVE TOP-3 POSTER PICKER (ELIMINATES TEST CLICKS!) --- */

window.wrappedOpenPosterPicker = function(slotIdx) {
  if (!_wrappedStats) return;
  _wrappedPickerOpen = true;
  _wrappedPickerSlot = slotIdx;
  _renderWrappedSlide();
};

window.wrappedClosePosterPicker = function() {
  _wrappedPickerOpen = false;
  _wrappedPickerSlot = -1;
  _renderWrappedSlide();
};

window.wrappedSetSlotMovie = async function(movieObj) {
  if (!_wrappedStats || _wrappedPickerSlot < 0 || !movieObj) return;
  const item = await _hydrateMediaItemMeta({ ...movieObj });
  if (!_isValidPosterPath(item.poster_path)) {
    showToast('Bu yapımın afişi eksik, başka bir film seç.');
    return;
  }
  const arr = [...(_wrappedStats.featuredTop3 || [])];
  // Avoid duplicates by swapping if already in another slot
  const dupIdx = arr.findIndex(x => x && String(x.id) === String(item.id));
  if (dupIdx >= 0 && dupIdx !== _wrappedPickerSlot) {
    const prev = arr[_wrappedPickerSlot];
    arr[_wrappedPickerSlot] = item;
    if (prev) arr[dupIdx] = prev;
  } else {
    arr[_wrappedPickerSlot] = item;
  }
  _wrappedStats.featuredTop3 = arr.filter(Boolean).slice(0, 3);
  try {
    localStorage.setItem(`kdf_wrapped26_picks_${_wrappedStats.safeNick}`, JSON.stringify(_wrappedStats.featuredTop3));
  } catch (e) {}
  _wrappedStoryBlob = null;
  _wrappedPickerOpen = false;
  _wrappedPickerSlot = -1;
  if (typeof playSfx === 'function') playSfx('tick', 0.55);
  showToast(`✓ #${_wrappedStats.featuredTop3.findIndex(x => String(x.id) === String(item.id)) + 1} afiş güncellendi!`, true);
  _renderWrappedSlide();
};

window.wrappedSearchPickerTmdb = async function() {
  const inp = document.getElementById('wrapped-picker-search');
  const box = document.getElementById('wrapped-picker-results');
  const q = (inp?.value || '').trim();
  if (!q || !box) return;
  box.innerHTML = '<p class="font-mono text-[10px] opacity-60 py-2">Aranıyor...</p>';
  try {
    const res = await tmdb('/search/multi', { query: q });
    const items = (res.results || []).filter(i => (i.media_type === 'movie' || i.media_type === 'tv') && _isValidPosterPath(i.poster_path)).slice(0, 9);
    if (!items.length) {
      box.innerHTML = '<p class="font-mono text-[10px] opacity-60 py-2">Afişli sonuç bulunamadı.</p>';
      return;
    }
    box.innerHTML = `<div class="grid grid-cols-3 gap-2">${items.map(m => {
      const payload = escapeAttr(JSON.stringify({
        id: m.id,
        title: m.title || m.name || '',
        poster_path: m.poster_path,
        backdrop_path: m.backdrop_path || '',
        media_type: m.media_type,
        vote_average: m.vote_average || 0
      }));
      return `
        <button type="button" onclick='wrappedSetSlotMovie(${payload})' class="text-left group cursor-pointer">
          <div class="aspect-[2/3] rounded overflow-hidden border border-current/15 group-hover:border-current transition-colors bg-black">
            <img src="${IMG_BASE}w185${m.poster_path}" class="w-full h-full object-cover" />
          </div>
          <p class="font-mono text-[9px] truncate mt-1 opacity-85">${escapeHtml(m.title || m.name || '')}</p>
        </button>`;
    }).join('')}</div>`;
  } catch (e) {
    box.innerHTML = '<p class="font-mono text-[10px] text-red-400">Arama hatası.</p>';
  }
};

function _renderWrappedSlide() {
  const s = _wrappedStats;
  if (!s) return;
  const ed = WRAPPED_EDITIONS[_wrappedEditionKey] || WRAPPED_EDITIONS.kodak;
  const shell = document.getElementById('wrapped-story-shell');
  const stage = document.getElementById('wrapped-slide-stage');
  const counter = document.getElementById('wrapped-slide-counter');
  const prevBtn = document.getElementById('wrapped-prev-btn');
  const nextBtn = document.getElementById('wrapped-next-btn');

  if (shell) {
    shell.style.background = ed.shellBg;
    shell.style.color = ed.ink;
  }
  if (counter) counter.textContent = `0${_wrappedSlideIdx + 1} / 05`;
  if (prevBtn) prevBtn.disabled = _wrappedSlideIdx === 0;
  if (nextBtn) {
    nextBtn.textContent = _wrappedSlideIdx === 4 ? 'KAPAT' : 'İLERİ →';
    nextBtn.style.background = ed.ink;
    nextBtn.style.color = ed.bg;
  }

  document.querySelectorAll('[data-wbar]').forEach(bar => {
    const idx = parseInt(bar.dataset.wbar, 10);
    bar.style.width = idx <= _wrappedSlideIdx ? '100%' : '0%';
    bar.parentElement.style.opacity = idx <= _wrappedSlideIdx ? '0.95' : '0.22';
  });

  if (!stage) return;

  // Inline Poster Swapper Overlay (when user clicks to change one of the 3 featured posters)
  if (_wrappedPickerOpen) {
    const pool = (s.posterPool || []).slice(0, 24);
    const poolIds = new Set(pool.map(x => String(x.id)));
    (s.lowRatedList || []).forEach(lr => {
      if (_isValidPosterPath(lr.poster_path) && !poolIds.has(String(lr.id))) {
        poolIds.add(String(lr.id));
        pool.push(lr);
      }
    });
    stage.innerHTML = `
      <div class="wrapped-slide-anim space-y-3 my-auto">
        <div class="flex items-center justify-between border-b border-current/15 pb-2">
          <div>
            <p class="font-mono text-[9px] tracking-[0.26em] uppercase opacity-60">AFİŞ #${_wrappedPickerSlot + 1} DEĞİŞTİR</p>
            <h3 class="font-editorial italic text-2xl leading-none">İz Bırakan Filmini Seç</h3>
          </div>
          <button type="button" onclick="wrappedClosePosterPicker()" class="px-2.5 py-1 rounded border border-current/25 font-mono text-[10px] cursor-pointer">VAZGEÇ</button>
        </div>
        <div class="flex gap-1.5">
          <input type="text" id="wrapped-picker-search" placeholder="TMDB'de film/dizi ara..." class="flex-1 px-3 py-2 rounded text-xs font-mono bg-black/20 border border-current/20 outline-none" onkeydown="if(event.key==='Enter') wrappedSearchPickerTmdb()" />
          <button type="button" onclick="wrappedSearchPickerTmdb()" class="px-3 py-2 rounded font-mono text-[10px] font-bold cursor-pointer" style="background:${ed.accent};color:#fff;">ARA</button>
        </div>
        <div id="wrapped-picker-results" class="space-y-2 max-h-[420px] overflow-y-auto scrollbar-thin pr-1">
          <p class="font-mono text-[9px] tracking-widest uppercase opacity-60">ARŞİVİNDEN (TÜM PUANLANANLAR & İZLENENLER)</p>
          <div class="grid grid-cols-3 gap-2">
            ${pool.map(m => {
              const payload = escapeAttr(JSON.stringify(m));
              const us = Number(m.userScore || m.score) || 0;
              const badgeColor = us >= 4 ? '#f59e0b' : us >= 3 ? '#d4d4d8' : '#f87171';
              return `
                <button type="button" onclick='wrappedSetSlotMovie(${payload})' class="text-left group cursor-pointer">
                  <div class="relative aspect-[2/3] rounded overflow-hidden border border-current/15 group-hover:border-current transition-colors bg-black">
                    <img src="${IMG_BASE}w185${m.poster_path}" class="w-full h-full object-cover" />
                    ${us > 0 ? `<span class="absolute top-1 left-1 px-1.5 py-0.5 rounded-sm bg-black/80 font-mono text-[8px] font-bold" style="color:${badgeColor};">★${us}</span>` : ''}
                  </div>
                  <p class="font-mono text-[9px] truncate mt-1 opacity-85">${escapeHtml(m.title)}</p>
                </button>`;
            }).join('')}
          </div>
        </div>
      </div>`;
    return;
  }

  const heroStill = s.featuredTop3[0] && _isValidPosterPath(s.featuredTop3[0].backdrop_path)
    ? `${IMG_BASE}w780${s.featuredTop3[0].backdrop_path}` : '';

  // SLIDE 1: EDITORIAL COVER & PERSONA
  if (_wrappedSlideIdx === 0) {
    stage.innerHTML = `
      <div class="wrapped-slide-anim flex-1 flex flex-col justify-between py-2">
        <div class="relative rounded-xl overflow-hidden border border-current/15 h-44 bg-black/40">
          ${heroStill ? `<img src="${heroStill}" class="w-full h-full object-cover opacity-75" />` : ''}
          <div class="absolute inset-0" style="background:linear-gradient(180deg, rgba(0,0,0,0.12) 0%, ${ed.bg} 100%);"></div>
          <div class="absolute top-3 left-3 px-2 py-0.5 font-mono text-[9px] tracking-[0.25em] uppercase" style="background:${ed.accent};color:#fff;">NO. ${s.serialNo} · 35MM</div>
          <div class="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
            <div>
              <p class="font-mono text-[9px] tracking-[0.28em] uppercase opacity-75">YILLIK SİNEFİL DOSYASI</p>
              <h2 class="font-editorial italic text-5xl leading-none">2026</h2>
            </div>
            ${s.isVip ? `<span class="px-2 py-0.5 rounded-sm font-mono text-[9px] tracking-widest border border-current/30 uppercase">KADAVRA VIP</span>` : ''}
          </div>
        </div>

        <div class="flex items-center gap-3.5 py-4 border-y border-current/15 my-3">
          <img src="${escapeAttr(s.pp || getAvatar(s.nick))}" onerror="this.src='${getAvatar(s.nick)}'" class="w-16 h-16 rounded-full object-cover border border-current/25 shrink-0 bg-zinc-900" />
          <div class="min-w-0">
            <p class="font-display text-4xl tracking-wider leading-none truncate">${escapeHtml(s.nick.toUpperCase())}</p>
            <p class="font-mono text-[10px] tracking-[0.22em] uppercase opacity-65 mt-1 truncate">${escapeHtml(s.rankTitle)}</p>
          </div>
        </div>

        <div class="space-y-1.5">
          <div class="flex items-center justify-between font-mono text-[9px] tracking-[0.28em] uppercase opacity-60">
            <span>2026 ARKETİPİ</span>
            <span style="color:${ed.accent};">${s.persona.code}</span>
          </div>
          <h3 class="font-editorial italic text-4xl leading-tight">${escapeHtml(s.persona.name)}</h3>
          <p class="text-xs opacity-75 leading-relaxed">${escapeHtml(s.persona.motto)}</p>
        </div>
      </div>`;
    return;
  }

  // SLIDE 2: SWISS DATA SHEET & NORMALIZED 100% CINEMATIC DNA
  if (_wrappedSlideIdx === 1) {
    stage.innerHTML = `
      <div class="wrapped-slide-anim flex-1 flex flex-col justify-between py-2 gap-4">
        <div class="border-b border-current/15 pb-3">
          <p class="font-mono text-[9px] tracking-[0.3em] uppercase opacity-60">02 · PROJEKSİYON SÜRESİ</p>
          <div class="flex items-baseline gap-3 mt-1">
            <span class="font-display text-7xl leading-none">${s.estHours}</span>
            <span class="font-editorial italic text-3xl opacity-80">saat sinema</span>
          </div>
          <p class="font-mono text-[10px] opacity-70 mt-1">
            ${s.moviesCount} FİLM  ·  ${s.tvCount} DİZİ${s.watchedEpCount > 0 ? ` (${s.watchedEpCount} BÖLÜM)` : ''}  ·  DÖNEM: ${escapeHtml(s.favDecade.toUpperCase())}
          </p>
        </div>

        <div class="space-y-3.5 flex-1 flex flex-col justify-center">
          <div class="flex items-center justify-between font-mono text-[9px] tracking-[0.26em] uppercase opacity-60">
            <span>SİNEMATİK DNA (İLK 3 TÜR DAĞILIMI)</span>
            <span>%100</span>
          </div>
          ${s.topGenres.map((g, idx) => `
            <div class="space-y-1.5">
              <div class="flex items-baseline justify-between gap-2">
                <div class="flex items-baseline gap-2">
                  <span class="font-mono text-[10px] opacity-45">0${idx + 1}</span>
                  <span class="font-editorial text-2xl leading-none">${escapeHtml(g.name)}</span>
                </div>
                <span class="font-mono text-xs font-bold" style="color:${idx === 0 ? ed.accent : ed.ink};">${g.count > 0 ? `${g.count} yapım · ` : ''}%${g.pct}</span>
              </div>
              <div class="h-1.5 w-full overflow-hidden" style="background:${ed.barBg};">
                <div class="h-full transition-all duration-700" style="width:${g.pct}%;background:${idx === 0 ? ed.barFillTop : ed.barFill};"></div>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="pt-3 border-t border-current/15 flex items-center justify-between font-mono text-[10px] opacity-70">
          <span>FAVORİ DÖNEM</span>
          <strong class="tracking-wider uppercase">${escapeHtml(s.favDecade)}</strong>
        </div>
      </div>`;
    return;
  }

  // SLIDE 3: 35MM CONTACT SHEET (FEATURED 3 POSTERS + YILIN HAYAL KIRIKLIĞI + TOP REVIEW)
  if (_wrappedSlideIdx === 2) {
    const slots = [0, 1, 2];
    const lr = s.lowestRated || null;
    const lrSameAsTopRev = !!(lr && s.topReview && String(s.topReview.movieId) === String(lr.id));
    const showTopRevCard = !!(s.topReview && !lrSameAsTopRev);
    const lrStars = lr ? `${'★'.repeat(lr.score)}${'☆'.repeat(5 - lr.score)}` : '';
    const lrQuote = lr && lr.reviewText ? lr.reviewText : (lrSameAsTopRev && s.topReview ? String(s.topReview.text || '').replace(/\|\|/g, '').trim() : '');

    stage.innerHTML = `
      <div class="wrapped-slide-anim flex-1 flex flex-col justify-between py-1 gap-3">
        <div class="flex items-end justify-between border-b border-current/15 pb-2">
          <div>
            <p class="font-mono text-[9px] tracking-[0.3em] uppercase opacity-60">03 · 35MM KONTAKT BASKI</p>
            <h3 class="font-editorial italic text-3xl leading-none mt-0.5">Yılın İz Bırakanları</h3>
          </div>
          <span class="font-mono text-[9px] opacity-60">DEĞİŞTİRMEK İÇİN TIKLA</span>
        </div>

        <div class="grid grid-cols-3 gap-2.5">
          ${slots.map(idx => {
            const m = s.featuredTop3[idx];
            const us = m ? (Number(m.userScore || m.score) || 0) : 0;
            return `
              <button type="button" onclick="wrappedOpenPosterPicker(${idx})" class="text-left group cursor-pointer">
                <div class="relative aspect-[2/3] rounded-md overflow-hidden border border-current/20 group-hover:border-current transition-all bg-black/50">
                  ${m && _isValidPosterPath(m.poster_path)
                    ? `<img src="${IMG_BASE}w342${m.poster_path}" class="w-full h-full object-cover group-hover:scale-105 transition-transform" />`
                    : `<div class="w-full h-full flex flex-col items-center justify-center p-2 text-center opacity-50 font-mono text-[9px]">+ FİLM SEÇ</div>`}
                  <span class="absolute top-1.5 left-1.5 px-1.5 py-0.5 font-mono text-[8px] font-bold bg-black/80 text-white">0${idx + 1}</span>
                  ${us > 0 ? `<span class="absolute top-1.5 right-1.5 px-1.5 py-0.5 font-mono text-[8px] font-bold bg-black/80" style="color:${us <= 2 ? '#f87171' : '#f59e0b'};">★${us}</span>` : ''}
                  <span class="wrapped-touch-swap absolute inset-x-0 bottom-0 py-1 text-center font-mono text-[8px] bg-black/80 text-white opacity-0 group-hover:opacity-100 transition-opacity">DEĞİŞTİR</span>
                </div>
                <p class="font-mono text-[9px] font-bold truncate mt-1.5 uppercase">${m ? escapeHtml(m.title) : 'SEÇİLMEDİ'}</p>
              </button>`;
          }).join('')}
        </div>

        <div class="space-y-2.5">
          ${lr ? `
            <div class="p-3 rounded-lg border border-current/20 flex items-center gap-3" style="background:${ed.surfaceAlpha};">
              ${_isValidPosterPath(lr.poster_path)
                ? `<img src="${IMG_BASE}w92${lr.poster_path}" class="w-11 h-16 rounded object-cover border border-current/20 shrink-0 bg-black/50" />`
                : `<div class="w-11 h-16 rounded border border-current/20 shrink-0 flex items-center justify-center font-mono text-[10px] opacity-55">★${lr.score}</div>`}
              <div class="min-w-0 flex-1 space-y-0.5">
                <div class="flex items-center justify-between gap-2 font-mono text-[8px] tracking-widest uppercase">
                  <span style="color:${ed.accent};font-weight:700;">YILIN HAYAL KIRIKLIĞI${lrSameAsTopRev && s.topReview.votes > 0 ? ` · ${s.topReview.votes} ŞUKU` : ''}</span>
                  <span class="opacity-80 shrink-0">${lrStars} <strong class="ml-0.5">${lr.score}/5</strong></span>
                </div>
                <p class="font-mono text-xs font-bold uppercase truncate">${escapeHtml(lr.title || 'İsimsiz Yapım')}</p>
                ${lrQuote
                  ? `<p class="font-editorial italic text-sm leading-snug opacity-80 line-clamp-2">"${escapeHtml(lrQuote)}"</p>`
                  : `<p class="font-mono text-[9px] opacity-60">${s.lowRatedCount > 1 ? `Bu yıl toplam ${s.lowRatedCount} yapıma 1–2★ verdin.` : 'Bu yıl en düşük puanını alan yapım.'}</p>`}
              </div>
            </div>` : ''}

          ${showTopRevCard ? `
            <div class="p-3 rounded-lg border border-current/15 space-y-1" style="background:${ed.surfaceAlpha};">
              <div class="flex items-center justify-between font-mono text-[9px] tracking-widest uppercase opacity-65">
                <span>EN ÇOK BEĞENİLEN NOTUN</span>
                <span style="color:${ed.accent};">${s.topReview.votes} ŞUKU</span>
              </div>
              <p class="font-editorial italic text-base leading-snug ${lr ? 'line-clamp-2' : 'line-clamp-3'}">"${escapeHtml((s.topReview.text || '').replace(/\|\|/g, ''))}"</p>
              <p class="font-mono text-[9px] opacity-60 uppercase">— ${escapeHtml(s.topReview.movieTitle || '')}</p>
            </div>` : (!lr ? `
            <div class="p-3.5 rounded-lg border border-current/15 text-center font-mono text-[10px] opacity-70" style="background:${ed.surfaceAlpha};">
              Test için açtığın bir film çıktıysa üstüne tıklayıp gerçek 2026 favorilerinle değiştirebilirsin.
            </div>` : '')}
        </div>
      </div>`;
    return;
  }

  // SLIDE 4: CLUB DOSSIER (ZERO AWKWARD 0 KARMA AFTER RESET!)
  if (_wrappedSlideIdx === 3) {
    const statRow = s.hasActiveKarma
      ? [
          { val: s.karmaDisplay, lbl: 'AKTİF KARMA' },
          { val: `${s.trophyCount} / ${s.totalTrophies}`, lbl: 'AÇILAN KUPA' },
          { val: `${s.maxStreak} GÜN`, lbl: 'REKOR SERİ' },
          { val: String(s.reviewCount), lbl: 'YAZILAN NOT' }
        ]
      : [
          { val: s.avgReviewScore > 0 ? `${s.avgReviewScore.toFixed(1)} / 5` : `${s.watchedCount}`, lbl: s.avgReviewScore > 0 ? 'ORT. PUANIN' : 'TOPLAM KAYIT' },
          { val: `${s.trophyCount} / ${s.totalTrophies}`, lbl: 'KALICI KUPA' },
          { val: `${s.maxStreak} GÜN`, lbl: 'REKOR SERİ' },
          { val: String(s.reviewCount), lbl: 'YAZILAN NOT' }
        ];

    stage.innerHTML = `
      <div class="wrapped-slide-anim flex-1 flex flex-col justify-between py-2 gap-4">
        <div class="border-b border-current/15 pb-3">
          <p class="font-mono text-[9px] tracking-[0.3em] uppercase opacity-60">04 · ${s.rankBasisLabel}</p>
          <div class="flex items-baseline justify-between mt-1">
            <span class="font-display text-7xl leading-none" style="color:${ed.accent};">TOP %${s.displayTopPercent}</span>
            <span class="font-mono text-xs opacity-70">#${s.displayRank} / ${s.totalMembers}</span>
          </div>
          <p class="font-mono text-[10px] opacity-65 mt-1">${s.hasActiveKarma ? 'Kulüp sıralamasındaki konumun' : 'Yeni sezon arşivi · Kupa ve izleme istatistiğine göre'}</p>
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          ${statRow.map(k => `
            <div class="p-3.5 rounded-lg border border-current/15" style="background:${ed.surfaceAlpha};">
              <p class="font-display text-3xl leading-none">${escapeHtml(k.val)}</p>
              <p class="font-mono text-[9px] tracking-widest opacity-60 mt-1.5">${k.lbl}</p>
            </div>
          `).join('')}
        </div>

        <div class="p-3 rounded-lg border border-current/15 flex items-center justify-between font-mono text-[10px] opacity-75">
          <span>SEANS ODASI: <strong>${s.watchPartyJoined}</strong></span>
          <span>SEÇKİ: <strong>${s.myListsCount}</strong></span>
          <span>ŞUKU: <strong>${s.totalSukus}</strong></span>
        </div>
      </div>`;
    return;
  }

  // SLIDE 5: PRINT STUDIO — 1080x1920 INSTAGRAM STORY EXPORT (ZERO PUBLIC LINKS!)
  stage.innerHTML = `
    <div class="wrapped-slide-anim flex-1 flex flex-col items-center justify-between gap-2.5 py-0.5">
      <div class="w-full flex items-center justify-between gap-1.5">
        <div class="flex items-center gap-1">
          ${Object.entries(WRAPPED_EDITIONS).map(([k, item]) => `
            <button type="button" onclick="wrappedSelectEdition('${k}')" class="px-2 py-1 rounded font-mono text-[9px] tracking-wider border transition-colors cursor-pointer ${
              _wrappedEditionKey === k ? 'font-bold border-current' : 'border-current/20 opacity-60 hover:opacity-100'
            }" style="${_wrappedEditionKey === k ? `background:${ed.ink};color:${ed.bg};` : ''}">${item.name}</button>
          `).join('')}
        </div>
        <button type="button" onclick="wrappedOpenPosterPicker(0)" class="px-2 py-1 rounded border border-current/25 hover:border-current font-mono text-[9px] cursor-pointer" title="Afişleri değiştir">AFİŞ SEÇ</button>
      </div>

      <div id="wrapped-story-canvas-wrap" class="relative rounded-lg overflow-hidden border border-current/25 shadow-[0_18px_52px_rgba(0,0,0,0.65)] bg-black shrink-0" style="width:236px;height:420px;">
        <canvas id="wrapped-story-canvas" width="1080" height="1920" class="w-full h-full block"></canvas>
      </div>

      <div class="w-full space-y-1.5">
        <button type="button" onclick="wrappedShareInstagramStory()" class="w-full py-2.5 rounded font-mono text-xs font-bold tracking-widest uppercase cursor-pointer transition-opacity hover:opacity-90" style="background:${ed.accent};color:#ffffff;">INSTAGRAM STORY'DE PAYLAŞ</button>
        <div class="grid grid-cols-2 gap-1.5">
          <button type="button" onclick="wrappedDownloadStoryPng()" class="py-2 rounded border border-current/25 hover:border-current font-mono text-[10px] font-bold tracking-wider uppercase cursor-pointer">PNG İNDİR (1080×1920)</button>
          <button type="button" onclick="wrappedCopyTextSummary()" class="py-2 rounded border border-current/25 hover:border-current font-mono text-[10px] tracking-wider uppercase cursor-pointer">METNİ KOPYALA</button>
        </div>
      </div>
    </div>`;

  _renderWrappedStoryCanvas(s, _wrappedEditionKey);
}

/* ==========================================================================
   RESILIENT CORS IMAGE LOADER & PROCEDURAL KODAK 35MM FILM GRAIN
   ========================================================================== */

function _loadImageCors(url, timeoutMs = 6000) {
  return new Promise(resolve => {
    if (!url) { resolve(null); return; }
    let done = false;
    const finish = (v) => { if (!done) { done = true; resolve(v); } };
    const timer = setTimeout(() => finish(null), timeoutMs);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      clearTimeout(timer);
      finish(img.naturalWidth > 10 ? img : null);
    };
    img.onerror = () => { clearTimeout(timer); finish(null); };
    img.src = url;
  });
}

async function _loadTmdbPosterResilient(posterPath) {
  if (!_isValidPosterPath(posterPath)) return null;
  let img = await _loadImageCors(`${IMG_BASE}w500${posterPath}`, 5500);
  if (!img) img = await _loadImageCors(`${IMG_BASE}w342${posterPath}`, 4500);
  return img;
}

function _getFilmGrainCanvas() {
  if (_wrappedGrainPatternCanvas) return _wrappedGrainPatternCanvas;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  const imgData = g.createImageData(256, 256);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.floor(Math.random() * 255);
    d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 255;
  }
  g.putImageData(imgData, 0, 0);
  _wrappedGrainPatternCanvas = c;
  return c;
}

function _drawCoverImage(ctx, img, x, y, w, h) {
  const ir = img.naturalWidth / img.naturalHeight;
  const br = w / h;
  let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
  if (ir > br) {
    sw = img.naturalHeight * br;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / br;
    sy = (img.naturalHeight - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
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

async function _renderWrappedStoryCanvas(s, editionKey) {
  const canvas = document.getElementById('wrapped-story-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = 1080, H = 1920;
  const ed = WRAPPED_EDITIONS[editionKey] || WRAPPED_EDITIONS.kodak;

  // Ensure web fonts loaded before painting print typography
  if (document.fonts && document.fonts.ready) {
    try { await document.fonts.ready; } catch (e) {}
  }

  // 1. Matte Archival Base Stock
  ctx.fillStyle = ed.bg;
  ctx.fillRect(0, 0, W, H);

  // 2. Real High-Res TMDB Backdrop Photographic Hero Bleed (Top 560px)
  const heroCandidate = s.featuredTop3[0] || s.posterPool[0];
  let backdropImg = null;
  if (heroCandidate && _isValidPosterPath(heroCandidate.backdrop_path)) {
    backdropImg = await _loadImageCors(`${IMG_BASE}w1280${heroCandidate.backdrop_path}`, 5500);
  }
  if (!backdropImg && heroCandidate && _isValidPosterPath(heroCandidate.poster_path)) {
    backdropImg = await _loadTmdbPosterResilient(heroCandidate.poster_path);
  }

  if (backdropImg) {
    ctx.save();
    ctx.globalAlpha = ed.isLight ? 0.22 : 0.42;
    _drawCoverImage(ctx, backdropImg, 0, 0, W, 620);
    ctx.restore();
    const fade = ctx.createLinearGradient(0, 0, 0, 630);
    fade.addColorStop(0, ed.isLight ? 'rgba(239,233,221,0.35)' : 'rgba(10,10,12,0.38)');
    fade.addColorStop(0.55, ed.isLight ? 'rgba(239,233,221,0.72)' : 'rgba(10,10,12,0.72)');
    fade.addColorStop(1, ed.bg);
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, W, 635);
  }

  // 3. Subtle Left/Right 35mm Kodak Edge Code Rail
  ctx.save();
  ctx.fillStyle = ed.muted;
  ctx.globalAlpha = 0.42;
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.translate(34, 960);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.fillText('KODAK 5219  500T   ·   KADAVRAFLIX PRIVATE SCREENING   ·   FRAME 26A', 0, 0);
  ctx.restore();

  ctx.save();
  ctx.fillStyle = ed.muted;
  ctx.globalAlpha = 0.42;
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.translate(W - 34, 960);
  ctx.rotate(Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.fillText(`ARCHIVE EDITION 2026   ·   DOSSIER NO. ${s.serialNo}   ·   35MM PRINT`, 0, 0);
  ctx.restore();

  // Architectural Outer Hairline Border
  const M = 78;
  ctx.strokeStyle = ed.rule;
  ctx.lineWidth = 2;
  ctx.strokeRect(M, 72, W - M * 2, H - 144);

  // 4. Masthead Editorial Header
  ctx.textAlign = 'left';
  ctx.fillStyle = ed.accent;
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText('KADAVRAFLIX  /  ÖZEL ARŞİV', M + 36, 134);

  ctx.textAlign = 'right';
  ctx.fillStyle = ed.muted;
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText(`NO. ${s.serialNo} · 2026`, W - M - 36, 134);

  ctx.beginPath();
  ctx.moveTo(M, 162);
  ctx.lineTo(W - M, 162);
  ctx.strokeStyle = ed.rule;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Giant Editorial Title
  ctx.textAlign = 'left';
  ctx.fillStyle = ed.ink;
  ctx.font = 'italic 116px "Instrument Serif", "Playfair Display", Georgia, serif';
  ctx.fillText('2026', M + 36, 286);

  ctx.fillStyle = ed.ink;
  ctx.font = '700 84px "Bebas Neue", Impact, sans-serif';
  ctx.fillText('SİNEMA RAPORU', M + 258, 282);

  // 5. Member Dossier Row (Avatar + Nick + Persona)
  const rowY = 330;
  ctx.beginPath();
  ctx.moveTo(M, rowY);
  ctx.lineTo(W - M, rowY);
  ctx.strokeStyle = ed.rule;
  ctx.stroke();

  const avImg = await _loadImageCors(s.pp, 3500);
  const avX = M + 88, avY = rowY + 96, avR = 54;
  ctx.save();
  ctx.beginPath();
  ctx.arc(avX, avY, avR, 0, Math.PI * 2);
  ctx.clip();
  if (avImg) {
    _drawCoverImage(ctx, avImg, avX - avR, avY - avR, avR * 2, avR * 2);
  } else {
    ctx.fillStyle = ed.surface;
    ctx.fillRect(avX - avR, avY - avR, avR * 2, avR * 2);
    ctx.fillStyle = ed.ink;
    ctx.font = '700 54px "Bebas Neue", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(s.nick || 'K').charAt(0).toUpperCase(), avX, avY + 4);
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(avX, avY, avR + 3, 0, Math.PI * 2);
  ctx.strokeStyle = ed.accent;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = ed.ink;
  ctx.font = '700 58px "Bebas Neue", Impact, sans-serif';
  ctx.fillText(String(s.nick || '').toUpperCase().slice(0, 18), M + 168, rowY + 86);

  ctx.fillStyle = ed.muted;
  ctx.font = '600 22px "JetBrains Mono", monospace';
  const subRank = `${String(s.rankTitle || 'ÜYE').toUpperCase()}${s.isVip ? '  ·  KADAVRA VIP' : ''}`;
  ctx.fillText(subRank.slice(0, 38), M + 168, rowY + 124);

  // Persona Strip
  ctx.fillStyle = ed.accent;
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText(`ARKETİP  //  ${s.persona.code}`, M + 168, rowY + 162);

  // 6. Swiss 3-Column Metrics Grid (Zero awkward 0 Karma!)
  const gridY = 530;
  const gridH = 190;
  const colW = (W - M * 2) / 3;
  ctx.strokeStyle = ed.rule;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(M, gridY); ctx.lineTo(W - M, gridY);
  ctx.moveTo(M, gridY + gridH); ctx.lineTo(W - M, gridY + gridH);
  ctx.moveTo(M + colW, gridY); ctx.lineTo(M + colW, gridY + gridH);
  ctx.moveTo(M + colW * 2, gridY); ctx.lineTo(M + colW * 2, gridY + gridH);
  ctx.stroke();

  const thirdMetric = s.hasActiveKarma
    ? { val: `TOP %${s.displayTopPercent}`, lbl: `SIRALAMA #${s.displayRank}`, col: ed.accent }
    : { val: `${s.trophyCount}/${s.totalTrophies}`, lbl: 'KALICI KUPA', col: ed.accent };

  const metrics = [
    { val: String(s.estHours), lbl: 'SAAT SİNEMA', col: ed.ink },
    { val: String(s.watchedCount), lbl: 'İZLENEN YAPIM', col: ed.ink },
    thirdMetric
  ];
  metrics.forEach((m, i) => {
    const cx = M + colW * i + colW / 2;
    ctx.textAlign = 'center';
    ctx.fillStyle = m.col;
    ctx.font = '700 84px "Bebas Neue", Impact, sans-serif';
    ctx.fillText(m.val, cx, gridY + 114);
    ctx.fillStyle = ed.muted;
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText(m.lbl, cx, gridY + 156);
  });

  // 7. Normalized 100% Cinematic DNA Bars
  const dnaY = 768;
  ctx.textAlign = 'left';
  ctx.fillStyle = ed.muted;
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText('SİNEMATİK DNA  ·  İLK 3 TÜR DAĞILIMI', M + 36, dnaY);
  ctx.textAlign = 'right';
  ctx.fillText(`DÖNEM: ${s.favDecade.toUpperCase()}`, W - M - 36, dnaY);

  const innerW = W - (M + 36) * 2;
  s.topGenres.slice(0, 3).forEach((g, idx) => {
    const y = dnaY + 58 + idx * 82;
    ctx.textAlign = 'left';
    ctx.fillStyle = ed.muted;
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText(`0${idx + 1}`, M + 36, y);

    ctx.fillStyle = ed.ink;
    ctx.font = '400 38px "Instrument Serif", "Playfair Display", Georgia, serif';
    ctx.fillText(g.name, M + 84, y + 2);

    ctx.textAlign = 'right';
    ctx.fillStyle = idx === 0 ? ed.accent : ed.ink;
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.fillText(`%${g.pct}`, W - M - 36, y);

    ctx.fillStyle = ed.barBg;
    ctx.fillRect(M + 36, y + 18, innerW, 10);
    ctx.fillStyle = idx === 0 ? ed.barFillTop : ed.barFill;
    ctx.fillRect(M + 36, y + 18, Math.max(24, (innerW * g.pct) / 100), 10);
  });

  // 8. 35mm Contact Sheet — Guaranteed 3 Loaded Real Posters (Auto-Skip Broken Ones!)
  const posSectionY = 1098;
  ctx.beginPath();
  ctx.moveTo(M, posSectionY - 28);
  ctx.lineTo(W - M, posSectionY - 28);
  ctx.strokeStyle = ed.rule;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = ed.muted;
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText('2026 İZ BIRAKANLAR  ·  SEÇİLİ KARELER', M + 36, posSectionY + 12);

  // Build ordered unique poster candidates and guarantee 3 loaded images!
  const orderedCandidates = [];
  const seenIds = new Set();
  [...(s.featuredTop3 || []), ...(s.posterPool || [])].forEach(c => {
    if (c && _isValidPosterPath(c.poster_path) && !seenIds.has(String(c.id))) {
      seenIds.add(String(c.id));
      orderedCandidates.push(c);
    }
  });

  const resolvedThree = [];
  for (const cand of orderedCandidates) {
    if (resolvedThree.length >= 3) break;
    const loaded = await _loadTmdbPosterResilient(cand.poster_path);
    if (loaded) resolvedThree.push({ meta: cand, img: loaded });
  }

  const gap = 24;
  const posterW = Math.floor((innerW - gap * 2) / 3);
  const posterH = Math.round(posterW * 1.48);
  const posterY = posSectionY + 42;

  for (let i = 0; i < 3; i++) {
    const px = M + 36 + i * (posterW + gap);
    const entry = resolvedThree[i];

    ctx.save();
    _canvasRoundRect(ctx, px, posterY, posterW, posterH, 8);
    ctx.clip();
    if (entry && entry.img) {
      _drawCoverImage(ctx, entry.img, px, posterY, posterW, posterH);
    } else {
      ctx.fillStyle = ed.surface;
      ctx.fillRect(px, posterY, posterW, posterH);
      ctx.fillStyle = ed.muted;
      ctx.font = 'italic 36px "Instrument Serif", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(`0${i + 1}`, px + posterW / 2, posterY + posterH / 2);
    }
    ctx.restore();

    ctx.strokeStyle = ed.rule;
    ctx.lineWidth = 2;
    _canvasRoundRect(ctx, px, posterY, posterW, posterH, 8);
    ctx.stroke();

    // Film Frame Number + Movie Title underneath (clean print caption!)
    const caption = entry ? String(entry.meta.title || '').toUpperCase().slice(0, 19) : `SEANS 0${i + 1}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = ed.accent;
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.fillText(`0${i + 1}`, px, posterY + posterH + 34);
    ctx.fillStyle = ed.ink;
    ctx.font = '600 19px "Outfit", sans-serif';
    ctx.fillText(caption, px + 34, posterY + posterH + 34);
  }

  // 8.5. Optional "Yılın Hayal Kırıklığı" Archival Strip (cleanly fits 1590..1634 between captions & footer rule)
  if (s.lowestRated && s.lowestRated.title) {
    const stripX = M + 36;
    const stripY = 1590;
    const stripH = 44;
    ctx.save();
    _canvasRoundRect(ctx, stripX, stripY, innerW, stripH, 6);
    ctx.fillStyle = ed.surfaceAlpha;
    ctx.fill();
    ctx.strokeStyle = ed.rule;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const lrLabel = 'HAYAL KIRIKLIĞI  ·  ';
    ctx.textAlign = 'left';
    ctx.fillStyle = ed.accent;
    ctx.font = '700 16px "JetBrains Mono", monospace';
    ctx.fillText(lrLabel, stripX + 18, stripY + 28);
    const labelW = ctx.measureText(lrLabel).width;

    const lrTitle = String(s.lowestRated.title || '').toUpperCase().slice(0, 26);
    ctx.fillStyle = ed.ink;
    ctx.font = '600 18px "Outfit", sans-serif';
    ctx.fillText(lrTitle, stripX + 18 + labelW, stripY + 28);

    const sc = Math.max(1, Math.min(2, Number(s.lowestRated.score) || 1));
    const starTxt = `${'★'.repeat(sc)}${'☆'.repeat(5 - sc)}  ${sc}/5`;
    ctx.textAlign = 'right';
    ctx.fillStyle = ed.accent;
    ctx.font = '700 17px "JetBrains Mono", monospace';
    ctx.fillText(starTxt, stripX + innerW - 18, stripY + 28);
    ctx.restore();
  }

  // 9. Editorial Motto / Persona Quote + Closed-Club Footer (ZERO URL!)
  const footY = 1648;
  ctx.beginPath();
  ctx.moveTo(M, footY);
  ctx.lineTo(W - M, footY);
  ctx.strokeStyle = ed.rule;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = ed.ink;
  ctx.font = 'italic 44px "Instrument Serif", "Playfair Display", Georgia, serif';
  ctx.fillText(`"${s.persona.name}"`, W / 2, footY + 66);

  const footSpecs = s.hasActiveKarma
    ? `${s.karmaDisplay} KARMA  ·  ${s.maxStreak} GÜN SERİ  ·  ${s.trophyCount}/${s.totalTrophies} KUPA`
    : `${s.reviewCount} İNCELEME  ·  ${s.maxStreak} GÜN SERİ  ·  ${s.trophyCount}/${s.totalTrophies} KUPA`;

  ctx.fillStyle = ed.muted;
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText(footSpecs, W / 2, footY + 116);

  ctx.fillStyle = ed.accent;
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText('KADAVRAFLIX  ·  KAPALI SİNEMA KULÜBÜ  ·  2026', W / 2, footY + 162);

  // 10. Authentic 35mm Kodak Film Grain Pass across full 1080x1920 print
  ctx.save();
  ctx.globalAlpha = ed.grainAlpha;
  const pattern = ctx.createPattern(_getFilmGrainCanvas(), 'repeat');
  if (pattern) {
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();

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
      canvas.toBlob(b => { _wrappedStoryBlob = b; resolve(b); }, 'image/png', 1.0);
    } catch (e) {
      resolve(null);
    }
  });
}

window.wrappedDownloadStoryPng = async function() {
  const blob = await _getWrappedPngBlob();
  if (!blob) { showToast('Baskı hazırlanıyor, 1 saniye sonra tekrar dene.'); return; }
  const nick = _wrappedStats ? toSafeNick(_wrappedStats.nick) : 'kadavra';
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kadavraflix-2026-${nick}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  if (typeof playSfx === 'function') playSfx('win', 0.6);
  showToast('1080×1920 Story baskısı indirildi.', true);
};

window.wrappedShareInstagramStory = async function() {
  const blob = await _getWrappedPngBlob();
  if (!blob) { showToast('Baskı hazırlanıyor, 1 saniye sonra tekrar dene.'); return; }
  const nick = _wrappedStats ? toSafeNick(_wrappedStats.nick) : 'kadavra';
  const file = new File([blob], `kadavraflix-2026-${nick}.png`, { type: 'image/png' });

  if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
    try {
      await navigator.share({
        files: [file],
        title: 'Kadavraflix 2026',
        text: `Kadavraflix · 2026 Sinema Raporu (${_wrappedStats.persona.name})`
      });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }

  await wrappedDownloadStoryPng();
  showToast('Masaüstündesin: 1080×1920 Story PNG indirildi — Instagram Hikayeler\'e atabilirsin.', true);
};

window.wrappedCopyTextSummary = function() {
  const s = _wrappedStats;
  if (!s) return;
  const topTitles = (s.featuredTop3 || []).map(m => m.title).filter(Boolean).join(', ');
  const lines = [
    `KADAVRAFLIX · 2026 SİNEMA RAPORU — ${s.nick.toUpperCase()}`,
    `Arketip: ${s.persona.name}`,
    `${s.watchedCount} Yapım · ${s.estHours} Saat | DNA: ${s.topGenres.map(g => `${g.name} %${g.pct}`).join(' / ')}`,
    topTitles ? `İz Bırakanlar: ${topTitles}` : '',
    s.lowestRated && s.lowestRated.title ? `Hayal Kırıklığı: ${s.lowestRated.title} (${s.lowestRated.score}★)` : '',
    `Kulüp Dilimi: TOP %${s.displayTopPercent} · ${s.trophyCount}/${s.totalTrophies} Kupa · ${s.maxStreak} Gün Seri`
  ].filter(Boolean).join('\n');

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(lines).then(() => showToast('2026 özet metni kopyalandı.', true));
  } else {
    showToast('Kopyalama desteklenmiyor.');
  }
};
