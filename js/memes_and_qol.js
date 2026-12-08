/* ==========================================================================
   🎭 KADAVRAFLIX MEME ENGINE, CTRL+K PALETTE & QOL UPGRADES (v5.2)
   1. WASTED / YOU DIED / MISSION PASSED / ABSOLUTE CINEMA / ROBERT B. WEIDE
   2. Sohbet Mini Meme Sticker'ları (/cinema, /tbc, /weide, /peak, /copium, /respect)
   3. Konami Kodu (↑↑↓↓←→←→BA) + K Logo 7x + 03:00 Şeytan Saati
   4. Ctrl + K / ⌘ + K Hızlı Komut Çubuğu (Spotlight Search & Actions)
   5. KDF Kulüp Ortalaması Kart Rozeti + Tek Tık +Hedef + Akıllı Devam Et
   6. Ses Mikseri UI Senkronu
   ========================================================================== */

/* ==========================================================================
   1. 🎬 SİNEMA & OYUN MEME OVERLAY'LERİ
   ========================================================================== */

let _memeOverlayTimer = null;

window.triggerCinemaMemeOverlay = function(kind, subtitle = '') {
  let el = document.getElementById('kf-meme-overlay');
  if (!el) {
    el = document.createElement('div');
    el.id = 'kf-meme-overlay';
    document.body.appendChild(el);
  }
  if (_memeOverlayTimer) clearTimeout(_memeOverlayTimer);
  el.className = 'kf-meme-overlay';
  const safeSub = escapeHtml(String(subtitle || '').slice(0, 80));

  let duration = 1850;
  if (kind === 'wasted') {
    if (typeof playSfx === 'function') playSfx('wasted', 0.95);
    el.classList.add('kf-meme-wasted');
    el.innerHTML = `
      <div class="kf-meme-band kf-meme-band-wasted">
        <div class="kf-meme-wasted-title">WASTED</div>
        ${safeSub ? `<p class="font-mono text-xs tracking-[0.34em] text-zinc-200 uppercase mt-2">${safeSub}</p>` : ''}
      </div>`;
    duration = 2000;
  } else if (kind === 'youdied') {
    if (typeof playSfx === 'function') playSfx('wasted', 0.9);
    el.classList.add('kf-meme-youdied');
    el.innerHTML = `
      <div class="kf-meme-band kf-meme-band-souls">
        <div class="kf-meme-souls-title">YOU DIED</div>
        ${safeSub ? `<p class="font-mono text-[11px] tracking-[0.3em] text-red-200/75 uppercase mt-2">${safeSub}</p>` : ''}
      </div>`;
    duration = 2100;
  } else if (kind === 'mission_passed') {
    if (typeof playSfx === 'function') playSfx('mission_passed', 0.9);
    el.classList.add('kf-meme-mission');
    el.innerHTML = `
      <div class="kf-meme-band kf-meme-band-mission">
        <div class="kf-meme-mission-title">MISSION PASSED!</div>
        <div class="font-display text-3xl sm:text-4xl text-white tracking-[0.26em] mt-1">RESPECT +</div>
        ${safeSub ? `<p class="font-mono text-xs tracking-[0.28em] text-amber-200 uppercase mt-2">${safeSub}</p>` : ''}
      </div>`;
    duration = 2150;
  } else if (kind === 'absolute_cinema') {
    if (typeof playSfx === 'function') playSfx('fanfare', 0.72);
    el.classList.add('kf-meme-cinema');
    el.innerHTML = `
      <div class="kf-meme-stamp-card bg-[#09090b]/95 border border-white/30">
        <div class="text-5xl grayscale mb-1.5">🙌</div>
        <div class="font-editorial italic text-4xl sm:text-5xl text-white leading-none">Absolute Cinema.</div>
        ${safeSub ? `<p class="font-mono text-[10px] tracking-[0.26em] text-zinc-400 uppercase mt-2.5 truncate max-w-xs mx-auto">★★★★★ · ${safeSub}</p>` : ''}
      </div>`;
    duration = 1750;
  } else if (kind === 'weide') {
    if (typeof playSfx === 'function') playSfx('weide', 0.85);
    el.classList.add('kf-meme-weide');
    el.innerHTML = `
      <div class="kf-meme-stamp-card bg-[#050814]/96 border border-sky-300/25">
        <p class="font-mono text-[10px] tracking-[0.32em] text-zinc-400 uppercase mb-1">DIRECTED BY</p>
        <div class="font-editorial text-4xl sm:text-5xl text-white leading-none tracking-wide">ROBERT B. WEIDE</div>
        <p class="font-mono text-[9px] tracking-[0.25em] text-zinc-500 uppercase mt-2.5">★☆☆☆☆${safeSub ? ' · ' + safeSub : ''}</p>
      </div>`;
    duration = 1950;
  } else if (kind === 'konami') {
    if (typeof playSfx === 'function') playSfx('konami', 0.9);
    el.classList.add('kf-meme-konami');
    el.innerHTML = `
      <div class="kf-meme-stamp-card bg-[#070414]/96 border-2 border-fuchsia-400 shadow-[0_0_55px_rgba(217,70,239,0.55)]">
        <p class="font-mono text-[10px] tracking-[0.36em] text-cyan-300 uppercase mb-1">↑ ↑ ↓ ↓ ← → ← → B A</p>
        <div class="font-display text-5xl sm:text-6xl text-white tracking-[0.18em] leading-none">KONAMI CODE</div>
        <p class="font-mono text-xs text-fuchsia-300 font-bold tracking-[0.24em] mt-2">+30 LIVES // GİZLİ MİTİK KUPA AÇILDI!</p>
      </div>`;
    duration = 2400;
  }

  requestAnimationFrame(() => el.classList.add('open'));
  _memeOverlayTimer = setTimeout(() => {
    el.classList.remove('open');
    setTimeout(() => { if (!el.classList.contains('open')) el.innerHTML = ''; }, 320);
  }, duration);
};

/* ==========================================================================
   2. 💬 SOHBET MİNİ SİNEMA MEME STİCKER'LARI (/cinema, /tbc, /weide, ...)
   ========================================================================== */

const CHAT_MEME_STICKERS = {
  cinema:  { cmd: '/cinema',  label: '🙌 Absolute Cinema', sfx: 'fanfare' },
  tbc:     { cmd: '/tbc',     label: '⬅ To Be Continued',  sfx: 'tick' },
  weide:   { cmd: '/weide',   label: '🎺 Robert B. Weide', sfx: 'weide' },
  peak:    { cmd: '/peak',    label: '🔥 Peak Fiction',    sfx: 'coin' },
  copium:  { cmd: '/copium',  label: '🫧 Copium',          sfx: 'tick' },
  respect: { cmd: '/respect', label: '[F] Respects',       sfx: 'tick' }
};

window.resolveChatStickerToken = function(rawText) {
  const t = String(rawText || '').trim().toLowerCase();
  for (const [id, meta] of Object.entries(CHAT_MEME_STICKERS)) {
    if (t === meta.cmd || t === `[sticker:${id}]`) return id;
  }
  return null;
};

window.renderChatStickerHtml = function(stickerId) {
  switch (stickerId) {
    case 'cinema':
      return `<div class="kf-chat-sticker kf-cs-cinema"><span class="text-2xl grayscale">🙌</span><div><p class="font-editorial italic text-xl text-white leading-none">Absolute Cinema.</p><p class="font-mono text-[8px] tracking-[0.28em] text-zinc-400 uppercase mt-0.5">35MM ONAYLI</p></div></div>`;
    case 'tbc':
      return `<div class="kf-chat-sticker kf-cs-tbc"><span class="kf-tbc-arrow">To Be Continued</span><span class="font-mono text-[8px] text-amber-200/80 tracking-widest block mt-1">♪ ROUNDABOUT INTENSIFIES</span></div>`;
    case 'weide':
      return `<div class="kf-chat-sticker kf-cs-weide"><p class="font-mono text-[8px] tracking-[0.28em] text-zinc-400 uppercase">DIRECTED BY</p><p class="font-editorial text-xl text-white leading-tight">ROBERT B. WEIDE</p></div>`;
    case 'peak':
      return `<div class="kf-chat-sticker kf-cs-peak"><span class="text-2xl">🔥</span><div><p class="font-display text-2xl text-amber-300 tracking-[0.16em] leading-none">PEAK FICTION</p><p class="font-mono text-[8px] text-orange-200/80 uppercase tracking-widest">ZİRVE SENARYO</p></div></div>`;
    case 'copium':
      return `<div class="kf-chat-sticker kf-cs-copium"><span class="text-2xl">🫧</span><div><p class="font-display text-2xl text-cyan-300 tracking-[0.16em] leading-none">MAXIMUM COPIUM</p><p class="font-mono text-[8px] text-cyan-200/75 uppercase tracking-widest">OKSİJEN %99.9</p></div></div>`;
    case 'respect':
      return `<div class="kf-chat-sticker kf-cs-respect"><kbd class="px-2 py-0.5 rounded bg-white text-black font-mono font-black text-sm">F</kbd><div><p class="font-mono text-[11px] font-bold text-white tracking-[0.2em] uppercase leading-none">RESPECTS PAID</p><p class="font-mono text-[8px] text-zinc-400 uppercase mt-0.5">SAYGI DURUŞU</p></div></div>`;
    default:
      return '';
  }
};

window.toggleChatStickerBar = function() {
  const bar = document.getElementById('chat-sticker-bar');
  if (!bar) return;
  if (!bar.dataset.built) {
    bar.dataset.built = '1';
    bar.innerHTML = Object.entries(CHAT_MEME_STICKERS).map(([id, m]) => `
      <button type="button" onclick="sendChatSticker('${id}')" class="px-2.5 py-1 rounded-md bg-white/[0.06] hover:bg-purple-600/35 border border-white/10 hover:border-purple-400/50 font-mono text-[10px] text-zinc-200 whitespace-nowrap transition-colors cursor-pointer">${escapeHtml(m.label)}</button>
    `).join('');
  }
  bar.classList.toggle('hidden');
};

window.sendChatSticker = function(stickerId) {
  const meta = CHAT_MEME_STICKERS[stickerId];
  const inp = document.getElementById('chat-input');
  if (!meta || !inp) return;
  inp.value = meta.cmd;
  document.getElementById('chat-sticker-bar')?.classList.add('hidden');
  if (typeof sendChatMessage === 'function') sendChatMessage();
};

/* ==========================================================================
   3. 🕹️ KONAMI KODU, LOGO 7X TIKLAMA & 03:00 ŞEYTAN SAATİ
   ========================================================================== */

const _KONAMI_SEQ = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
let _konamiPos = 0;
let _logoClickTimes = [];

document.addEventListener('keydown', (e) => {
  const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  const k = String(e.key || '').toLowerCase();
  if (k === _KONAMI_SEQ[_konamiPos]) {
    _konamiPos++;
    if (_konamiPos >= _KONAMI_SEQ.length) {
      _konamiPos = 0;
      triggerCinemaMemeOverlay('konami');
      if (typeof unlockSecretAchievement === 'function') unlockSecretAchievement('sec_konami');
    }
  } else {
    _konamiPos = (k === _KONAMI_SEQ[0]) ? 1 : 0;
  }
});

window.onBrandLogoClick = function() {
  const now = Date.now();
  _logoClickTimes = _logoClickTimes.filter(t => now - t < 4000);
  _logoClickTimes.push(now);
  if (_logoClickTimes.length >= 7) {
    _logoClickTimes = [];
    if (typeof playSfx === 'function') playSfx('observer', 0.65);
    const logo = document.getElementById('nav-brand-emblem');
    if (logo && window.gsap) {
      gsap.fromTo(logo, { rotation: 0, scale: 1 }, { rotation: 360, scale: 1.25, duration: 0.55, yoyo: true, repeat: 1, ease: 'power2.inOut' });
    }
    if (typeof unlockSecretAchievement === 'function') unlockSecretAchievement('sec_logo_spam');
  }
};

window.checkDemonHourSecret = function() {
  if (!getCurrentUser()) return;
  const hr = new Date().getHours();
  if (hr === 3 && typeof unlockSecretAchievement === 'function') {
    unlockSecretAchievement('sec_3am_demon');
  }
};

/* ==========================================================================
   4. ⌨️ CTRL + K / ⌘ + K HIZLI KOMUT ÇUBUĞU (COMMAND PALETTE)
   ========================================================================== */

let _cmdOpen = false;
let _cmdItems = [];
let _cmdActiveIdx = 0;
let _cmdSearchTimer = null;

function _getStaticCommands() {
  const isAdm = isAdminUser(getCurrentUser());
  const list = [
    { icon: '🎬', title: 'Keşfet (Anasayfa)', sub: 'Saf sinema akışı', run: () => switchView('home') },
    { icon: '🎭', title: 'Kulüp Salonu', sub: 'Gecenin Seansı, Kör Gösterim, Galalar, Şeref Kürsüsü', run: () => switchView('club') },
    { icon: '📚', title: 'Seri Koleksiyonları (TMDB Canlı)', sub: 'Tüm resmi film serilerini TMDB’den ara, sırayla takip et', run: () => openSagaCollectionsModal('tmdb_series') },
    { icon: '🎥', title: 'Kült Yönetmen Filmografileri (TMDB)', sub: 'Nolan, Kubrick, Tarkovsky, Lynch, Miyazaki ve tüm yönetmenler', run: () => openSagaCollectionsModal('tmdb_directors') },
    { icon: '🪦', title: 'Kadavra Mezarlığı', sub: 'Fişi çekilenler & Press [F] to Pay Respects', run: () => openGraveyardModal() },
    { icon: '🍿', title: 'Birlikte İzle (Watch Party)', sub: 'Senkron oda aç veya katıl', run: () => openWatchPartyLobby() },
    { icon: '🎯', title: 'Ortak Film Çekilişi (Veto Odası)', sub: 'Aday at, veto et, kazananla direkt seans aç', run: () => openVetoDrawModal() },
    { icon: '🛒', title: 'Kara Borsa (Market)', sub: 'Temalar, çerçeveler, auralar, giriş şovları', run: () => openKarmaMarket() },
    { icon: '🎰', title: 'Mojave Lucky 38 Kumarhanesi', sub: 'Çark, Şeytanın Zarı, Rus Ruleti, Düello', run: () => openMojaveCasino() },
    { icon: '🏆', title: 'Kupa Vitrini (82 Başarım + 20 Gizli)', sub: 'Kalıcı başarımlar ve ödül eşikleri', run: () => openAchievementsModal() },
    { icon: '🎞️', title: '2026 Kadavra Wrapped', sub: '35mm yıl özeti ve Instagram Story kartı', run: () => openWrapped2026Modal() },
    { icon: '👁️', title: 'Observer Protokolleri', sub: 'Sistem duyuruları ve güncellemeler', run: () => openObserverModal() },
    { icon: '🎲', title: 'Rastgele Film Öner (Zar At)', sub: 'Kararsız kalanlara anlık film seç', run: () => playRandom() },
    { icon: '🧰', title: 'Yeraltı Zulası', sub: '12 saatlik sandık açılışı', run: () => openKasaModal() },
    { icon: '💎', title: 'Kadavra VIP Merkezi', sub: 'Emekle kazanılan VIP statüsü', run: () => openVipModal() },
    { icon: '👤', title: 'Profilim', sub: 'Kendi yeraltı sicil dosyanı aç', run: () => openMyProfile() },
    { icon: '🛡️', title: 'Reklamsız İzleme Rehberi (30 sn)', sub: 'PC uBlock Origin · Android Özel DNS · iPhone Brave/AdGuard', run: () => openAdFreeGuideModal() },
    { icon: '⚙️', title: 'Sistem Ayarları & Ses Mikseri', sub: 'Profil, müzik ve ses seviyesi ayarları', run: () => openSettings() }
  ];
  if (isAdm) {
    list.push({ icon: '🛡️', title: 'İstihbarat Merkezi (Admin)', sub: 'Kullanıcı, ban, unban, karma ve kupa yönetimi', run: () => openAdminPanel() });
    list.push({ icon: '🧪', title: 'VFX Test Stüdyosu (Admin)', sub: 'Tüm giriş ve animasyon efektlerini dene', run: () => openTestStudioModal() });
  }
  return list;
}

function _ensureCommandPaletteDom() {
  if (document.getElementById('kf-cmd-palette')) return;
  const wrap = document.createElement('div');
  wrap.id = 'kf-cmd-palette';
  wrap.className = 'kf-modal-backdrop z-[8500] hidden items-start pt-[10vh]';
  wrap.onclick = (e) => { if (e.target === wrap) closeCommandPalette(); };
  wrap.innerHTML = `
    <div class="kf-modal-panel w-full max-w-2xl mx-4 p-0 overflow-hidden border-purple-500/40 shadow-[0_32px_90px_rgba(0,0,0,0.96)]">
      <div class="flex items-center gap-3 px-4 py-3.5 border-b border-white/10 bg-black/60">
        <span class="font-mono text-xs text-purple-400 font-bold">⌘K</span>
        <input type="text" id="kf-cmd-input" autocomplete="off" placeholder="Film, dizi, üye veya komut ara... (Örn: Fate, Mezarlık, Nolan)" class="w-full bg-transparent text-sm text-white outline-none placeholder-zinc-500 font-body" />
        <kbd class="px-2 py-0.5 rounded bg-white/10 text-zinc-400 font-mono text-[10px]">ESC</kbd>
      </div>
      <div id="kf-cmd-list" class="max-h-[56vh] overflow-y-auto scrollbar-thin p-2 space-y-1"></div>
      <div class="px-4 py-2 border-t border-white/10 bg-black/50 flex items-center justify-between font-mono text-[10px] text-zinc-500">
        <span>↑↓ Gezin · Enter Seç · ESC Kapat</span>
        <span>KADAVRA TERMINAL</span>
      </div>
    </div>`;
  document.body.appendChild(wrap);

  const inp = document.getElementById('kf-cmd-input');
  inp.addEventListener('input', () => _onCmdInput(inp.value));
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); _cmdMove(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); _cmdMove(-1); }
    else if (e.key === 'Enter') { e.preventDefault(); _cmdExecute(_cmdActiveIdx); }
    else if (e.key === 'Escape') { e.preventDefault(); closeCommandPalette(); }
  });
}

window.openCommandPalette = function() {
  if (!getCurrentUser() || typeof switchView !== 'function') return;
  _ensureCommandPaletteDom();
  _cmdOpen = true;
  const inp = document.getElementById('kf-cmd-input');
  if (inp) inp.value = '';
  _renderCmdItems(_getStaticCommands());
  openBackdropModal('kf-cmd-palette');
  setTimeout(() => inp?.focus(), 60);
  if (typeof unlockSecretAchievement === 'function') unlockSecretAchievement('sec_cmd_palette');
};

window.closeCommandPalette = function() {
  _cmdOpen = false;
  closeBackdropModal('kf-cmd-palette');
};

function _renderCmdItems(items) {
  _cmdItems = items;
  _cmdActiveIdx = 0;
  const box = document.getElementById('kf-cmd-list');
  if (!box) return;
  if (!items.length) {
    box.innerHTML = `<p class="text-center font-mono text-xs text-zinc-500 py-8">Eşleşen komut, film veya üye yok.</p>`;
    return;
  }
  box.innerHTML = items.map((it, idx) => `
    <button type="button" data-cmd-idx="${idx}" onclick="_cmdExecute(${idx})" class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-left transition-colors cursor-pointer ${idx === 0 ? 'bg-purple-600/25 border border-purple-400/50 text-white' : 'bg-transparent border border-transparent hover:bg-white/[0.06] text-zinc-200'}">
      ${it.poster ? `<img src="${escapeAttr(it.poster)}" class="w-7 h-10 rounded object-cover shrink-0 border border-white/15" />` : `<span class="w-7 h-7 rounded-md bg-white/[0.06] border border-white/10 flex items-center justify-center text-base shrink-0">${it.icon || '⚡'}</span>`}
      <div class="min-w-0 flex-1">
        <p class="text-sm font-semibold truncate leading-tight">${escapeHtml(it.title)}</p>
        ${it.sub ? `<p class="font-mono text-[10px] text-zinc-400 truncate mt-0.5">${escapeHtml(it.sub)}</p>` : ''}
      </div>
      ${it.tag ? `<span class="font-mono text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-zinc-300 shrink-0">${escapeHtml(it.tag)}</span>` : ''}
    </button>`).join('');
}

function _cmdMove(delta) {
  if (!_cmdItems.length) return;
  _cmdActiveIdx = (_cmdActiveIdx + delta + _cmdItems.length) % _cmdItems.length;
  const box = document.getElementById('kf-cmd-list');
  if (!box) return;
  box.querySelectorAll('[data-cmd-idx]').forEach((btn, idx) => {
    const active = idx === _cmdActiveIdx;
    btn.className = `w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-left transition-colors cursor-pointer ${active ? 'bg-purple-600/25 border border-purple-400/50 text-white' : 'bg-transparent border border-transparent hover:bg-white/[0.06] text-zinc-200'}`;
    if (active) btn.scrollIntoView({ block: 'nearest' });
  });
}

window._cmdExecute = function(idx) {
  const item = _cmdItems[idx];
  if (!item) return;
  closeCommandPalette();
  try { item.run(); } catch (e) {}
};

function _onCmdInput(raw) {
  const q = String(raw || '').trim();
  const qLow = q.toLowerCase();
  if (_cmdSearchTimer) clearTimeout(_cmdSearchTimer);

  // Instant Easter Egg match inside Ctrl+K too!
  const egg = (typeof resolveSearchEasterEgg === 'function') ? resolveSearchEasterEgg(qLow) : null;
  if (egg) {
    _renderCmdItems([{
      icon: '🕵️',
      title: `Gizli Protokolü Tetikle: "${q}"`,
      sub: 'Arama Easter Egg keşfedildi!',
      tag: 'GİZLİ',
      run: () => { triggerEasterEgg(egg); incrementUserStat('easterEggs', 1); }
    }]);
    return;
  }

  const staticHits = _getStaticCommands().filter(c =>
    !qLow || c.title.toLowerCase().includes(qLow) || (c.sub || '').toLowerCase().includes(qLow)
  );
  _renderCmdItems(staticHits);

  if (q.length < 2) return;
  _cmdSearchTimer = setTimeout(async () => {
    const dynamicHits = [...staticHits.slice(0, 4)];
    // Match members from cache
    if (typeof _allMembersCache !== 'undefined' && Array.isArray(_allMembersCache)) {
      _allMembersCache
        .filter(m => m.nick.toLowerCase().includes(qLow))
        .slice(0, 3)
        .forEach(m => {
          dynamicHits.push({
            icon: '👤',
            title: m.nick,
            sub: `Üye Profili · ⚡ ${formatKarma(m.data.karma, m.data.infiniteKarma)}`,
            tag: 'ÜYE',
            run: () => openProfilePage(m.nick)
          });
        });
    }
    // Live TMDB search
    if (typeof tmdb === 'function') {
      try {
        const res = await tmdb('/search/multi', { query: q });
        (res.results || [])
          .filter(x => x.media_type === 'movie' || x.media_type === 'tv')
          .slice(0, 6)
          .forEach(m => {
            const title = m.title || m.name || '';
            const yr = (m.release_date || m.first_air_date || '').slice(0, 4);
            const rt = m.vote_average ? `★ ${m.vote_average.toFixed(1)}` : '';
            dynamicHits.push({
              poster: m.poster_path ? `${IMG_BASE}w92${m.poster_path}` : '',
              icon: m.media_type === 'tv' ? '📺' : '🎬',
              title,
              sub: `${m.media_type === 'tv' ? 'Dizi' : 'Film'}${yr ? ' · ' + yr : ''}${rt ? ' · ' + rt : ''}`,
              tag: m.media_type === 'tv' ? 'DİZİ' : 'FİLM',
              run: () => openModal(m, m.media_type)
            });
          });
      } catch (e) {}
    }
    if ((document.getElementById('kf-cmd-input')?.value || '').trim().toLowerCase() === qLow) {
      _renderCmdItems(dynamicHits);
    }
  }, 220);
}

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
    e.preventDefault();
    if (_cmdOpen) closeCommandPalette();
    else openCommandPalette();
  }
});

/* ==========================================================================
   5. ✨ KDF KULÜP ORTALAMASI HARİTASI + HIZLI +HEDEF + AKILLI DEVAM ET
   ========================================================================== */

window._kdfClubAvgMap = {};
window._kdfClubRatedItems = [];
let _clubRatedSortMode = 'top';

window.setClubRatedSort = function(mode) {
  _clubRatedSortMode = mode === 'recent' ? 'recent' : 'top';
  const topBtn = document.getElementById('club-rated-sort-top');
  const recBtn = document.getElementById('club-rated-sort-recent');
  const activeCls = 'px-2.5 py-1 rounded font-mono text-[10px] font-bold bg-purple-600/35 border border-purple-400/60 text-white cursor-pointer';
  const idleCls = 'px-2.5 py-1 rounded font-mono text-[10px] text-zinc-400 hover:text-white border border-transparent cursor-pointer';
  if (topBtn) topBtn.className = _clubRatedSortMode === 'top' ? activeCls : idleCls;
  if (recBtn) recBtn.className = _clubRatedSortMode === 'recent' ? activeCls : idleCls;
  renderClubRatedShelf();
};

window.renderClubRatedShelf = async function() {
  const section = document.getElementById('club-rated-section');
  const row = document.getElementById('club-rated-row');
  if (!section || !row || typeof createMediaCard !== 'function') return;

  const list = [...(window._kdfClubRatedItems || [])];
  if (!list.length) {
    section.classList.add('hidden');
    return;
  }

  if (_clubRatedSortMode === 'recent') {
    list.sort((a, b) => (b.latestTs - a.latestTs) || (b.avgNum - a.avgNum));
  } else {
    list.sort((a, b) => (b.avgNum - a.avgNum) || (b.count - a.count) || (b.latestTs - a.latestTs));
  }

  const topSlice = list.slice(0, 18);

  // Hydrate missing posters or titles once from TMDB
  if (typeof tmdb === 'function') {
    const needsMeta = topSlice.filter(it => !it.poster_path || !it.title);
    if (needsMeta.length) {
      await Promise.all(needsMeta.slice(0, 8).map(async (it) => {
        try {
          const det = await tmdb(`/${it.media_type === 'tv' ? 'tv' : 'movie'}/${it.id}`);
          if (det) {
            if (!it.poster_path && det.poster_path) it.poster_path = det.poster_path;
            if (!it.title) it.title = det.title || det.name || '';
            if (!it.release_date) it.release_date = det.release_date || det.first_air_date || '';
            if (!it.vote_average && det.vote_average) it.vote_average = det.vote_average;
          }
        } catch (e) {}
      }));
    }
  }

  const valid = topSlice.filter(it => !!it.poster_path);
  if (!valid.length) {
    section.classList.add('hidden');
    return;
  }

  section.classList.remove('hidden');
  row.innerHTML = '';
  valid.forEach(item => {
    const scoreCls = item.avgNum >= 4.2
      ? 'bg-amber-500/90 text-black border-amber-300'
      : item.avgNum >= 3.0
        ? 'bg-purple-600/90 text-white border-purple-300/60'
        : 'bg-rose-700/90 text-white border-rose-400/60';
    const topLeft = `<span class="absolute top-2 left-2 z-20 px-2 py-0.5 rounded border font-mono text-[10px] font-extrabold shadow-lg ${scoreCls}">★ ${escapeHtml(item.avg)} · ${item.count} OY</span>`;
    const card = createMediaCard(
      {
        id: item.id,
        title: item.title,
        name: item.title,
        poster_path: item.poster_path,
        vote_average: item.vote_average || 0,
        release_date: item.release_date || ''
      },
      item.media_type || 'movie',
      { topLeftBadge: topLeft }
    );
    card.addEventListener('click', () => {
      if (typeof openModal === 'function') openModal(item, item.media_type || 'movie');
    });
    row.appendChild(card);
  });
  if (typeof setupSliders === 'function') setupSliders();
};

window.initClubAvgCache = function() {
  Promise.all([
    database.ref('hizli_puanlar').once('value'),
    database.ref('yeralti_incelemeler').once('value')
  ]).then(([qSnap, rSnap]) => {
    const perMovie = {};
    const metaByMovie = {};
    const touchMeta = (mId, title, poster, mType, ts) => {
      const cur = metaByMovie[mId] || { id: Number(mId) || mId, title: '', poster_path: '', media_type: 'movie', latestTs: 0 };
      if (title && !cur.title) cur.title = title;
      if (poster && !cur.poster_path) cur.poster_path = poster;
      if (mType) cur.media_type = mType;
      if (ts && ts > cur.latestTs) cur.latestTs = ts;
      metaByMovie[mId] = cur;
    };
    const addScore = (mId, uKey, sc) => {
      if (!mId || !uKey || sc < 1 || sc > 5) return;
      if (!perMovie[mId]) perMovie[mId] = {};
      perMovie[mId][uKey] = sc;
    };
    if (qSnap.exists()) {
      qSnap.forEach(mNode => {
        const mId = String(mNode.key);
        mNode.forEach(uNode => {
          const v = uNode.val();
          if (v && v.score) {
            addScore(mId, uNode.key, Math.round(Number(v.score)));
            touchMeta(mId, v.movieTitle, v.moviePoster, v.mediaType, Number(v.ts) || 0);
          }
        });
      });
    }
    if (rSnap.exists()) {
      rSnap.forEach(mNode => {
        const mId = String(mNode.key);
        mNode.forEach(rNode => {
          const rv = rNode.val();
          if (rv && rv.score) {
            addScore(mId, rv.authorSafe || toSafeNick(rv.author), Math.round(Number(rv.score)));
            touchMeta(mId, rv.movieTitle, rv.moviePoster, rv.mediaType, Number(rv.timestamp) || 0);
          }
        });
      });
    }
    const out = {};
    const ratedArr = [];
    Object.entries(perMovie).forEach(([mId, uMap]) => {
      const vals = Object.values(uMap);
      if (vals.length) {
        const avgNum = vals.reduce((a, b) => a + b, 0) / vals.length;
        const avg = avgNum.toFixed(1);
        out[mId] = { avg, count: vals.length };
        const meta = metaByMovie[mId] || { id: Number(mId) || mId, title: '', poster_path: '', media_type: 'movie', latestTs: 0 };
        ratedArr.push({ ...meta, avg, avgNum, count: vals.length });
      }
    });
    window._kdfClubAvgMap = out;
    window._kdfClubRatedItems = ratedArr;
    renderClubRatedShelf();
  }).catch(() => {});
};

window.quickToggleWatchlistCard = function(itemId, type, title, poster, voteAvg, relDate, btnEl) {
  const user = getCurrentUser();
  if (!user || !itemId) return;
  const safeNick = toSafeNick(user);
  const ref = database.ref(`kullanicilar/${safeNick}/watchlist/${itemId}`);
  ref.once('value').then(snap => {
    if (snap.exists()) {
      ref.remove();
      if (btnEl) {
        btnEl.textContent = '+';
        btnEl.classList.remove('!bg-emerald-600', '!border-emerald-400', '!opacity-100');
      }
      showToast('Hedeften kaldırıldı.');
    } else {
      ref.set({
        id: Number(itemId) || itemId,
        title: title || '',
        name: title || '',
        poster_path: poster || '',
        vote_average: Number(voteAvg) || 0,
        release_date: relDate || '',
        media_type: type || 'movie',
        addedAt: Date.now()
      });
      if (btnEl) {
        btnEl.textContent = '✓';
        btnEl.classList.add('!bg-emerald-600', '!border-emerald-400', '!opacity-100');
      }
      if (typeof playSfx === 'function') playSfx('tick', 0.55);
      showToast('🎯 Hedef listesine eklendi!', true);
      if (typeof progressTask === 'function') progressTask('t6');
    }
  });
};

window.quickResumeHistoryItem = async function(itemId, type, lastSeason, lastEpisode) {
  if (!itemId || typeof tmdb !== 'function' || typeof openPlayer !== 'function') return;
  const mType = type === 'tv' ? 'tv' : 'movie';
  showToast('Projektör hazırlanıyor...');
  try {
    const details = await tmdb(`/${mType}/${itemId}`, { append_to_response: 'external_ids,images', include_image_language: 'en,tr,null' });
    const imdb = details.imdb_id || (details.external_ids && details.external_ids.imdb_id);
    if (!imdb) { openModal(details, mType); return; }
    let logoPath = '';
    if (details.images && details.images.logos && details.images.logos.length) {
      const l = details.images.logos.find(x => x.iso_639_1 === 'en') || details.images.logos[0];
      logoPath = l.file_path || '';
    }
    const playable = { ...details, media_type: mType, imdb_id: imdb, logo_path: logoPath };
    if (mType === 'tv') {
      let s = Number(lastSeason) || 1;
      let e = Number(lastEpisode) || 1;
      const user = getCurrentUser();
      if (user) {
        const wSnap = await database.ref(`kullanicilar/${toSafeNick(user)}/watchedEpisodes/${itemId}/S${s}E${e}`).once('value');
        if (wSnap.exists()) e += 1;
      }
      openPlayer(playable, { season_number: s, episode_number: e });
    } else {
      openPlayer(playable, null);
    }
  } catch (err) {
    showToast('Oynatıcı başlatılamadı.');
  }
};

/* ==========================================================================
   6. 🎛️ SES MİKSERİ UI SENKRONU (AYARLAR MODALI)
   ========================================================================== */

window.syncSoundMixerUI = function() {
  if (typeof getSfxSettings !== 'function') return;
  const st = getSfxSettings();
  const slider = document.getElementById('sfx-volume-slider');
  const pct = document.getElementById('sfx-volume-pct');
  const chk = document.getElementById('sfx-notif-only-chk');
  if (slider) slider.value = String(st.volume);
  if (pct) pct.textContent = `${st.volume}%`;
  if (chk) chk.checked = !!st.notifOnly;
};

window.onMixerVolChange = function(val) {
  if (typeof setSfxVolume === 'function') setSfxVolume(val);
  const pct = document.getElementById('sfx-volume-pct');
  if (pct) pct.textContent = `${val}%`;
};

window.onMixerNotifOnlyChange = function(checked) {
  if (typeof setSfxNotifOnly === 'function') setSfxNotifOnly(checked);
  showToast(checked ? '🔕 Yalnızca sinematik bildirim sesleri aktif.' : '🔊 Tüm sistem sesleri aktif.');
};

/* ==========================================================================
   7. ⭐ ÇIKIŞTA "NASIL BULDUN?" MİNİ PUANLAMA BARI (8+ DK İZLEME SONRASI)
   ========================================================================== */

let _postWatchCtx = null;
let _postWatchTimer = null;

window.dismissPostWatchPrompt = function() {
  if (_postWatchTimer) { clearTimeout(_postWatchTimer); _postWatchTimer = null; }
  const bar = document.getElementById('kf-postwatch-bar');
  if (bar) {
    bar.classList.remove('open');
    setTimeout(() => bar.remove(), 260);
  }
  _postWatchCtx = null;
};

window.showPostWatchRatingPrompt = async function(item) {
  const me = getCurrentUser();
  if (!me || !item || !item.id) return;
  const mySafe = toSafeNick(me);
  const movieId = String(item.id);

  // Skip silently if user already quick-rated or reviewed this title
  try {
    const [qSnap, rSnap] = await Promise.all([
      database.ref(`hizli_puanlar/${movieId}/${mySafe}`).once('value'),
      database.ref(`yeralti_incelemeler/${movieId}/${mySafe}`).once('value')
    ]);
    if (qSnap.exists() || rSnap.exists()) return;
  } catch (e) {
    return;
  }

  dismissPostWatchPrompt();
  _postWatchCtx = {
    id: item.id,
    title: item.title || item.name || 'Bilinmeyen Kayıt',
    poster_path: item.poster_path || '',
    media_type: item.media_type || 'movie',
    raw: item
  };

  const posterUrl = item.poster_path ? `${IMG_BASE}w92${item.poster_path}` : '';
  const el = document.createElement('div');
  el.id = 'kf-postwatch-bar';
  el.className = 'kf-postwatch-bar';
  el.innerHTML = `
    <div class="flex items-center gap-3.5 min-w-0">
      ${posterUrl
        ? `<img src="${escapeAttr(posterUrl)}" alt="" class="w-11 h-16 rounded-lg object-cover border border-white/15 shadow-lg shrink-0" />`
        : `<div class="w-11 h-16 rounded-lg bg-zinc-900 border border-white/10 flex items-center justify-center text-xl shrink-0">🎬</div>`}
      <div class="min-w-0 flex-1">
        <div class="flex items-center justify-between gap-2 mb-0.5">
          <span class="font-mono text-[9px] font-bold tracking-[0.26em] text-fuchsia-300 uppercase">SEANS SONRASI · NASIL BULDUN?</span>
          <button type="button" onclick="dismissPostWatchPrompt()" class="text-zinc-500 hover:text-white text-xs leading-none px-1 cursor-pointer" title="Kapat">✕</button>
        </div>
        <p class="text-sm font-semibold text-white truncate leading-snug mb-2">${escapeHtml(_postWatchCtx.title)}</p>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-1" id="kf-pw-stars">
            ${[1, 2, 3, 4, 5].map(st => `
              <button type="button" onclick="submitPostWatchQuickRate(${st})" onmouseenter="_hoverPostWatchStars(${st})" onmouseleave="_hoverPostWatchStars(0)" data-pwstar="${st}" class="text-2xl leading-none text-zinc-600 hover:scale-125 transition-transform cursor-pointer" title="${st}/5 Yıldız">★</button>
            `).join('')}
            <span class="font-mono text-[9px] text-emerald-400 ml-1.5">+25 ⚡</span>
          </div>
          <button type="button" onclick="openReviewFromPostWatch()" class="font-mono text-[10px] px-2.5 py-1 rounded-md bg-white/[0.06] hover:bg-purple-600/35 border border-white/12 hover:border-purple-400/50 text-zinc-200 transition-colors cursor-pointer">✍️ Not Yaz</button>
        </div>
      </div>
    </div>`;

  el.addEventListener('mouseenter', () => {
    if (_postWatchTimer) { clearTimeout(_postWatchTimer); _postWatchTimer = null; }
  });
  el.addEventListener('mouseleave', () => {
    if (!_postWatchTimer) _postWatchTimer = setTimeout(dismissPostWatchPrompt, 9000);
  });

  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('open'));
  if (typeof playSfx === 'function') playSfx('tick', 0.45);
  _postWatchTimer = setTimeout(dismissPostWatchPrompt, 15000);
};

window._hoverPostWatchStars = function(n) {
  document.querySelectorAll('#kf-pw-stars [data-pwstar]').forEach(btn => {
    const v = Number(btn.dataset.pwstar);
    btn.classList.toggle('text-amber-400', v <= n);
    btn.classList.toggle('text-zinc-600', v > n);
  });
};

window.submitPostWatchQuickRate = async function(score) {
  const me = getCurrentUser();
  const ctx = _postWatchCtx;
  if (!me || !ctx) return;
  const cleanScore = Math.max(1, Math.min(5, Math.round(Number(score) || 0)));
  const mySafe = toSafeNick(me);
  const movieId = String(ctx.id);

  try {
    const ratingRef = database.ref(`hizli_puanlar/${movieId}/${mySafe}`);
    const prevSnap = await ratingRef.once('value');
    const isFirstTime = !prevSnap.exists();

    await ratingRef.set({
      score: cleanScore,
      nick: me,
      movieTitle: ctx.title || '',
      moviePoster: ctx.poster_path || '',
      mediaType: ctx.media_type || 'movie',
      ts: Date.now()
    });

    if (typeof playSfx === 'function') playSfx('coin', 0.65);

    if (cleanScore === 5) {
      if (typeof triggerCinemaMemeOverlay === 'function') triggerCinemaMemeOverlay('absolute_cinema', ctx.title || '');
      if (typeof unlockSecretAchievement === 'function') unlockSecretAchievement('sec_absolute_5');
    } else if (cleanScore === 1) {
      if (typeof triggerCinemaMemeOverlay === 'function') triggerCinemaMemeOverlay('weide', ctx.title || '');
      if (typeof unlockSecretAchievement === 'function') unlockSecretAchievement('sec_weide_1');
    }

    if (isFirstTime) {
      database.ref(`kullanicilar/${mySafe}`).once('value').then(uSnap => {
        if (!uSnap.exists()) return;
        const u = uSnap.val() || {};
        const reward = Math.round(25 * getKarmaMultiplier(u, me));
        if (!u.infiniteKarma) {
          database.ref(`kullanicilar/${mySafe}`).update({ karma: (u.karma || 0) + reward });
          if (typeof showMojaveFloatingKarma === 'function') showMojaveFloatingKarma(reward);
          if (typeof logKarmaEvent === 'function') logKarmaEvent('puan', reward, `Hızlı Puan: ${ctx.title} (${cleanScore}★)`);
        }
      });
      showToast(`⭐ ${cleanScore}/5 KAYDEDİLDİ! (+25 ⚡ · Wrapped'a işlendi)`, true);
    } else {
      showToast(`⭐ Puanın güncellendi: ${cleanScore}/5`, true);
    }

    if (typeof initClubAvgCache === 'function') setTimeout(initClubAvgCache, 500);
    if (typeof currentItem !== 'undefined' && currentItem && String(currentItem.id) === movieId && typeof loadMovieClubRating === 'function') {
      loadMovieClubRating(currentItem, currentItem.media_type);
    }
  } catch (e) {
    showToast('Puan kaydedilemedi.');
  }
  dismissPostWatchPrompt();
};

window.openReviewFromPostWatch = function() {
  const ctx = _postWatchCtx;
  dismissPostWatchPrompt();
  if (!ctx) return;
  const scrollToReview = () => {
    setTimeout(() => {
      document.getElementById('movie-reviews-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.getElementById('review-text-input')?.focus();
    }, 320);
  };
  const modalOpen = document.getElementById('modal-overlay')?.classList.contains('open');
  if (modalOpen && typeof currentItem !== 'undefined' && currentItem && String(currentItem.id) === String(ctx.id)) {
    scrollToReview();
  } else if (typeof openModal === 'function' && ctx.raw) {
    openModal(ctx.raw, ctx.media_type || 'movie');
    scrollToReview();
  }
};

/* ==========================================================================
   8. 🛡️ REKLAMSIZ İZLEME REHBERİ (PC · ANDROİD · iPHONE · 30 SN KURULUM)
   ========================================================================== */

let _adFreeGuideTab = 'pc';

function _detectDefaultAdFreeTab() {
  const ua = navigator.userAgent || '';
  if (/Android/i.test(ua)) return 'android';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
  return 'pc';
}

function _ensureAdFreeGuideModal() {
  if (document.getElementById('adfree-guide-modal')) return;
  const wrap = document.createElement('div');
  wrap.id = 'adfree-guide-modal';
  wrap.className = 'kf-modal-backdrop z-[6200] hidden';
  wrap.onclick = (e) => { if (e.target === wrap) closeAdFreeGuideModal(); };
  wrap.innerHTML = `
    <div class="kf-modal-panel w-full max-w-2xl mx-4 p-6 md:p-8 max-h-[90vh] flex flex-col border-emerald-500/35">
      <button type="button" onclick="closeAdFreeGuideModal()" class="kf-icon-btn absolute top-5 right-5 !w-9 !h-9">✕</button>
      <div class="border-b border-white/10 pb-4 mb-4 pr-10 shrink-0">
        <p class="font-mono text-[10px] tracking-[0.32em] text-emerald-400 uppercase mb-1">POP-UP & YENİ SEKME SONU · 30 SANİYELİK KURULUM</p>
        <h2 class="font-editorial italic text-3xl sm:text-4xl text-white leading-none">Reklamsız İzleme Rehberi</h2>
        <p class="text-xs text-zinc-400 mt-1.5">Oynatıcıdaki pop-up ve yeni sekme reklamları video kaynağından gelir. Aşağıdaki 30 saniyelik ayarla <strong>sıfır reklamla</strong> film izleyebilirsin.</p>
      </div>

      <div class="grid grid-cols-3 gap-2 mb-4 shrink-0">
        <button type="button" id="adfree-tab-pc" onclick="switchAdFreeTab('pc')" class="kf-settings-tab py-2.5 text-xs">💻 PC / Laptop</button>
        <button type="button" id="adfree-tab-android" onclick="switchAdFreeTab('android')" class="kf-settings-tab py-2.5 text-xs">🤖 Android</button>
        <button type="button" id="adfree-tab-ios" onclick="switchAdFreeTab('ios')" class="kf-settings-tab py-2.5 text-xs">🍎 iPhone / iPad</button>
      </div>

      <div id="adfree-guide-body" class="flex-1 min-h-0 overflow-y-auto scrollbar-thin pr-1 space-y-3"></div>
    </div>`;
  document.body.appendChild(wrap);
}

window.openAdFreeGuideModal = function(tab) {
  _ensureAdFreeGuideModal();
  switchAdFreeTab(tab || _detectDefaultAdFreeTab());
  openBackdropModal('adfree-guide-modal');
};

window.closeAdFreeGuideModal = function() {
  closeBackdropModal('adfree-guide-modal');
};

window.copyAdGuardDns = function() {
  const host = 'dns.adguard-dns.com';
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(host).then(() => showToast(`📋 Kopyalandı: ${host}`, true));
  } else {
    showToast(`Adres: ${host}`, true);
  }
};

window.switchAdFreeTab = function(tab) {
  _adFreeGuideTab = tab;
  ['pc', 'android', 'ios'].forEach(k => {
    const b = document.getElementById('adfree-tab-' + k);
    if (b) b.classList.toggle('active', k === tab);
  });
  const body = document.getElementById('adfree-guide-body');
  if (!body) return;

  if (tab === 'pc') {
    body.innerHTML = `
      <div class="rounded-xl p-4 bg-emerald-950/20 border border-emerald-500/35 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span class="font-mono text-[9px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold tracking-widest uppercase">ÖNERİLEN · EN TEMİZ ÇÖZÜM</span>
            <h3 class="font-display text-2xl text-white tracking-wider mt-1">uBLOCK ORIGIN (EKLENTİ)</h3>
          </div>
          <span class="font-mono text-[10px] text-zinc-400">ÜCRETSİZ · AÇIK KAYNAK</span>
        </div>
        <p class="text-xs text-zinc-300 leading-relaxed">Oynatıcıdaki tüm gizli tıklama tuzaklarını ve pop-up sekmeleri anında keser, videoyu bozmaz.</p>
        <div class="flex flex-wrap gap-2">
          <a href="https://chromewebstore.google.com/detail/ublock-origin-lite/ddkjiahejlhfcafbddmgiahcphecmpfh" target="_blank" rel="noopener" class="kf-btn kf-btn-primary px-3.5 py-2 text-xs">Chrome / Edge (uBO Lite) →</a>
          <a href="https://addons.mozilla.org/firefox/addon/ublock-origin/" target="_blank" rel="noopener" class="kf-btn kf-btn-ghost px-3.5 py-2 text-xs">Firefox (uBlock Origin) →</a>
        </div>
        <p class="font-mono text-[10px] text-zinc-400">İpucu: Chrome'da uBlock Origin Lite kurduktan sonra eklenti ikonuna tıklayıp filtre seviyesini <strong>"Tam / Complete"</strong> yaparsan hiçbir yeni sekme açılmaz.</p>
      </div>

      <div class="rounded-xl p-4 bg-white/[0.025] border border-white/10 space-y-2">
        <h4 class="font-display text-xl text-white tracking-wider">🦁 ALTERNATİF: BRAVE TARAYICI</h4>
        <p class="text-xs text-zinc-300 leading-relaxed">Eklenti kurmakla uğraşmak istemiyorsan <strong>Brave</strong> dahili reklam kalkanıyla gelir. Siteyi Brave'den açtığın an sıfır pop-up ile izleyebilirsin.</p>
      </div>`;
  } else if (tab === 'android') {
    body.innerHTML = `
      <div class="rounded-xl p-4 bg-emerald-950/20 border border-emerald-500/35 space-y-3">
        <div>
          <span class="font-mono text-[9px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold tracking-widest uppercase">UYGULAMA İNDİRMEDEN · 20 SANİYE</span>
          <h3 class="font-display text-2xl text-white tracking-wider mt-1">ÖZEL DNS (ADGUARD DNS)</h3>
        </div>
        <p class="text-xs text-zinc-300 leading-relaxed">Chrome'da veya Ana Ekrana eklediğin Kadavraflix uygulamasında pop-up reklamları telefon genelinde keser. Pil tüketmez.</p>
        <div class="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-black/65 border border-emerald-400/40">
          <code class="font-mono text-xs sm:text-sm text-emerald-300 font-bold select-all">dns.adguard-dns.com</code>
          <button type="button" onclick="copyAdGuardDns()" class="kf-btn kf-btn-primary px-3 py-1.5 text-xs shrink-0">📋 KOPYALA</button>
        </div>
        <ol class="space-y-2 text-xs text-zinc-300 leading-relaxed list-decimal list-inside">
          <li>Telefonun <strong>Ayarlar</strong> uygulamasını aç → <strong>Ağ ve İnternet</strong> (veya <strong>Bağlantılar → Diğer bağlantı ayarları</strong>).</li>
          <li><strong>Özel DNS</strong> (Private DNS) seçeneğine dokun → <strong>Özel DNS sağlayıcı ana makine adı</strong>'nı seç.</li>
          <li>Kopyaladığın <code class="text-emerald-300">dns.adguard-dns.com</code> adresini yapıştırıp <strong>Kaydet</strong>'e bas.</li>
        </ol>
      </div>
      <div class="rounded-xl p-4 bg-white/[0.025] border border-white/10 space-y-1.5">
        <h4 class="font-display text-xl text-white tracking-wider">🦁 VEYA BRAVE / FIREFOX MOBİL</h4>
        <p class="text-xs text-zinc-300 leading-relaxed">Android'de <strong>Brave</strong> veya eklenti destekli <strong>Firefox + uBlock Origin</strong> ile de sıfır pop-up izleyebilirsin.</p>
      </div>`;
  } else {
    body.innerHTML = `
      <div class="rounded-xl p-4 bg-emerald-950/20 border border-emerald-500/35 space-y-3">
        <div>
          <span class="font-mono text-[9px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold tracking-widest uppercase">iOS EN KOLAY YOL · 20 SANİYE</span>
          <h3 class="font-display text-2xl text-white tracking-wider mt-1">🦁 BRAVE TARAYICI (APP STORE)</h3>
        </div>
        <p class="text-xs text-zinc-300 leading-relaxed">iPhone/iPad'de Safari pop-up'ları bazen geçirebilir. App Store'dan ücretsiz <strong>Brave Browser</strong> indirip Kadavraflix'i oradan açtığında dahili kalkan tüm yeni sekme tuzaklarını engeller.</p>
      </div>
      <div class="rounded-xl p-4 bg-white/[0.025] border border-white/10 space-y-2">
        <h4 class="font-display text-xl text-white tracking-wider">🛡️ SAFARİ'DEN VAZGEÇEMEYENLER İÇİN</h4>
        <p class="text-xs text-zinc-300 leading-relaxed">App Store'dan ücretsiz <strong>AdGuard for Safari</strong> uygulamasını kurup <em>Ayarlar → Safari → Genişletmeler</em> altından aktif edebilirsin.</p>
      </div>`;
  }
};
