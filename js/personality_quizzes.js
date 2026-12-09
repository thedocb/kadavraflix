/* ==========================================================================
   KADAVRAFLIX — KİŞİLİK TESTLERİ MERKEZİ & PROFİL KİMLİK VİTRİNİ (54 QUIZ)
   Firebase: kullanicilar/{safeNick}/quizResults/{quizId}
             kullanicilar/{safeNick}/quizShowcase (max 6 pinned quizId)
   ========================================================================== */

const QUIZ_MAX_SHOWCASE = 6;
const QUIZ_BD_CACHE_KEY = 'kdf_quiz_bd_cache_v2';

let _pqState = {
  view: 'hub',           // 'hub' | 'play' | 'analyzing' | 'result'
  category: 'all',
  search: '',
  activeQuizId: null,
  qIndex: 0,
  answers: [],
  answeringLock: false,
  lastResult: null,
  userResults: {},
  userShowcase: []
};

let _pqBackdropCache = {};
try {
  _pqBackdropCache = JSON.parse(localStorage.getItem(QUIZ_BD_CACHE_KEY) || '{}') || {};
} catch (e) { _pqBackdropCache = {}; }

function _savePqBackdropCache() {
  try { localStorage.setItem(QUIZ_BD_CACHE_KEY, JSON.stringify(_pqBackdropCache)); } catch (e) {}
}

async function _fetchQuizBackdrop(tmdbPath) {
  if (!tmdbPath || typeof tmdb !== 'function') return '';
  if (_pqBackdropCache[tmdbPath] !== undefined) return _pqBackdropCache[tmdbPath];
  try {
    const clean = tmdbPath.startsWith('/') ? tmdbPath : `/${tmdbPath}`;
    const data = await tmdb(clean);
    const bp = data && (data.backdrop_path || data.poster_path) ? (data.backdrop_path || data.poster_path) : '';
    _pqBackdropCache[tmdbPath] = bp;
    _savePqBackdropCache();
    return bp;
  } catch (e) {
    return '';
  }
}

function _hydrateVisibleQuizBackdrops(rootEl) {
  if (!rootEl) return;
  const targets = rootEl.querySelectorAll('[data-pq-tmdb]');
  const seen = new Set();
  targets.forEach(el => {
    const tp = el.getAttribute('data-pq-tmdb');
    if (!tp) return;
    const apply = (bp) => {
      if (!bp) return;
      const base = (typeof IMG_BASE !== 'undefined' ? IMG_BASE : 'https://image.tmdb.org/t/p/');
      el.style.backgroundImage = `url('${base}w780${bp}')`;
      el.classList.add('opacity-100');
    };
    if (_pqBackdropCache[tp]) {
      apply(_pqBackdropCache[tp]);
    } else if (!seen.has(tp)) {
      seen.add(tp);
      _fetchQuizBackdrop(tp).then(bp => {
        if (!bp) return;
        rootEl.querySelectorAll(`[data-pq-tmdb="${tp}"]`).forEach(node => {
          const base = (typeof IMG_BASE !== 'undefined' ? IMG_BASE : 'https://image.tmdb.org/t/p/');
          node.style.backgroundImage = `url('${base}w780${bp}')`;
          node.classList.add('opacity-100');
        });
      });
    }
  });
}

/* ==========================================================================
   BESPOKE SVG HERALDIC CREST RENDERER & 3D TILT COLLECTOR CARD BINDER
   ========================================================================== */

function _renderQuizCrestSvg(crest, color, icon, size = 44, withGlow = false) {
  const c = color || '#c8a96e';
  const shapes = {
    shield: `<path d="M24 4 L40 10 V24 C40 34 32 41 24 44 C16 41 8 34 8 24 V10 Z" fill="${c}22" stroke="${c}" stroke-width="1.8"/>`,
    crown: `<path d="M6 34 L10 14 L18 22 L24 10 L30 22 L38 14 L42 34 Z" fill="${c}22" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/>`,
    dragon: `<polygon points="24,4 42,16 36,38 24,44 12,38 6,16" fill="${c}22" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/>`,
    star: `<polygon points="24,4 30,17 44,19 34,29 36,43 24,36 12,43 14,29 4,19 18,17" fill="${c}22" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`,
    eye: `<ellipse cx="24" cy="24" rx="20" ry="12" fill="${c}22" stroke="${c}" stroke-width="1.8"/><circle cx="24" cy="24" r="6" fill="none" stroke="${c}" stroke-width="1.4" opacity="0.7"/>`,
    moon: `<circle cx="24" cy="24" r="18" fill="${c}22" stroke="${c}" stroke-width="1.8" stroke-dasharray="4 2"/>`,
    sword: `<polygon points="24,4 38,24 24,44 10,24" fill="${c}22" stroke="${c}" stroke-width="1.8"/>`,
    flame: `<path d="M24 4 C34 14 40 22 40 30 C40 38 33 44 24 44 C15 44 8 38 8 30 C8 22 14 14 24 4 Z" fill="${c}22" stroke="${c}" stroke-width="1.8"/>`,
    compass: `<circle cx="24" cy="24" r="18" fill="${c}1e" stroke="${c}" stroke-width="1.6"/><polygon points="24,8 28,24 24,40 20,24" fill="${c}2e" stroke="${c}" stroke-width="1.2"/>`,
    bolt: `<polygon points="24,4 42,14 42,34 24,44 6,34 6,14" fill="${c}22" stroke="${c}" stroke-width="1.8"/>`,
    skull: `<rect x="8" y="8" width="32" height="32" rx="10" fill="${c}22" stroke="${c}" stroke-width="1.8"/>`,
    ring: `<circle cx="24" cy="24" r="18" fill="${c}1c" stroke="${c}" stroke-width="2"/><circle cx="24" cy="24" r="13" fill="none" stroke="${c}" stroke-width="1" opacity="0.55"/>`,
    claw: `<polygon points="24,5 41,19 35,41 13,41 7,19" fill="${c}22" stroke="${c}" stroke-width="1.8"/>`
  };
  const geom = shapes[crest] || shapes.shield;
  const fs = Math.round(size * 0.42);
  return `
    <div class="pq-crest-wrap relative inline-flex items-center justify-center shrink-0" style="width:${size}px;height:${size}px;">
      ${withGlow ? `<span class="pq-crest-halo" style="background:${c}44;"></span>` : ''}
      <svg viewBox="0 0 48 48" class="relative z-10 w-full h-full drop-shadow-[0_4px_12px_rgba(0,0,0,0.65)]">${geom}</svg>
      <span class="absolute inset-0 z-20 flex items-center justify-center leading-none select-none" style="font-size:${fs}px;">${icon || '★'}</span>
    </div>`;
}

function _bindPqCollectorTilt(cardEl) {
  if (!cardEl || cardEl.dataset.tiltBound) return;
  if (window.matchMedia && window.matchMedia('(hover: none)').matches) return;
  cardEl.dataset.tiltBound = '1';
  cardEl.addEventListener('mousemove', (e) => {
    const r = cardEl.getBoundingClientRect();
    const x = (e.clientX - r.left) / Math.max(1, r.width);
    const y = (e.clientY - r.top) / Math.max(1, r.height);
    const rotY = (x - 0.5) * 9;
    const rotX = (0.5 - y) * 7;
    cardEl.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.01,1.01,1.01)`;
    cardEl.style.setProperty('--mx', `${Math.round(x * 100)}%`);
    cardEl.style.setProperty('--my', `${Math.round(y * 100)}%`);
  });
  cardEl.addEventListener('mouseleave', () => {
    cardEl.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
  });
}

function _getQuizById(quizId) {
  return (window.PERSONALITY_QUIZZES || []).find(q => q.id === quizId) || null;
}

function _getQuizResultMeta(quizId, resultId) {
  const quiz = _getQuizById(quizId);
  if (!quiz) return null;
  const res = (quiz.results || []).find(r => r.id === resultId) || null;
  return res ? { quiz, res } : null;
}

function _shortQuizLabel(title) {
  return String(title || '')
    .replace(/^Hangi\s+/i, '')
    .replace(/\?+$/, '')
    .replace(/\s+(Irkısın|Hanedanındansın|Ejderhasına Sahipsin|Evindensin|Hiziptensin|Taraftasın|Karakterisin|Birliktesin|Köydensin|Görevin Ne|Arketipisin|Kimsin|Rolün Ne|Rütben Ne)$/i, '')
    .trim();
}

/* ==========================================================================
   MODAL DOM SCAFFOLDING (DEAD-CENTER .kf-modal-backdrop!)
   ========================================================================== */

function _ensurePersonalityQuizModalDom() {
  if (document.getElementById('personality-quiz-modal')) return;
  const wrap = document.createElement('div');
  wrap.id = 'personality-quiz-modal';
  wrap.className = 'kf-modal-backdrop fixed inset-0 z-[2650] p-3 sm:p-5';
  wrap.onclick = (e) => { if (e.target === wrap) closePersonalityQuizzesModal(); };
  wrap.innerHTML = `
    <div class="kf-modal-panel p-0 w-full max-w-5xl max-h-[90dvh] flex flex-col overflow-hidden" onclick="event.stopPropagation()">
      <div class="kf-modal-header flex items-center justify-between gap-3 px-5 sm:px-6 py-4">
        <div class="min-w-0">
          <span class="kf-eyebrow">KİMLİK TESTLERİ · ${(window.PERSONALITY_QUIZZES || []).length} TEST</span>
          <h2 id="pq-modal-title" class="font-display text-2xl sm:text-3xl text-white tracking-wider leading-none mt-1">KİŞİLİK TESTLERİ</h2>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <span id="pq-header-stats" class="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 font-mono text-[10px] text-zinc-300 tracking-wider"></span>
          <button type="button" onclick="closePersonalityQuizzesModal()" class="kf-modal-close" aria-label="Kapat">✕</button>
        </div>
      </div>
      <div id="pq-modal-body" class="flex-1 min-h-0 overflow-y-auto scrollbar-thin p-4 sm:p-6"></div>
    </div>`;
  document.body.appendChild(wrap);
}

function _ensureQuizInspectModalDom() {
  if (document.getElementById('quiz-inspect-modal')) return;
  const wrap = document.createElement('div');
  wrap.id = 'quiz-inspect-modal';
  wrap.className = 'kf-modal-backdrop fixed inset-0 z-[2700] p-3 sm:p-5';
  wrap.onclick = (e) => { if (e.target === wrap) closeBackdropModal('quiz-inspect-modal'); };
  wrap.innerHTML = `
    <div class="kf-modal-panel p-0 w-full max-w-2xl max-h-[88dvh] flex flex-col overflow-hidden" onclick="event.stopPropagation()">
      <div class="kf-modal-header flex items-center justify-between gap-3 px-5 py-4">
        <div class="min-w-0">
          <span id="qi-eyebrow" class="kf-eyebrow">KİMLİK KARTI</span>
          <h3 id="qi-title" class="font-display text-2xl text-white tracking-wider leading-none mt-1 truncate">SONUÇ</h3>
        </div>
        <button type="button" onclick="closeBackdropModal('quiz-inspect-modal')" class="kf-modal-close" aria-label="Kapat">✕</button>
      </div>
      <div id="qi-body" class="flex-1 min-h-0 overflow-y-auto scrollbar-thin p-4 sm:p-6"></div>
    </div>`;
  document.body.appendChild(wrap);
}

/* ==========================================================================
   LOAD USER QUIZ DATA FROM FIREBASE
   ========================================================================== */

async function _loadMyQuizState() {
  const me = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
  if (!me || typeof database === 'undefined') {
    _pqState.userResults = {};
    _pqState.userShowcase = [];
    return;
  }
  const safe = toSafeNick(me);
  try {
    const [resSnap, showSnap] = await Promise.all([
      database.ref(`kullanicilar/${safe}/quizResults`).once('value'),
      database.ref(`kullanicilar/${safe}/quizShowcase`).once('value')
    ]);
    _pqState.userResults = resSnap.val() || {};
    const rawShow = showSnap.val();
    _pqState.userShowcase = Array.isArray(rawShow) ? rawShow.filter(id => _pqState.userResults[id]) : [];
  } catch (e) {
    console.warn('Quiz state load error:', e);
  }
}

/* ==========================================================================
   OPEN / CLOSE QUIZ HUB
   ========================================================================== */

window.openPersonalityQuizzesModal = async function(initialCat = 'all', directQuizId = null) {
  _ensurePersonalityQuizModalDom();
  openBackdropModal('personality-quiz-modal');
  _pqState.category = initialCat || 'all';
  _pqState.search = '';
  _pqState.view = 'hub';
  _pqState.answeringLock = false;

  const body = document.getElementById('pq-modal-body');
  if (body) {
    body.innerHTML = `<div class="py-16 text-center font-mono text-xs text-zinc-400 animate-pulse">TEST ARŞİVİ YÜKLENİYOR...</div>`;
  }

  await _loadMyQuizState();

  if (directQuizId && _getQuizById(directQuizId)) {
    startPersonalityQuiz(directQuizId);
    return;
  }
  _renderPqModal();
};

window.closePersonalityQuizzesModal = function() {
  closeBackdropModal('personality-quiz-modal');
};

window.pqSetCategory = function(cat) {
  _pqState.category = cat;
  _renderPqModal();
};

window.pqSetSearch = function(val) {
  _pqState.search = String(val || '');
  _renderPqHubGridOnly();
};

window.pqBackToHub = function() {
  _pqState.view = 'hub';
  _pqState.activeQuizId = null;
  _pqState.qIndex = 0;
  _pqState.answers = [];
  _pqState.answeringLock = false;
  _renderPqModal();
};

/* ==========================================================================
   HUB RENDERER (STAGGERED ANIMATED CARDS + LIVE TMDB BACKDROPS)
   ========================================================================== */

function _getFilteredQuizzes() {
  const all = window.PERSONALITY_QUIZZES || [];
  const q = (_pqState.search || '').trim().toLocaleLowerCase('tr');
  return all.filter(item => {
    if (_pqState.category === 'done') {
      if (!_pqState.userResults[item.id]) return false;
    } else if (_pqState.category !== 'all' && item.category !== _pqState.category) {
      return false;
    }
    if (q) {
      const hay = `${item.title} ${item.subtitle} ${(item.results || []).map(r => r.name).join(' ')}`.toLocaleLowerCase('tr');
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function _renderPqHubCardsHtml(list) {
  if (!list.length) {
    return `<div class="py-12 text-center font-mono text-xs text-zinc-500 border border-dashed border-white/10 rounded-xl">Aramana uygun test bulunamadı.</div>`;
  }
  return `
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      ${list.map((quiz, idx) => {
        const done = _pqState.userResults[quiz.id];
        const pinned = _pqState.userShowcase.includes(quiz.id);
        const catObj = (window.PERSONALITY_QUIZ_CATEGORIES || []).find(c => c.id === quiz.category);
        const accentColor = done ? (done.color || '#c8a96e') : '#d4b06a';
        const delayMs = Math.min(idx, 14) * 26;
        return `
          <div class="pq-hub-card pq-card-anim group relative rounded-xl overflow-hidden border bg-[#111115] flex flex-col" style="animation-delay:${delayMs}ms;border-color:${done ? `${accentColor}44` : 'rgba(255,255,255,0.1)'};">
            ${done ? `<span class="absolute inset-x-0 top-0 h-[2px] z-20" style="background:${accentColor};"></span>` : ''}
            <div class="relative h-36 bg-zinc-900 overflow-hidden cursor-pointer" onclick="startPersonalityQuiz('${quiz.id}')">
              <div data-pq-tmdb="${escapeAttr(quiz.tmdb || '')}" class="absolute inset-0 bg-cover bg-center opacity-0 transition-all duration-700 group-hover:scale-110"></div>
              <div class="absolute inset-0 bg-gradient-to-t from-[#111115] via-[#111115]/70 to-black/25"></div>
              <div class="absolute top-2.5 left-2.5 flex items-center gap-1.5 z-10">
                <span class="px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-sm border border-white/15 font-mono text-[9px] text-zinc-200 tracking-widest uppercase">${escapeHtml(catObj ? catObj.label : quiz.category)}</span>
              </div>
              <div class="absolute top-2.5 right-2.5 z-10">
                <span class="px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-sm border border-white/10 font-mono text-[9px] text-zinc-400">${quiz.questions.length} SORU</span>
              </div>
              <div class="absolute bottom-2.5 left-3.5 right-3.5 z-10">
                <h4 class="font-display text-[21px] sm:text-[22px] text-white tracking-wide leading-[1.08] drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] line-clamp-2 group-hover:text-[#e2caa0] transition-colors">${escapeHtml(quiz.title)}</h4>
              </div>
            </div>
            <div class="p-3.5 flex-1 flex flex-col justify-between gap-3">
              <p class="text-xs text-zinc-400 leading-relaxed line-clamp-2">${escapeHtml(quiz.subtitle)}</p>
              ${done ? `
                <div class="flex items-center justify-between gap-2 pt-2.5 border-t border-white/10">
                  <button type="button" onclick="pqOpenSavedResult('${quiz.id}')" class="flex items-center gap-2.5 min-w-0 text-left hover:opacity-90 cursor-pointer">
                    ${_renderQuizCrestSvg(done.crest, accentColor, done.icon, 32)}
                    <div class="min-w-0">
                      <p class="font-mono text-[8px] text-zinc-500 uppercase tracking-widest leading-none">SONUCUN</p>
                      <p class="font-mono text-xs font-bold truncate mt-0.5" style="color:${accentColor};">${escapeHtml(done.resultName)}</p>
                    </div>
                  </button>
                  <button type="button" onclick="toggleQuizShowcasePin('${quiz.id}')" title="${pinned ? 'Profil vitrininden kaldır' : 'Profil vitrininde sergile'}" class="px-2.5 py-1.5 rounded-lg font-mono text-[9px] font-bold tracking-wider uppercase border transition-all cursor-pointer shrink-0 ${
                    pinned
                      ? 'bg-[#c8a96e]/20 border-[#c8a96e]/65 text-[#e2caa0]'
                      : 'bg-white/[0.04] border-white/15 text-zinc-300 hover:text-white hover:border-white/40'
                  }">${pinned ? '★ VİTRİNDE' : '+ SERGİLE'}</button>
                </div>
              ` : `
                <button type="button" onclick="startPersonalityQuiz('${quiz.id}')" class="w-full py-2.5 rounded-lg bg-white/[0.05] group-hover:bg-white text-zinc-200 group-hover:text-black border border-white/10 group-hover:border-white font-mono text-[10px] font-bold tracking-widest uppercase transition-all cursor-pointer">
                  TESTE BAŞLA →
                </button>
              `}
            </div>
          </div>`;
      }).join('')}
    </div>`;
}

function _renderPqHubGridOnly() {
  const gridWrap = document.getElementById('pq-hub-grid');
  if (!gridWrap) return;
  const list = _getFilteredQuizzes();
  gridWrap.innerHTML = _renderPqHubCardsHtml(list);
  _hydrateVisibleQuizBackdrops(gridWrap);
}

function _renderPqModal() {
  const titleEl = document.getElementById('pq-modal-title');
  const statsEl = document.getElementById('pq-header-stats');
  const body = document.getElementById('pq-modal-body');
  if (!body) return;

  const totalQuizzes = (window.PERSONALITY_QUIZZES || []).length;
  const doneCount = Object.keys(_pqState.userResults || {}).length;
  const pinCount = (_pqState.userShowcase || []).length;

  if (statsEl) {
    statsEl.textContent = `${doneCount}/${totalQuizzes} ÇÖZÜLDÜ · ${pinCount}/${QUIZ_MAX_SHOWCASE} VİTRİNDE`;
  }

  /* ---- VIEW 1: HUB ---- */
  if (_pqState.view === 'hub') {
    if (titleEl) titleEl.textContent = 'KİŞİLİK TESTLERİ';
    const cats = [
      ...(window.PERSONALITY_QUIZ_CATEGORIES || []),
      { id: 'done', label: `✓ ÇÖZDÜKLERİM (${doneCount})` }
    ];
    const list = _getFilteredQuizzes();

    body.innerHTML = `
      <div class="space-y-4">
        <div class="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
          <div class="relative flex-1">
            <svg class="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input type="text" value="${escapeAttr(_pqState.search)}" oninput="pqSetSearch(this.value)" placeholder="Test ara (LOTR, GoT, Ejderha, Harry Potter, Dune, Anime...)" class="kf-input !pl-9 !py-2.5 !text-xs" />
          </div>
          <div class="flex items-center gap-2 font-mono text-[10px] text-zinc-400 shrink-0 px-3.5 py-2.5 rounded-lg bg-white/[0.03] border border-white/10">
            <span>İLK TAMAMLAMA: <strong class="text-[#d4b06a]">+250 ⚡</strong></span>
            <span class="text-zinc-600">|</span>
            <span>VİTRİN: <strong class="text-white">${pinCount}/${QUIZ_MAX_SHOWCASE}</strong></span>
          </div>
        </div>

        <div class="flex flex-nowrap sm:flex-wrap gap-1.5 overflow-x-auto scrollbar-none pb-0.5 -mx-1 px-1">
          ${cats.map(c => {
            const active = _pqState.category === c.id;
            return `
              <button type="button" onclick="pqSetCategory('${c.id}')" class="px-3 py-1.5 rounded-lg font-mono text-[10px] tracking-wider uppercase border transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                active
                  ? 'bg-white text-black border-white font-bold shadow-[0_4px_14px_rgba(255,255,255,0.18)]'
                  : 'bg-white/[0.03] text-zinc-400 border-white/10 hover:text-white hover:border-white/25'
              }">${escapeHtml(c.label)}</button>`;
          }).join('')}
        </div>

        <div id="pq-hub-grid">${_renderPqHubCardsHtml(list)}</div>
      </div>`;
    _hydrateVisibleQuizBackdrops(body);
    return;
  }

  /* ---- VIEW 2: ACTIVE QUIZ PLAYER ---- */
  if (_pqState.view === 'play') {
    const quiz = _getQuizById(_pqState.activeQuizId);
    if (!quiz) { pqBackToHub(); return; }
    if (titleEl) titleEl.textContent = quiz.title.toUpperCase();
    const q = quiz.questions[_pqState.qIndex];
    const total = quiz.questions.length;

    body.innerHTML = `
      <div class="max-w-2xl mx-auto space-y-5 py-1">
        <div class="flex items-center justify-between gap-2">
          <button type="button" onclick="pqBackToHub()" class="font-mono text-[11px] text-zinc-400 hover:text-white tracking-wider uppercase cursor-pointer transition-colors">← TESTLERE DÖN</button>
          <span class="font-mono text-[11px] text-[#e2caa0] tracking-widest font-bold">SORU 0${_pqState.qIndex + 1} / 0${total}</span>
        </div>

        <!-- Segmented Animated Step Progress -->
        <div class="grid gap-1.5" style="grid-template-columns:repeat(${total}, minmax(0, 1fr));">
          ${Array.from({ length: total }, (_, i) => `
            <div class="h-1.5 rounded-full overflow-hidden bg-white/10">
              <div class="h-full rounded-full transition-all duration-500 ${i <= _pqState.qIndex ? 'bg-[#d4b06a] w-full' : 'w-0'}"></div>
            </div>`).join('')}
        </div>

        <div class="pq-question-anim relative rounded-2xl overflow-hidden border border-white/15 p-5 sm:p-8 bg-[#111115] shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
          <div data-pq-tmdb="${escapeAttr(quiz.tmdb || '')}" class="absolute inset-0 bg-cover bg-center opacity-0 transition-opacity duration-700 scale-105"></div>
          <div class="absolute inset-0 bg-gradient-to-t from-[#0e0e12] via-[#0e0e12]/88 to-[#0e0e12]/72"></div>
          <div class="relative z-10 space-y-5">
            <div>
              <p class="font-mono text-[10px] text-[#d4b06a] tracking-[0.25em] uppercase">${escapeHtml(quiz.title)}</p>
              <h3 class="font-body text-xl sm:text-2xl font-semibold text-white leading-snug mt-2">${escapeHtml(q.text)}</h3>
            </div>

            <div class="space-y-2.5">
              ${q.options.map((opt, idx) => {
                const letter = ['A', 'B', 'C', 'D', 'E'][idx] || String(idx + 1);
                return `
                  <button type="button" data-pq-opt="${idx}" onclick="pqAnswerQuestion(${idx}, this)" class="pq-option-btn w-full text-left p-3.5 sm:p-4 rounded-xl bg-black/55 backdrop-blur-sm hover:bg-white/[0.09] border border-white/12 hover:border-[#d4b06a]/65 flex items-center gap-3.5 group cursor-pointer">
                    <span class="w-8 h-8 rounded-lg bg-white/[0.06] group-hover:bg-[#d4b06a] group-hover:text-black border border-white/15 flex items-center justify-center font-mono text-xs font-bold text-zinc-300 shrink-0 transition-colors">${letter}</span>
                    <span class="text-sm sm:text-[15px] text-zinc-200 group-hover:text-white leading-snug">${escapeHtml(opt.label)}</span>
                  </button>`;
              }).join('')}
            </div>

            ${_pqState.qIndex > 0 ? `
              <div class="pt-1">
                <button type="button" onclick="pqPrevQuestion()" class="font-mono text-[10px] text-zinc-400 hover:text-white tracking-wider uppercase cursor-pointer">← ÖNCEKİ SORUYA DÖN</button>
              </div>` : ''}
          </div>
        </div>
      </div>`;
    _hydrateVisibleQuizBackdrops(body);
    return;
  }

  /* ---- VIEW 2.5: DRAMATIC ANALYZING TRANSITION ---- */
  if (_pqState.view === 'analyzing') {
    const quiz = _getQuizById(_pqState.activeQuizId);
    if (titleEl) titleEl.textContent = (quiz?.title || 'SONUÇ').toUpperCase();
    body.innerHTML = `
      <div class="py-24 flex flex-col items-center justify-center text-center gap-4">
        <div class="w-16 h-16 rounded-full border-2 border-white/15 border-t-[#d4b06a] animate-spin"></div>
        <div>
          <p class="font-display text-3xl text-white tracking-widest">SONUCUN HAZIRLANIYOR</p>
          <p class="font-mono text-[11px] text-zinc-400 tracking-wider mt-1">Cevapların eşleştiriliyor...</p>
        </div>
      </div>`;
    return;
  }

  /* ---- VIEW 3: 3D TILT COLLECTOR RESULT CARD ---- */
  if (_pqState.view === 'result' && _pqState.lastResult) {
    const { quiz, res, earnedKarma, breakdown } = _pqState.lastResult;
    if (titleEl) titleEl.textContent = 'SONUÇ KARTI';
    const pinned = _pqState.userShowcase.includes(quiz.id);

    body.innerHTML = `
      <div class="max-w-xl mx-auto py-1 space-y-4 pq-result-reveal">
        <div id="pq-active-collector-card" class="pq-collector-card rounded-2xl overflow-hidden border bg-[#101014] shadow-[0_30px_80px_rgba(0,0,0,0.9)]" style="border-color:${res.color}66;box-shadow:0 28px 72px -12px rgba(0,0,0,0.92), 0 0 46px -18px ${res.color}66;">
          <div class="pq-foil-beam"></div>
          <div class="relative h-52 bg-zinc-900 overflow-hidden">
            <div data-pq-tmdb="${escapeAttr(quiz.tmdb || '')}" class="absolute inset-0 bg-cover bg-center opacity-0 transition-opacity duration-700 scale-105"></div>
            <div class="absolute inset-0" style="background:linear-gradient(180deg, rgba(10,10,14,0.2) 0%, rgba(16,16,20,0.68) 60%, #101014 100%);"></div>
            <div class="absolute inset-0" style="background:radial-gradient(circle at 20% 85%, ${res.color}30, transparent 58%);"></div>

            <div class="absolute top-3.5 left-4 right-4 flex items-center justify-between gap-2 z-10">
              <span class="px-2.5 py-1 rounded-md bg-black/75 backdrop-blur-sm border border-white/15 font-mono text-[9px] text-zinc-200 tracking-[0.22em] uppercase">${escapeHtml(quiz.title)}</span>
              ${earnedKarma ? `<span class="px-2.5 py-1 rounded-md bg-emerald-500/20 border border-emerald-400/50 font-mono text-[10px] font-bold text-emerald-300">+${earnedKarma} ⚡ KARMA</span>` : ''}
            </div>

            <div class="absolute bottom-4 left-5 right-5 flex items-end gap-4 z-10">
              ${_renderQuizCrestSvg(res.crest, res.color, res.icon, 74, true)}
              <div class="min-w-0 pb-1">
                <p class="font-mono text-[10px] font-bold tracking-[0.28em] uppercase" style="color:${res.color};">${escapeHtml(res.tag)}</p>
                <h3 class="font-display text-4xl sm:text-5xl text-white tracking-wider leading-none mt-1 drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">${escapeHtml(res.name)}</h3>
              </div>
            </div>
          </div>

          <div class="p-5 sm:p-6 space-y-4 relative z-10">
            <blockquote class="border-l-2 pl-3.5 py-0.5 font-editorial italic text-xl text-zinc-100 leading-snug" style="border-color:${res.color};">
              "${escapeHtml(res.quote)}"
            </blockquote>

            <p class="text-sm text-zinc-300 leading-relaxed">${escapeHtml(res.desc)}</p>

            <div class="flex flex-wrap gap-2">
              ${(res.traits || []).map(t => `
                <span class="px-2.5 py-1 rounded-md font-mono text-[10px] font-bold tracking-wider uppercase border" style="background:${res.color}18;border-color:${res.color}48;color:${res.color};">${escapeHtml(t)}</span>
              `).join('')}
            </div>

            ${Array.isArray(breakdown) && breakdown.length > 1 ? `
              <div class="pt-3 border-t border-white/10 space-y-2">
                <p class="font-mono text-[9px] text-zinc-500 tracking-[0.25em] uppercase">UYUM DAĞILIMI</p>
                ${breakdown.slice(0, 3).map((b, i) => `
                  <div class="space-y-1">
                    <div class="flex items-center justify-between font-mono text-[10px]">
                      <span class="${i === 0 ? 'text-white font-bold' : 'text-zinc-400'}">${escapeHtml(b.name)}</span>
                      <span style="color:${i === 0 ? res.color : '#a1a1aa'};">%${b.pct}</span>
                    </div>
                    <div class="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
                      <div class="pq-match-fill h-full rounded-full" style="width:${b.pct}%;background:${i === 0 ? res.color : 'rgba(255,255,255,0.28)'};"></div>
                    </div>
                  </div>
                `).join('')}
              </div>` : ''}

            <div class="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button type="button" onclick="toggleQuizShowcasePin('${quiz.id}')" class="py-2.5 px-4 rounded-xl font-mono text-xs font-bold tracking-wider uppercase border transition-all cursor-pointer ${
                pinned
                  ? 'bg-[#c8a96e]/20 border-[#c8a96e] text-[#e2caa0]'
                  : 'bg-white text-black border-white hover:bg-zinc-200'
              }">${pinned ? '★ PROFİL VİTRİNİNDE SERGİLENİYOR' : '+ PROFİL VİTRİNİNDE SERGİLE'}</button>
              <div class="grid grid-cols-2 gap-2">
                <button type="button" onclick="startPersonalityQuiz('${quiz.id}')" class="py-2.5 px-3 rounded-xl bg-white/[0.05] hover:bg-white/10 border border-white/15 font-mono text-[11px] text-zinc-200 uppercase cursor-pointer transition-colors">TEKRAR ÇÖZ</button>
                <button type="button" onclick="pqBackToHub()" class="py-2.5 px-3 rounded-xl bg-white/[0.05] hover:bg-white/10 border border-white/15 font-mono text-[11px] text-zinc-200 uppercase cursor-pointer transition-colors">TÜM TESTLER</button>
              </div>
            </div>
          </div>
        </div>
      </div>`;
    _hydrateVisibleQuizBackdrops(body);
    _bindPqCollectorTilt(document.getElementById('pq-active-collector-card'));
  }
}

/* ==========================================================================
   QUIZ FLOW & SCORING
   ========================================================================== */

window.startPersonalityQuiz = function(quizId) {
  const quiz = _getQuizById(quizId);
  if (!quiz) return;
  _pqState.view = 'play';
  _pqState.activeQuizId = quizId;
  _pqState.qIndex = 0;
  _pqState.answers = [];
  _pqState.answeringLock = false;
  _pqState.lastResult = null;
  if (typeof playSfx === 'function') playSfx('tick', 0.45);
  _renderPqModal();
};

window.pqPrevQuestion = function() {
  if (_pqState.answeringLock) return;
  if (_pqState.qIndex > 0) {
    _pqState.qIndex--;
    _pqState.answers.pop();
    _renderPqModal();
  }
};

window.pqAnswerQuestion = async function(optIdx, btnEl = null) {
  if (_pqState.answeringLock) return;
  const quiz = _getQuizById(_pqState.activeQuizId);
  if (!quiz) return;
  const q = quiz.questions[_pqState.qIndex];
  if (!q || !q.options[optIdx]) return;

  _pqState.answeringLock = true;
  if (btnEl) btnEl.classList.add('pq-selected');
  _pqState.answers.push(q.options[optIdx].scores || {});
  if (typeof playSfx === 'function') playSfx('tick', 0.35);

  await new Promise(r => setTimeout(r, 175));

  if (_pqState.qIndex + 1 < quiz.questions.length) {
    _pqState.qIndex++;
    _pqState.answeringLock = false;
    _renderPqModal();
    return;
  }

  // Show brief analyzing transition for dramatic reveal feel
  _pqState.view = 'analyzing';
  _renderPqModal();

  // Tally weighted scores across all questions
  const totals = {};
  (quiz.results || []).forEach(r => { totals[r.id] = 0; });
  _pqState.answers.forEach(scMap => {
    Object.entries(scMap).forEach(([rid, pts]) => {
      if (totals[rid] !== undefined) totals[rid] += Number(pts) || 0;
    });
  });

  const sorted = [...quiz.results].sort((a, b) => (totals[b.id] || 0) - (totals[a.id] || 0));
  const winner = sorted[0] || quiz.results[0];

  // Build normalized top-3 percentage breakdown
  const top3 = sorted.slice(0, 3);
  const rawSum = top3.reduce((acc, r) => acc + Math.max(1, totals[r.id] || 0), 0) || 1;
  let rem = 100;
  const breakdown = top3.map((r, i) => {
    const pct = i === top3.length - 1 ? Math.max(1, rem) : Math.max(1, Math.round((Math.max(1, totals[r.id] || 0) / rawSum) * 100));
    rem -= pct;
    return { id: r.id, name: r.name, pct };
  });

  const [earnedKarma] = await Promise.all([
    _saveQuizResultToFirebase(quiz, winner, breakdown),
    new Promise(r => setTimeout(r, 420))
  ]);

  _pqState.lastResult = { quiz, res: winner, earnedKarma, breakdown };
  _pqState.view = 'result';
  _pqState.answeringLock = false;
  if (typeof playSfx === 'function') playSfx('win', 0.65);
  _renderPqModal();
};

window.pqOpenSavedResult = function(quizId) {
  const saved = _pqState.userResults[quizId];
  const meta = saved ? _getQuizResultMeta(quizId, saved.resultId) : null;
  if (!meta) { startPersonalityQuiz(quizId); return; }
  _pqState.lastResult = {
    quiz: meta.quiz,
    res: meta.res,
    earnedKarma: 0,
    breakdown: Array.isArray(saved.breakdown) ? saved.breakdown : null
  };
  _pqState.view = 'result';
  _renderPqModal();
};

async function _saveQuizResultToFirebase(quiz, res, breakdown = null) {
  const me = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
  if (!me || typeof database === 'undefined') return 0;
  const safe = toSafeNick(me);
  const isFirstCompletion = !_pqState.userResults[quiz.id];

  const record = {
    quizId: quiz.id,
    quizTitle: quiz.title,
    category: quiz.category,
    resultId: res.id,
    resultName: res.name,
    resultTag: res.tag || '',
    icon: res.icon || '★',
    color: res.color || '#c8a96e',
    crest: res.crest || 'shield',
    breakdown: Array.isArray(breakdown) ? breakdown : [],
    takenAt: Date.now()
  };

  _pqState.userResults[quiz.id] = record;

  let showcaseChanged = false;
  if (!_pqState.userShowcase.includes(quiz.id) && _pqState.userShowcase.length < 4) {
    _pqState.userShowcase = [..._pqState.userShowcase, quiz.id];
    showcaseChanged = true;
  }

  try {
    const writes = [database.ref(`kullanicilar/${safe}/quizResults/${quiz.id}`).set(record)];
    if (showcaseChanged) {
      writes.push(database.ref(`kullanicilar/${safe}/quizShowcase`).set(_pqState.userShowcase));
    }
    await Promise.all(writes);

    let earned = 0;
    if (isFirstCompletion && typeof addKarma === 'function') {
      await addKarma(me, 250, `Kişilik Testi: ${quiz.title}`);
      earned = 250;
    }

    if (typeof window._refreshProfileQuizShowcaseIfSelf === 'function') {
      window._refreshProfileQuizShowcaseIfSelf(_pqState.userResults, _pqState.userShowcase);
    }
    return earned;
  } catch (e) {
    console.error('Quiz save failed:', e);
    return 0;
  }
}

window.toggleQuizShowcasePin = async function(quizId) {
  const me = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
  if (!me) { showToast('Profil vitrinini düzenlemek için giriş yapmalısın.'); return; }
  if (!_pqState.userResults[quizId]) {
    showToast('Önce bu testi tamamlamalısın.');
    return;
  }

  const idx = _pqState.userShowcase.indexOf(quizId);
  if (idx >= 0) {
    _pqState.userShowcase.splice(idx, 1);
    showToast('Profil vitrininden kaldırıldı.');
  } else {
    if (_pqState.userShowcase.length >= QUIZ_MAX_SHOWCASE) {
      showToast(`Vitrine en fazla ${QUIZ_MAX_SHOWCASE} rozet sabitleyebilirsin. Önce birini kaldır.`);
      return;
    }
    _pqState.userShowcase.push(quizId);
    showToast('✓ Profil vitrinine sabitlendi!', true);
  }

  const safe = toSafeNick(me);
  try {
    await database.ref(`kullanicilar/${safe}/quizShowcase`).set(_pqState.userShowcase);
  } catch (e) {}

  if (typeof window._refreshProfileQuizShowcaseIfSelf === 'function') {
    window._refreshProfileQuizShowcaseIfSelf(_pqState.userResults, _pqState.userShowcase);
  }
  _renderPqModal();
};

/* ==========================================================================
   PROFILE PAGE SHOWCASE RENDERER (RICH ANIMATED 6-BADGE HERALDIC STRIP)
   ========================================================================== */

let _profileShowcaseCtx = { targetNick: '', isOwner: false, results: {}, showcase: [] };

window._refreshProfileQuizShowcaseIfSelf = function(results, showcase) {
  if (!_profileShowcaseCtx.isOwner) return;
  renderProfileQuizShowcase(_profileShowcaseCtx.targetNick, {
    quizResults: results,
    quizShowcase: showcase
  }, true);
};

window.renderProfileQuizShowcase = function(targetNick, userData, isOwner) {
  const wrap = document.getElementById('up-quiz-showcase-wrap');
  if (!wrap) return;

  const results = (userData && userData.quizResults && typeof userData.quizResults === 'object') ? userData.quizResults : {};
  const allEntries = Object.values(results).filter(r => r && r.quizId && r.resultName);
  allEntries.sort((a, b) => (Number(b.takenAt) || 0) - (Number(a.takenAt) || 0));

  const rawShow = Array.isArray(userData?.quizShowcase) ? userData.quizShowcase : [];
  let pinnedIds = rawShow.filter(id => results[id]).slice(0, QUIZ_MAX_SHOWCASE);
  if (!pinnedIds.length && allEntries.length) {
    pinnedIds = allEntries.slice(0, Math.min(4, allEntries.length)).map(r => r.quizId);
  }

  _profileShowcaseCtx = { targetNick, isOwner, results, showcase: pinnedIds };

  if (!allEntries.length && !isOwner) {
    wrap.classList.add('hidden');
    wrap.innerHTML = '';
    return;
  }

  wrap.classList.remove('hidden');
  const totalCatalog = (window.PERSONALITY_QUIZZES || []).length || 54;

  if (!allEntries.length && isOwner) {
    wrap.innerHTML = `
      <div class="kf-surface p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <p class="font-mono text-[10px] text-[#d4b06a] tracking-[0.25em] uppercase">KİMLİK VİTRİNİ · ${totalCatalog} KİŞİLİK TESTİ</p>
          <p class="text-sm text-zinc-300 mt-1">Hangi LOTR ırkı, GoT hanedanı, ejderhası ya da Hogwarts evisin? Testleri çözüp favori 6 sonucunu profilinde sergileyebilirsin.</p>
        </div>
        <button type="button" onclick="openPersonalityQuizzesModal()" class="kf-btn kf-btn-white px-4 py-2 text-base shrink-0">TESTLERE BAŞLA →</button>
      </div>`;
    return;
  }

  const pinnedItems = pinnedIds.map(id => results[id]).filter(Boolean);

  wrap.innerHTML = `
    <div class="kf-surface p-4 sm:p-5">
      <div class="flex flex-wrap items-center justify-between gap-2.5 mb-3.5">
        <div class="flex items-center gap-2.5">
          <h3 class="section-title !text-xl">KİMLİK <span>VİTRİNİ</span></h3>
          <span class="font-mono text-[10px] px-2 py-0.5 rounded bg-white/[0.05] border border-white/10 text-zinc-300">${allEntries.length} / ${totalCatalog}</span>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" onclick="openUserAllQuizResultsModal()" class="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/10 border border-white/12 font-mono text-[10px] text-zinc-300 hover:text-white tracking-wider uppercase cursor-pointer transition-colors">
            TÜMÜ (${allEntries.length})
          </button>
          ${isOwner ? `
            <button type="button" onclick="openPersonalityQuizzesModal()" class="px-3 py-1.5 rounded-lg bg-[#c8a96e]/15 hover:bg-[#c8a96e]/25 border border-[#c8a96e]/40 font-mono text-[10px] font-bold text-[#e2caa0] tracking-wider uppercase cursor-pointer transition-colors">
              + TEST ÇÖZ / DÜZENLE
            </button>` : ''}
        </div>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        ${pinnedItems.map((item, idx) => {
          const c = item.color || '#c8a96e';
          const quiz = _getQuizById(item.quizId);
          const shortQ = _shortQuizLabel(quiz?.title || item.quizTitle);
          return `
            <button type="button" onclick="inspectProfileQuizCard('${escapeAttr(item.quizId)}')" class="pq-showcase-badge pq-card-anim group relative text-left rounded-xl p-3.5 bg-[#101014] hover:bg-[#15151b] border border-white/10 hover:border-white/30 flex flex-col justify-between gap-3 overflow-hidden cursor-pointer" style="animation-delay:${idx * 45}ms;border-top-color:${c}99;">
              ${quiz?.tmdb ? `<div data-pq-tmdb="${escapeAttr(quiz.tmdb)}" class="absolute inset-0 bg-cover bg-center opacity-0 transition-opacity duration-700" style="filter:saturate(0.85) brightness(0.26);"></div>` : ''}
              <div class="absolute inset-0 pointer-events-none" style="background:linear-gradient(180deg, ${c}16 0%, rgba(16,16,20,0.84) 55%, rgba(12,12,16,0.96) 100%);"></div>
              <span class="absolute inset-x-0 top-0 h-[2px] z-10" style="background:${c};"></span>

              <div class="relative z-10 flex items-center justify-between gap-1.5">
                ${_renderQuizCrestSvg(item.crest, c, item.icon, 40)}
                <span class="font-mono text-[8px] text-zinc-400 uppercase tracking-widest text-right leading-tight line-clamp-2">${escapeHtml(shortQ)}</span>
              </div>

              <div class="relative z-10 min-w-0">
                <p class="font-display text-xl text-white tracking-wider leading-tight truncate group-hover:text-[#e2caa0] transition-colors">${escapeHtml(item.resultName)}</p>
                <p class="font-mono text-[9px] truncate mt-0.5" style="color:${c};">${escapeHtml(item.resultTag || '')}</p>
              </div>
            </button>`;
        }).join('')}
      </div>
    </div>`;
  _hydrateVisibleQuizBackdrops(wrap);
};

window.inspectProfileQuizCard = function(quizId) {
  const saved = _profileShowcaseCtx.results[quizId];
  if (!saved) return;
  _ensureQuizInspectModalDom();
  const meta = _getQuizResultMeta(quizId, saved.resultId);
  const quiz = meta?.quiz;
  const res = meta?.res;

  const eyebrow = document.getElementById('qi-eyebrow');
  const title = document.getElementById('qi-title');
  const body = document.getElementById('qi-body');
  if (eyebrow) eyebrow.textContent = `${String(_profileShowcaseCtx.targetNick || '').toUpperCase()} · KİMLİK KARTI`;
  if (title) title.textContent = (quiz?.title || saved.quizTitle || 'TEST SONUCU').toUpperCase();

  const color = res?.color || saved.color || '#c8a96e';
  if (body) {
    body.innerHTML = `
      <div class="space-y-4 pq-result-reveal">
        <div id="qi-collector-card" class="pq-collector-card rounded-2xl overflow-hidden border bg-[#101014]" style="border-color:${color}66;box-shadow:0 24px 60px -10px rgba(0,0,0,0.9), 0 0 40px -16px ${color}55;">
          <div class="pq-foil-beam"></div>
          <div class="relative h-44 bg-zinc-900 overflow-hidden">
            ${quiz?.tmdb ? `<div data-pq-tmdb="${escapeAttr(quiz.tmdb)}" class="absolute inset-0 bg-cover bg-center opacity-0 transition-opacity duration-700"></div>` : ''}
            <div class="absolute inset-0" style="background:linear-gradient(180deg, rgba(10,10,14,0.2) 0%, rgba(16,16,20,0.68) 60%, #101014 100%);"></div>
            <div class="absolute bottom-3.5 left-5 right-5 flex items-end gap-4 z-10">
              ${_renderQuizCrestSvg(res?.crest || saved.crest, color, res?.icon || saved.icon, 66, true)}
              <div class="min-w-0 pb-0.5">
                <p class="font-mono text-[10px] font-bold tracking-[0.24em] uppercase" style="color:${color};">${escapeHtml(res?.tag || saved.resultTag || '')}</p>
                <h4 class="font-display text-4xl text-white tracking-wider leading-none mt-0.5">${escapeHtml(res?.name || saved.resultName)}</h4>
              </div>
            </div>
          </div>
          <div class="p-5 space-y-3 relative z-10">
            ${res?.quote ? `<blockquote class="border-l-2 pl-3 font-editorial italic text-lg text-zinc-100" style="border-color:${color};">"${escapeHtml(res.quote)}"</blockquote>` : ''}
            ${res?.desc ? `<p class="text-sm text-zinc-300 leading-relaxed">${escapeHtml(res.desc)}</p>` : ''}
            ${res?.traits ? `<div class="flex flex-wrap gap-1.5 pt-1">${res.traits.map(t => `<span class="px-2.5 py-1 rounded-md font-mono text-[10px] font-bold uppercase border" style="background:${color}18;border-color:${color}48;color:${color};">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-end gap-2">
          <button type="button" onclick="closeBackdropModal('quiz-inspect-modal'); openPersonalityQuizzesModal('all', '${escapeAttr(quizId)}');" class="kf-btn kf-btn-white px-4 py-2 text-sm">
            ${_profileShowcaseCtx.isOwner ? 'BU TESTİ TEKRAR ÇÖZ' : 'SEN DE BU TESTİ ÇÖZ →'}
          </button>
        </div>
      </div>`;
    _hydrateVisibleQuizBackdrops(body);
    _bindPqCollectorTilt(document.getElementById('qi-collector-card'));
  }
  openBackdropModal('quiz-inspect-modal');
};

window.openUserAllQuizResultsModal = function() {
  _ensureQuizInspectModalDom();
  const entries = Object.values(_profileShowcaseCtx.results || {}).filter(r => r && r.quizId && r.resultName);
  entries.sort((a, b) => (Number(b.takenAt) || 0) - (Number(a.takenAt) || 0));

  const eyebrow = document.getElementById('qi-eyebrow');
  const title = document.getElementById('qi-title');
  const body = document.getElementById('qi-body');
  if (eyebrow) eyebrow.textContent = `${String(_profileShowcaseCtx.targetNick || '').toUpperCase()} · ${entries.length} SONUÇ`;
  if (title) title.textContent = 'TÜM TEST SONUÇLARI';

  if (body) {
    body.innerHTML = `
      <div class="space-y-3">
        <input type="text" placeholder="Sonuçlarda ara..." oninput="filterUserQuizInspectList(this.value)" class="kf-input !py-2 !text-xs" />
        <div id="qi-all-list" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          ${entries.map((item, idx) => {
            const c = item.color || '#c8a96e';
            const pinned = (_profileShowcaseCtx.showcase || []).includes(item.quizId);
            const quiz = _getQuizById(item.quizId);
            return `
              <button type="button" data-qi-search="${escapeAttr(((quiz?.title || item.quizTitle) + ' ' + item.resultName + ' ' + (item.resultTag || '')).toLocaleLowerCase('tr'))}" onclick="inspectProfileQuizCard('${escapeAttr(item.quizId)}')" class="pq-card-anim text-left p-3 rounded-xl bg-[#101014] hover:bg-[#17171e] border border-white/10 hover:border-white/30 flex items-center gap-3 transition-all cursor-pointer" style="animation-delay:${Math.min(idx, 12) * 24}ms;">
                ${_renderQuizCrestSvg(item.crest, c, item.icon, 42)}
                <div class="min-w-0 flex-1">
                  <div class="flex items-center justify-between gap-1">
                    <p class="font-mono text-[9px] text-zinc-500 uppercase truncate">${escapeHtml(_shortQuizLabel(quiz?.title || item.quizTitle))}</p>
                    ${pinned ? `<span class="font-mono text-[8px] text-[#d4b06a] shrink-0">★ VİTRİN</span>` : ''}
                  </div>
                  <p class="font-display text-xl text-white tracking-wider leading-tight truncate">${escapeHtml(item.resultName)}</p>
                  <p class="font-mono text-[9px] truncate" style="color:${c};">${escapeHtml(item.resultTag || '')}</p>
                </div>
              </button>`;
          }).join('')}
        </div>
      </div>`;
  }
  openBackdropModal('quiz-inspect-modal');
};

window.filterUserQuizInspectList = function(val) {
  const q = String(val || '').trim().toLocaleLowerCase('tr');
  document.querySelectorAll('#qi-all-list [data-qi-search]').forEach(el => {
    el.style.display = (!q || (el.getAttribute('data-qi-search') || '').includes(q)) ? '' : 'none';
  });
};
