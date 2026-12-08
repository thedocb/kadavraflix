/* ==========================================================================
   🎬 KADAVRAFLIX CLUB EXPANSION ENGINE (v4.0)
   1. Günlük "Kareden Film Bil" (Cine-Quiz)
   2. "Ne İzlesek?" Film Ruleti (Sinematik Slot)
   3. Haftalık 8'li Film Turnuvası (Kadavra Arena Bracket + Şampiyon Tahmini)
   4. İnceleme Altı Yorumlar & Hızlı Tepkiler (🔥 / 🤡 + ||spoiler||)
   5. Kulüp İçi Karma Bahşişi & Kara Borsa Kozmetik Hediye Etme
   6. Letterboxd Tarzı Kişisel Film Seçkileri (Oluştur, Şukula, Kaydet)
   ========================================================================== */

function _featTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function _featSeededRand(seedStr) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return function() {
    h += 0x6D2B79F5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function _featOpenMovie(id, type = 'movie') {
  if (typeof openModal === 'function' && typeof tmdb === 'function') {
    tmdb(`/${type}/${id}`).then(item => {
      if (item && item.id) openModal(item, type);
    }).catch(() => {});
    return;
  }
  window.location.href = `index.html?open=${encodeURIComponent(type)}:${encodeURIComponent(id)}`;
}

/* ==========================================================================
   0. 🎭 BİRLEŞİK KULÜP ETKİNLİK MERKEZİ (SADE, TEMİZ TEK MERKEZ)
   ========================================================================== */

window.openClubHubModal = function() {
  if (!document.getElementById('club-hub-modal')) {
    const el = document.createElement('div');
    el.id = 'club-hub-modal';
    el.className = 'kf-modal-backdrop z-[5400] hidden';
    el.onclick = (e) => { if (e.target === el) closeBackdropModal('club-hub-modal'); };
    el.innerHTML = `
      <div class="kf-modal-panel w-full max-w-3xl mx-4 p-6 md:p-7 border-white/15">
        <button onclick="closeBackdropModal('club-hub-modal')" class="kf-icon-btn absolute top-4 right-4 !w-9 !h-9">✕</button>
        <div class="border-b border-white/10 pb-4 mb-5 pr-10">
          <p class="font-mono text-[10px] tracking-[0.34em] text-fuchsia-300 uppercase mb-1">KADAVRAFLIX · OYUNLAR, SEÇKİLER & ETKİNLİKLER</p>
          <h2 class="font-editorial italic text-4xl text-white leading-none">Etkinlik Merkezi</h2>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <button type="button" onclick="closeBackdropModal('club-hub-modal'); openCineQuizModal()" class="kf-surface p-4 text-left hover:border-sky-400/60 transition-all group cursor-pointer">
            <div class="text-2xl mb-2">🧩</div>
            <h3 class="font-display text-xl text-white tracking-wider leading-none group-hover:text-sky-300">KAREDEN FİLM BİL</h3>
            <p class="text-[11px] text-zinc-400 mt-1.5 leading-snug">Günlük 5 karelik sinema bilgi yarışması (+3.500 ⚡).</p>
          </button>
          <button type="button" onclick="closeBackdropModal('club-hub-modal'); openFilmRouletteModal()" class="kf-surface p-4 text-left hover:border-rose-400/60 transition-all group cursor-pointer">
            <div class="text-2xl mb-2">🎲</div>
            <h3 class="font-display text-xl text-white tracking-wider leading-none group-hover:text-rose-300">NE İZLESEK RULETİ</h3>
            <p class="text-[11px] text-zinc-400 mt-1.5 leading-snug">Tür & dönem seç, çarkı çevir, direkt seans aç.</p>
          </button>
          <button type="button" onclick="closeBackdropModal('club-hub-modal'); openArenaModal()" class="kf-surface p-4 text-left hover:border-amber-400/60 transition-all group cursor-pointer">
            <div class="text-2xl mb-2">⚔️</div>
            <h3 class="font-display text-xl text-white tracking-wider leading-none group-hover:text-amber-300">KADAVRA ARENA</h3>
            <p class="text-[11px] text-zinc-400 mt-1.5 leading-snug">8'li haftalık film turnuvası ve +5.000 ⚡ şampiyon tahmini.</p>
          </button>
          <button type="button" onclick="closeBackdropModal('club-hub-modal'); openCuratedListsModal()" class="kf-surface p-4 text-left hover:border-purple-400/60 transition-all group cursor-pointer">
            <div class="text-2xl mb-2">📼</div>
            <h3 class="font-display text-xl text-white tracking-wider leading-none group-hover:text-purple-300">KULÜP SEÇKİLERİ</h3>
            <p class="text-[11px] text-zinc-400 mt-1.5 leading-snug">Letterboxd tarzı özel film listeleri kur ve keşfet.</p>
          </button>
          <button type="button" onclick="closeBackdropModal('club-hub-modal'); openMojaveCasino()" class="kf-surface p-4 text-left hover:border-amber-500/60 transition-all group cursor-pointer">
            <div class="text-2xl mb-2">🎰</div>
            <h3 class="font-display text-xl text-white tracking-wider leading-none group-hover:text-amber-300">MOJAVE LUCKY 38</h3>
            <p class="text-[11px] text-zinc-400 mt-1.5 leading-snug">Çark, zar, Rus ruleti ve PvP yazı tura düellosu.</p>
          </button>
          <button type="button" onclick="closeBackdropModal('club-hub-modal'); openKasaModal()" class="kf-surface p-4 text-left hover:border-emerald-400/60 transition-all group cursor-pointer">
            <div class="text-2xl mb-2">🧰</div>
            <h3 class="font-display text-xl text-white tracking-wider leading-none group-hover:text-emerald-300">YERALTI ZULASI</h3>
            <p class="text-[11px] text-zinc-400 mt-1.5 leading-snug">12 saatlik gizli sandık açılışı ve sürpriz ödüller.</p>
          </button>
        </div>
        <div class="mt-4 pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap gap-2">
            <button type="button" onclick="closeBackdropModal('club-hub-modal'); openVetoDrawModal()" class="kf-btn kf-btn-ghost px-3.5 py-1.5 text-xs text-rose-300">🎯 Ortak Çekiliş</button>
            <button type="button" onclick="closeBackdropModal('club-hub-modal'); openSagaCollectionsModal()" class="kf-btn kf-btn-ghost px-3.5 py-1.5 text-xs text-amber-300">📚 Seri Koleksiyonları</button>
            <button type="button" onclick="closeBackdropModal('club-hub-modal'); openGraveyardModal()" class="kf-btn kf-btn-ghost px-3.5 py-1.5 text-xs text-zinc-200">🪦 Mezarlık</button>
            <button type="button" onclick="closeBackdropModal('club-hub-modal'); openVipModal()" class="kf-btn kf-btn-ghost px-3.5 py-1.5 text-xs text-fuchsia-300">💎 Kadavra VIP</button>
            <button type="button" onclick="closeBackdropModal('club-hub-modal'); openGiftCosmeticModal()" class="kf-btn kf-btn-ghost px-3.5 py-1.5 text-xs text-rose-300">🎁 Kozmetik Hediye Et</button>
          </div>
          <button type="button" onclick="closeBackdropModal('club-hub-modal'); openLeaderboard()" class="kf-btn kf-btn-ghost px-3.5 py-1.5 text-xs text-amber-300">🏆 Baronlar Top 10</button>
        </div>
      </div>
    `;
    document.body.appendChild(el);
  }
  openBackdropModal('club-hub-modal');
};

/* ==========================================================================
   1. 🧩 GÜNLÜK "KAREDEN FİLM BİL" (SİNEMA BİLGİ YARIŞMASI — CİNE-QUİZ)
   ========================================================================== */

let _quizQuestions = [];
let _quizIndex = 0;
let _quizScore = 0;
let _quizAnswered = false;
let _quizHintUsed = false;
let _quizPracticeMode = false;
let _quizEarnedToday = 0;

function _ensureCineQuizModal() {
  if (document.getElementById('cine-quiz-modal')) return;
  const el = document.createElement('div');
  el.id = 'cine-quiz-modal';
  el.className = 'kf-modal-backdrop z-[5450] hidden';
  el.onclick = (e) => { if (e.target === el) closeCineQuizModal(); };
  el.innerHTML = `
    <div class="kf-modal-panel w-full max-w-2xl mx-4 p-5 sm:p-7 max-h-[92dvh] flex flex-col border-sky-500/40">
      <button onclick="closeCineQuizModal()" class="kf-icon-btn absolute top-4 right-4 !w-9 !h-9">✕</button>
      <div class="border-b border-white/10 pb-4 mb-4 pr-10 shrink-0">
        <p class="font-mono text-[10px] tracking-[0.34em] text-sky-400 uppercase mb-1">GÜNLÜK SİNEMA BİLGİ YARIŞMASI · +3.500 ⚡</p>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="font-editorial italic text-4xl text-white leading-none">Kareden Film Bil</h2>
          <span id="quiz-progress-badge" class="font-mono text-xs px-3 py-1 rounded-full bg-sky-950/60 border border-sky-400/40 text-sky-200">HAZIRLANIYOR</span>
        </div>
      </div>
      <div id="cine-quiz-body" class="flex-1 min-h-0 overflow-y-auto scrollbar-thin pr-1 space-y-4"></div>
    </div>
  `;
  document.body.appendChild(el);
}

async function _buildQuizQuestions(seedKey) {
  const rng = _featSeededRand(seedKey);
  const pages = [1, 2, 3, 4];
  const results = await Promise.all(pages.map(p => tmdb('/movie/top_rated', { page: p }).catch(() => ({ results: [] }))));
  const pool = [];
  const seen = new Set();
  results.forEach(r => {
    (r.results || []).forEach(m => {
      if (m && m.id && m.backdrop_path && m.title && !seen.has(m.id)) {
        seen.add(m.id);
        pool.push(m);
      }
    });
  });

  // Deterministic Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const questions = [];
  for (let q = 0; q < 5 && (q * 4 + 3) < pool.length; q++) {
    const target = pool[q * 4];
    const distractors = [pool[q * 4 + 1], pool[q * 4 + 2], pool[q * 4 + 3]];
    const options = [target, ...distractors];
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    questions.push({ target, options });
  }
  return questions;
}

window.openCineQuizModal = async function(practice = false) {
  const user = getCurrentUser();
  if (!user) { showToast('Yarışmaya girmek için giriş yapmalısın.'); return; }
  _ensureCineQuizModal();
  openBackdropModal('cine-quiz-modal');

  const body = document.getElementById('cine-quiz-body');
  const badge = document.getElementById('quiz-progress-badge');
  if (body) body.innerHTML = '<p class="text-center font-mono text-xs text-zinc-400 py-10">Günün 35mm kareleri projeksiyona yükleniyor...</p>';

  const today = _featTodayKey();
  const safeNick = toSafeNick(user);
  _quizPracticeMode = !!practice;

  if (!_quizPracticeMode) {
    const doneSnap = await database.ref(`kullanicilar/${safeNick}/dailyQuiz/${today}`).once('value');
    if (doneSnap.exists()) {
      const prev = doneSnap.val() || {};
      if (badge) badge.textContent = `GÜNÜN SKORU: ${prev.score || 0} / 5`;
      _renderQuizSummary(prev.score || 0, prev.karmaEarned || 0, true);
      return;
    }
  }

  const seed = _quizPracticeMode ? `practice_${Date.now()}_${Math.random()}` : `kdf_daily_${today}`;
  _quizQuestions = await _buildQuizQuestions(seed);
  _quizIndex = 0;
  _quizScore = 0;
  _quizEarnedToday = 0;
  _quizAnswered = false;
  _quizHintUsed = false;

  if (!_quizQuestions.length) {
    if (body) body.innerHTML = '<p class="text-center font-mono text-xs text-red-400 py-8">TMDB kareleri alınamadı. Lütfen tekrar dene.</p>';
    return;
  }
  _renderCurrentQuizQuestion();
};

window.closeCineQuizModal = function() { closeBackdropModal('cine-quiz-modal'); };

function _renderCurrentQuizQuestion() {
  const q = _quizQuestions[_quizIndex];
  const body = document.getElementById('cine-quiz-body');
  const badge = document.getElementById('quiz-progress-badge');
  if (!q || !body) return;

  _quizAnswered = false;
  _quizHintUsed = false;
  if (badge) badge.textContent = `${_quizPracticeMode ? 'ANTRENMAN · ' : ''}SORU ${_quizIndex + 1} / ${_quizQuestions.length} · SKOR: ${_quizScore}`;

  const yr = (q.target.release_date || '').slice(0, 4) || '—';
  const gNames = (q.target.genre_ids || []).map(id => (typeof WRAPPED_TMDB_GENRES_TR !== 'undefined' && WRAPPED_TMDB_GENRES_TR[id]) || '').filter(Boolean).slice(0, 2).join(' · ') || 'Kült Sinema';

  body.innerHTML = `
    <div class="relative rounded-xl overflow-hidden border border-sky-400/35 bg-black aspect-video">
      <img id="quiz-still-img" src="${IMG_BASE}w780${q.target.backdrop_path}" class="w-full h-full object-cover transition-all duration-500" style="filter:blur(7px) contrast(1.06);" />
      <div class="absolute top-3 left-3 flex items-center gap-2">
        <span class="px-2.5 py-1 rounded bg-black/75 border border-white/15 font-mono text-[10px] text-sky-300 font-bold">BU KARE HANGİ FİLMDEN?</span>
      </div>
      <div id="quiz-hint-pill" class="hidden absolute bottom-3 left-3 px-3 py-1 rounded bg-black/80 border border-amber-400/50 font-mono text-[11px] text-amber-200">
        💡 YIL: <strong>${escapeHtml(yr)}</strong> · TÜR: <strong>${escapeHtml(gNames)}</strong>
      </div>
    </div>

    <div class="flex items-center justify-between gap-2">
      <button type="button" id="quiz-hint-btn" onclick="quizRevealHint()" class="kf-btn kf-btn-ghost px-3 py-1.5 text-xs text-amber-300 !border-amber-400/40">🔍 İPUCU AÇ (BULANIKLIĞI AZALT)</button>
      <span class="font-mono text-[10px] text-zinc-400">${_quizPracticeMode ? 'Antrenman Modu (Karma Yok)' : 'Doğru Cevap: +400 ⚡ · 5/5 Bonus: +1.500 ⚡'}</span>
    </div>

    <div id="quiz-options-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      ${q.options.map(opt => `
        <button type="button" data-qid="${opt.id}" onclick="quizPickOption(${opt.id})" class="kf-surface p-3.5 text-left hover:border-sky-400/70 transition-all cursor-pointer">
          <p class="font-display text-xl text-white tracking-wider leading-tight">${escapeHtml(opt.title)}</p>
          ${opt.original_title && opt.original_title !== opt.title ? `<p class="font-mono text-[10px] text-zinc-400 truncate mt-0.5">${escapeHtml(opt.original_title)}</p>` : ''}
        </button>
      `).join('')}
    </div>
    <div id="quiz-feedback-row" class="hidden"></div>
  `;
}

window.quizRevealHint = function() {
  if (_quizAnswered || _quizHintUsed) return;
  _quizHintUsed = true;
  const img = document.getElementById('quiz-still-img');
  const pill = document.getElementById('quiz-hint-pill');
  const btn = document.getElementById('quiz-hint-btn');
  if (img) img.style.filter = 'blur(2px) contrast(1.04)';
  if (pill) pill.classList.remove('hidden');
  if (btn) { btn.disabled = true; btn.textContent = '✓ İPUCU AÇILDI'; }
  if (typeof playSfx === 'function') playSfx('tick', 0.5);
};

window.quizPickOption = function(pickedId) {
  if (_quizAnswered) return;
  _quizAnswered = true;
  const q = _quizQuestions[_quizIndex];
  const isCorrect = String(pickedId) === String(q.target.id);
  const img = document.getElementById('quiz-still-img');
  if (img) img.style.filter = 'none';
  document.getElementById('quiz-hint-pill')?.classList.remove('hidden');

  document.querySelectorAll('#quiz-options-grid button').forEach(btn => {
    btn.disabled = true;
    const bid = btn.dataset.qid;
    if (String(bid) === String(q.target.id)) {
      btn.classList.add('!border-emerald-400', '!bg-emerald-950/50');
    } else if (String(bid) === String(pickedId)) {
      btn.classList.add('!border-red-500', '!bg-red-950/50');
    } else {
      btn.classList.add('opacity-45');
    }
  });

  if (isCorrect) {
    _quizScore++;
    if (typeof playSfx === 'function') playSfx('win', 0.6);
  } else {
    if (typeof playSfx === 'function') playSfx('lose', 0.6);
  }

  const isLast = _quizIndex >= _quizQuestions.length - 1;
  const fb = document.getElementById('quiz-feedback-row');
  if (fb) {
    fb.classList.remove('hidden');
    fb.innerHTML = `
      <div class="rounded-xl p-3.5 border ${isCorrect ? 'border-emerald-400/50 bg-emerald-950/25' : 'border-red-500/45 bg-red-950/25'} flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="font-display text-2xl ${isCorrect ? 'text-emerald-300' : 'text-red-300'} tracking-wider leading-none">${isCorrect ? '✓ DOĞRU BİLDİN!' : '✕ YANLIŞ CEVAP'}</p>
          <p class="font-mono text-[11px] text-zinc-300 mt-1">Film: <strong>${escapeHtml(q.target.title)}</strong> (${escapeHtml((q.target.release_date || '').slice(0, 4))}) · ★ ${(q.target.vote_average || 0).toFixed(1)}</p>
        </div>
        <button type="button" onclick="quizNextStep()" class="kf-btn kf-btn-primary px-5 py-2 text-base">${isLast ? 'SONUCU GÖR →' : 'SONRAKİ KARE →'}</button>
      </div>`;
  }
};

window.quizNextStep = async function() {
  if (_quizIndex < _quizQuestions.length - 1) {
    _quizIndex++;
    _renderCurrentQuizQuestion();
    return;
  }

  // Quiz finished!
  const user = getCurrentUser();
  const safeNick = toSafeNick(user);
  const today = _featTodayKey();
  let karmaGain = 0;

  if (!_quizPracticeMode && user) {
    const uSnap = await database.ref(`kullanicilar/${safeNick}`).once('value');
    const u = uSnap.val() || {};
    const mult = getKarmaMultiplier(u, user);
    const base = (_quizScore * 400) + (_quizScore === 5 ? 1500 : 0);
    karmaGain = Math.round(base * mult);

    const updates = {
      [`dailyQuiz/${today}`]: { score: _quizScore, karmaEarned: karmaGain, ts: Date.now() }
    };
    if (karmaGain > 0 && !u.infiniteKarma) {
      updates.karma = (Number(u.karma) || 0) + karmaGain;
    }
    await database.ref(`kullanicilar/${safeNick}`).update(updates);
    await database.ref(`cine_quiz_scores/${today}/${safeNick}`).set({
      nick: user,
      score: _quizScore,
      ts: Date.now()
    });

    if (karmaGain > 0 && !u.infiniteKarma) {
      logKarmaEvent('quiz', karmaGain, `Günlük Cine-Quiz (${_quizScore}/5)`);
      if (typeof showMojaveFloatingKarma === 'function') showMojaveFloatingKarma(karmaGain);
    }
    if (_quizScore >= 3) incrementUserStat('quizWins', 1);
    if (_quizScore === 5) {
      if (typeof spawnConfettiBurst === 'function') {
        spawnConfettiBurst(window.innerWidth / 2, window.innerHeight / 2, ['#38bdf8', '#e879f9', '#facc15', '#ffffff'], 95);
      }
    }
  }

  _renderQuizSummary(_quizScore, karmaGain, false);
};

async function _renderQuizSummary(score, karmaEarned, alreadyDone) {
  const body = document.getElementById('cine-quiz-body');
  const badge = document.getElementById('quiz-progress-badge');
  if (badge) badge.textContent = _quizPracticeMode ? `ANTRENMAN BİTTİ · ${score}/5` : `GÜNÜN SKORU · ${score}/5`;
  if (!body) return;

  const today = _featTodayKey();
  const lbSnap = await database.ref(`cine_quiz_scores/${today}`).once('value');
  const rows = [];
  if (lbSnap.exists()) {
    lbSnap.forEach(c => { if (c.val()) rows.push(c.val()); });
  }
  rows.sort((a, b) => (b.score - a.score) || ((a.ts || 0) - (b.ts || 0)));

  body.innerHTML = `
    <div class="rounded-2xl p-6 text-center bg-gradient-to-br from-sky-950/60 via-[#0d0a1a] to-purple-950/50 border border-sky-400/45 space-y-2">
      <div class="text-5xl">${score === 5 ? '🏆' : score >= 3 ? '🎬' : '🍿'}</div>
      <h3 class="font-display text-4xl text-white tracking-widest">${score} / 5 DOĞRU!</h3>
      <p class="font-mono text-xs text-sky-300">${
        _quizPracticeMode
          ? 'Antrenman turu tamamlandı! Yeni karelerle tekrar deneyebilirsin.'
          : alreadyDone
            ? `Bugünün resmi yarışmasını zaten tamamladın (+${karmaEarned.toLocaleString('tr-TR')} ⚡ kazandın).`
            : karmaEarned > 0
              ? `Hesabına anında +${karmaEarned.toLocaleString('tr-TR')} ⚡ KARMA eklendi!`
              : 'Yarın yeni 5 kareyle tekrar şansını dene!'
      }</p>
      <div class="pt-3 flex flex-wrap items-center justify-center gap-2">
        <button type="button" onclick="openCineQuizModal(true)" class="kf-btn kf-btn-primary px-5 py-2 text-base">♾️ ANTRENMAN MODU OYNA</button>
        <button type="button" onclick="closeCineQuizModal()" class="kf-btn kf-btn-ghost px-4 py-2 text-sm">KAPAT</button>
      </div>
    </div>

    <div class="kf-surface p-4">
      <p class="font-mono text-[10px] tracking-[0.28em] text-sky-300 uppercase mb-3">🏅 BUGÜNÜN CİNE-QUİZ SKOR TABLOSU (${today})</p>
      ${rows.length ? `
        <div class="space-y-1.5">
          ${rows.slice(0, 10).map((r, i) => `
            <div class="flex items-center justify-between px-3 py-2 rounded bg-black/45 border border-white/10 font-mono text-xs">
              <span class="text-white"><strong>#${i + 1}</strong> ${escapeHtml(r.nick)}</span>
              <span class="text-sky-300 font-bold">${r.score} / 5</span>
            </div>
          `).join('')}
        </div>
      ` : '<p class="text-xs font-mono text-zinc-500 text-center py-3">Bugün ilk skoru sen yaz!</p>'}
    </div>
  `;
}

/* ==========================================================================
   2. 🎰 "NE İZLESEK?" FİLM RULETİ (SİNEMATİK SLOT MAKİNESİ)
   ========================================================================== */

let _rouletteGenre = '';
let _rouletteEra = 'all';
let _rouletteMinVote = '7.0';
let _rouletteWinner = null;
let _rouletteSpinning = false;

function _ensureRouletteModal() {
  if (document.getElementById('film-roulette-modal')) return;
  const el = document.createElement('div');
  el.id = 'film-roulette-modal';
  el.className = 'kf-modal-backdrop z-[5450] hidden';
  el.onclick = (e) => { if (e.target === el) closeFilmRouletteModal(); };
  el.innerHTML = `
    <div class="kf-modal-panel w-full max-w-2xl mx-4 p-5 sm:p-7 max-h-[92dvh] flex flex-col border-fuchsia-500/45">
      <button onclick="closeFilmRouletteModal()" class="kf-icon-btn absolute top-4 right-4 !w-9 !h-9">✕</button>
      <div class="border-b border-white/10 pb-4 mb-4 pr-10 shrink-0">
        <p class="font-mono text-[10px] tracking-[0.34em] text-fuchsia-300 uppercase mb-1">KARARSIZLIĞA SON · SİNEMATİK ÇARK</p>
        <h2 class="font-editorial italic text-4xl text-white leading-none">Film Ruleti</h2>
      </div>
      <div class="space-y-3 mb-4 shrink-0">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <select id="roulette-genre-sel" class="kf-input text-xs bg-[#120d1d] cursor-pointer">
            <option value="">🎬 Tüm Türler</option>
            <option value="28">💥 Aksiyon</option>
            <option value="878">🚀 Bilim Kurgu</option>
            <option value="53">🔪 Gerilim</option>
            <option value="27">👻 Korku</option>
            <option value="80">🕶️ Suç</option>
            <option value="18">🎭 Dram</option>
            <option value="35">😂 Komedi</option>
            <option value="16">🎨 Animasyon</option>
            <option value="14">🐉 Fantastik</option>
            <option value="9648">🕵️ Gizem</option>
          </select>
          <select id="roulette-era-sel" class="kf-input text-xs bg-[#120d1d] cursor-pointer">
            <option value="all">📅 Tüm Dönemler</option>
            <option value="2020s">⚡ 2020 ve Sonrası</option>
            <option value="2010s">🌆 2010'lar</option>
            <option value="2000s">📼 2000'ler</option>
            <option value="classic">🎞️ 90'lar & Klasikler</option>
          </select>
          <select id="roulette-vote-sel" class="kf-input text-xs bg-[#120d1d] cursor-pointer">
            <option value="6.5">★ 6.5+ Puan</option>
            <option value="7.0" selected>★ 7.0+ Kaliteli</option>
            <option value="7.5">★ 7.5+ Çok İyi</option>
            <option value="8.0">★ 8.0+ Başyapıt</option>
          </select>
        </div>
        <button type="button" id="roulette-spin-btn" onclick="spinFilmRoulette()" class="kf-btn kf-btn-primary w-full py-3 text-xl tracking-widest">🎰 ÇARKI ÇEVİR — FİLM ÇEK!</button>
      </div>
      <div id="roulette-stage" class="flex-1 min-h-0 overflow-y-auto scrollbar-thin pr-1">
        <div class="kf-surface p-8 text-center border-dashed border-white/15 space-y-2">
          <div class="text-5xl">🎞️</div>
          <p class="font-display text-2xl text-white tracking-wider">FİLTREYİ SEÇ VE ÇARKI ÇEVİR</p>
          <p class="font-mono text-[11px] text-zinc-400">Kriterlerine uyan kült bir filmi anında seçip istersen tek tıkla Birlikte İzle odası açabilirsin.</p>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(el);
}

window.openFilmRouletteModal = function() {
  _ensureRouletteModal();
  openBackdropModal('film-roulette-modal');
};

window.closeFilmRouletteModal = function() { closeBackdropModal('film-roulette-modal'); };

window.spinFilmRoulette = async function() {
  if (_rouletteSpinning) return;
  _rouletteSpinning = true;

  const btn = document.getElementById('roulette-spin-btn');
  const stage = document.getElementById('roulette-stage');
  const genre = document.getElementById('roulette-genre-sel')?.value || '';
  const era = document.getElementById('roulette-era-sel')?.value || 'all';
  const minVote = document.getElementById('roulette-vote-sel')?.value || '7.0';

  if (btn) { btn.disabled = true; btn.textContent = '🎰 ÇARK DÖNÜYOR...'; }

  const params = {
    sort_by: 'popularity.desc',
    'vote_count.gte': minVote === '8.0' ? 400 : 180,
    'vote_average.gte': minVote,
    page: Math.floor(Math.random() * 5) + 1
  };
  if (genre) params.with_genres = genre;
  if (era === '2020s') params['primary_release_date.gte'] = '2020-01-01';
  else if (era === '2010s') { params['primary_release_date.gte'] = '2010-01-01'; params['primary_release_date.lte'] = '2019-12-31'; }
  else if (era === '2000s') { params['primary_release_date.gte'] = '2000-01-01'; params['primary_release_date.lte'] = '2009-12-31'; }
  else if (era === 'classic') { params['primary_release_date.lte'] = '1999-12-31'; }

  try {
    let data = await tmdb('/discover/movie', params);
    let list = (data && data.results || []).filter(m => m && m.poster_path);
    if (!list.length) {
      params.page = 1;
      data = await tmdb('/discover/movie', params);
      list = (data && data.results || []).filter(m => m && m.poster_path);
    }
    if (!list.length) {
      if (stage) stage.innerHTML = '<p class="text-center font-mono text-xs text-amber-300 py-8">Bu filtreye uyan film bulunamadı — puanı biraz düşürüp tekrar çevir!</p>';
      _rouletteSpinning = false;
      if (btn) { btn.disabled = false; btn.textContent = '🎰 ÇARKI ÇEVİR — FİLM ÇEK!'; }
      return;
    }

    // Animated rapid slot poster cycle!
    const steps = 11;
    for (let i = 0; i < steps; i++) {
      const sample = list[Math.floor(Math.random() * list.length)];
      if (typeof playSfx === 'function') playSfx('tick', 0.45);
      if (stage) {
        stage.innerHTML = `
          <div class="kf-surface p-5 flex items-center gap-5 roulette-spinning border-fuchsia-400/60">
            <img src="${IMG_BASE}w342${sample.poster_path}" class="w-24 sm:w-28 aspect-[2/3] rounded-lg object-cover border border-white/20 shrink-0" />
            <div class="min-w-0 flex-1">
              <p class="font-mono text-[10px] text-fuchsia-300 tracking-widest">SEÇİLİYOR...</p>
              <h3 class="font-display text-3xl text-white tracking-wider truncate mt-1">${escapeHtml(sample.title)}</h3>
              <p class="font-mono text-xs text-amber-300 mt-1">★ ${(sample.vote_average || 0).toFixed(1)} · ${escapeHtml((sample.release_date || '').slice(0, 4))}</p>
            </div>
          </div>`;
      }
      await new Promise(r => setTimeout(r, 75 + i * 22));
    }

    const winner = list[Math.floor(Math.random() * list.length)];
    _rouletteWinner = { ...winner, media_type: 'movie' };
    incrementUserStat('randomRolls', 1);
    if (typeof playSfx === 'function') playSfx('win', 0.75);
    if (typeof spawnConfettiBurst === 'function') {
      spawnConfettiBurst(window.innerWidth / 2, window.innerHeight / 2, ['#e879f9', '#f43f5e', '#facc15', '#ffffff'], 60);
    }

    if (stage) {
      const yr = (winner.release_date || '').slice(0, 4) || '—';
      stage.innerHTML = `
        <div class="kf-surface p-4 sm:p-5 border-fuchsia-400/70 bg-gradient-to-br from-purple-950/45 via-[#100a1d] to-rose-950/30 flex flex-col sm:flex-row gap-5">
          <img src="${IMG_BASE}w342${winner.poster_path}" class="w-36 sm:w-40 mx-auto sm:mx-0 aspect-[2/3] rounded-xl object-cover border-2 border-fuchsia-400/60 shadow-[0_12px_36px_rgba(0,0,0,0.85)] shrink-0" />
          <div class="flex-1 min-w-0 flex flex-col justify-between gap-3">
            <div>
              <div class="flex flex-wrap items-center gap-2 mb-1.5">
                <span class="px-2 py-0.5 rounded bg-fuchsia-600/35 border border-fuchsia-400/60 font-mono text-[10px] font-bold text-fuchsia-200">🎯 RULET SEÇİMİ</span>
                <span class="font-mono text-xs text-amber-300 font-bold">★ ${(winner.vote_average || 0).toFixed(1)}</span>
                <span class="font-mono text-xs text-zinc-400">${escapeHtml(yr)}</span>
              </div>
              <h3 class="font-display text-3xl sm:text-4xl text-white tracking-wider leading-none">${escapeHtml(winner.title)}</h3>
              <p class="text-xs text-zinc-300 leading-relaxed mt-2 line-clamp-4">${escapeHtml(winner.overview || 'Özet bilgisi bulunmuyor — ama kadavra radarına takıldıysa boş film değildir!')}</p>
            </div>
            <div class="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
              <button type="button" onclick="closeFilmRouletteModal(); _featOpenMovie(${winner.id}, 'movie')" class="kf-btn kf-btn-primary py-2 text-sm">▶ DETAY / İZLE</button>
              <button type="button" onclick="rouletteStartWatchParty()" class="kf-btn py-2 text-sm bg-rose-600/30 hover:bg-rose-600 text-rose-100 border border-rose-400/50">🍿 BİRLİKTE İZLE</button>
              <button type="button" onclick="rouletteAddToWatchlist()" class="kf-btn kf-btn-ghost py-2 text-xs">+ LİSTEME EKLE</button>
              <button type="button" onclick="spinFilmRoulette()" class="kf-btn kf-btn-ghost py-2 text-xs text-fuchsia-300">🎲 PAS GEÇ (TEKRAR)</button>
            </div>
          </div>
        </div>`;
    }
  } catch (e) {
    if (stage) stage.innerHTML = '<p class="text-center font-mono text-xs text-red-400 py-8">TMDB bağlantısında sorun oluştu.</p>';
  } finally {
    _rouletteSpinning = false;
    if (btn) { btn.disabled = false; btn.textContent = '🎰 ÇARKI ÇEVİR — FİLM ÇEK!'; }
  }
};

window.rouletteAddToWatchlist = function() {
  const user = getCurrentUser();
  if (!user || !_rouletteWinner) return;
  const m = _rouletteWinner;
  database.ref(`kullanicilar/${toSafeNick(user)}/watchlist/${m.id}`).set({
    id: m.id,
    title: m.title,
    poster_path: m.poster_path,
    media_type: 'movie',
    vote_average: m.vote_average || 0,
    genre_ids: m.genre_ids || [],
    release_date: m.release_date || '',
    addedAt: Date.now()
  }).then(() => showToast(`✓ "${m.title}" listene eklendi!`, true));
};

window.rouletteStartWatchParty = function() {
  if (!_rouletteWinner) return;
  if (typeof currentItem !== 'undefined' && typeof createWatchPartyFromModal === 'function') {
    currentItem = { ..._rouletteWinner, media_type: 'movie' };
    closeFilmRouletteModal();
    createWatchPartyFromModal();
  } else {
    closeFilmRouletteModal();
    _featOpenMovie(_rouletteWinner.id, 'movie');
  }
};

/* ==========================================================================
   3. ⚔️ HAFTALIK 8'Lİ FİLM TURNUVASI (KADAVRA ARENA — BRACKET & TAHMİN)
   ========================================================================== */

let _arenaRef = null;
let _arenaCache = null;

function _ensureArenaModal() {
  if (document.getElementById('arena-modal')) return;
  const el = document.createElement('div');
  el.id = 'arena-modal';
  el.className = 'kf-modal-backdrop z-[5450] hidden';
  el.onclick = (e) => { if (e.target === el) closeArenaModal(); };
  el.innerHTML = `
    <div class="kf-modal-panel w-full max-w-5xl mx-4 p-5 sm:p-7 max-h-[92dvh] flex flex-col border-amber-500/40">
      <button onclick="closeArenaModal()" class="kf-icon-btn absolute top-4 right-4 !w-9 !h-9">✕</button>
      <div class="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-3.5 mb-4 pr-10 shrink-0">
        <div>
          <p class="font-mono text-[10px] tracking-[0.34em] text-amber-300 uppercase mb-1">HAFTALIK 8'Lİ ELEME TURNUVASI · VIP OYU 2X</p>
          <h2 class="font-editorial italic text-4xl text-white leading-none">Kadavra Arena</h2>
        </div>
        <div id="arena-admin-controls" class="hidden flex flex-wrap gap-2">
          <button type="button" onclick="arenaAdminAdvanceStage()" class="kf-btn px-3.5 py-1.5 text-xs bg-emerald-600 hover:bg-emerald-500 text-white">⏭️ TURU İLERLET</button>
          <button type="button" onclick="arenaAdminStartNew()" class="kf-btn kf-btn-ghost px-3.5 py-1.5 text-xs text-amber-300">🔄 YENİ 8'Lİ TURNUVA</button>
        </div>
      </div>
      <div id="arena-body" class="flex-1 min-h-0 overflow-y-auto scrollbar-thin pr-1 space-y-5"></div>
    </div>
  `;
  document.body.appendChild(el);
}

async function _arenaSeedBracket() {
  const p1 = await tmdb('/movie/top_rated', { page: Math.floor(Math.random() * 3) + 1 }).catch(() => ({ results: [] }));
  const p2 = await tmdb('/movie/popular', { page: Math.floor(Math.random() * 2) + 1 }).catch(() => ({ results: [] }));
  const raw = [...(p1.results || []), ...(p2.results || [])].filter(m => m && m.id && m.poster_path && m.title);
  const uniq = [];
  const seen = new Set();
  raw.forEach(m => { if (!seen.has(m.id)) { seen.add(m.id); uniq.push(m); } });
  for (let i = uniq.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [uniq[i], uniq[j]] = [uniq[j], uniq[i]];
  }
  const eight = uniq.slice(0, 8).map(m => ({
    id: m.id,
    title: m.title,
    poster_path: m.poster_path,
    vote_average: Number(m.vote_average) || 0,
    year: (m.release_date || '').slice(0, 4) || ''
  }));
  if (eight.length < 8) return null;

  const bracket = {
    id: 'arena_' + Date.now(),
    stage: 'qf',
    createdAt: Date.now(),
    contenders: eight,
    matchups: {
      qf0: { a: eight[0], b: eight[1] },
      qf1: { a: eight[2], b: eight[3] },
      qf2: { a: eight[4], b: eight[5] },
      qf3: { a: eight[6], b: eight[7] }
    }
  };
  await database.ref('kadavra_arena/current').set(bracket);
  return bracket;
}

function _arenaVoteTotal(votesObj) {
  if (!votesObj || typeof votesObj !== 'object') return 0;
  return Object.values(votesObj).reduce((sum, v) => sum + (Number(v) || 1), 0);
}

function _arenaMatchWinner(m) {
  if (!m) return null;
  const va = _arenaVoteTotal(m.votesA);
  const vb = _arenaVoteTotal(m.votesB);
  if (va > vb) return m.a;
  if (vb > va) return m.b;
  return ((m.a.vote_average || 0) >= (m.b.vote_average || 0)) ? m.a : m.b;
}

window.openArenaModal = function() {
  if (!getCurrentUser()) { showToast('Arenaya girmek için giriş yapmalısın.'); return; }
  _ensureArenaModal();
  openBackdropModal('arena-modal');

  const admDiv = document.getElementById('arena-admin-controls');
  if (admDiv) admDiv.classList.toggle('hidden', !isAdminUser(getCurrentUser()));

  const body = document.getElementById('arena-body');
  if (body) body.innerHTML = '<p class="text-center font-mono text-xs text-zinc-400 py-8">Arena eşleşmeleri yükleniyor...</p>';

  if (_arenaRef) _arenaRef.off('value');
  _arenaRef = database.ref('kadavra_arena/current');
  _arenaRef.on('value', async snap => {
    if (!snap.exists()) {
      await _arenaSeedBracket();
      return;
    }
    _arenaCache = snap.val();
    _renderArenaUI(_arenaCache);
  });
};

window.closeArenaModal = function() {
  closeBackdropModal('arena-modal');
  if (_arenaRef) { _arenaRef.off('value'); _arenaRef = null; }
};

function _renderArenaUI(arena) {
  const body = document.getElementById('arena-body');
  if (!body || !arena) return;
  const mySafe = toSafeNick(getCurrentUser());
  const stageLabels = { qf: 'ÇEYREK FİNAL (4 EŞLEŞME)', sf: 'YARI FİNAL (2 EŞLEŞME)', final: '🔥 BÜYÜK FİNAL', finished: '🏆 TURNUVA TAMAMLANDI' };
  const stageKeys = arena.stage === 'qf' ? ['qf0', 'qf1', 'qf2', 'qf3']
    : arena.stage === 'sf' ? ['sf0', 'sf1']
      : arena.stage === 'final' ? ['final0'] : [];

  const myPred = (arena.predictions || {})[mySafe] || null;
  const myClaimed = !!(arena.rewardClaims && arena.rewardClaims[mySafe]);

  let topBanner = '';
  if (arena.stage === 'finished' && arena.champion) {
    const wonPred = myPred && String(myPred.movieId) === String(arena.champion.id);
    topBanner = `
      <div class="rounded-2xl p-5 bg-gradient-to-r from-amber-950/60 via-[#150d20] to-fuchsia-950/50 border border-amber-400/65 flex flex-col sm:flex-row items-center gap-5">
        <img src="${IMG_BASE}w342${arena.champion.poster_path}" class="w-28 aspect-[2/3] rounded-xl object-cover border-2 border-amber-400 shadow-[0_0_30px_rgba(250,204,21,0.45)] shrink-0" />
        <div class="flex-1 text-center sm:text-left space-y-1.5">
          <span class="font-mono text-[10px] tracking-[0.35em] text-amber-300 uppercase font-bold">🏆 HAFTANIN KADAVRA ARENA ŞAMPİYONU</span>
          <h3 class="font-display text-4xl text-white tracking-wider leading-none">${escapeHtml(arena.champion.title)}</h3>
          <p class="font-mono text-xs text-zinc-300">${wonPred ? '🎯 Şampiyonu doğru tahmin ettin! +5.000 ⚡ ödülün hazır!' : (myPred ? `Senin tahminin: ${escapeHtml(myPred.title)}` : 'Bir sonraki turnuvada şampiyon tahminini yapıp +5.000 ⚡ kazanabilirsin!')}</p>
          <div class="pt-2 flex flex-wrap justify-center sm:justify-start gap-2">
            <button type="button" onclick="closeArenaModal(); _featOpenMovie(${arena.champion.id}, 'movie')" class="kf-btn kf-btn-primary px-4 py-2 text-sm">▶ ŞAMPİYONU İZLE</button>
            ${wonPred && !myClaimed ? `<button type="button" onclick="arenaClaimPredictionReward()" class="kf-btn px-4 py-2 text-sm bg-amber-400 text-black hover:bg-amber-300 animate-pulse">🎁 +5.000 ⚡ ÖDÜLÜ AL</button>` : ''}
            ${wonPred && myClaimed ? '<span class="font-mono text-xs px-3 py-2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">✓ ÖDÜL ALINDI</span>' : ''}
          </div>
        </div>
      </div>`;
  } else {
    const contenders = Array.isArray(arena.contenders) ? arena.contenders : [];
    topBanner = `
      <div class="rounded-xl p-4 bg-gradient-to-r from-purple-950/50 via-[#120a22] to-amber-950/35 border border-amber-500/35 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span class="font-mono text-[10px] tracking-widest text-amber-300 font-bold">AKTİF AŞAMA: ${stageLabels[arena.stage] || ''}</span>
          <p class="text-xs text-zinc-300 mt-0.5">🔮 <strong>Şampiyon Tahmini (+5.000 ⚡):</strong> ${myPred ? `Seçimin: <strong class="text-amber-300">${escapeHtml(myPred.title)}</strong>` : 'Turnuvayı kimin kazanacağını seç!'}</p>
        </div>
        ${!myPred ? `
          <div class="flex items-center gap-2">
            <select id="arena-pred-select" class="kf-input !py-1.5 !text-xs bg-[#120d1d] max-w-[200px]">
              ${contenders.map(c => `<option value="${c.id}">${escapeHtml(c.title)}</option>`).join('')}
            </select>
            <button type="button" onclick="arenaLockPrediction()" class="kf-btn px-3.5 py-1.5 text-xs bg-amber-500 text-black hover:bg-amber-400 shrink-0">TAHMİN ET</button>
          </div>` : '<span class="font-mono text-[10px] px-2.5 py-1 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300">✓ TAHMİN KİLİTLİ</span>'}
      </div>`;
  }

  const renderMatchCard = (mKey) => {
    const m = (arena.matchups || {})[mKey];
    if (!m || !m.a || !m.b) return '';
    const va = _arenaVoteTotal(m.votesA);
    const vb = _arenaVoteTotal(m.votesB);
    const tot = Math.max(1, va + vb);
    const pctA = va + vb === 0 ? 50 : Math.round((va / tot) * 100);
    const pctB = 100 - pctA;
    const votedA = !!(m.votesA && m.votesA[mySafe]);
    const votedB = !!(m.votesB && m.votesB[mySafe]);

    const sideHtml = (film, side, votes, pct, isVoted) => `
      <button type="button" onclick="arenaVoteMatch('${mKey}', '${side}')" class="flex-1 p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
        isVoted ? 'border-amber-400 bg-amber-950/35 shadow-[0_0_20px_rgba(250,204,21,0.22)]' : 'border-white/10 bg-black/45 hover:border-purple-400/60'
      }">
        <img src="${IMG_BASE}w185${film.poster_path}" class="w-12 h-16 rounded object-cover border border-white/15 shrink-0" />
        <div class="min-w-0 flex-1">
          <p class="font-display text-lg text-white tracking-wider leading-tight truncate">${escapeHtml(film.title)}</p>
          <p class="font-mono text-[10px] text-zinc-400 mt-0.5">${escapeHtml(film.year || '')} · ★ ${(film.vote_average || 0).toFixed(1)}</p>
          <p class="font-mono text-[10px] font-bold mt-1 ${isVoted ? 'text-amber-300' : 'text-fuchsia-300'}">${isVoted ? '✓ OYUN · ' : ''}${votes} PUAN (%${pct})</p>
        </div>
      </button>`;

    return `
      <div class="kf-surface p-3.5 space-y-2.5">
        <div class="flex flex-col sm:flex-row items-stretch gap-2">
          ${sideHtml(m.a, 'a', va, pctA, votedA)}
          <div class="flex items-center justify-center font-display text-xl text-amber-400 px-1">VS</div>
          ${sideHtml(m.b, 'b', vb, pctB, votedB)}
        </div>
        <div class="h-1.5 w-full rounded-full overflow-hidden flex bg-white/10">
          <div class="h-full bg-gradient-to-r from-purple-500 to-fuchsia-500 transition-all duration-500" style="width:${pctA}%;"></div>
          <div class="h-full bg-gradient-to-r from-amber-500 to-rose-500 transition-all duration-500" style="width:${pctB}%;"></div>
        </div>
      </div>`;
  };

  body.innerHTML = `
    ${topBanner}
    ${stageKeys.length ? `
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        ${stageKeys.map(renderMatchCard).join('')}
      </div>` : ''}
  `;
}

window.arenaVoteMatch = function(mKey, side) {
  const user = getCurrentUser();
  if (!user || !_arenaCache) return;
  const safeNick = toSafeNick(user);
  const liveU = (typeof _liveUserData !== 'undefined' && _liveUserData) ? _liveUserData : {};
  const weight = getVipStatus(liveU, user).isVip ? 2 : 1;
  const updates = {};
  if (side === 'a') {
    updates[`matchups/${mKey}/votesA/${safeNick}`] = weight;
    updates[`matchups/${mKey}/votesB/${safeNick}`] = null;
  } else {
    updates[`matchups/${mKey}/votesB/${safeNick}`] = weight;
    updates[`matchups/${mKey}/votesA/${safeNick}`] = null;
  }
  database.ref('kadavra_arena/current').update(updates).then(() => {
    if (typeof playSfx === 'function') playSfx('tick', 0.6);
    showToast(weight === 2 ? '💎 VIP 2X oyun kaydedildi!' : '✓ Arena oyun kaydedildi!');
  });
};

window.arenaLockPrediction = function() {
  const user = getCurrentUser();
  if (!user || !_arenaCache) return;
  const sel = document.getElementById('arena-pred-select');
  const mId = sel?.value;
  const found = (_arenaCache.contenders || []).find(c => String(c.id) === String(mId));
  if (!found) return;
  const safeNick = toSafeNick(user);
  database.ref(`kadavra_arena/current/predictions/${safeNick}`).set({
    movieId: found.id,
    title: found.title,
    nick: user
  }).then(() => {
    if (typeof playSfx === 'function') playSfx('coin', 0.7);
    showToast(`🔮 Şampiyon tahminin kilitlendi: ${found.title}!`, true);
  });
};

window.arenaClaimPredictionReward = async function() {
  const user = getCurrentUser();
  if (!user || !_arenaCache || _arenaCache.stage !== 'finished' || !_arenaCache.champion) return;
  const safeNick = toSafeNick(user);
  const pred = (_arenaCache.predictions || {})[safeNick];
  if (!pred || String(pred.movieId) !== String(_arenaCache.champion.id)) return;
  if (_arenaCache.rewardClaims && _arenaCache.rewardClaims[safeNick]) return;

  await database.ref(`kadavra_arena/current/rewardClaims/${safeNick}`).set(true);
  const uSnap = await database.ref(`kullanicilar/${safeNick}`).once('value');
  const u = uSnap.val() || {};
  if (!u.infiniteKarma) {
    const gain = Math.round(5000 * getKarmaMultiplier(u, user));
    await database.ref(`kullanicilar/${safeNick}`).update({ karma: (Number(u.karma) || 0) + gain });
    logKarmaEvent('arena', gain, `Kadavra Arena Şampiyon Tahmini: ${_arenaCache.champion.title}`);
    if (typeof showMojaveFloatingKarma === 'function') showMojaveFloatingKarma(gain);
  }
  if (typeof playSfx === 'function') playSfx('chest_open', 0.8);
  if (typeof spawnConfettiBurst === 'function') spawnConfettiBurst(window.innerWidth / 2, window.innerHeight / 2, ['#facc15', '#e879f9', '#ffffff'], 90);
  showToast('🏆 ARENA TAHMİN ÖDÜLÜN HESABINA YATTI!', true);
};

window.arenaAdminAdvanceStage = async function() {
  if (!isAdminUser(getCurrentUser()) || !_arenaCache) return;
  const a = _arenaCache;
  if (a.stage === 'qf') {
    const w0 = _arenaMatchWinner(a.matchups.qf0);
    const w1 = _arenaMatchWinner(a.matchups.qf1);
    const w2 = _arenaMatchWinner(a.matchups.qf2);
    const w3 = _arenaMatchWinner(a.matchups.qf3);
    await database.ref('kadavra_arena/current').update({
      stage: 'sf',
      'matchups/sf0': { a: w0, b: w1 },
      'matchups/sf1': { a: w2, b: w3 }
    });
    showToast('⚔️ Yarı Final eşleşmeleri başladı!', true);
  } else if (a.stage === 'sf') {
    const wf0 = _arenaMatchWinner(a.matchups.sf0);
    const wf1 = _arenaMatchWinner(a.matchups.sf1);
    await database.ref('kadavra_arena/current').update({
      stage: 'final',
      'matchups/final0': { a: wf0, b: wf1 }
    });
    showToast('🔥 BÜYÜK FİNAL BAŞLADI!', true);
  } else if (a.stage === 'final') {
    const champ = _arenaMatchWinner(a.matchups.final0);
    await database.ref('kadavra_arena/current').update({
      stage: 'finished',
      champion: champ
    });
    showToast(`🏆 ŞAMPİYON BELLİ OLDU: ${champ.title}!`, true);
  }
};

window.arenaAdminStartNew = async function() {
  if (!isAdminUser(getCurrentUser())) return;
  if (!confirm('Mevcut Arena turnuvası sıfırlanıp 8 yeni filmle başlatılsın mı?')) return;
  await _arenaSeedBracket();
  showToast('⚔️ Yeni 8\'li Kadavra Arena turnuvası açıldı!', true);
};

/* ==========================================================================
   4. 💬 İNCELEME ALTI YORUMLAR & HIZLI TEPKİLER (🔥 KATILIYORUM / 🤡)
   ========================================================================== */

window.toggleReviewQuickReact = function(movieId, revKey, reactType) {
  const user = getCurrentUser();
  if (!user) { showToast('Tepki vermek için giriş yapmalısın.'); return; }
  const mySafe = toSafeNick(user);
  const ref = database.ref(`yeralti_incelemeler/${movieId}/${revKey}/reactions/${reactType}/${mySafe}`);
  ref.once('value').then(snap => {
    if (snap.exists()) ref.remove();
    else ref.set(true);
    if (typeof playSfx === 'function') playSfx('tick', 0.45);
  });
};

window.toggleReviewRepliesBox = function(movieId, revKey) {
  const box = document.getElementById(`rev-replies-${movieId}-${revKey}`);
  if (!box) return;
  const wasHidden = box.classList.contains('hidden');
  box.classList.toggle('hidden');
  if (!wasHidden) return;

  box.innerHTML = '<p class="font-mono text-[10px] text-zinc-500">Yorumlar yükleniyor...</p>';
  database.ref(`yeralti_incelemeler/${movieId}/${revKey}`).once('value').then(snap => {
    const rev = snap.val() || {};
    const repliesObj = rev.replies || {};
    const list = Object.entries(repliesObj).map(([k, v]) => ({ _k: k, ...v }));
    list.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
    const me = getCurrentUser();
    const isAdm = isAdminUser(me);

    const itemsHtml = list.length
      ? list.map(rp => {
          const dt = new Date(rp.timestamp || Date.now()).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
          const canDel = isAdm || (rp.author && rp.author.toLowerCase() === me.toLowerCase());
          return `
            <div class="bg-black/45 border border-white/10 rounded-lg px-3 py-2">
              <div class="flex items-center justify-between gap-2 mb-0.5">
                <button type="button" onclick="openProfilePage('${escapeAttr(rp.author || '')}')" class="font-display text-sm text-fuchsia-300 hover:underline tracking-wider">${escapeHtml(rp.author || 'Üye')}</button>
                <div class="flex items-center gap-2">
                  <span class="font-mono text-[9px] text-zinc-500">${dt}</span>
                  ${canDel ? `<button type="button" onclick="deleteReviewReply('${movieId}', '${escapeAttr(revKey)}', '${escapeAttr(rp._k)}')" class="text-[10px] text-zinc-500 hover:text-red-400">✕</button>` : ''}
                </div>
              </div>
              <p class="text-xs text-zinc-200 break-words leading-snug">${formatSpoilerText(rp.text || '')}</p>
            </div>`;
        }).join('')
      : '<p class="font-mono text-[10px] text-zinc-500">Henüz yanıt yok. İlk yorumu sen at! (Spoiler için ||metin|| kullanabilirsin)</p>';

    box.innerHTML = `
      <div class="space-y-1.5">${itemsHtml}</div>
      <div class="flex gap-2 pt-1">
        <input type="text" id="rev-reply-inp-${movieId}-${escapeAttr(revKey)}" placeholder="Yanıt yaz... (Spoiler: ||metin||)" class="kf-input !py-1.5 !text-xs flex-1" onkeydown="if(event.key==='Enter') postReviewReply('${movieId}', '${escapeAttr(revKey)}', '${escapeAttr(rev.author || '')}')" />
        <button type="button" onclick="postReviewReply('${movieId}', '${escapeAttr(revKey)}', '${escapeAttr(rev.author || '')}')" class="kf-btn kf-btn-primary px-3.5 py-1.5 text-xs">YAZ</button>
      </div>`;
  });
};

window.postReviewReply = function(movieId, revKey, authorNick) {
  const me = getCurrentUser();
  if (!me) { showToast('Yanıt yazmak için giriş yapmalısın.'); return; }
  const inp = document.getElementById(`rev-reply-inp-${movieId}-${revKey}`);
  const text = (inp?.value || '').trim();
  if (!text) return;
  inp.value = '';
  database.ref(`yeralti_incelemeler/${movieId}/${revKey}/replies`).push({
    author: me,
    authorSafe: toSafeNick(me),
    text,
    timestamp: Date.now()
  }).then(() => {
    if (authorNick && toSafeNick(authorNick) !== toSafeNick(me)) {
      sendNotification(authorNick, 'wall', `<strong>${escapeHtml(me)}</strong> incelemene yanıt yazdı.`);
    }
    const box = document.getElementById(`rev-replies-${movieId}-${revKey}`);
    if (box) { box.classList.add('hidden'); toggleReviewRepliesBox(movieId, revKey); }
  });
};

window.deleteReviewReply = function(movieId, revKey, replyKey) {
  database.ref(`yeralti_incelemeler/${movieId}/${revKey}/replies/${replyKey}`).remove().then(() => {
    const box = document.getElementById(`rev-replies-${movieId}-${revKey}`);
    if (box) { box.classList.add('hidden'); toggleReviewRepliesBox(movieId, revKey); }
  });
};

/* ==========================================================================
   5. 🎁 KULÜP İÇİ KARMA BAHŞİŞİ & KARA BORSA KOZMETİK HEDİYE ETME
   ========================================================================== */

let _tipTargetNick = '';
let _giftTargetNick = '';

function _ensureTipAndGiftModals() {
  if (!document.getElementById('tip-karma-modal')) {
    const el = document.createElement('div');
    el.id = 'tip-karma-modal';
    el.className = 'kf-modal-backdrop z-[5500] hidden';
    el.onclick = (e) => { if (e.target === el) closeTipModal(); };
    el.innerHTML = `
      <div class="kf-modal-panel w-full max-w-md mx-4 p-6 md:p-7 border-amber-500/35">
        <button onclick="closeTipModal()" class="kf-icon-btn absolute top-5 right-5 !w-9 !h-9">✕</button>
        <div class="border-b border-white/10 pb-3.5 mb-4 pr-10">
          <p class="font-mono text-[10px] tracking-[0.32em] text-amber-300 uppercase mb-1">KULÜP İÇİ TRANSFER · GÜNLÜK LİMİT 50K ⚡</p>
          <h2 class="font-editorial italic text-3xl text-white leading-none">Karma Bahşişi</h2>
        </div>
        <div class="space-y-3">
          <div class="bg-black/50 border border-white/10 rounded-lg px-3.5 py-2.5 flex items-center justify-between font-mono text-xs">
            <span class="text-zinc-400">ALICI:</span>
            <strong id="tip-target-display" class="text-fuchsia-300 text-sm">—</strong>
          </div>
          <div class="grid grid-cols-5 gap-1.5">
            <button type="button" onclick="document.getElementById('tip-amount-inp').value=500" class="kf-btn kf-btn-ghost py-1.5 text-xs">500</button>
            <button type="button" onclick="document.getElementById('tip-amount-inp').value=1000" class="kf-btn kf-btn-ghost py-1.5 text-xs">1K</button>
            <button type="button" onclick="document.getElementById('tip-amount-inp').value=2500" class="kf-btn kf-btn-ghost py-1.5 text-xs">2.5K</button>
            <button type="button" onclick="document.getElementById('tip-amount-inp').value=5000" class="kf-btn kf-btn-ghost py-1.5 text-xs">5K</button>
            <button type="button" onclick="document.getElementById('tip-amount-inp').value=10000" class="kf-btn kf-btn-ghost py-1.5 text-xs">10K</button>
          </div>
          <input type="number" id="tip-amount-inp" min="100" max="50000" placeholder="Gönderilecek Karma (Min 100)" class="kf-input text-xs" />
          <input type="text" id="tip-note-inp" maxlength="90" placeholder="Kısa notun (Opsiyonel: Harika incelemeydi!)" class="kf-input text-xs" />
          <p id="tip-fee-hint" class="font-mono text-[10px] text-zinc-400">Normal transferde %5 kulüp kesintisi uygulanır (💎 VIP üyelere %0 kesinti!).</p>
          <button type="button" onclick="submitKarmaTip()" class="kf-btn w-full py-2.5 text-lg bg-amber-500 hover:bg-amber-400 text-black">⚡ BAHŞİŞİ GÖNDER</button>
        </div>
      </div>
    `;
    document.body.appendChild(el);
  }

  if (!document.getElementById('gift-cosmetic-modal')) {
    const el = document.createElement('div');
    el.id = 'gift-cosmetic-modal';
    el.className = 'kf-modal-backdrop z-[5500] hidden';
    el.onclick = (e) => { if (e.target === el) closeGiftCosmeticModal(); };
    el.innerHTML = `
      <div class="kf-modal-panel w-full max-w-lg mx-4 p-6 md:p-7 border-fuchsia-500/35">
        <button onclick="closeGiftCosmeticModal()" class="kf-icon-btn absolute top-5 right-5 !w-9 !h-9">✕</button>
        <div class="border-b border-white/10 pb-3.5 mb-4 pr-10">
          <p class="font-mono text-[10px] tracking-[0.32em] text-fuchsia-300 uppercase mb-1">KARA BORSA · DOSTUNA JEST YAP</p>
          <h2 class="font-editorial italic text-3xl text-white leading-none">Kozmetik Hediye Et</h2>
        </div>
        <div class="space-y-3">
          <div>
            <label class="font-mono text-[10px] text-zinc-400 uppercase block mb-1">HEDİYE EDİLECEK ÜYE</label>
            <input type="text" id="gift-target-inp" placeholder="Alıcı kod adı..." class="kf-input text-xs" />
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="font-mono text-[10px] text-zinc-400 uppercase block mb-1">KATEGORİ</label>
              <select id="gift-tab-sel" onchange="populateGiftItemsDropdown()" class="kf-input text-xs bg-[#120d1d] cursor-pointer">
                <option value="frames">🖼️ Çerçeveler</option>
                <option value="themes">🎨 Mega Temalar</option>
                <option value="entrances">🎬 Giriş Şovları</option>
                <option value="nameEffects">✨ İsim Auraları</option>
                <option value="clickFx">💥 Tıklama VFX</option>
                <option value="badges">🏷️ Mühürler</option>
                <option value="chatBubbles">💬 Sohbet Balonları</option>
              </select>
            </div>
            <div>
              <label class="font-mono text-[10px] text-zinc-400 uppercase block mb-1">ÜRÜN SEÇ</label>
              <select id="gift-item-sel" class="kf-input text-xs bg-[#120d1d] cursor-pointer"></select>
            </div>
          </div>
          <input type="text" id="gift-note-inp" maxlength="90" placeholder="Hediye notu (Opsiyonel: Güle güle kuşan!)" class="kf-input text-xs" />
          <button type="button" onclick="submitCosmeticGift()" class="kf-btn kf-btn-primary w-full py-2.5 text-lg">🎁 SATIN AL VE HEDİYE GÖNDER</button>
        </div>
      </div>
    `;
    document.body.appendChild(el);
  }
}

window.openTipModal = function(targetNick) {
  const me = getCurrentUser();
  if (!me) { showToast('Bahşiş göndermek için giriş yapmalısın.'); return; }
  if (!targetNick || toSafeNick(targetNick) === toSafeNick(me)) {
    showToast('Kendine bahşiş gönderemezsin!');
    return;
  }
  _ensureTipAndGiftModals();
  _tipTargetNick = targetNick;
  const disp = document.getElementById('tip-target-display');
  if (disp) disp.textContent = targetNick.toUpperCase();
  const amt = document.getElementById('tip-amount-inp');
  const note = document.getElementById('tip-note-inp');
  if (amt) amt.value = 1000;
  if (note) note.value = '';
  openBackdropModal('tip-karma-modal');
};

window.closeTipModal = function() { closeBackdropModal('tip-karma-modal'); };

window.submitKarmaTip = async function() {
  const me = getCurrentUser();
  if (!me || !_tipTargetNick) return;
  const mySafe = toSafeNick(me);
  const targetSafe = toSafeNick(_tipTargetNick);
  if (mySafe === targetSafe) { showToast('Kendine bahşiş gönderemezsin.'); return; }

  const amount = parseInt(document.getElementById('tip-amount-inp')?.value || '0', 10);
  const note = (document.getElementById('tip-note-inp')?.value || '').trim();
  if (isNaN(amount) || amount < 100 || amount > 50000) {
    showToast('100 ile 50.000 arası bir miktar gir.');
    return;
  }

  const [meSnap, targetSnap] = await Promise.all([
    database.ref(`kullanicilar/${mySafe}`).once('value'),
    database.ref(`kullanicilar/${targetSafe}`).once('value')
  ]);
  if (!targetSnap.exists()) { showToast('Alıcı kullanıcı bulunamadı.'); return; }
  const meData = meSnap.val() || {};
  const targetData = targetSnap.val() || {};
  const today = _featTodayKey();
  const sentToday = Number((meData.tipDaily || {})[today]) || 0;

  if (!meData.infiniteKarma) {
    if (sentToday + amount > 50000) {
      showToast(`Günlük transfer limitin 50.000 ⚡ (Kalan: ${(50000 - sentToday).toLocaleString('tr-TR')} ⚡).`, true);
      return;
    }
    if ((Number(meData.karma) || 0) < amount) {
      showToast('Yetersiz Karma!');
      return;
    }
  }

  const isVip = getVipStatus(meData, me).isVip;
  const netGain = isVip ? amount : Math.max(1, Math.floor(amount * 0.95));

  const senderUpdates = { [`tipDaily/${today}`]: sentToday + amount };
  if (!meData.infiniteKarma) senderUpdates.karma = Math.max(0, (Number(meData.karma) || 0) - amount);
  await database.ref(`kullanicilar/${mySafe}`).update(senderUpdates);

  if (!targetData.infiniteKarma) {
    await database.ref(`kullanicilar/${targetSafe}`).update({
      karma: (Number(targetData.karma) || 0) + netGain
    });
  }

  logKarmaEvent('bahşiş', -amount, `${_tipTargetNick} üyesine bahşiş${note ? `: ${note}` : ''}`, me);
  logKarmaEvent('bahşiş', netGain, `${me} üyesinden bahşiş${note ? `: ${note}` : ''}`, _tipTargetNick);
  sendNotification(_tipTargetNick, 'like', `<strong>${escapeHtml(me)}</strong> sana ⚡ <strong>${netGain.toLocaleString('tr-TR')} Karma</strong> bahşiş gönderdi!${note ? ` — "${escapeHtml(note)}"` : ''}`);

  if (typeof playSfx === 'function') playSfx('coin', 0.8);
  if (typeof spawnConfettiBurst === 'function') spawnConfettiBurst(window.innerWidth / 2, window.innerHeight / 2, ['#facc15', '#e879f9', '#34d399'], 55);
  showToast(`⚡ ${_tipTargetNick} üyesine ${netGain.toLocaleString('tr-TR')} Karma gönderildi!`, true);
  closeTipModal();
};

window.populateGiftItemsDropdown = function(preItemId = null) {
  const tab = document.getElementById('gift-tab-sel')?.value || 'frames';
  const sel = document.getElementById('gift-item-sel');
  if (!sel || typeof karmaMarketItems === 'undefined') return;
  const list = (karmaMarketItems[tab] || []).filter(i => i && typeof i.price === 'number' && i.price > 0 && !i.exclusiveFaction && !i.milestoneReq && !i.exclusiveTopRank);
  sel.innerHTML = list.map(i => `<option value="${escapeAttr(i.id)}">${i.icon || '🎁'} ${escapeHtml(i.name)} (${i.price.toLocaleString('tr-TR')} ⚡)</option>`).join('');
  if (preItemId) sel.value = preItemId;
};

window.openGiftCosmeticModal = function(targetNick = '', preTab = 'frames', preItemId = null) {
  const me = getCurrentUser();
  if (!me) { showToast('Hediye göndermek için giriş yapmalısın.'); return; }
  _ensureTipAndGiftModals();
  _giftTargetNick = targetNick || '';
  const tInp = document.getElementById('gift-target-inp');
  const tabSel = document.getElementById('gift-tab-sel');
  const noteInp = document.getElementById('gift-note-inp');
  if (tInp) tInp.value = _giftTargetNick;
  if (tabSel && preTab) tabSel.value = preTab;
  if (noteInp) noteInp.value = '';
  populateGiftItemsDropdown(preItemId);
  openBackdropModal('gift-cosmetic-modal');
};

window.closeGiftCosmeticModal = function() { closeBackdropModal('gift-cosmetic-modal'); };

window.submitCosmeticGift = async function() {
  const me = getCurrentUser();
  if (!me) return;
  const targetNick = (document.getElementById('gift-target-inp')?.value || '').trim();
  const tab = document.getElementById('gift-tab-sel')?.value || 'frames';
  const itemId = document.getElementById('gift-item-sel')?.value || '';
  const note = (document.getElementById('gift-note-inp')?.value || '').trim();

  if (!targetNick) { showToast('Hediye göndereceğin üyenin kod adını yaz.'); return; }
  const mySafe = toSafeNick(me);
  const targetSafe = toSafeNick(targetNick);
  if (mySafe === targetSafe) { showToast('Kendine hediye gönderemezsin — mağazadan direkt al!'); return; }

  const item = (karmaMarketItems[tab] || []).find(i => i.id === itemId);
  if (!item || typeof item.price !== 'number') { showToast('Bu ürün hediye edilemez.'); return; }

  const [meSnap, targetSnap] = await Promise.all([
    database.ref(`kullanicilar/${mySafe}`).once('value'),
    database.ref(`kullanicilar/${targetSafe}`).once('value')
  ]);
  if (!targetSnap.exists()) { showToast(`"${targetNick}" kullanıcısı bulunamadı.`); return; }

  const meData = meSnap.val() || {};
  const targetData = targetSnap.val() || {};
  if (targetData.marketSatinAlimlar && targetData.marketSatinAlimlar[tab] && targetData.marketSatinAlimlar[tab][itemId]) {
    showToast(`${targetNick} bu ürüne zaten sahip! Başka bir ürün seç.`, true);
    return;
  }
  if (!meData.infiniteKarma && (Number(meData.karma) || 0) < item.price) {
    showToast(`Yetersiz Karma! (${item.price.toLocaleString('tr-TR')} ⚡ gerekli)`);
    return;
  }
  if (!confirm(`${targetNick} üyesine "${item.name}" (${item.price.toLocaleString('tr-TR')} Karma) hediye edilsin mi?`)) return;

  if (!meData.infiniteKarma) {
    await database.ref(`kullanicilar/${mySafe}`).update({
      karma: Math.max(0, (Number(meData.karma) || 0) - item.price)
    });
    logKarmaEvent('hediye', -item.price, `${targetNick} üyesine hediye: ${item.name}`, me);
  }
  await database.ref(`kullanicilar/${targetSafe}/marketSatinAlimlar/${tab}/${itemId}`).set(true);
  sendNotification(targetNick, 'like', `🎁 <strong>${escapeHtml(me)}</strong> sana Kara Borsa'dan <strong>${escapeHtml(item.name)}</strong> hediye etti!${note ? ` — "${escapeHtml(note)}"` : ''}`);

  if (typeof playSfx === 'function') playSfx('chest_open', 0.8);
  if (typeof spawnConfettiBurst === 'function') spawnConfettiBurst(window.innerWidth / 2, window.innerHeight / 2, ['#e879f9', '#facc15', '#38bdf8', '#ffffff'], 85);
  showToast(`🎁 "${item.name}" başarıyla ${targetNick} üyesine hediye edildi!`, true);
  closeGiftCosmeticModal();
};

/* ==========================================================================
   6. 📼 KİŞİSEL FİLM SEÇKİLERİ (LETTERBOXD TARZI ÖZEL LİSTELER)
   ========================================================================== */

let _listsTab = 'popular';
let _listsRef = null;
let _listsCache = [];
let _builderMovies = [];
let _builderMood = '#a855f7';

function _ensureCuratedListsModals() {
  if (!document.getElementById('curated-lists-modal')) {
    const el = document.createElement('div');
    el.id = 'curated-lists-modal';
    el.className = 'kf-modal-backdrop z-[5450] hidden';
    el.onclick = (e) => { if (e.target === el) closeCuratedListsModal(); };
    el.innerHTML = `
      <div class="kf-modal-panel w-full max-w-5xl mx-4 p-5 sm:p-7 max-h-[92dvh] flex flex-col border-purple-500/40">
        <button onclick="closeCuratedListsModal()" class="kf-icon-btn absolute top-4 right-4 !w-9 !h-9">✕</button>
        <div class="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-3.5 mb-4 pr-10 shrink-0">
          <div>
            <p class="font-mono text-[10px] tracking-[0.34em] text-purple-300 uppercase mb-1">LETTERBOXD TARZI KÜRATÖR VİTRİNİ</p>
            <h2 class="font-editorial italic text-4xl text-white leading-none">Kulüp Seçkileri</h2>
          </div>
          <button type="button" onclick="openCreateListModal()" class="kf-btn kf-btn-primary px-4 py-2 text-sm">+ YENİ SEÇKİ OLUŞTUR</button>
        </div>
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-4 shrink-0">
          <div class="flex flex-wrap gap-1.5" id="curated-lists-tabs">
            <button type="button" data-ltab="popular" onclick="setCuratedListsTab('popular')" class="px-3 py-1.5 rounded-lg font-mono text-[11px] border bg-purple-600/35 border-purple-400 text-white font-bold">🔥 POPÜLER</button>
            <button type="button" data-ltab="newest" onclick="setCuratedListsTab('newest')" class="px-3 py-1.5 rounded-lg font-mono text-[11px] border bg-white/[0.03] border-white/10 text-zinc-400">🆕 EN YENİLER</button>
            <button type="button" data-ltab="saved" onclick="setCuratedListsTab('saved')" class="px-3 py-1.5 rounded-lg font-mono text-[11px] border bg-white/[0.03] border-white/10 text-zinc-400">🔖 KAYDEDİLENLER</button>
            <button type="button" data-ltab="mine" onclick="setCuratedListsTab('mine')" class="px-3 py-1.5 rounded-lg font-mono text-[11px] border bg-white/[0.03] border-white/10 text-zinc-400">📼 BENİM SEÇKİLERİM</button>
          </div>
          <div class="relative w-full sm:w-64 shrink-0">
            <input type="text" id="curated-lists-search" oninput="_renderCuratedListsGrid()" placeholder="Seçki, küratör veya film ara..." class="kf-input !py-1.5 !pl-8 !text-xs !rounded-xl !bg-black/50" />
            <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500 text-xs pointer-events-none">🔍</span>
          </div>
        </div>
        <div id="curated-lists-grid" class="flex-1 min-h-0 overflow-y-auto scrollbar-thin pr-1 grid grid-cols-1 md:grid-cols-2 gap-4"></div>
      </div>
    `;
    document.body.appendChild(el);
  }

  if (!document.getElementById('create-list-modal')) {
    const el = document.createElement('div');
    el.id = 'create-list-modal';
    el.className = 'kf-modal-backdrop z-[5520] hidden';
    el.onclick = (e) => { if (e.target === el) closeCreateListModal(); };
    el.innerHTML = `
      <div class="kf-modal-panel w-full max-w-2xl mx-4 p-6 md:p-7 max-h-[92dvh] flex flex-col border-fuchsia-500/35">
        <button onclick="closeCreateListModal()" class="kf-icon-btn absolute top-5 right-5 !w-9 !h-9">✕</button>
        <div class="border-b border-white/10 pb-3.5 mb-4 pr-10 shrink-0">
          <p class="font-mono text-[10px] tracking-[0.32em] text-fuchsia-300 uppercase mb-1">KİŞİSEL KÜRATÖR LİSTESİ</p>
          <h2 class="font-editorial italic text-3xl text-white leading-none">Yeni Film Seçkisi</h2>
        </div>
        <div class="flex-1 min-h-0 overflow-y-auto scrollbar-thin pr-1 space-y-3.5">
          <input type="text" id="cl-title-inp" maxlength="64" placeholder="Liste Adı (Örn: Gece 3'te İzlenecek Distopyalar)" class="kf-input text-xs" />
          <textarea id="cl-desc-inp" rows="2" maxlength="220" placeholder="Kısa açıklama (Bu seçkinin ruhu nedir?)" class="kf-input text-xs resize-none"></textarea>
          <div class="flex items-center gap-2">
            <span class="font-mono text-[10px] text-zinc-400 uppercase">KAPAK RENGİ:</span>
            ${['#a855f7', '#e11d48', '#0284c7', '#d97706', '#10b981'].map(col => `
              <button type="button" onclick="_builderMood='${col}'; document.querySelectorAll('.cl-mood-dot').forEach(b=>b.classList.remove('ring-2','ring-white')); this.classList.add('ring-2','ring-white');" class="cl-mood-dot w-6 h-6 rounded-full cursor-pointer" style="background:${col};"></button>
            `).join('')}
          </div>
          <div class="border-t border-white/10 pt-3">
            <p class="font-mono text-[10px] text-fuchsia-300 uppercase mb-2">FİLM / DİZİ ARA VE SEÇKİYE EKLE (EN FAZLA 20)</p>
            <div class="flex gap-2">
              <input type="text" id="cl-search-inp" placeholder="Film veya dizi adı yaz..." class="kf-input !py-2 !text-xs flex-1" onkeydown="if(event.key==='Enter') searchMoviesForCuratedList()" />
              <button type="button" onclick="searchMoviesForCuratedList()" class="kf-btn kf-btn-ghost px-4 text-xs">ARA</button>
            </div>
            <div id="cl-search-results" class="mt-2 space-y-1.5 max-h-40 overflow-y-auto scrollbar-thin"></div>
          </div>
          <div>
            <p class="font-mono text-[10px] text-zinc-400 uppercase mb-2">EKLENEN YAPIMLAR (<span id="cl-count-lbl">0</span>/20)</p>
            <div id="cl-selected-grid" class="flex flex-wrap gap-2"></div>
          </div>
        </div>
        <div class="pt-4 mt-3 border-t border-white/10 flex justify-end gap-2 shrink-0">
          <button type="button" onclick="closeCreateListModal()" class="kf-btn kf-btn-ghost px-4 py-2 text-sm">İPTAL</button>
          <button type="button" onclick="publishCuratedList()" class="kf-btn kf-btn-primary px-6 py-2 text-base">📼 SEÇKİYİ YAYINLA</button>
        </div>
      </div>
    `;
    document.body.appendChild(el);
  }

  if (!document.getElementById('list-detail-modal')) {
    const el = document.createElement('div');
    el.id = 'list-detail-modal';
    el.className = 'kf-modal-backdrop z-[5510] hidden';
    el.onclick = (e) => { if (e.target === el) closeBackdropModal('list-detail-modal'); };
    el.innerHTML = `
      <div class="kf-modal-panel w-full max-w-4xl mx-4 p-6 max-h-[90dvh] flex flex-col border-purple-500/45">
        <button onclick="closeBackdropModal('list-detail-modal')" class="kf-icon-btn absolute top-4 right-4 !w-9 !h-9">✕</button>
        <div id="list-detail-body" class="flex-1 min-h-0 overflow-y-auto scrollbar-thin pr-1 space-y-4"></div>
      </div>
    `;
    document.body.appendChild(el);
  }
}

window.openCuratedListsModal = function() {
  if (!getCurrentUser()) { showToast('Seçkileri görmek için giriş yapmalısın.'); return; }
  _ensureCuratedListsModals();
  openBackdropModal('curated-lists-modal');

  if (_listsRef) _listsRef.off('value');
  _listsRef = database.ref('kullanici_listeleri');
  _listsRef.on('value', snap => {
    const arr = [];
    if (snap.exists()) {
      snap.forEach(c => {
        const v = c.val();
        if (v && v.title) arr.push({ ...v, id: c.key });
      });
    }
    _listsCache = arr;
    _renderCuratedListsGrid();
  });
};

window.closeCuratedListsModal = function() {
  closeBackdropModal('curated-lists-modal');
  if (_listsRef) { _listsRef.off('value'); _listsRef = null; }
};

window.setCuratedListsTab = function(tab) {
  _listsTab = tab;
  document.querySelectorAll('#curated-lists-tabs button').forEach(b => {
    const act = b.dataset.ltab === tab;
    b.className = act
      ? 'px-3 py-1.5 rounded-lg font-mono text-[11px] border bg-purple-600/35 border-purple-400 text-white font-bold'
      : 'px-3 py-1.5 rounded-lg font-mono text-[11px] border bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white';
  });
  _renderCuratedListsGrid();
};

function _renderCuratedListsGrid() {
  const grid = document.getElementById('curated-lists-grid');
  if (!grid) return;
  const mySafe = toSafeNick(getCurrentUser());
  const q = (document.getElementById('curated-lists-search')?.value || '').trim().toLowerCase();
  let list = [..._listsCache];

  if (_listsTab === 'mine') list = list.filter(l => l.authorSafe === mySafe);
  else if (_listsTab === 'saved') list = list.filter(l => l.saves && l.saves[mySafe]);
  if (q) {
    list = list.filter(l =>
      (l.title || '').toLowerCase().includes(q)
      || (l.desc || '').toLowerCase().includes(q)
      || (l.author || '').toLowerCase().includes(q)
      || Object.values(l.movies || {}).some(m => (m.title || m.name || '').toLowerCase().includes(q))
    );
  }

  if (_listsTab === 'newest') {
    list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  } else {
    list.sort((a, b) => (Object.keys(b.likes || {}).length - Object.keys(a.likes || {}).length) || ((b.createdAt || 0) - (a.createdAt || 0)));
  }

  if (!list.length) {
    grid.innerHTML = `
      <div class="col-span-full kf-surface p-8 text-center border-dashed border-white/15 space-y-2">
        <p class="text-3xl">📼</p>
        <p class="font-display text-2xl text-white tracking-wider">BURADA HENÜZ SEÇKİ YOK</p>
        <p class="font-mono text-[11px] text-zinc-400">Sağ üstten ilk özel film listeni oluşturup kulüple paylaşabilirsin!</p>
      </div>`;
    return;
  }

  grid.innerHTML = list.map(l => {
    const movies = Object.values(l.movies || {});
    const likesCnt = Object.keys(l.likes || {}).length;
    const savesCnt = Object.keys(l.saves || {}).length;
    const liked = !!(l.likes && l.likes[mySafe]);
    const saved = !!(l.saves && l.saves[mySafe]);
    const mood = l.moodColor || '#a855f7';

    return `
      <div onclick="viewCuratedListDetail('${escapeAttr(l.id)}')" class="kf-surface p-4 cursor-pointer hover:border-fuchsia-400/60 transition-all flex flex-col justify-between gap-3" style="border-top:3px solid ${escapeAttr(mood)};">
        <div>
          <div class="flex items-start justify-between gap-2 mb-2">
            <div class="min-w-0">
              <h3 class="font-display text-2xl text-white tracking-wider truncate leading-none">${escapeHtml(l.title)}</h3>
              <p class="font-mono text-[10px] text-zinc-400 mt-1">KÜRATÖR: <span class="text-fuchsia-300">${escapeHtml(l.author || 'Anonim')}</span> · ${movies.length} YAPIM</p>
            </div>
          </div>
          ${l.desc ? `<p class="text-xs text-zinc-300 line-clamp-2 mb-3">${escapeHtml(l.desc)}</p>` : ''}
          <div class="grid grid-cols-5 gap-1.5">
            ${movies.slice(0, 5).map(m => `
              <div class="aspect-[2/3] rounded overflow-hidden bg-zinc-900 border border-white/10">
                ${m.poster_path ? `<img src="${IMG_BASE}w185${m.poster_path}" class="w-full h-full object-cover" />` : '<div class="w-full h-full flex items-center justify-center text-xs">🎬</div>'}
              </div>
            `).join('')}
          </div>
        </div>
        <div class="flex items-center justify-between pt-2.5 border-t border-white/10 font-mono text-[10px]">
          <div class="flex items-center gap-2">
            <button type="button" onclick="event.stopPropagation(); toggleCuratedListLike('${escapeAttr(l.id)}')" class="px-2 py-1 rounded border ${liked ? 'bg-purple-600/30 border-purple-400 text-fuchsia-200' : 'bg-white/[0.03] border-white/10 text-zinc-300'}">👍 ${likesCnt}</button>
            <button type="button" onclick="event.stopPropagation(); toggleCuratedListSave('${escapeAttr(l.id)}')" class="px-2 py-1 rounded border ${saved ? 'bg-amber-500/25 border-amber-400 text-amber-200' : 'bg-white/[0.03] border-white/10 text-zinc-300'}">🔖 ${savesCnt}</button>
          </div>
          <span class="text-purple-300">İNCELE →</span>
        </div>
      </div>`;
  }).join('');
}

window.openCreateListModal = function() {
  if (!getCurrentUser()) { showToast('Seçki oluşturmak için giriş yapmalısın.'); return; }
  _ensureCuratedListsModals();
  _builderMovies = [];
  _builderMood = '#a855f7';
  const t = document.getElementById('cl-title-inp');
  const d = document.getElementById('cl-desc-inp');
  const s = document.getElementById('cl-search-inp');
  const res = document.getElementById('cl-search-results');
  if (t) t.value = '';
  if (d) d.value = '';
  if (s) s.value = '';
  if (res) res.innerHTML = '';
  _renderBuilderSelected();
  openBackdropModal('create-list-modal');
};

window.closeCreateListModal = function() { closeBackdropModal('create-list-modal'); };

window.searchMoviesForCuratedList = async function() {
  const q = (document.getElementById('cl-search-inp')?.value || '').trim();
  const resDiv = document.getElementById('cl-search-results');
  if (!q || !resDiv) return;
  resDiv.innerHTML = '<p class="font-mono text-[10px] text-zinc-400">Aranıyor...</p>';
  try {
    const data = await tmdb('/search/multi', { query: q });
    const items = (data.results || []).filter(i => (i.media_type === 'movie' || i.media_type === 'tv') && i.poster_path).slice(0, 8);
    if (!items.length) { resDiv.innerHTML = '<p class="font-mono text-[10px] text-zinc-500">Sonuç bulunamadı.</p>'; return; }
    resDiv.innerHTML = items.map(m => {
      const title = m.title || m.name || '';
      const yr = (m.release_date || m.first_air_date || '').slice(0, 4);
      const payload = escapeAttr(JSON.stringify({ id: m.id, title, poster_path: m.poster_path, media_type: m.media_type, year: yr }));
      return `
        <div class="flex items-center justify-between gap-2 bg-black/50 border border-white/10 rounded p-2">
          <div class="flex items-center gap-2 min-w-0">
            <img src="${IMG_BASE}w92${m.poster_path}" class="w-7 h-10 rounded object-cover shrink-0" />
            <div class="min-w-0">
              <p class="text-xs text-white font-medium truncate">${escapeHtml(title)}</p>
              <p class="font-mono text-[9px] text-zinc-400">${m.media_type === 'tv' ? 'DİZİ' : 'FİLM'} · ${escapeHtml(yr)}</p>
            </div>
          </div>
          <button type="button" onclick='addMovieToCuratedBuilder(${payload})' class="kf-btn kf-btn-primary px-2.5 py-1 text-[11px] shrink-0">+ EKLE</button>
        </div>`;
    }).join('');
  } catch (e) {
    resDiv.innerHTML = '<p class="font-mono text-[10px] text-red-400">Arama hatası.</p>';
  }
};

window.addMovieToCuratedBuilder = function(m) {
  if (!m || !m.id) return;
  if (_builderMovies.length >= 20) { showToast('Bir seçkiye en fazla 20 yapım eklenebilir.'); return; }
  if (_builderMovies.some(x => String(x.id) === String(m.id))) { showToast('Bu yapım zaten listede.'); return; }
  _builderMovies.push(m);
  _renderBuilderSelected();
};

window.removeMovieFromCuratedBuilder = function(id) {
  _builderMovies = _builderMovies.filter(x => String(x.id) !== String(id));
  _renderBuilderSelected();
};

function _renderBuilderSelected() {
  const lbl = document.getElementById('cl-count-lbl');
  const grid = document.getElementById('cl-selected-grid');
  if (lbl) lbl.textContent = String(_builderMovies.length);
  if (!grid) return;
  if (!_builderMovies.length) {
    grid.innerHTML = '<p class="font-mono text-[10px] text-zinc-500">Henüz yapım eklenmedi.</p>';
    return;
  }
  grid.innerHTML = _builderMovies.map(m => `
    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-950/60 border border-purple-400/40 text-xs text-purple-100">
      <span>${escapeHtml(m.title)}</span>
      <button type="button" onclick="removeMovieFromCuratedBuilder(${m.id})" class="text-red-400 hover:text-white font-bold">✕</button>
    </span>`).join('');
}

window.publishCuratedList = async function() {
  const me = getCurrentUser();
  if (!me) return;
  const title = (document.getElementById('cl-title-inp')?.value || '').trim();
  const desc = (document.getElementById('cl-desc-inp')?.value || '').trim();
  if (!title) { showToast('Seçkine bir başlık ver!'); return; }
  if (_builderMovies.length < 2) { showToast('Seçkide en az 2 film veya dizi olmalı!'); return; }

  const moviesMap = {};
  _builderMovies.forEach(m => { moviesMap[m.id] = m; });
  const ref = database.ref('kullanici_listeleri').push();
  await ref.set({
    title,
    desc,
    moodColor: _builderMood,
    author: me,
    authorSafe: toSafeNick(me),
    createdAt: Date.now(),
    movies: moviesMap
  });
  if (typeof playSfx === 'function') playSfx('win', 0.75);
  showToast(`📼 "${title}" seçkisi yayınlandı!`, true);
  closeCreateListModal();
};

window.toggleCuratedListLike = function(listId) {
  const me = getCurrentUser();
  if (!me) return;
  const mySafe = toSafeNick(me);
  const ref = database.ref(`kullanici_listeleri/${listId}/likes/${mySafe}`);
  ref.once('value').then(snap => {
    if (snap.exists()) ref.remove();
    else ref.set(true);
    if (typeof playSfx === 'function') playSfx('tick', 0.45);
  });
};

window.toggleCuratedListSave = function(listId) {
  const me = getCurrentUser();
  if (!me) return;
  const mySafe = toSafeNick(me);
  const ref = database.ref(`kullanici_listeleri/${listId}/saves/${mySafe}`);
  ref.once('value').then(snap => {
    if (snap.exists()) { ref.remove(); showToast('Kaydedilenlerden çıkarıldı.'); }
    else { ref.set(true); showToast('🔖 Seçki kaydedilenlerine eklendi!', true); }
  });
};

window.deleteCuratedList = function(listId) {
  if (!confirm('Bu film seçkisi kalıcı olarak silinsin mi?')) return;
  database.ref(`kullanici_listeleri/${listId}`).remove().then(() => {
    closeBackdropModal('list-detail-modal');
    showToast('Seçki silindi.');
  });
};

window.viewCuratedListDetail = function(listId) {
  _ensureCuratedListsModals();
  const body = document.getElementById('list-detail-body');
  if (body) body.innerHTML = '<p class="text-center font-mono text-xs text-zinc-400 py-8">Seçki açılıyor...</p>';
  openBackdropModal('list-detail-modal');

  database.ref(`kullanici_listeleri/${listId}`).once('value').then(snap => {
    if (!snap.exists() || !body) { closeBackdropModal('list-detail-modal'); return; }
    const l = snap.val();
    const movies = Object.values(l.movies || {});
    const me = getCurrentUser();
    const mySafe = toSafeNick(me);
    const canDel = isAdminUser(me) || l.authorSafe === mySafe;
    const likesCnt = Object.keys(l.likes || {}).length;
    const savesCnt = Object.keys(l.saves || {}).length;

    body.innerHTML = `
      <div class="border-b border-white/10 pb-4 pr-10">
        <span class="font-mono text-[10px] tracking-widest uppercase px-2 py-0.5 rounded bg-purple-600/30 border border-purple-400/50 text-purple-200">📼 KÜRATÖR SEÇKİSİ · ${movies.length} YAPIM</span>
        <h3 class="font-display text-4xl text-white tracking-wider mt-2 leading-none">${escapeHtml(l.title)}</h3>
        ${l.desc ? `<p class="text-sm text-zinc-300 mt-1.5">${escapeHtml(l.desc)}</p>` : ''}
        <div class="flex flex-wrap items-center justify-between gap-2 mt-3">
          <button type="button" onclick="openProfilePage('${escapeAttr(l.author || '')}')" class="font-mono text-xs text-fuchsia-300 hover:underline">👤 ${escapeHtml(l.author || 'Anonim')}</button>
          <div class="flex items-center gap-2">
            <button type="button" onclick="toggleCuratedListLike('${escapeAttr(listId)}'); setTimeout(() => viewCuratedListDetail('${escapeAttr(listId)}'), 260)" class="kf-btn kf-btn-ghost px-3 py-1 text-xs">👍 ŞUKU (${likesCnt})</button>
            <button type="button" onclick="toggleCuratedListSave('${escapeAttr(listId)}'); setTimeout(() => viewCuratedListDetail('${escapeAttr(listId)}'), 260)" class="kf-btn kf-btn-ghost px-3 py-1 text-xs">🔖 KAYDET (${savesCnt})</button>
            ${canDel ? `<button type="button" onclick="deleteCuratedList('${escapeAttr(listId)}')" class="kf-btn kf-btn-outline-accent px-3 py-1 text-xs">SİL</button>` : ''}
          </div>
        </div>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
        ${movies.map(m => `
          <div onclick="closeBackdropModal('list-detail-modal'); closeCuratedListsModal(); _featOpenMovie(${m.id}, '${escapeAttr(m.media_type || 'movie')}')" class="group cursor-pointer rounded-lg overflow-hidden border border-white/10 hover:border-fuchsia-400/70 bg-black">
            <img src="${IMG_BASE}w342${m.poster_path}" class="w-full aspect-[2/3] object-cover group-hover:scale-105 transition-transform" />
            <div class="p-2">
              <p class="font-display text-sm text-white tracking-wider truncate leading-tight">${escapeHtml(m.title)}</p>
              <p class="font-mono text-[9px] text-zinc-400">${escapeHtml(m.year || '')}</p>
            </div>
          </div>`).join('')}
      </div>`;
  });
};

window.renderProfileCuratedLists = function(targetSafeNick) {
  const box = document.getElementById('up-curated-lists');
  if (!box) return;
  database.ref('kullanici_listeleri').on('value', snap => {
    const arr = [];
    if (snap.exists()) {
      snap.forEach(c => {
        const v = c.val();
        if (v && v.authorSafe === targetSafeNick) arr.push({ id: c.key, ...v });
      });
    }
    arr.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    if (!arr.length) {
      box.innerHTML = '<p class="text-xs font-mono text-zinc-500">Henüz kişisel film seçkisi oluşturmamış.</p>';
      return;
    }
    box.innerHTML = arr.map(l => {
      const mCount = Object.keys(l.movies || {}).length;
      const likes = Object.keys(l.likes || {}).length;
      return `
        <button type="button" onclick="viewCuratedListDetail('${escapeAttr(l.id)}')" class="w-full text-left bg-black/45 hover:bg-purple-950/35 border border-white/10 hover:border-fuchsia-400/50 rounded-lg p-3 transition-colors cursor-pointer">
          <div class="flex items-center justify-between gap-2">
            <span class="font-display text-lg text-white tracking-wider truncate">${escapeHtml(l.title)}</span>
            <span class="font-mono text-[10px] text-fuchsia-300 shrink-0">${mCount} FİLM · 👍 ${likes}</span>
          </div>
          ${l.desc ? `<p class="text-[11px] text-zinc-400 truncate mt-0.5">${escapeHtml(l.desc)}</p>` : ''}
        </button>`;
    }).join('');
  });
};
