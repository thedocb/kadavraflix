/* ==========================================================================
   🎯 KADAVRAFLIX ORTAK FİLM ÇEKİLİŞİ (VETO ODASI) & 📝 WATCH DIARY (v5.3)
   1. Grup Film Çekilişi & Veto Odası (film_cekilisi/${code}):
      Aday Toplama (Kişi başı 2) -> Veto Turu (Kişi başı 1 ❌) -> Senkron Çekiliş
      -> Kazanan Filmle Tek Tık Birlikte İzle Odası (tüm odaya anlık katılım!)
   2. Letterboxd Tarzı Kişisel İzleme Günlüğü (Watch Diary):
      Mevcut history + hizli_puanlar + yeralti_incelemeler verisiyle sıfır ek
      yükte aylık takvim/zaman çizelgesi + ay/puan/arama filtreli arşiv modalı
   ========================================================================== */

/* ==========================================================================
   1. 🎯 "BUGÜN NE İZLESEK?" ORTAK FİLM ÇEKİLİŞİ & VETO ODASI
   ========================================================================== */

let _vetoActiveCode = null;
let _vetoLobbyRef = null;
let _vetoRoomRef = null;
let _vetoRoomData = null;
let _vetoSearchCache = [];
let _vetoSpinAnimatingKey = '';
let _vetoSpinTimer = null;

function _ensureVetoModalDom() {
  if (document.getElementById('veto-draw-modal')) return;
  const el = document.createElement('div');
  el.id = 'veto-draw-modal';
  el.className = 'kf-modal-backdrop z-[5560] hidden';
  el.onclick = (e) => { if (e.target === el) closeVetoDrawModal(); };
  el.innerHTML = `
    <div class="kf-modal-panel w-full max-w-4xl mx-4 p-5 md:p-7 max-h-[90vh] flex flex-col border-fuchsia-500/35 overflow-hidden">
      <button onclick="closeVetoDrawModal()" class="kf-icon-btn absolute top-4 right-4 !w-9 !h-9 z-20">✕</button>
      <div id="veto-modal-body" class="flex-1 min-h-0 flex flex-col overflow-hidden"></div>
    </div>`;
  document.body.appendChild(el);
}

window.openVetoDrawModal = function(directCode = '') {
  if (!getCurrentUser()) { showToast('Önce giriş yapmalısın.'); return; }
  _ensureVetoModalDom();
  openBackdropModal('veto-draw-modal');
  if (directCode) {
    joinVetoDrawRoom(directCode);
  } else if (_vetoActiveCode) {
    _attachVetoRoomListener(_vetoActiveCode);
  } else {
    _renderVetoLobby();
  }
};

window.closeVetoDrawModal = function() {
  if (_vetoLobbyRef) { try { _vetoLobbyRef.off('value'); } catch (e) {} _vetoLobbyRef = null; }
  if (_vetoRoomRef) { try { _vetoRoomRef.off('value'); } catch (e) {} _vetoRoomRef = null; }
  if (_vetoSpinTimer) { clearInterval(_vetoSpinTimer); _vetoSpinTimer = null; }
  closeBackdropModal('veto-draw-modal');
};

function _renderVetoLobby() {
  if (_vetoRoomRef) { try { _vetoRoomRef.off('value'); } catch (e) {} _vetoRoomRef = null; }
  _vetoActiveCode = null;
  _vetoRoomData = null;

  const body = document.getElementById('veto-modal-body');
  if (!body) return;
  body.innerHTML = `
    <div class="border-b border-white/10 pb-4 mb-4 pr-10 shrink-0">
      <p class="font-mono text-[10px] tracking-[0.34em] text-fuchsia-300 uppercase mb-1">2–8 KİŞİLİK KARAR MEKANİZMASI · ADAY AT · VETO ET · SEANS AÇ</p>
      <h2 class="font-display text-3xl sm:text-4xl text-white tracking-widest leading-none">🎯 ORTAK FİLM <span class="text-fuchsia-400">ÇEKİLİŞİ</span></h2>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 mb-5 shrink-0">
      <button type="button" onclick="createVetoDrawRoom()" class="sm:col-span-5 kf-btn kf-btn-primary py-3 text-lg">+ YENİ ÇEKİLİŞ ODASI AÇ</button>
      <div class="sm:col-span-7 flex gap-2">
        <input type="text" id="veto-join-code" placeholder="Oda kodu gir (Örn: CEK-482)" class="kf-input text-xs uppercase flex-1" onkeydown="if(event.key==='Enter') joinVetoDrawRoom(this.value)" />
        <button type="button" onclick="joinVetoDrawRoom(document.getElementById('veto-join-code')?.value)" class="kf-btn kf-btn-ghost px-5 text-base">KATIL</button>
      </div>
    </div>

    <div class="grid grid-cols-3 gap-2 mb-4 shrink-0 text-center">
      <div class="p-2.5 rounded-lg bg-white/[0.03] border border-white/10">
        <p class="font-mono text-[10px] font-bold text-purple-300">1. ADAYLAR</p>
        <p class="text-[11px] text-zinc-400 mt-0.5">Herkes 2 film önerir</p>
      </div>
      <div class="p-2.5 rounded-lg bg-white/[0.03] border border-white/10">
        <p class="font-mono text-[10px] font-bold text-rose-300">2. VETO TURU</p>
        <p class="text-[11px] text-zinc-400 mt-0.5">Herkesin 1 ❌ veto hakkı</p>
      </div>
      <div class="p-2.5 rounded-lg bg-white/[0.03] border border-white/10">
        <p class="font-mono text-[10px] font-bold text-emerald-300">3. ÇEKİLİŞ</p>
        <p class="text-[11px] text-zinc-400 mt-0.5">Kalanlardan kura & 🍿 oda</p>
      </div>
    </div>

    <p class="font-mono text-[10px] text-zinc-400 tracking-widest uppercase mb-2 shrink-0">AÇIK ÇEKİLİŞ ODALARI</p>
    <div id="veto-lobby-rooms" class="flex-1 min-h-0 overflow-y-auto scrollbar-thin pr-1 space-y-2.5">
      <p class="font-mono text-xs text-zinc-500 text-center py-6">Açık odalar taranıyor...</p>
    </div>`;

  if (_vetoLobbyRef) { try { _vetoLobbyRef.off('value'); } catch (e) {} }
  _vetoLobbyRef = database.ref('film_cekilisi');
  _vetoLobbyRef.on('value', snap => {
    const listBox = document.getElementById('veto-lobby-rooms');
    if (!listBox) return;
    const rooms = [];
    const now = Date.now();
    if (snap.exists()) {
      snap.forEach(c => {
        const v = c.val();
        if (!v || !v.code) return;
        // Clean up rooms older than 6 hours automatically
        if (v.createdAt && (now - Number(v.createdAt) > 6 * 60 * 60 * 1000)) {
          database.ref(`film_cekilisi/${c.key}`).remove().catch(() => {});
          return;
        }
        rooms.push(v);
      });
    }
    rooms.sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));

    if (!rooms.length) {
      listBox.innerHTML = `<p class="font-mono text-xs text-zinc-500 text-center py-8 border border-dashed border-white/10 rounded-xl">Şu an açık çekiliş odası yok. Yukarıdan yeni oda kurup tayfayı çağır!</p>`;
      return;
    }

    const phaseLbl = { nominate: '1. ADAY TOPLAMA', veto: '2. VETO TURU', done: '🏆 KAZANAN BELLİ' };
    listBox.innerHTML = rooms.map(r => {
      const mCount = r.members ? Object.keys(r.members).length : 0;
      const cCount = r.candidates ? Object.keys(r.candidates).length : 0;
      return `
        <div class="kf-surface p-3.5 flex items-center justify-between gap-3 hover:border-fuchsia-400/50 transition-colors">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-display text-2xl text-white tracking-wider leading-none">${escapeHtml(r.code)}</span>
              <span class="font-mono text-[9px] font-bold px-2 py-0.5 rounded bg-purple-600/25 border border-purple-400/40 text-purple-200">${phaseLbl[r.phase] || 'AKTİF'}</span>
            </div>
            <p class="font-mono text-[10px] text-zinc-400 mt-1">Kurucu: <strong class="text-zinc-200">${escapeHtml(r.host || '?')}</strong> · 👥 ${mCount} üye · 🎬 ${cCount} aday${r.winner ? ` · 🏆 ${escapeHtml(r.winner.title)}` : ''}</p>
          </div>
          <button type="button" onclick="joinVetoDrawRoom('${escapeAttr(r.code)}')" class="kf-btn kf-btn-primary px-4 py-2 text-sm shrink-0">KATIL →</button>
        </div>`;
    }).join('');
  });
}

window.createVetoDrawRoom = async function() {
  const me = getCurrentUser();
  if (!me) return;
  const safeNick = toSafeNick(me);
  const code = 'CEK-' + String(Math.floor(100 + Math.random() * 900));
  await database.ref(`film_cekilisi/${code}`).set({
    code,
    host: me,
    hostSafe: safeNick,
    phase: 'nominate',
    createdAt: Date.now(),
    members: { [safeNick]: { nick: me, joinedAt: Date.now() } },
    candidates: null,
    vetoes: null,
    winner: null,
    watchPartyCode: ''
  });
  showToast(`🎯 Çekiliş odası açıldı: ${code}`, true);
  joinVetoDrawRoom(code);
};

window.joinVetoDrawRoom = function(rawCode) {
  const me = getCurrentUser();
  if (!me) return;
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) { showToast('Geçerli bir oda kodu gir.'); return; }

  database.ref(`film_cekilisi/${code}`).once('value').then(snap => {
    if (!snap.exists()) {
      showToast(`"${code}" kodlu çekiliş odası bulunamadı.`, true);
      return;
    }
    if (_vetoLobbyRef) { try { _vetoLobbyRef.off('value'); } catch (e) {} _vetoLobbyRef = null; }
    const safeNick = toSafeNick(me);
    database.ref(`film_cekilisi/${code}/members/${safeNick}`).set({ nick: me, joinedAt: Date.now() });
    _vetoActiveCode = code;
    _attachVetoRoomListener(code);
  });
};

function _attachVetoRoomListener(code) {
  if (_vetoRoomRef) { try { _vetoRoomRef.off('value'); } catch (e) {} }
  _vetoRoomRef = database.ref(`film_cekilisi/${code}`);
  _vetoRoomRef.on('value', snap => {
    if (!snap.exists()) {
      showToast('Çekiliş odası kapatıldı.');
      _renderVetoLobby();
      return;
    }
    _vetoRoomData = snap.val();
    _renderVetoRoomUI(_vetoRoomData);
  });
}

function _renderVetoRoomUI(room) {
  const body = document.getElementById('veto-modal-body');
  if (!body || !room) return;
  const me = getCurrentUser();
  const mySafe = toSafeNick(me);
  const isHost = (room.hostSafe === mySafe) || isAdminUser(me);
  const members = room.members ? Object.values(room.members) : [];
  const candMap = room.candidates || {};
  const candidates = Object.entries(candMap).map(([k, v]) => ({ key: k, ...v }))
    .sort((a, b) => (Number(a.addedAt) || 0) - (Number(b.addedAt) || 0));
  const surviving = candidates.filter(c => !c.vetoedBy);
  const myNomsCount = candidates.filter(c => c.addedBySafe === mySafe).length;
  const myVetoUsed = !!(room.vetoes && room.vetoes[mySafe]);
  const phase = room.phase || 'nominate';

  const stepCls = (p) => phase === p
    ? 'bg-fuchsia-600/30 border-fuchsia-400 text-white font-bold'
    : 'bg-white/[0.03] border-white/10 text-zinc-500';

  let phaseActionHtml = '';
  if (phase === 'nominate') {
    phaseActionHtml = `
      <div class="p-3.5 rounded-xl bg-black/45 border border-purple-500/25 space-y-2.5 mb-4 shrink-0">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="font-mono text-[10px] text-purple-300 tracking-widest uppercase">ADAY EKLE (HAKKIN: ${Math.max(0, 2 - myNomsCount)} / 2)</p>
          ${isHost ? `
            <div class="flex flex-wrap gap-1.5">
              <button type="button" onclick="vetoSetPhase('veto')" ${candidates.length < 2 ? 'disabled' : ''} class="px-3 py-1 rounded font-mono text-[10px] font-bold bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white cursor-pointer">⚔️ VETO TURUNA GEÇ →</button>
              <button type="button" onclick="spinVetoDrawWinner()" ${candidates.length < 2 ? 'disabled' : ''} class="px-3 py-1 rounded font-mono text-[10px] font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white cursor-pointer">🎰 DİREKT ÇEK</button>
            </div>` : `<span class="font-mono text-[10px] text-zinc-400">Kurucu (${escapeHtml(room.host)}) veto turunu başlatacak</span>`}
        </div>
        ${myNomsCount < 2 ? `
          <div class="flex gap-2">
            <input type="text" id="veto-tmdb-inp" placeholder="Aday film veya dizi ara..." class="kf-input text-xs flex-1" onkeydown="if(event.key==='Enter') vetoSearchTmdb()" />
            <button type="button" onclick="vetoSearchTmdb()" class="kf-btn kf-btn-ghost px-4 text-xs">ARA</button>
          </div>
          <div id="veto-tmdb-results" class="space-y-1.5 max-h-36 overflow-y-auto scrollbar-thin"></div>`
          : `<p class="font-mono text-[11px] text-emerald-300">✓ 2 aday hakkını doldurdun. Diğer arkadaşlarını bekle!</p>`}
      </div>`;
  } else if (phase === 'veto') {
    phaseActionHtml = `
      <div class="p-3.5 rounded-xl bg-rose-950/25 border border-rose-500/40 flex flex-wrap items-center justify-between gap-3 mb-4 shrink-0">
        <div>
          <p class="font-mono text-[10px] tracking-[0.26em] text-rose-300 font-bold uppercase">⚔️ VETO TURU AKTİF · ${surviving.length} ADAY HAYATTA</p>
          <p class="text-xs text-zinc-200 mt-0.5">${myVetoUsed ? '✓ Veto hakkını kullandın. Çekiliş için hazırlan!' : 'İzlemek istemediğin 1 filmi aşağıdaki ❌ VETO ET butonuyla ele!'}</p>
        </div>
        ${isHost ? `
          <div class="flex gap-2">
            <button type="button" onclick="vetoSetPhase('nominate')" class="kf-btn kf-btn-ghost px-3 py-2 text-xs">← ADAYLARA DÖN</button>
            <button type="button" onclick="spinVetoDrawWinner()" class="kf-btn kf-btn-primary px-5 py-2 text-sm animate-pulse">🎰 ÇEKİLİŞİ BAŞLAT!</button>
          </div>` : ''}
      </div>`;
  } else if (phase === 'done' && room.winner) {
    const w = room.winner;
    const posterUrl = w.poster_path ? `${IMG_BASE}w342${w.poster_path}` : '';
    const wpCode = room.watchPartyCode || '';
    phaseActionHtml = `
      <div class="p-5 rounded-2xl bg-gradient-to-br from-purple-950/60 via-[#120922] to-rose-950/45 border border-fuchsia-400/60 mb-4 shrink-0 shadow-[0_0_45px_rgba(217,70,239,0.25)]">
        <div class="flex flex-col sm:flex-row items-center gap-5">
          ${posterUrl ? `<img src="${escapeAttr(posterUrl)}" class="w-28 h-42 rounded-xl object-cover border-2 border-fuchsia-400/70 shadow-2xl shrink-0" />` : ''}
          <div class="min-w-0 flex-1 text-center sm:text-left">
            <p class="font-mono text-[10px] tracking-[0.34em] text-amber-300 font-bold uppercase mb-1">🏆 ÇEKİLİŞ KAZANANI · GECENİN FİLMİ</p>
            <h3 class="font-display text-4xl sm:text-5xl text-white tracking-wider leading-none">${escapeHtml(w.title)}</h3>
            <p class="font-mono text-xs text-zinc-300 mt-1.5">${w.year ? escapeHtml(w.year) + ' · ' : ''}${w.media_type === 'tv' ? 'DİZİ' : 'FİLM'} · Öneren: <strong class="text-fuchsia-300">${escapeHtml(w.addedBy || '')}</strong></p>
            <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-4">
              ${wpCode
                ? `<button type="button" onclick="closeVetoDrawModal(); enterWatchPartyRoom('${escapeAttr(wpCode)}')" class="kf-btn kf-btn-primary px-5 py-2.5 text-base animate-pulse">🍿 SEANS ODASINA KATIL (${escapeHtml(wpCode)}) →</button>`
                : `<button type="button" onclick="launchWatchPartyFromVetoWinner()" class="kf-btn kf-btn-primary px-5 py-2.5 text-base">🍿 BİRLİKTE İZLE ODASI AÇ</button>`}
              <button type="button" onclick="closeVetoDrawModal(); _featOpenMovie(${w.id}, '${escapeAttr(w.media_type || 'movie')}')" class="kf-btn kf-btn-ghost px-4 py-2.5 text-sm">🎬 DETAYI AÇ</button>
              ${isHost ? `<button type="button" onclick="vetoResetRound()" class="kf-btn kf-btn-ghost px-3.5 py-2.5 text-xs text-amber-300">🔄 YENİ TUR</button>` : ''}
            </div>
          </div>
        </div>
      </div>`;
  }

  body.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5 mb-3.5 pr-10 shrink-0">
      <div class="flex flex-wrap items-center gap-2">
        <button type="button" onclick="leaveVetoDrawRoom()" class="kf-btn kf-btn-ghost px-2.5 py-1 text-xs">← LOBİ</button>
        <span class="font-display text-2xl text-white tracking-widest leading-none">${escapeHtml(room.code)}</span>
        <button type="button" onclick="vetoCopyRoomCode('${escapeAttr(room.code)}')" class="font-mono text-[10px] px-2 py-0.5 rounded bg-white/5 hover:bg-white/15 border border-white/15 text-zinc-300 cursor-pointer">📋 KODU KOPYALA</button>
        ${isHost ? `<button type="button" onclick="closeVetoDrawRoom()" class="font-mono text-[10px] px-2 py-0.5 rounded bg-red-950/50 hover:bg-red-700 border border-red-500/40 text-red-300 hover:text-white cursor-pointer">🗑️ KAPAT</button>` : ''}
      </div>
      <div class="flex items-center gap-1 font-mono text-[9px]">
        <span class="px-2 py-0.5 rounded border ${stepCls('nominate')}">1. ADAY</span>
        <span class="px-2 py-0.5 rounded border ${stepCls('veto')}">2. VETO</span>
        <span class="px-2 py-0.5 rounded border ${stepCls('done')}">3. KAZANAN</span>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-1.5 mb-3.5 shrink-0">
      <span class="font-mono text-[9px] text-zinc-400 uppercase mr-1">MASADAKİLER (${members.length}):</span>
      ${members.map(m => `<span class="font-mono text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-zinc-200">${escapeHtml(m.nick)}</span>`).join('')}
    </div>

    ${phaseActionHtml}

    <div id="veto-candidates-grid" class="flex-1 min-h-0 overflow-y-auto scrollbar-thin pr-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      ${candidates.length ? candidates.map(c => {
        const poster = c.poster_path ? `${IMG_BASE}w342${c.poster_path}` : '';
        const isVetoed = !!c.vetoedBy;
        const isWin = phase === 'done' && room.winner && String(room.winner.key) === String(c.key);
        const canRemove = phase === 'nominate' && (c.addedBySafe === mySafe || isHost);
        const canVeto = phase === 'veto' && !isVetoed && !myVetoUsed && surviving.length > 1;
        return `
          <div data-veto-key="${escapeAttr(c.key)}" class="rounded-xl overflow-hidden border flex flex-col relative transition-all ${
            isWin ? 'border-amber-400 ring-2 ring-amber-400/70 bg-amber-950/20'
              : isVetoed ? 'border-red-900/50 bg-black/50 opacity-50 grayscale'
                : 'border-white/12 bg-white/[0.03]'
          }">
            <div class="aspect-[2/3] relative bg-black overflow-hidden">
              ${poster ? `<img src="${escapeAttr(poster)}" class="w-full h-full object-cover" />` : ''}
              ${isVetoed ? `<div class="absolute inset-0 bg-black/65 flex flex-col items-center justify-center p-2 text-center"><span class="font-display text-3xl text-red-500 tracking-widest -rotate-12 border-2 border-red-500 px-2 py-0.5">VETO</span><span class="font-mono text-[9px] text-red-200 mt-2">❌ ${escapeHtml(c.vetoedBy)}</span></div>` : ''}
              ${isWin ? `<span class="absolute top-2 left-2 px-2 py-0.5 rounded bg-amber-400 text-black font-mono text-[9px] font-black">🏆 KAZANAN</span>` : ''}
              ${canRemove ? `<button type="button" onclick="vetoRemoveCandidate('${escapeAttr(c.key)}')" class="absolute top-2 right-2 w-6 h-6 rounded bg-black/80 hover:bg-red-600 text-white text-xs cursor-pointer">✕</button>` : ''}
            </div>
            <div class="p-2.5 flex-1 flex flex-col justify-between gap-2">
              <div>
                <p class="text-xs font-semibold text-white line-clamp-2 leading-snug">${escapeHtml(c.title)}</p>
                <p class="font-mono text-[9px] text-zinc-400 mt-0.5">${c.year ? escapeHtml(c.year) + ' · ' : ''}Öneren: ${escapeHtml(c.addedBy || '')}</p>
              </div>
              ${canVeto ? `<button type="button" onclick="vetoEliminateCandidate('${escapeAttr(c.key)}')" class="w-full py-1.5 rounded bg-rose-600/25 hover:bg-rose-600 border border-rose-400/50 text-rose-100 font-mono text-[10px] font-bold cursor-pointer transition-colors">❌ VETO ET</button>` : ''}
            </div>
          </div>`;
      }).join('') : `<p class="col-span-full text-center font-mono text-xs text-zinc-500 py-10 border border-dashed border-white/10 rounded-xl">Henüz aday film eklenmedi. Yukarıdan film veya dizi arayıp ekleyin!</p>`}
    </div>`;

  // Play synchronized celebration once per spinSeed when winner lands
  if (phase === 'done' && room.winner && room.spinSeed && _vetoSpinAnimatingKey !== room.spinSeed) {
    _vetoSpinAnimatingKey = room.spinSeed;
    if (typeof playSfx === 'function') playSfx('mission_passed', 0.85);
    if (typeof spawnConfettiBurst === 'function') {
      spawnConfettiBurst(window.innerWidth / 2, window.innerHeight * 0.3, ['#facc15', '#d946ef', '#38bdf8', '#ffffff'], 70);
    }
  }
}

window.vetoCopyRoomCode = function(code) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).then(() => showToast(`📋 Oda kodu kopyalandı: ${code}`));
  } else {
    showToast(`Oda Kodu: ${code}`, true);
  }
};

window.vetoSearchTmdb = async function() {
  const q = (document.getElementById('veto-tmdb-inp')?.value || '').trim();
  const box = document.getElementById('veto-tmdb-results');
  if (!q || !box) return;
  box.innerHTML = `<p class="font-mono text-[10px] text-zinc-500">Aranıyor...</p>`;
  try {
    const data = await tmdb('/search/multi', { query: q });
    const items = (data.results || []).filter(x => x.media_type === 'movie' || x.media_type === 'tv').slice(0, 6);
    _vetoSearchCache = items;
    if (!items.length) {
      box.innerHTML = `<p class="font-mono text-[10px] text-zinc-500">Sonuç bulunamadı.</p>`;
      return;
    }
    box.innerHTML = items.map((it, idx) => {
      const title = it.title || it.name || '';
      const yr = (it.release_date || it.first_air_date || '').slice(0, 4);
      const poster = it.poster_path ? `${IMG_BASE}w92${it.poster_path}` : '';
      return `
        <div class="flex items-center justify-between gap-2 p-2 rounded-lg bg-white/[0.04] border border-white/10">
          <div class="flex items-center gap-2.5 min-w-0">
            ${poster ? `<img src="${escapeAttr(poster)}" class="w-8 h-11 rounded object-cover shrink-0" />` : ''}
            <div class="min-w-0">
              <p class="text-xs text-white font-semibold truncate">${escapeHtml(title)}</p>
              <p class="font-mono text-[9px] text-zinc-400">${it.media_type === 'tv' ? 'DİZİ' : 'FİLM'}${yr ? ' · ' + yr : ''}${it.vote_average ? ' · ★' + it.vote_average.toFixed(1) : ''}</p>
            </div>
          </div>
          <button type="button" onclick="vetoAddCandidate(${idx})" class="px-2.5 py-1 rounded bg-purple-600 hover:bg-purple-500 text-white font-mono text-[10px] font-bold shrink-0 cursor-pointer">+ ADAY AT</button>
        </div>`;
    }).join('');
  } catch (e) {
    box.innerHTML = `<p class="font-mono text-[10px] text-red-400">TMDB araması başarısız.</p>`;
  }
};

window.vetoAddCandidate = function(idx) {
  const it = _vetoSearchCache[idx];
  const me = getCurrentUser();
  if (!it || !me || !_vetoActiveCode || !_vetoRoomData) return;
  const mySafe = toSafeNick(me);
  const existing = Object.values(_vetoRoomData.candidates || {});
  if (existing.filter(c => c.addedBySafe === mySafe).length >= 2) {
    showToast('En fazla 2 aday ekleyebilirsin.');
    return;
  }
  if (existing.some(c => String(c.id) === String(it.id) && c.media_type === it.media_type)) {
    showToast('Bu yapım zaten adaylar arasında!');
    return;
  }
  const candKey = `${it.media_type}_${it.id}`;
  database.ref(`film_cekilisi/${_vetoActiveCode}/candidates/${candKey}`).set({
    id: it.id,
    media_type: it.media_type || 'movie',
    title: it.title || it.name || '',
    year: (it.release_date || it.first_air_date || '').slice(0, 4),
    poster_path: it.poster_path || '',
    vote_average: it.vote_average || 0,
    addedBy: me,
    addedBySafe: mySafe,
    addedAt: Date.now()
  });
  if (typeof playSfx === 'function') playSfx('tick', 0.6);
  const resBox = document.getElementById('veto-tmdb-results');
  const inp = document.getElementById('veto-tmdb-inp');
  if (resBox) resBox.innerHTML = '';
  if (inp) inp.value = '';
};

window.vetoRemoveCandidate = function(candKey) {
  if (!_vetoActiveCode || !candKey) return;
  database.ref(`film_cekilisi/${_vetoActiveCode}/candidates/${candKey}`).remove();
};

window.vetoSetPhase = function(nextPhase) {
  if (!_vetoActiveCode) return;
  database.ref(`film_cekilisi/${_vetoActiveCode}/phase`).set(nextPhase);
};

window.vetoEliminateCandidate = function(candKey) {
  const me = getCurrentUser();
  if (!me || !_vetoActiveCode || !_vetoRoomData) return;
  const mySafe = toSafeNick(me);
  if (_vetoRoomData.vetoes && _vetoRoomData.vetoes[mySafe]) {
    showToast('Veto hakkını zaten kullandın!');
    return;
  }
  const cands = Object.entries(_vetoRoomData.candidates || {}).map(([k, v]) => ({ key: k, ...v }));
  const surviving = cands.filter(c => !c.vetoedBy);
  if (surviving.length <= 1) {
    showToast('Sona kalan tek filmi veto edemezsin!');
    return;
  }
  const updates = {
    [`candidates/${candKey}/vetoedBy`]: me,
    [`vetoes/${mySafe}`]: candKey
  };
  // If veto leaves ONLY 1 surviving film, automatically crown it winner!
  const remainingAfter = surviving.filter(c => c.key !== candKey);
  if (remainingAfter.length === 1) {
    updates.phase = 'done';
    updates.winner = remainingAfter[0];
    updates.spinSeed = 'auto_' + Date.now();
  }
  database.ref(`film_cekilisi/${_vetoActiveCode}`).update(updates);
  if (typeof playSfx === 'function') playSfx('blood', 0.55);
};

window.spinVetoDrawWinner = function() {
  if (!_vetoActiveCode || !_vetoRoomData) return;
  const surviving = Object.entries(_vetoRoomData.candidates || {})
    .map(([k, v]) => ({ key: k, ...v }))
    .filter(c => !c.vetoedBy);
  if (!surviving.length) {
    showToast('Çekiliş için en az 1 aday gerekiyor.');
    return;
  }
  const picked = surviving[Math.floor(Math.random() * surviving.length)];
  const cards = Array.from(document.querySelectorAll('#veto-candidates-grid [data-veto-key]'))
    .filter(el => surviving.some(s => s.key === el.dataset.vetoKey));

  // Quick local reel highlight before committing winner to Firebase
  let step = 0;
  if (_vetoSpinTimer) clearInterval(_vetoSpinTimer);
  if (cards.length > 1) {
    _vetoSpinTimer = setInterval(() => {
      cards.forEach(c => c.classList.remove('ring-2', 'ring-fuchsia-400', 'scale-[1.03]'));
      const cur = cards[step % cards.length];
      if (cur) cur.classList.add('ring-2', 'ring-fuchsia-400', 'scale-[1.03]');
      if (typeof playSfx === 'function') playSfx('tick', 0.45);
      step++;
      if (step >= 12) {
        clearInterval(_vetoSpinTimer);
        _vetoSpinTimer = null;
        database.ref(`film_cekilisi/${_vetoActiveCode}`).update({
          phase: 'done',
          winner: picked,
          spinSeed: 'spin_' + Date.now()
        });
      }
    }, 110);
  } else {
    database.ref(`film_cekilisi/${_vetoActiveCode}`).update({
      phase: 'done',
      winner: picked,
      spinSeed: 'spin_' + Date.now()
    });
  }
};

window.launchWatchPartyFromVetoWinner = async function() {
  const me = getCurrentUser();
  if (!me || !_vetoActiveCode || !_vetoRoomData || !_vetoRoomData.winner) return;
  const w = _vetoRoomData.winner;
  showToast('Birlikte İzle odası hazırlanıyor...');
  try {
    const det = await tmdb(`/${w.media_type || 'movie'}/${w.id}`, { append_to_response: 'external_ids' });
    const imdb = det.imdb_id || (det.external_ids && det.external_ids.imdb_id);
    if (!imdb) {
      showToast('Bu yapımın IMDb oynatıcı kodu eksik — detay sayfasından kontrol et.');
      return;
    }
    const wpCode = 'KDF-' + String(Math.floor(100 + Math.random() * 900));
    const safeNick = toSafeNick(me);
    await database.ref(`watch_rooms/${wpCode}`).set({
      code: wpCode,
      host: me,
      createdAt: Date.now(),
      movieId: w.id,
      imdb_id: imdb,
      media_type: w.media_type || 'movie',
      season: 1,
      episode: 1,
      title: w.title,
      poster_path: w.poster_path || '',
      members: { [safeNick]: { nick: me, joinedAt: Date.now() } },
      syncState: { status: 'ready', elapsedSec: 0, startedAt: 0, targetTime: 0, updatedBy: me }
    });
    await database.ref(`film_cekilisi/${_vetoActiveCode}/watchPartyCode`).set(wpCode);
    closeVetoDrawModal();
    if (typeof enterWatchPartyRoom === 'function') enterWatchPartyRoom(wpCode);
  } catch (e) {
    showToast('Oda açılamadı.');
  }
};

window.vetoResetRound = function() {
  if (!_vetoActiveCode) return;
  database.ref(`film_cekilisi/${_vetoActiveCode}`).update({
    phase: 'nominate',
    candidates: null,
    vetoes: null,
    winner: null,
    watchPartyCode: '',
    spinSeed: ''
  });
};

window.leaveVetoDrawRoom = function() {
  const me = getCurrentUser();
  if (_vetoActiveCode && me) {
    database.ref(`film_cekilisi/${_vetoActiveCode}/members/${toSafeNick(me)}`).remove().catch(() => {});
  }
  _renderVetoLobby();
};

window.closeVetoDrawRoom = function() {
  if (!_vetoActiveCode) return;
  if (!confirm('Bu çekiliş odasını tamamen kapatmak istiyor musun?')) return;
  const code = _vetoActiveCode;
  database.ref(`film_cekilisi/${code}`).remove().then(() => _renderVetoLobby());
};

/* ==========================================================================
   2. 📝 KİŞİSEL İZLEME GÜNLÜĞÜ (LETTERBOXD TARZI WATCH DIARY — profile.html)
   ========================================================================== */

let _watchDiaryEntries = [];
let _watchDiaryOwnerNick = '';

const _DIARY_MONTHS_TR = [
  'OCAK', 'ŞUBAT', 'MART', 'NİSAN', 'MAYIS', 'HAZİRAN',
  'TEMMUZ', 'AĞUSTOS', 'EYLÜL', 'EKİM', 'KASIM', 'ARALIK'
];

function _formatDiaryMonthKey(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function _formatDiaryMonthLabel(monthKey) {
  const [yr, mo] = String(monthKey).split('-');
  const idx = Math.max(0, Math.min(11, parseInt(mo, 10) - 1));
  return `${_DIARY_MONTHS_TR[idx]} ${yr}`;
}

window.renderProfileWatchDiary = function(targetSafeNick, userData, ownerNick = '') {
  const card = document.getElementById('up-watch-diary-card');
  const preview = document.getElementById('up-watch-diary-preview');
  const metaEl = document.getElementById('up-watch-diary-meta');
  if (!card || !preview) return;
  _watchDiaryOwnerNick = ownerNick || targetSafeNick.replace(/_/g, '.');

  Promise.all([
    database.ref('yeralti_incelemeler').once('value'),
    database.ref('hizli_puanlar').once('value')
  ]).then(([revSnap, quickSnap]) => {
    const revByMovie = new Map();
    if (revSnap.exists()) {
      revSnap.forEach(mNode => {
        mNode.forEach(rNode => {
          const rv = rNode.val();
          if (rv && (rv.authorSafe === targetSafeNick || toSafeNick(rv.author) === targetSafeNick)) {
            revByMovie.set(String(mNode.key), rv);
          }
        });
      });
    }

    const quickByMovie = new Map();
    if (quickSnap.exists()) {
      quickSnap.forEach(mNode => {
        const q = mNode.child(targetSafeNick).val();
        if (q && q.score) quickByMovie.set(String(mNode.key), q);
      });
    }

    const entryMap = new Map();
    const histObj = (userData && userData.history) ? userData.history : {};
    Object.values(histObj).forEach(h => {
      if (!h || !h.id) return;
      const mId = String(h.id);
      const rv = revByMovie.get(mId);
      const qr = quickByMovie.get(mId);
      if (!rv && !qr && typeof h.durationWatchedSec === 'number' && h.durationWatchedSec > 0 && h.durationWatchedSec < 120) return;
      const ts = Number(h.watchedAt || h.timestamp || (rv && rv.timestamp) || (qr && qr.ts)) || Date.now();
      entryMap.set(mId, {
        id: h.id,
        title: h.title || h.name || (rv && rv.movieTitle) || (qr && qr.movieTitle) || 'İsimsiz Kayıt',
        poster_path: h.poster_path || (rv && rv.moviePoster) || (qr && qr.moviePoster) || '',
        media_type: h.media_type || (rv && rv.mediaType) || (qr && qr.mediaType) || 'movie',
        year: (h.release_date || h.first_air_date || '').slice(0, 4),
        lastSeason: h.lastSeason || null,
        lastEpisode: h.lastEpisode || null,
        score: rv ? Number(rv.score) : (qr ? Number(qr.score) : 0),
        reviewText: rv ? String(rv.text || '') : '',
        ts
      });
    });

    // Include reviewed / quick-rated titles even if removed from watch history
    revByMovie.forEach((rv, mId) => {
      if (entryMap.has(mId)) return;
      entryMap.set(mId, {
        id: Number(mId) || mId,
        title: rv.movieTitle || 'İsimsiz Kayıt',
        poster_path: rv.moviePoster || '',
        media_type: rv.mediaType || 'movie',
        year: '',
        score: Number(rv.score) || 0,
        reviewText: String(rv.text || ''),
        ts: Number(rv.timestamp) || Date.now()
      });
    });
    quickByMovie.forEach((qr, mId) => {
      if (entryMap.has(mId)) return;
      entryMap.set(mId, {
        id: Number(mId) || mId,
        title: qr.movieTitle || 'İsimsiz Kayıt',
        poster_path: qr.moviePoster || '',
        media_type: qr.mediaType || 'movie',
        year: '',
        score: Number(qr.score) || 0,
        reviewText: '',
        ts: Number(qr.ts) || Date.now()
      });
    });

    const entries = Array.from(entryMap.values()).sort((a, b) => b.ts - a.ts);
    _watchDiaryEntries = entries;

    if (!entries.length) {
      card.classList.add('hidden');
      return;
    }

    card.classList.remove('hidden');
    const rated = entries.filter(e => e.score > 0);
    const avg = rated.length ? (rated.reduce((s, e) => s + e.score, 0) / rated.length).toFixed(1) : '—';
    const revCnt = entries.filter(e => e.reviewText).length;
    if (metaEl) metaEl.textContent = `${entries.length} KAYIT · ★ ${avg} · ${revCnt} İNCELEME`;

    preview.innerHTML = _buildDiaryRowsHtml(entries.slice(0, 6), true);
  }).catch(() => {});
};

function _buildDiaryRowsHtml(entries, compact = false) {
  if (!entries.length) {
    return `<p class="font-mono text-xs text-zinc-500 text-center py-6">Bu filtreye uyan günlük kaydı bulunamadı.</p>`;
  }
  const groups = new Map();
  entries.forEach(e => {
    const mk = _formatDiaryMonthKey(e.ts);
    if (!groups.has(mk)) groups.set(mk, []);
    groups.get(mk).push(e);
  });

  let html = '';
  groups.forEach((list, mk) => {
    html += `
      <div class="mb-4 last:mb-0">
        <div class="flex items-center justify-between border-b border-white/10 pb-1.5 mb-2">
          <span class="font-mono text-[10px] font-bold tracking-[0.26em] text-fuchsia-300 uppercase">${_formatDiaryMonthLabel(mk)}</span>
          <span class="font-mono text-[9px] text-zinc-500">${list.length} YAPIM</span>
        </div>
        <div class="space-y-2">
          ${list.map(e => {
            const day = String(new Date(e.ts).getDate()).padStart(2, '0');
            const poster = e.poster_path ? `${IMG_BASE}w92${e.poster_path}` : '';
            const stars = e.score > 0
              ? `<span class="text-amber-400 text-xs tracking-tighter">${'★'.repeat(e.score)}<span class="text-zinc-700">${'★'.repeat(5 - e.score)}</span></span>${e.score === 5 ? '<span class="ml-1 text-[10px]" title="Absolute Cinema">🙌</span>' : ''}`
              : `<span class="font-mono text-[9px] text-zinc-600">—</span>`;
            const epTag = (e.media_type === 'tv' && e.lastSeason) ? `S${e.lastSeason} B${e.lastEpisode || 1}` : (e.media_type === 'tv' ? 'DİZİ' : 'FİLM');
            return `
              <div onclick="openMovieInHub('${escapeAttr(String(e.id))}', '${escapeAttr(e.media_type)}')" class="flex items-center gap-3 p-2 rounded-lg bg-white/[0.025] hover:bg-white/[0.06] border border-white/5 hover:border-purple-400/40 transition-colors cursor-pointer group">
                <div class="w-8 text-center shrink-0">
                  <span class="font-display text-2xl text-zinc-300 leading-none block">${day}</span>
                </div>
                ${poster ? `<img src="${escapeAttr(poster)}" class="w-8 h-12 rounded object-cover border border-white/15 shrink-0" loading="lazy" />` : `<div class="w-8 h-12 rounded bg-zinc-900 border border-white/10 shrink-0"></div>`}
                <div class="min-w-0 flex-1">
                  <p class="text-xs sm:text-sm font-semibold text-white truncate group-hover:text-fuchsia-200 transition-colors">${escapeHtml(e.title)}</p>
                  <div class="flex flex-wrap items-center gap-1.5 mt-0.5">
                    <span class="font-mono text-[9px] px-1.5 py-0.2 rounded bg-white/5 text-zinc-400">${epTag}</span>
                    ${e.year ? `<span class="font-mono text-[9px] text-zinc-500">${escapeHtml(e.year)}</span>` : ''}
                    ${e.reviewText ? `<span class="font-mono text-[9px] text-purple-300" title="İnceleme yazıldı">✍️ Notlu</span>` : ''}
                  </div>
                  ${!compact && e.reviewText ? `<p class="text-[11px] text-zinc-400 italic line-clamp-2 mt-1">“${escapeHtml(e.reviewText)}”</p>` : ''}
                </div>
                <div class="shrink-0 text-right">${stars}</div>
              </div>`;
          }).join('')}
        </div>
      </div>`;
  });
  return html;
}

window.openWatchDiaryModal = function() {
  if (!document.getElementById('watch-diary-modal')) {
    const el = document.createElement('div');
    el.id = 'watch-diary-modal';
    el.className = 'kf-modal-backdrop z-[4850] hidden';
    el.onclick = (e) => { if (e.target === el) closeBackdropModal('watch-diary-modal'); };
    el.innerHTML = `
      <div class="kf-modal-panel w-full max-w-3xl mx-4 p-6 md:p-7 max-h-[88vh] flex flex-col border-purple-500/35">
        <button onclick="closeBackdropModal('watch-diary-modal')" class="kf-icon-btn absolute top-4 right-4 !w-9 !h-9">✕</button>
        <div class="border-b border-white/10 pb-3.5 mb-4 pr-10 shrink-0">
          <p class="font-mono text-[10px] tracking-[0.32em] text-fuchsia-300 uppercase mb-1">KRONOLOJİK SİNEMA TAKVİMİ</p>
          <h2 id="wd-modal-title" class="font-display text-3xl sm:text-4xl text-white tracking-widest leading-none">📝 İZLEME GÜNLÜĞÜ</h2>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4 shrink-0">
          <input type="text" id="wd-search" oninput="_renderWatchDiaryArchiveList()" placeholder="Günlükte ara..." class="kf-input !py-1.5 !text-xs" />
          <select id="wd-month-select" onchange="_renderWatchDiaryArchiveList()" class="kf-input !py-1.5 !text-xs bg-[#121218] cursor-pointer"></select>
          <select id="wd-rating-select" onchange="_renderWatchDiaryArchiveList()" class="kf-input !py-1.5 !text-xs bg-[#121218] cursor-pointer">
            <option value="all">Tüm Kayıtlar</option>
            <option value="5">Sadece 5★ Başyapıtlar</option>
            <option value="4plus">4★ ve Üzeri</option>
            <option value="reviewed">Sadece İncelemeliler</option>
          </select>
        </div>
        <div id="wd-archive-list" class="flex-1 min-h-0 overflow-y-auto scrollbar-thin pr-1"></div>
      </div>`;
    document.body.appendChild(el);
  }

  const titleEl = document.getElementById('wd-modal-title');
  if (titleEl) titleEl.innerHTML = `📝 ${escapeHtml(_watchDiaryOwnerNick.toUpperCase())} <span class="text-purple-400">GÜNLÜĞÜ</span>`;

  const months = Array.from(new Set(_watchDiaryEntries.map(e => _formatDiaryMonthKey(e.ts))));
  const mSel = document.getElementById('wd-month-select');
  if (mSel) {
    mSel.innerHTML = `<option value="all">Tüm Aylar (${_watchDiaryEntries.length})</option>` +
      months.map(mk => `<option value="${mk}">${_formatDiaryMonthLabel(mk)}</option>`).join('');
  }
  const sInp = document.getElementById('wd-search');
  if (sInp) sInp.value = '';
  const rSel = document.getElementById('wd-rating-select');
  if (rSel) rSel.value = 'all';

  _renderWatchDiaryArchiveList();
  openBackdropModal('watch-diary-modal');
};

window._renderWatchDiaryArchiveList = function() {
  const box = document.getElementById('wd-archive-list');
  if (!box) return;
  const q = (document.getElementById('wd-search')?.value || '').trim().toLowerCase();
  const mKey = document.getElementById('wd-month-select')?.value || 'all';
  const rMode = document.getElementById('wd-rating-select')?.value || 'all';

  const filtered = _watchDiaryEntries.filter(e => {
    if (q && !e.title.toLowerCase().includes(q)) return false;
    if (mKey !== 'all' && _formatDiaryMonthKey(e.ts) !== mKey) return false;
    if (rMode === '5' && e.score !== 5) return false;
    if (rMode === '4plus' && e.score < 4) return false;
    if (rMode === 'reviewed' && !e.reviewText) return false;
    return true;
  });

  box.innerHTML = _buildDiaryRowsHtml(filtered, false);
};
