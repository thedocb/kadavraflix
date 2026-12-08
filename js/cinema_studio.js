/* ==========================================================================
   🎞️ KADAVRAFLIX CINEMA STUDIO & SEASON ENGINE (v5.0)
   1. 🎟️ 35mm Sinema Bileti Baskı Stüdyosu (1080x1920 IG Story PNG · Linksiz)
   2. 🕵️ Kör Gösterim / Gizli Film Gecesi (Mystery Screening + WatchParty)
   3. 🗓️ Planlı Galalar & RSVP (Randevulu Gösterimler)
   4. 🏛️ Sezon Sistemi & Şeref Kürsüsü (Hall of Fame + 1-Click Archive)
   5. 🎞️ Günün Repliği Editoryal Şeridi (20 Kült Replik + Üye Önerileri)
   ========================================================================== */

const CURATED_CINEMA_QUOTES = [
  { text: 'Bütün o anlar zamanda kaybolup gidecek, yağmurdaki gözyaşları gibi.', film: 'Blade Runner', year: '1982' },
  { text: 'Zayıflık büyük bir şeydir, güç ise hiçbir şey. Bir insan doğduğunda zayıf ve esnektir; öldüğünde katı ve hissiz.', film: 'Stalker', year: '1979' },
  { text: 'Ona reddedemeyeceği bir teklif yapacağım.', film: 'The Godfather', year: '1972' },
  { text: 'Korkmamalıyım. Korku aklın katilidir.', film: 'Dune', year: '2021' },
  { text: 'Gülersin, dünya seninle güler; ağlarsın, tek başına ağlarsın.', film: 'Oldboy', year: '2003' },
  { text: 'Her şeyi kaybettiğimizde, her şeyi yapabilecek özgürlüğe kavuşuruz.', film: 'Fight Club', year: '1999' },
  { text: 'Bir gün gerçek bir yağmur yağacak ve sokaklardaki tüm pisliği temizleyecek.', film: 'Taxi Driver', year: '1976' },
  { text: 'İngiliz dilinde "aferin" kadar zararlı iki kelime daha yoktur.', film: 'Whiplash', year: '2014' },
  { text: 'Silencio. Orkestra yok. Sadece bir kayıt.', film: 'Mulholland Drive', year: '2001' },
  { text: 'Planın en kusursuz hali, hiç plan yapmamaktır.', film: 'Parasite', year: '2019' },
  { text: 'İnsanlar sadece görmek istediklerini görürler.', film: 'Se7en', year: '1995' },
  { text: 'Geçmiş, kendimize anlattığımız bir hikâyedir sadece.', film: 'Her', year: '2013' },
  { text: 'Ölüm, hayatın içine dokunmuş bir sessizliktir; asıl zor olan o sessizliği dinlemek.', film: 'The Seventh Seal', year: '1957' },
  { text: 'Ne kadar ileri gidersen git, kendi gölgenden hızlı koşamazsın.', film: 'Drive', year: '2011' },
  { text: 'Hatırlamak kolaydır; zor olan unutmayı bilmektir.', film: 'Eternal Sunshine of the Spotless Mind', year: '2004' },
  { text: 'Karanlıkta uzun süre baktığında, karanlık da senin içine bakmaya başlar.', film: 'Prisoners', year: '2013' },
  { text: 'Bir hikâye ancak onu anlatacak biri kaldığı sürece yaşar.', film: 'Cinema Paradiso', year: '1988' },
  { text: 'Biz rüyalarımızın mimarıyız; uyanınca bile izleri üstümüzde kalır.', film: 'Inception', year: '2010' },
  { text: 'Gerçeklik, inanmayı bıraktığında bile ortadan kaybolmayan şeydir.', film: 'The Matrix', year: '1999' },
  { text: 'Sinema, saniyede yirmi dört kare hakikattir.', film: 'Le Petit Soldat', year: '1963' }
];

/* ==========================================================================
   1. 🎟️ 35MM SİNEMA BİLETİ BASKI STÜDYOSU (1080x1920 STORY PNG · LİNKSİZ)
   ========================================================================== */

const TICKET_STOCKS = {
  kodak: {
    name: 'KODAK 35MM',
    isLight: false,
    bg: '#09090B',
    paper: '#141419',
    ink: '#F2EDE4',
    muted: '#9A948B',
    rule: 'rgba(242,237,228,0.18)',
    accent: '#D62839',
    grain: 0.055
  },
  stub: {
    name: 'FESTİVAL FİŞİ',
    isLight: true,
    bg: '#161412',
    paper: '#EFE8D8',
    ink: '#161412',
    muted: '#5E574D',
    rule: 'rgba(22,20,18,0.22)',
    accent: '#A61C28',
    grain: 0.045
  },
  noir: {
    name: 'NOIR GÜMÜŞ',
    isLight: false,
    bg: '#07080E',
    paper: '#10131E',
    ink: '#EAECEF',
    muted: '#8D93A6',
    rule: 'rgba(234,236,239,0.16)',
    accent: '#B8A9E8',
    grain: 0.05
  }
};

let _ticketMovie = null;
let _ticketRating = 5;
let _ticketNote = '';
let _ticketStock = 'stub';
let _ticketBlob = null;

function _ensureTicketModalDom() {
  if (document.getElementById('ticket-studio-modal')) return;
  const el = document.createElement('div');
  el.id = 'ticket-studio-modal';
  el.className = 'kf-modal-backdrop z-[5650] hidden';
  el.onclick = (e) => { if (e.target === el) closeBackdropModal('ticket-studio-modal'); };
  el.innerHTML = `
    <div class="kf-modal-panel w-full max-w-3xl mx-4 p-5 sm:p-7 max-h-[92dvh] flex flex-col border-white/15">
      <button onclick="closeBackdropModal('ticket-studio-modal')" class="kf-icon-btn absolute top-4 right-4 !w-9 !h-9">✕</button>
      <div class="border-b border-white/10 pb-3 mb-4 pr-10 shrink-0">
        <p class="font-mono text-[10px] tracking-[0.32em] text-zinc-400 uppercase mb-0.5">KADAVRAFLIX · ÖZEL GÖSTERİM BASKISI</p>
        <h2 class="font-editorial italic text-3xl sm:text-4xl text-white leading-none">35mm Sinema Bileti</h2>
      </div>
      <div class="flex-1 min-h-0 overflow-y-auto scrollbar-thin grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        <div class="md:col-span-6 flex flex-col items-center gap-2.5">
          <div class="rounded-lg overflow-hidden border border-white/20 shadow-[0_20px_54px_rgba(0,0,0,0.8)] bg-black" style="width:242px;height:430px;">
            <canvas id="ticket-story-canvas" width="1080" height="1920" class="w-full h-full block"></canvas>
          </div>
          <div class="flex items-center gap-1.5" id="ticket-stock-pills"></div>
        </div>
        <div class="md:col-span-6 space-y-4">
          <div>
            <p class="font-mono text-[10px] tracking-widest text-zinc-400 uppercase mb-1.5">YILDIZ PUANIN</p>
            <div class="flex items-center gap-1.5" id="ticket-star-picker"></div>
          </div>
          <div>
            <p class="font-mono text-[10px] tracking-widest text-zinc-400 uppercase mb-1.5">BİLET ÜSTÜ KISA NOTUN (OPSİYONEL)</p>
            <textarea id="ticket-note-input" rows="3" maxlength="140" placeholder="Tek cümlelik değerlendirmen..." class="kf-input text-xs resize-none" oninput="ticketUpdateNote(this.value)"></textarea>
          </div>
          <div class="p-3 rounded-lg bg-white/[0.03] border border-white/10 font-mono text-[10px] text-zinc-400 leading-relaxed">
            Kapalı kulüp baskısı: Bilet üzerinde hiçbir dış web linki bulunmaz. 1080×1920 HD Instagram Story ölçüsünde üretilir.
          </div>
          <div class="space-y-2 pt-1">
            <button type="button" onclick="ticketShareStory()" class="kf-btn kf-btn-primary w-full py-2.5 text-sm tracking-widest">INSTAGRAM STORY'DE PAYLAŞ</button>
            <button type="button" onclick="ticketDownloadPng()" class="kf-btn kf-btn-ghost w-full py-2 text-xs">PNG İNDİR (1080×1920 HD)</button>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(el);
}

window.openTicketStudioModal = async function(movieOverride = null, presetRating = null, presetNote = null) {
  const user = getCurrentUser();
  if (!user) { showToast('Bilet basmak için giriş yapmalısın.'); return; }
  const src = movieOverride || (typeof currentItem !== 'undefined' ? currentItem : null);
  if (!src || !src.id) { showToast('Önce bir film veya dizi seç.'); return; }

  _ensureTicketModalDom();
  openBackdropModal('ticket-studio-modal');

  // Hydrate full backdrop/poster/runtime/director details if needed
  let item = { ...src };
  try {
    const mType = item.media_type === 'tv' ? 'tv' : 'movie';
    const det = await tmdb(`/${mType}/${item.id}`, { append_to_response: 'credits' });
    if (det) {
      item.title = det.title || det.name || item.title || item.name || '';
      item.poster_path = det.poster_path || item.poster_path || '';
      item.backdrop_path = det.backdrop_path || item.backdrop_path || '';
      item.year = (det.release_date || det.first_air_date || '').slice(0, 4);
      item.runtime = det.runtime ? `${det.runtime} DK` : (det.number_of_seasons ? `${det.number_of_seasons} SEZON` : '');
      const dir = det.credits && det.credits.crew ? det.credits.crew.find(c => c.job === 'Director') : null;
      item.director = dir ? dir.name : (det.created_by && det.created_by[0] ? det.created_by[0].name : '');
    }
  } catch (e) {}

  _ticketMovie = item;
  _ticketRating = Number(presetRating) || 5;
  _ticketNote = (presetNote !== null && presetNote !== undefined)
    ? String(presetNote).replace(/\|\|/g, '').slice(0, 140)
    : '';
  _ticketBlob = null;

  // Auto-pull user's existing review for this film if presetNote wasn't passed
  if (presetNote === null) {
    try {
      const rSnap = await database.ref(`yeralti_incelemeler/${item.id}/${toSafeNick(user)}`).once('value');
      if (rSnap.exists()) {
        const rv = rSnap.val();
        if (rv.score) _ticketRating = Number(rv.score) || 5;
        if (rv.text) _ticketNote = String(rv.text).replace(/\|\|/g, '').slice(0, 140);
      }
    } catch (e) {}
  }

  const noteInp = document.getElementById('ticket-note-input');
  if (noteInp) noteInp.value = _ticketNote;
  _renderTicketControls();
  _renderTicketCanvas();
};

function _renderTicketControls() {
  const pills = document.getElementById('ticket-stock-pills');
  if (pills) {
    pills.innerHTML = Object.entries(TICKET_STOCKS).map(([k, st]) => `
      <button type="button" onclick="ticketSelectStock('${k}')" class="px-2.5 py-1 rounded font-mono text-[10px] border transition-colors cursor-pointer ${
        _ticketStock === k ? 'bg-white text-black border-white font-bold' : 'border-white/20 text-zinc-400 hover:text-white'
      }">${st.name}</button>
    `).join('');
  }
  const stars = document.getElementById('ticket-star-picker');
  if (stars) {
    stars.innerHTML = [1, 2, 3, 4, 5].map(n => `
      <button type="button" onclick="ticketSetRating(${n})" class="w-9 h-9 rounded-lg border text-lg transition-all cursor-pointer ${
        n <= _ticketRating ? 'bg-rose-600/25 border-rose-400 text-rose-400' : 'bg-black/40 border-white/10 text-zinc-600 hover:text-zinc-300'
      }">★</button>
    `).join('');
  }
}

window.ticketSelectStock = function(k) {
  if (!TICKET_STOCKS[k]) return;
  _ticketStock = k;
  _ticketBlob = null;
  _renderTicketControls();
  _renderTicketCanvas();
};

window.ticketSetRating = function(n) {
  _ticketRating = n;
  _ticketBlob = null;
  _renderTicketControls();
  _renderTicketCanvas();
};

let _ticketNoteTimer = null;
window.ticketUpdateNote = function(val) {
  _ticketNote = String(val || '').slice(0, 140);
  _ticketBlob = null;
  clearTimeout(_ticketNoteTimer);
  _ticketNoteTimer = setTimeout(_renderTicketCanvas, 180);
};

async function _renderTicketCanvas() {
  const canvas = document.getElementById('ticket-story-canvas');
  if (!canvas || !_ticketMovie) return;
  const ctx = canvas.getContext('2d');
  const W = 1080, H = 1920;
  const st = TICKET_STOCKS[_ticketStock] || TICKET_STOCKS.stub;
  const user = getCurrentUser() || 'ÜYE';

  if (document.fonts && document.fonts.ready) {
    try { await document.fonts.ready; } catch (e) {}
  }

  // Outer Cinema Backdrop (Darkroom matte + soft blurred backdrop bleed)
  ctx.fillStyle = st.bg;
  ctx.fillRect(0, 0, W, H);

  const sceneImg = _ticketMovie.backdrop_path && typeof _loadImageCors === 'function'
    ? await _loadImageCors(`${IMG_BASE}w1280${_ticketMovie.backdrop_path}`, 5500)
    : null;
  const posterImg = _ticketMovie.poster_path && typeof _loadTmdbPosterResilient === 'function'
    ? await _loadTmdbPosterResilient(_ticketMovie.poster_path)
    : null;

  if (sceneImg) {
    ctx.save();
    ctx.globalAlpha = 0.24;
    if (typeof _drawCoverImage === 'function') _drawCoverImage(ctx, sceneImg, 0, 0, W, H);
    ctx.restore();
    const bgVignette = ctx.createRadialGradient(W / 2, H / 2, 240, W / 2, H / 2, 1180);
    bgVignette.addColorStop(0, 'rgba(0,0,0,0.28)');
    bgVignette.addColorStop(1, 'rgba(0,0,0,0.88)');
    ctx.fillStyle = bgVignette;
    ctx.fillRect(0, 0, W, H);
  }

  // Centered Editorial Cinema Ticket Stock (With Real Tear-Off Side Notches!)
  const tx = 108, ty = 154, tw = W - 216, th = H - 308;
  const stubY = ty + 1148;
  const notchR = 30;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(tx + 24, ty);
  ctx.lineTo(tx + tw - 24, ty);
  ctx.quadraticCurveTo(tx + tw, ty, tx + tw, ty + 24);
  ctx.lineTo(tx + tw, stubY - notchR);
  ctx.arc(tx + tw, stubY, notchR, -Math.PI / 2, Math.PI / 2, true);
  ctx.lineTo(tx + tw, ty + th - 24);
  ctx.quadraticCurveTo(tx + tw, ty + th, tx + tw - 24, ty + th);
  ctx.lineTo(tx + 24, ty + th);
  ctx.quadraticCurveTo(tx, ty + th, tx, ty + th - 24);
  ctx.lineTo(tx, stubY + notchR);
  ctx.arc(tx, stubY, notchR, Math.PI / 2, -Math.PI / 2, true);
  ctx.lineTo(tx, ty + 24);
  ctx.quadraticCurveTo(tx, ty, tx + 24, ty);
  ctx.closePath();
  ctx.fillStyle = st.paper;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = st.rule;
  ctx.stroke();
  ctx.clip();

  // Ticket Top Strip
  ctx.textAlign = 'left';
  ctx.fillStyle = st.accent;
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText('KADAVRAFLIX  ·  ÖZEL GÖSTERİM BİLETİ', tx + 44, ty + 58);
  ctx.textAlign = 'right';
  ctx.fillStyle = st.muted;
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillText('35MM', tx + tw - 44, ty + 58);

  // Hero Photographic Scene Frame inside Ticket
  const frameX = tx + 44, frameY = ty + 88, frameW = tw - 88, frameH = 520;
  ctx.save();
  ctx.beginPath();
  ctx.rect(frameX, frameY, frameW, frameH);
  ctx.clip();
  const mainPhoto = sceneImg || posterImg;
  if (mainPhoto && typeof _drawCoverImage === 'function') {
    _drawCoverImage(ctx, mainPhoto, frameX, frameY, frameW, frameH);
  } else {
    ctx.fillStyle = '#18181f';
    ctx.fillRect(frameX, frameY, frameW, frameH);
  }
  ctx.restore();
  ctx.strokeStyle = st.rule;
  ctx.lineWidth = 2;
  ctx.strokeRect(frameX, frameY, frameW, frameH);

  // Film Title + Director + Specs
  ctx.textAlign = 'left';
  ctx.fillStyle = st.ink;
  ctx.font = '700 68px "Bebas Neue", Impact, sans-serif';
  ctx.fillText(String(_ticketMovie.title || 'FİLM').toUpperCase().slice(0, 26), tx + 44, frameY + frameH + 84);

  const metaParts = [_ticketMovie.year, _ticketMovie.director, _ticketMovie.runtime].filter(Boolean).join('  ·  ');
  ctx.fillStyle = st.muted;
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText((metaParts || 'YERALTI ARŞİVİ').toUpperCase().slice(0, 46), tx + 44, frameY + frameH + 126);

  // Star Rating + Editorial Pull Quote
  const starY = frameY + frameH + 206;
  ctx.font = '700 54px sans-serif';
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i < _ticketRating ? st.accent : st.rule;
    ctx.fillText('★', tx + 44 + i * 56, starY);
  }
  ctx.fillStyle = st.ink;
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.fillText(`${_ticketRating}.0 / 5.0`, tx + 344, starY - 8);

  const quoteTxt = _ticketNote.trim() || 'Gece seansı tamamlandı. Perde kapandı, izi kaldı.';
  ctx.fillStyle = st.ink;
  ctx.font = 'italic 38px "Instrument Serif", "Playfair Display", Georgia, serif';
  const words = `"${quoteTxt}"`.split(/\s+/);
  let line = '', ly = starY + 76, lineCount = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > (tw - 88) && line) {
      lineCount++;
      if (lineCount >= 3) {
        ctx.fillText(line.slice(0, Math.max(0, line.length - 1)) + '…', tx + 44, ly);
        line = '';
        break;
      }
      ctx.fillText(line, tx + 44, ly);
      line = words[i];
      ly += 52;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, tx + 44, ly);

  // Perforated Tear-Off Dashed Line
  ctx.save();
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  ctx.moveTo(tx + 36, stubY);
  ctx.lineTo(tx + tw - 36, stubY);
  ctx.strokeStyle = st.rule;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // Bottom Stub Section (Date, Member, Seat, Barcode — ZERO PUBLIC URL!)
  const dtStr = new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
  const seatCode = `K-${String((Number(_ticketMovie.id) || 14) % 48 + 1).padStart(2, '0')}`;

  const stubCols = [
    { lbl: 'İZLEYİCİ', val: user.toUpperCase().slice(0, 14) },
    { lbl: 'TARİH', val: dtStr },
    { lbl: 'KOLTUK', val: `SALON 01 · ${seatCode}` }
  ];
  stubCols.forEach((col, i) => {
    const sx = tx + 44 + i * ((tw - 88) / 3);
    ctx.textAlign = 'left';
    ctx.fillStyle = st.muted;
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillText(col.lbl, sx, stubY + 68);
    ctx.fillStyle = st.ink;
    ctx.font = '700 28px "Bebas Neue", Impact, sans-serif';
    ctx.fillText(col.val, sx, stubY + 108);
  });

  // Minimalist Architectural Ticket Barcode Graphic (Deterministic from Movie ID)
  const bcY = stubY + 156;
  const bcH = 112;
  let bx = tx + 44;
  let seed = (Number(_ticketMovie.id) || 777) * 9301 + 49297;
  ctx.fillStyle = st.ink;
  while (bx < tx + tw - 54) {
    seed = (seed * 16807) % 2147483647;
    const bw = (seed % 4 === 0) ? 8 : (seed % 2 === 0) ? 4 : 2;
    const gapW = (seed % 3 === 0) ? 7 : 4;
    if (bx + bw < tx + tw - 44) ctx.fillRect(bx, bcY, bw, bcH);
    bx += bw + gapW;
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = st.accent;
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText('KADAVRAFLIX  ·  KAPALI SİNEMA KULÜBÜ  ·  ADMIT ONE', W / 2, stubY + 324);

  // Subtle Film Grain over Ticket
  if (typeof _getFilmGrainCanvas === 'function') {
    ctx.globalAlpha = st.grain;
    const pat = ctx.createPattern(_getFilmGrainCanvas(), 'repeat');
    if (pat) { ctx.fillStyle = pat; ctx.fillRect(tx, ty, tw, th); }
  }
  ctx.restore();

  try {
    canvas.toBlob(b => { _ticketBlob = b; }, 'image/png', 1.0);
  } catch (e) { _ticketBlob = null; }
}

async function _getTicketBlob() {
  if (_ticketBlob) return _ticketBlob;
  const canvas = document.getElementById('ticket-story-canvas');
  if (!canvas) return null;
  return new Promise(res => {
    try { canvas.toBlob(b => { _ticketBlob = b; res(b); }, 'image/png', 1.0); } catch (e) { res(null); }
  });
}

window.ticketDownloadPng = async function() {
  const blob = await _getTicketBlob();
  if (!blob) { showToast('Bilet hazırlanıyor...'); return; }
  const slug = toSafeNick((_ticketMovie && _ticketMovie.title) || 'bilet').slice(0, 24);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kadavraflix-bilet-${slug}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  if (typeof playSfx === 'function') playSfx('win', 0.6);
  showToast('🎟️ 35mm Sinema Bileti (1080×1920) indirildi!', true);
};

window.ticketShareStory = async function() {
  const blob = await _getTicketBlob();
  if (!blob) { showToast('Bilet hazırlanıyor...'); return; }
  const slug = toSafeNick((_ticketMovie && _ticketMovie.title) || 'bilet').slice(0, 24);
  const file = new File([blob], `kadavraflix-bilet-${slug}.png`, { type: 'image/png' });
  if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
    try {
      await navigator.share({
        files: [file],
        title: `Kadavraflix · ${_ticketMovie ? _ticketMovie.title : 'Sinema Bileti'}`,
        text: `${_ticketMovie ? _ticketMovie.title : ''} — ${_ticketRating}/5 ★`
      });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  await ticketDownloadPng();
  showToast('Masaüstündesin: 1080×1920 Bilet PNG indirildi — Instagram Story\'ye direkt atabilirsin.', true);
};

/* ==========================================================================
   2. 🎞️ GÜNÜN REPLİĞİ ŞERİDİ (ANASAYFADA MİNİMALİST EDİTORYAL ŞERİT)
   ========================================================================== */

let _quoteListenerAttached = false;
let _quoteCustomCache = null;

function initDailyQuoteStrip() {
  if (_quoteListenerAttached) return;
  _quoteListenerAttached = true;

  database.ref('gunun_repligi').on('value', snap => {
    const data = snap.exists() ? snap.val() : {};
    _quoteCustomCache = data;
    const pinned = data && data.pinned && data.pinned.text ? data.pinned : null;
    const todayIdx = Math.abs(Math.floor(Date.now() / 86400000)) % CURATED_CINEMA_QUOTES.length;
    const active = pinned || CURATED_CINEMA_QUOTES[todayIdx];

    const txtEl = document.getElementById('daily-quote-text');
    const metaEl = document.getElementById('daily-quote-meta');
    if (txtEl) txtEl.textContent = `“${active.text}”`;
    if (metaEl) metaEl.textContent = `— ${active.film}${active.year ? ` (${active.year})` : ''}${active.by ? ` · Öneren: ${active.by}` : ''}`;
  });
}

window.openQuoteSuggestModal = function() {
  if (!getCurrentUser()) { showToast('Replik önermek için giriş yapmalısın.'); return; }
  if (!document.getElementById('quote-suggest-modal')) {
    const el = document.createElement('div');
    el.id = 'quote-suggest-modal';
    el.className = 'kf-modal-backdrop z-[5500] hidden';
    el.onclick = (e) => { if (e.target === el) closeBackdropModal('quote-suggest-modal'); };
    el.innerHTML = `
      <div class="kf-modal-panel w-full max-w-lg mx-4 p-6 border-white/15">
        <button onclick="closeBackdropModal('quote-suggest-modal')" class="kf-icon-btn absolute top-4 right-4 !w-9 !h-9">✕</button>
        <p class="font-mono text-[10px] tracking-[0.3em] text-zinc-400 uppercase mb-1">GÜNÜN REPLİĞİ · KULÜP SEÇKİSİ</p>
        <h2 class="font-editorial italic text-3xl text-white mb-4">Kült Replik Öner</h2>
        <div class="space-y-3">
          <textarea id="qs-text-inp" rows="2" maxlength="160" placeholder="Unutulmaz film repliği..." class="kf-input text-xs resize-none"></textarea>
          <div class="grid grid-cols-3 gap-2">
            <input type="text" id="qs-film-inp" placeholder="Film / Dizi Adı" class="kf-input text-xs col-span-2" />
            <input type="text" id="qs-year-inp" placeholder="Yıl" class="kf-input text-xs" />
          </div>
          <button type="button" onclick="submitDailyQuoteSuggestion()" class="kf-btn kf-btn-primary w-full py-2 text-sm">REPLİK GÖNDER</button>
        </div>
        <div id="qs-admin-area" class="hidden mt-5 pt-4 border-t border-white/10 space-y-2">
          <div class="flex items-center justify-between">
            <p class="font-mono text-[10px] text-amber-300 uppercase tracking-widest">ADMİN · BEKLEYEN ÖNERİLER</p>
            <button type="button" onclick="adminClearPinnedQuote()" class="font-mono text-[10px] text-zinc-400 hover:text-white underline">Otomatik Rotasyona Dön</button>
          </div>
          <div id="qs-suggestions-list" class="space-y-2 max-h-44 overflow-y-auto scrollbar-thin"></div>
        </div>
      </div>`;
    document.body.appendChild(el);
  }

  const admArea = document.getElementById('qs-admin-area');
  const listDiv = document.getElementById('qs-suggestions-list');
  const isAdm = isAdminUser(getCurrentUser());
  if (admArea) admArea.classList.toggle('hidden', !isAdm);
  if (isAdm && listDiv) {
    const sugObj = (_quoteCustomCache && _quoteCustomCache.oneriler) ? _quoteCustomCache.oneriler : {};
    const entries = Object.entries(sugObj);
    listDiv.innerHTML = entries.length
      ? entries.map(([k, q]) => `
          <div class="p-2.5 rounded bg-black/45 border border-white/10 flex items-center justify-between gap-2">
            <div class="min-w-0">
              <p class="text-xs text-zinc-200 italic truncate">"${escapeHtml(q.text)}"</p>
              <p class="font-mono text-[9px] text-zinc-500">${escapeHtml(q.film || '')} · ${escapeHtml(q.by || '')}</p>
            </div>
            <div class="flex gap-1 shrink-0">
              <button type="button" onclick="adminPinQuote('${escapeAttr(k)}')" class="px-2 py-1 rounded bg-emerald-600 text-white font-mono text-[9px]">SABİTLE</button>
              <button type="button" onclick="database.ref('gunun_repligi/oneriler/${escapeAttr(k)}').remove().then(() => openQuoteSuggestModal())" class="px-2 py-1 rounded bg-white/10 text-zinc-300 font-mono text-[9px]">✕</button>
            </div>
          </div>`).join('')
      : '<p class="font-mono text-[10px] text-zinc-500">Bekleyen öneri yok.</p>';
  }
  openBackdropModal('quote-suggest-modal');
};

window.submitDailyQuoteSuggestion = function() {
  const me = getCurrentUser();
  if (!me) return;
  const text = (document.getElementById('qs-text-inp')?.value || '').trim();
  const film = (document.getElementById('qs-film-inp')?.value || '').trim();
  const year = (document.getElementById('qs-year-inp')?.value || '').trim();
  if (!text || !film) { showToast('Replik ve film adını yaz!'); return; }
  const payload = { text, film, year, by: me, ts: Date.now() };
  if (isAdminUser(me)) {
    database.ref('gunun_repligi/pinned').set(payload).then(() => {
      showToast('🎞️ Günün Repliği anında güncellendi!', true);
      closeBackdropModal('quote-suggest-modal');
    });
  } else {
    database.ref('gunun_repligi/oneriler').push(payload).then(() => {
      showToast('🎞️ Replik önerin admine iletildi!', true);
      closeBackdropModal('quote-suggest-modal');
    });
  }
};

window.adminPinQuote = function(key) {
  if (!isAdminUser(getCurrentUser())) return;
  const q = _quoteCustomCache && _quoteCustomCache.oneriler && _quoteCustomCache.oneriler[key];
  if (!q) return;
  database.ref('gunun_repligi/pinned').set(q).then(() => {
    database.ref(`gunun_repligi/oneriler/${key}`).remove();
    showToast('🎞️ Replik ana sayfaya sabitlendi!', true);
    closeBackdropModal('quote-suggest-modal');
  });
};

window.adminClearPinnedQuote = function() {
  if (!isAdminUser(getCurrentUser())) return;
  database.ref('gunun_repligi/pinned').remove().then(() => {
    showToast('Otomatik günlük replik rotasyonuna dönüldü.');
    closeBackdropModal('quote-suggest-modal');
  });
};

/* ==========================================================================
   3. 🕵️ KÖR GÖSTERİM (MYSTERY SCREENING) & 🗓️ PLANLI GALALAR (RSVP)
   ========================================================================== */

let _clubSpotlightTab = 'mystery';
let _mysteryData = null;
let _galasData = [];
let _clubListenersAttached = false;
let _mysterySelectedMovie = null;
let _galaSelectedMovie = null;

window.switchClubSpotlightTab = function(tab) {
  _clubSpotlightTab = tab;
  const mBtn = document.getElementById('club-spot-tab-mystery');
  const gBtn = document.getElementById('club-spot-tab-galas');
  const mPane = document.getElementById('club-mystery-pane');
  const gPane = document.getElementById('club-galas-pane');
  const isM = tab === 'mystery';
  if (mBtn) mBtn.className = `px-3 py-1 rounded font-mono text-[10px] tracking-widest border transition-colors ${isM ? 'bg-rose-600/25 border-rose-400 text-rose-200 font-bold' : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white'}`;
  if (gBtn) gBtn.className = `px-3 py-1 rounded font-mono text-[10px] tracking-widest border transition-colors ${!isM ? 'bg-purple-600/25 border-purple-400 text-purple-200 font-bold' : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white'}`;
  if (mPane) mPane.classList.toggle('hidden', !isM);
  if (gPane) gPane.classList.toggle('hidden', isM);
};

function initClubLoungeListeners() {
  if (_clubListenersAttached) return;
  _clubListenersAttached = true;

  // Mystery Screening Listener
  database.ref('mystery_screening/current').on('value', snap => {
    _mysteryData = snap.exists() ? snap.val() : null;
    _renderMysteryScreeningUI();
  });

  // Scheduled Galas Listener
  database.ref('planli_galalar').on('value', snap => {
    const arr = [];
    if (snap.exists()) {
      snap.forEach(c => {
        const v = c.val();
        if (v && v.title) arr.push({ id: c.key, ...v });
      });
    }
    arr.sort((a, b) => (Number(a.scheduledAt) || 0) - (Number(b.scheduledAt) || 0));
    _galasData = arr;
    _renderScheduledGalasUI();
  });

  // Active Season & Hall of Fame Listeners
  database.ref('sistem/sezon').on('value', snap => {
    const sz = snap.exists() ? snap.val() : { number: 1, name: 'SEZON 1 · BAŞLANGIÇ', startedAt: Date.now() };
    if (!snap.exists() && isAdminUser(getCurrentUser())) {
      database.ref('sistem/sezon').set(sz).catch(() => {});
    }
    _seasonCurrent = sz;
    const navPill = document.getElementById('nav-season-pill');
    if (navPill) navPill.textContent = `S${sz.number || 1}`;
    _renderSeasonHallOfFame();
  });

  database.ref('sezon_arsivi').on('value', snap => {
    const arr = [];
    if (snap.exists()) {
      snap.forEach(c => { if (c.val()) arr.push({ key: c.key, ...c.val() }); });
    }
    arr.sort((a, b) => (Number(b.number) || 0) - (Number(a.number) || 0));
    _seasonArchives = arr;
    _renderSeasonHallOfFame();
  });
}

function _renderMysteryScreeningUI() {
  const pane = document.getElementById('club-mystery-pane');
  if (!pane) return;
  const me = getCurrentUser();
  const mySafe = toSafeNick(me);
  const isAdm = isAdminUser(me);
  const m = _mysteryData;

  if (!m) {
    pane.innerHTML = `
      <div class="p-6 text-center space-y-3 border border-dashed border-white/15 rounded-xl bg-black/30">
        <p class="font-mono text-[10px] tracking-[0.3em] text-zinc-500 uppercase">GİZLİ FİLM DOSYASI BEKLENİYOR</p>
        <p class="font-editorial italic text-2xl text-zinc-200">Şu an aktif Kör Gösterim yok.</p>
        <p class="text-xs text-zinc-400">Admin sadece 3 gizemli ipucuyla sürpriz bir film koyduğunda, kimse ne izleyeceğini bilmeden salona girer!</p>
        ${isAdm ? `<button type="button" onclick="openMysteryAdminModal()" class="kf-btn kf-btn-primary px-4 py-2 text-xs">+ GİZLİ FİLM KUR (ADMİN)</button>` : ''}
      </div>`;
    return;
  }

  const rsvps = m.rsvps ? Object.values(m.rsvps) : [];
  const joined = !!(m.rsvps && m.rsvps[mySafe]);
  const clues = [m.clue1, m.clue2, m.clue3].filter(Boolean);

  pane.innerHTML = `
    <div class="space-y-3.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="px-2 py-0.5 rounded bg-rose-600/25 border border-rose-400/50 font-mono text-[10px] font-bold text-rose-200 tracking-widest">${m.revealed ? '🔓 FİLM İFŞA EDİLDİ' : '🕵️ GİZLİ DOSYA · ADI SAKLI'}</span>
        <span class="font-mono text-[10px] text-zinc-400">${escapeHtml(m.scheduleText || 'Bu Gece')} · ${rsvps.length} KATILIMCI</span>
      </div>

      ${m.revealed ? `
        <div class="flex items-center gap-3.5 p-3 rounded-xl bg-black/50 border border-emerald-400/40">
          ${m.poster_path ? `<img src="${IMG_BASE}w185${m.poster_path}" class="w-14 h-20 rounded object-cover border border-white/20 shrink-0" />` : ''}
          <div class="min-w-0 flex-1">
            <p class="font-mono text-[9px] text-emerald-300 tracking-widest uppercase">GİZLİ FİLM ORTAYA ÇIKTI</p>
            <h4 class="font-display text-2xl text-white tracking-wider truncate leading-tight">${escapeHtml(m.title)}</h4>
            <button type="button" onclick="_featOpenMovie(${m.movieId}, '${escapeAttr(m.media_type || 'movie')}')" class="font-mono text-[10px] text-fuchsia-300 hover:underline mt-1">→ Detayını Aç</button>
          </div>
        </div>
      ` : `
        <div class="p-4 rounded-xl bg-gradient-to-br from-[#160912] via-[#0d0914] to-black border border-rose-500/35 space-y-2">
          <p class="font-mono text-[9px] tracking-[0.28em] text-rose-300 uppercase">3 GİZEMLİ İPUCU</p>
          ${clues.map((c, idx) => `
            <p class="text-xs text-zinc-200 flex items-start gap-2">
              <span class="font-mono text-[10px] text-rose-400 font-bold shrink-0">0${idx + 1}.</span>
              <span>${escapeHtml(c)}</span>
            </p>`).join('')}
        </div>
      `}

      <div class="flex flex-wrap items-center gap-2">
        <button type="button" onclick="toggleMysteryRsvp()" class="kf-btn ${joined ? 'kf-btn-ghost !border-emerald-400/50 text-emerald-300' : 'kf-btn-primary'} px-4 py-2 text-xs">${joined ? '✓ KATILIYORSUN' : '+ GİZLİ SEANSA KATIL'}</button>
        ${m.roomCode ? `<button type="button" onclick="enterWatchPartyRoom('${escapeAttr(m.roomCode)}')" class="kf-btn px-4 py-2 text-xs bg-rose-600 hover:bg-rose-500 text-white animate-pulse">🍿 GİZLİ SALONA GİR (${escapeHtml(m.roomCode)})</button>` : ''}
        ${isAdm ? `
          <button type="button" onclick="adminLaunchMysteryRoom()" class="kf-btn kf-btn-ghost px-3 py-2 text-[10px] text-fuchsia-300">🎬 ODASINI AÇ</button>
          <button type="button" onclick="adminRevealMystery()" class="kf-btn kf-btn-ghost px-3 py-2 text-[10px] text-amber-300">${m.revealed ? '🔒 GİZLE' : '🔓 İFŞA ET'}</button>
          <button type="button" onclick="openMysteryAdminModal()" class="kf-btn kf-btn-ghost px-3 py-2 text-[10px]">⚙️ DEĞİŞTİR</button>
        ` : ''}
      </div>
    </div>`;
}

window.toggleMysteryRsvp = function() {
  const me = getCurrentUser();
  if (!me || !_mysteryData) return;
  const mySafe = toSafeNick(me);
  const ref = database.ref(`mystery_screening/current/rsvps/${mySafe}`);
  ref.once('value').then(snap => {
    if (snap.exists()) { ref.remove(); showToast('Kör Gösterim katılımın iptal edildi.'); }
    else { ref.set({ nick: me, ts: Date.now() }); showToast('🕵️ Kör Gösterim listesine eklendin!', true); }
  });
};

window.adminRevealMystery = function() {
  if (!isAdminUser(getCurrentUser()) || !_mysteryData) return;
  database.ref('mystery_screening/current/revealed').set(!_mysteryData.revealed);
};

window.adminLaunchMysteryRoom = async function() {
  const me = getCurrentUser();
  if (!isAdminUser(me) || !_mysteryData) return;
  const m = _mysteryData;
  if (!m.imdb_id) { showToast('Bu filmde IMDb kodu eksik.'); return; }
  const code = 'MYS-' + String(Math.floor(100 + Math.random() * 900));
  const safeNick = toSafeNick(me);
  await database.ref(`watch_rooms/${code}`).set({
    code,
    host: me,
    createdAt: Date.now(),
    movieId: m.movieId,
    imdb_id: m.imdb_id,
    media_type: m.media_type || 'movie',
    season: 1,
    episode: 1,
    title: m.revealed ? m.title : '🕵️ KÖR GÖSTERİM — GİZLİ FİLM',
    poster_path: m.revealed ? (m.poster_path || '') : '',
    members: { [safeNick]: { nick: me, joinedAt: Date.now() } },
    syncState: { status: 'ready', elapsedSec: 0, startedAt: 0, targetTime: 0, updatedBy: me }
  });
  await database.ref('mystery_screening/current/roomCode').set(code);
  // Notify all RSVP members!
  Object.values(m.rsvps || {}).forEach(r => {
    if (r && r.nick && toSafeNick(r.nick) !== safeNick) {
      sendNotification(r.nick, 'like', `🕵️ <strong>Kör Gösterim</strong> salonu açıldı! Kulüp sayfasından <strong>${code}</strong> odasına katıl!`);
    }
  });
  showToast(`🕵️ Gizli Gösterim Odası Açıldı: ${code}`, true);
  if (typeof enterWatchPartyRoom === 'function') enterWatchPartyRoom(code);
};

window.openMysteryAdminModal = function() {
  if (!isAdminUser(getCurrentUser())) return;
  if (!document.getElementById('mystery-admin-modal')) {
    const el = document.createElement('div');
    el.id = 'mystery-admin-modal';
    el.className = 'kf-modal-backdrop z-[5550] hidden';
    el.onclick = (e) => { if (e.target === el) closeBackdropModal('mystery-admin-modal'); };
    el.innerHTML = `
      <div class="kf-modal-panel w-full max-w-lg mx-4 p-6 md:p-7 border-rose-500/35">
        <button onclick="closeBackdropModal('mystery-admin-modal')" class="kf-icon-btn absolute top-5 right-5 !w-9 !h-9">✕</button>
        <div class="border-b border-white/10 pb-3.5 mb-4 pr-10">
          <p class="font-mono text-[10px] tracking-[0.32em] text-rose-400 uppercase mb-1">ADMİN ÖZEL GÖSTERİM KONSOLU</p>
          <h2 class="font-editorial italic text-3xl text-white leading-none">Kör Gösterim Kur</h2>
        </div>
        <div class="space-y-3">
          <div class="flex gap-2">
            <input type="text" id="mys-search-inp" placeholder="Gizli filmi TMDB'de ara..." class="kf-input text-xs flex-1" onkeydown="if(event.key==='Enter') mysterySearchTmdb()" />
            <button type="button" onclick="mysterySearchTmdb()" class="kf-btn kf-btn-ghost px-4 text-xs">ARA</button>
          </div>
          <div id="mys-search-results" class="space-y-1.5 max-h-36 overflow-y-auto scrollbar-thin"></div>
          <p id="mys-chosen-label" class="font-mono text-[11px] text-emerald-300 hidden"></p>
          <input type="text" id="mys-schedule-inp" placeholder="Saat / Gün (Örn: Cuma 22:00)" class="kf-input text-xs" />
          <input type="text" id="mys-clue1" placeholder="İpucu 1 (Örn: 1997 · Japonya · Animasyon)" class="kf-input text-xs" />
          <input type="text" id="mys-clue2" placeholder="İpucu 2 (Örn: Şöhret ile paranoya arası)" class="kf-input text-xs" />
          <input type="text" id="mys-clue3" placeholder="İpucu 3 (Örn: Ayna yalan söylediğinde...)" class="kf-input text-xs" />
          <div class="flex gap-2">
            <button type="button" onclick="saveMysteryScreening()" class="kf-btn kf-btn-primary flex-1 py-2.5 text-base">GİZLİ FİLMİ YAYINLA</button>
            <button type="button" onclick="database.ref('mystery_screening/current').remove().then(() => { closeBackdropModal('mystery-admin-modal'); showToast('Kör Gösterim temizlendi.'); })" class="kf-btn kf-btn-ghost px-3 text-xs text-red-400">TEMİZLE</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(el);
  }
  _mysterySelectedMovie = null;
  document.getElementById('mys-chosen-label')?.classList.add('hidden');
  openBackdropModal('mystery-admin-modal');
};

window.mysterySearchTmdb = async function() {
  const q = (document.getElementById('mys-search-inp')?.value || '').trim();
  const box = document.getElementById('mys-search-results');
  if (!q || !box) return;
  const data = await tmdb('/search/movie', { query: q }).catch(() => ({ results: [] }));
  const items = (data.results || []).slice(0, 6);
  box.innerHTML = items.map(m => {
    const p = escapeAttr(JSON.stringify({ id: m.id, title: m.title, poster_path: m.poster_path || '', media_type: 'movie' }));
    return `
      <button type="button" onclick='pickMysteryMovie(${p})' class="w-full text-left flex items-center gap-2 p-2 rounded bg-black/50 hover:bg-rose-950/40 border border-white/10 text-xs">
        ${m.poster_path ? `<img src="${IMG_BASE}w92${m.poster_path}" class="w-7 h-10 rounded object-cover" />` : ''}
        <span class="text-white truncate flex-1">${escapeHtml(m.title)} (${escapeHtml((m.release_date || '').slice(0, 4))})</span>
      </button>`;
  }).join('');
};

window.pickMysteryMovie = async function(m) {
  try {
    const det = await tmdb(`/movie/${m.id}`, { append_to_response: 'external_ids' });
    m.imdb_id = det.imdb_id || (det.external_ids && det.external_ids.imdb_id) || '';
  } catch (e) {}
  _mysterySelectedMovie = m;
  const lbl = document.getElementById('mys-chosen-label');
  if (lbl) {
    lbl.textContent = `✓ SEÇİLDİ (ÜYELERE GİZLİ): ${m.title}`;
    lbl.classList.remove('hidden');
  }
  document.getElementById('mys-search-results').innerHTML = '';
};

window.saveMysteryScreening = async function() {
  if (!isAdminUser(getCurrentUser())) return;
  if (!_mysterySelectedMovie || !_mysterySelectedMovie.imdb_id) { showToast('IMDb kodu olan bir film seç!'); return; }
  const c1 = (document.getElementById('mys-clue1')?.value || '').trim();
  const c2 = (document.getElementById('mys-clue2')?.value || '').trim();
  const c3 = (document.getElementById('mys-clue3')?.value || '').trim();
  const sched = (document.getElementById('mys-schedule-inp')?.value || '').trim() || 'Bu Gece';
  if (!c1) { showToast('En az 1 gizemli ipucu yaz!'); return; }
  await database.ref('mystery_screening/current').set({
    movieId: _mysterySelectedMovie.id,
    imdb_id: _mysterySelectedMovie.imdb_id,
    title: _mysterySelectedMovie.title,
    poster_path: _mysterySelectedMovie.poster_path,
    media_type: 'movie',
    clue1: c1, clue2: c2, clue3: c3,
    scheduleText: sched,
    revealed: false,
    roomCode: '',
    createdAt: Date.now()
  });
  showToast('🕵️ Kör Gösterim kulübe duyuruldu!', true);
  closeBackdropModal('mystery-admin-modal');
};

/* --- SCHEDULED GALAS & RSVP --- */

function _renderScheduledGalasUI() {
  const pane = document.getElementById('club-galas-pane');
  if (!pane) return;
  const me = getCurrentUser();
  const mySafe = toSafeNick(me);
  const isAdm = isAdminUser(me);
  const isVip = getVipStatus((typeof _liveUserData !== 'undefined' && _liveUserData) || {}, me).isVip;

  const topAction = (isAdm || isVip)
    ? `<div class="flex justify-end mb-2.5"><button type="button" onclick="openScheduleGalaModal()" class="kf-btn kf-btn-ghost px-3 py-1.5 text-[11px] text-purple-200 !border-purple-400/40">+ YENİ GALA PLANLA</button></div>`
    : '';

  if (!_galasData.length) {
    pane.innerHTML = `${topAction}
      <div class="p-6 text-center space-y-2 border border-dashed border-white/15 rounded-xl bg-black/30">
        <p class="font-editorial italic text-2xl text-zinc-200">Henüz planlı gala yok.</p>
        <p class="text-xs text-zinc-400">Admin veya VIP üyeler ileri tarihli özel gösterim planlayabilir; üyeler RSVP bırakıp saat gelince tek tıkla salona girer.</p>
      </div>`;
    return;
  }

  pane.innerHTML = `${topAction}<div class="space-y-2.5 max-h-[280px] overflow-y-auto scrollbar-thin pr-1">${_galasData.map(g => {
    const rsvps = g.rsvps ? Object.values(g.rsvps) : [];
    const going = !!(g.rsvps && g.rsvps[mySafe]);
    const dtStr = g.scheduledAt ? new Date(g.scheduledAt).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    const canHost = isAdm || g.hostSafe === mySafe;
    return `
      <div class="p-3 rounded-xl bg-black/45 border border-white/10 flex items-center gap-3">
        ${g.poster_path ? `<img src="${IMG_BASE}w185${g.poster_path}" class="w-12 h-16 rounded object-cover border border-white/15 shrink-0" />` : ''}
        <div class="flex-1 min-w-0">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="font-mono text-[10px] font-bold text-purple-300">🗓️ ${escapeHtml(dtStr)}</span>
            <span class="font-mono text-[10px] text-emerald-400">· ${rsvps.length} KATILIMCI</span>
          </div>
          <p class="font-display text-xl text-white tracking-wider truncate leading-tight mt-0.5">${escapeHtml(g.title)}</p>
          ${g.note ? `<p class="text-[11px] text-zinc-400 truncate">${escapeHtml(g.note)}</p>` : ''}
          <div class="flex flex-wrap items-center gap-1.5 mt-2">
            <button type="button" onclick="toggleGalaRsvp('${escapeAttr(g.id)}')" class="px-2.5 py-1 rounded font-mono text-[10px] border cursor-pointer ${going ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200' : 'bg-white/5 border-white/15 text-zinc-200 hover:border-purple-400'}">${going ? '✓ KATILIYORUM' : '+ KATILIYORUM'}</button>
            ${g.roomCode ? `<button type="button" onclick="enterWatchPartyRoom('${escapeAttr(g.roomCode)}')" class="px-2.5 py-1 rounded bg-rose-600 text-white font-mono text-[10px] font-bold animate-pulse cursor-pointer">🍿 SALONA GİR</button>` : (canHost ? `<button type="button" onclick="launchScheduledGalaRoom('${escapeAttr(g.id)}')" class="px-2.5 py-1 rounded bg-purple-600 text-white font-mono text-[10px] cursor-pointer">🎬 ODASINI AÇ</button>` : '')}
            ${canHost ? `<button type="button" onclick="database.ref('planli_galalar/${escapeAttr(g.id)}').remove()" class="px-2 py-1 rounded text-zinc-500 hover:text-red-400 font-mono text-[10px]">✕</button>` : ''}
          </div>
        </div>
      </div>`;
  }).join('')}</div>`;
}

window.toggleGalaRsvp = function(galaId) {
  const me = getCurrentUser();
  if (!me) return;
  const mySafe = toSafeNick(me);
  const ref = database.ref(`planli_galalar/${galaId}/rsvps/${mySafe}`);
  ref.once('value').then(snap => {
    if (snap.exists()) ref.remove();
    else { ref.set({ nick: me, ts: Date.now() }); showToast('🗓️ Gala davetiyen onaylandı!', true); }
  });
};

window.launchScheduledGalaRoom = async function(galaId) {
  const me = getCurrentUser();
  const g = _galasData.find(x => x.id === galaId);
  if (!me || !g || !g.imdb_id) { showToast('Film IMDb bilgisi eksik.'); return; }
  const code = 'GAL-' + String(Math.floor(100 + Math.random() * 900));
  const safeNick = toSafeNick(me);
  await database.ref(`watch_rooms/${code}`).set({
    code,
    host: me,
    createdAt: Date.now(),
    movieId: g.movieId,
    imdb_id: g.imdb_id,
    media_type: g.media_type || 'movie',
    season: 1,
    episode: 1,
    title: g.title,
    poster_path: g.poster_path || '',
    members: { [safeNick]: { nick: me, joinedAt: Date.now() } },
    syncState: { status: 'ready', elapsedSec: 0, startedAt: 0, targetTime: 0, updatedBy: me }
  });
  await database.ref(`planli_galalar/${galaId}/roomCode`).set(code);
  Object.values(g.rsvps || {}).forEach(r => {
    if (r && r.nick && toSafeNick(r.nick) !== safeNick) {
      sendNotification(r.nick, 'like', `🗓️ <strong>${escapeHtml(g.title)}</strong> gala gösterimi başladı! Oda kodu: <strong>${code}</strong>`);
    }
  });
  if (typeof enterWatchPartyRoom === 'function') enterWatchPartyRoom(code);
};

window.openScheduleGalaModal = function() {
  if (!document.getElementById('schedule-gala-modal')) {
    const el = document.createElement('div');
    el.id = 'schedule-gala-modal';
    el.className = 'kf-modal-backdrop z-[5550] hidden';
    el.onclick = (e) => { if (e.target === el) closeBackdropModal('schedule-gala-modal'); };
    el.innerHTML = `
      <div class="kf-modal-panel w-full max-w-lg mx-4 p-6 md:p-7 border-purple-500/35">
        <button onclick="closeBackdropModal('schedule-gala-modal')" class="kf-icon-btn absolute top-5 right-5 !w-9 !h-9">✕</button>
        <div class="border-b border-white/10 pb-3.5 mb-4 pr-10">
          <p class="font-mono text-[10px] tracking-[0.32em] text-purple-300 uppercase mb-1">ÖZEL SEANS TAKVİMİ · RSVP DAVETİYESİ</p>
          <h2 class="font-editorial italic text-3xl text-white leading-none">Planlı Gala Oluştur</h2>
        </div>
        <div class="space-y-3">
          <div class="flex gap-2">
            <input type="text" id="gala-search-inp" placeholder="Gala filmini ara..." class="kf-input text-xs flex-1" onkeydown="if(event.key==='Enter') galaSearchTmdb()" />
            <button type="button" onclick="galaSearchTmdb()" class="kf-btn kf-btn-ghost px-4 text-xs">ARA</button>
          </div>
          <div id="gala-search-results" class="space-y-1.5 max-h-36 overflow-y-auto scrollbar-thin"></div>
          <p id="gala-chosen-label" class="font-mono text-[11px] text-emerald-300 hidden"></p>
          <input type="datetime-local" id="gala-dt-inp" class="kf-input text-xs" />
          <input type="text" id="gala-note-inp" maxlength="90" placeholder="Gala notu (Örn: Yönetmen kurgusu özel gece)" class="kf-input text-xs" />
          <button type="button" onclick="saveScheduledGala()" class="kf-btn kf-btn-primary w-full py-2.5 text-base">GALAYI TAKVİME EKLE</button>
        </div>
      </div>`;
    document.body.appendChild(el);
  }
  _galaSelectedMovie = null;
  document.getElementById('gala-chosen-label')?.classList.add('hidden');
  openBackdropModal('schedule-gala-modal');
};

window.galaSearchTmdb = async function() {
  const q = (document.getElementById('gala-search-inp')?.value || '').trim();
  const box = document.getElementById('gala-search-results');
  if (!q || !box) return;
  const data = await tmdb('/search/movie', { query: q }).catch(() => ({ results: [] }));
  box.innerHTML = (data.results || []).slice(0, 6).map(m => {
    const p = escapeAttr(JSON.stringify({ id: m.id, title: m.title, poster_path: m.poster_path || '', media_type: 'movie' }));
    return `
      <button type="button" onclick='pickGalaMovie(${p})' class="w-full text-left flex items-center gap-2 p-2 rounded bg-black/50 hover:bg-purple-950/40 border border-white/10 text-xs">
        ${m.poster_path ? `<img src="${IMG_BASE}w92${m.poster_path}" class="w-7 h-10 rounded object-cover" />` : ''}
        <span class="text-white truncate flex-1">${escapeHtml(m.title)} (${escapeHtml((m.release_date || '').slice(0, 4))})</span>
      </button>`;
  }).join('');
};

window.pickGalaMovie = async function(m) {
  try {
    const det = await tmdb(`/movie/${m.id}`, { append_to_response: 'external_ids' });
    m.imdb_id = det.imdb_id || (det.external_ids && det.external_ids.imdb_id) || '';
  } catch (e) {}
  _galaSelectedMovie = m;
  const lbl = document.getElementById('gala-chosen-label');
  if (lbl) { lbl.textContent = `✓ SEÇİLDİ: ${m.title}`; lbl.classList.remove('hidden'); }
  document.getElementById('gala-search-results').innerHTML = '';
};

window.saveScheduledGala = async function() {
  const me = getCurrentUser();
  if (!me || !_galaSelectedMovie || !_galaSelectedMovie.imdb_id) { showToast('Film seçmelisin!'); return; }
  const dtVal = document.getElementById('gala-dt-inp')?.value;
  const scheduledAt = dtVal ? new Date(dtVal).getTime() : (Date.now() + 3600000);
  const note = (document.getElementById('gala-note-inp')?.value || '').trim();
  const safeNick = toSafeNick(me);
  await database.ref('planli_galalar').push({
    movieId: _galaSelectedMovie.id,
    imdb_id: _galaSelectedMovie.imdb_id,
    title: _galaSelectedMovie.title,
    poster_path: _galaSelectedMovie.poster_path,
    media_type: 'movie',
    scheduledAt,
    note,
    host: me,
    hostSafe: safeNick,
    rsvps: { [safeNick]: { nick: me, ts: Date.now() } },
    createdAt: Date.now()
  });
  showToast(`🗓️ "${_galaSelectedMovie.title}" gala takvimine eklendi!`, true);
  closeBackdropModal('schedule-gala-modal');
};

/* ==========================================================================
   4. 🏛️ SEZON SİSTEMİ & ŞEREF KÜRSÜSÜ (HALL OF FAME)
   ========================================================================== */

let _seasonCurrent = { number: 1, name: 'SEZON 1 · BAŞLANGIÇ' };
let _seasonArchives = [];

function _renderSeasonHallOfFame() {
  const box = document.getElementById('club-hall-of-fame');
  if (!box) return;
  const isAdm = isAdminUser(getCurrentUser());
  const sz = _seasonCurrent || { number: 1, name: 'SEZON 1 · BAŞLANGIÇ' };

  const archivesHtml = _seasonArchives.length
    ? _seasonArchives.map(a => `
        <div class="p-4 rounded-xl bg-black/45 border border-white/10 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
            <div>
              <span class="font-mono text-[9px] tracking-[0.25em] text-amber-300 uppercase">ARŞİVLENMİŞ SEZON</span>
              <h4 class="font-display text-2xl text-white tracking-wider leading-none mt-0.5">${escapeHtml(a.name || `SEZON ${a.number}`)}</h4>
            </div>
            <span class="font-mono text-[10px] text-zinc-500">${a.archivedAt ? new Date(a.archivedAt).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }) : ''}</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            ${(a.top3 || []).map((b, idx) => `
              <button type="button" onclick="openProfilePage('${escapeAttr(b.nick)}')" class="p-2.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 text-left flex items-center gap-2.5 cursor-pointer">
                <span class="text-lg">${idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}</span>
                <div class="min-w-0">
                  <p class="font-display text-lg text-white tracking-wider truncate leading-none">${escapeHtml(b.nick)}</p>
                  <p class="font-mono text-[9px] text-amber-300 mt-0.5">${escapeHtml(b.karmaDisplay || '')}</p>
                </div>
              </button>`).join('')}
          </div>
          <div class="flex flex-wrap gap-3 font-mono text-[10px] text-zinc-400 pt-1">
            ${a.topCritic ? `<span>✍️ Baş Eleştirmen: <strong class="text-zinc-200">${escapeHtml(a.topCritic.nick)}</strong> (${a.topCritic.count} not)</span>` : ''}
            ${a.topWatcher ? `<span>🎬 En Çok İzleyen: <strong class="text-zinc-200">${escapeHtml(a.topWatcher.nick)}</strong> (${a.topWatcher.count} yapım)</span>` : ''}
            ${a.topTrophy ? `<span>🏆 Kupa Avcısı: <strong class="text-zinc-200">${escapeHtml(a.topTrophy.nick)}</strong> (${a.topTrophy.count} kupa)</span>` : ''}
          </div>
        </div>`).join('')
    : `<div class="p-5 rounded-xl border border-dashed border-white/12 bg-black/25 text-center space-y-1">
         <p class="font-editorial italic text-xl text-zinc-300">İlk sezon tarih yazılmayı bekliyor.</p>
         <p class="font-mono text-[10px] text-zinc-500">Sezon kapandığında Top 3 Baron, Baş Eleştirmen ve Kupa Avcısı bu müze duvarına ölümsüz olarak kazınır.</p>
       </div>`;

  box.innerHTML = `
    <div class="space-y-4">
      <div class="p-4 rounded-xl bg-gradient-to-r from-[#170c26] via-[#0e0a18] to-[#190a14] border border-purple-500/30 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span class="font-mono text-[9px] tracking-[0.3em] text-fuchsia-300 uppercase">AKTİF DÖNEM</span>
          <h3 class="font-display text-3xl text-white tracking-wider leading-none mt-0.5">${escapeHtml(sz.name || `SEZON ${sz.number}`)}</h3>
          <p class="font-mono text-[10px] text-zinc-400 mt-1">Karma & Baronluk sezonluktur · Kupalar, Seçkiler & Şeref Kürsüsü kalıcıdır.</p>
        </div>
        ${isAdm ? `<button type="button" onclick="openSeasonAdminModal()" class="kf-btn kf-btn-ghost px-3.5 py-2 text-xs text-amber-300 !border-amber-400/45">🏛️ SEZON YÖNETİMİ (ADMİN)</button>` : ''}
      </div>
      <div class="space-y-3">${archivesHtml}</div>
    </div>`;
}

window.openSeasonAdminModal = function() {
  if (!isAdminUser(getCurrentUser())) { showToast('Sadece adminler erişebilir.'); return; }
  if (!document.getElementById('season-admin-modal')) {
    const el = document.createElement('div');
    el.id = 'season-admin-modal';
    el.className = 'kf-modal-backdrop z-[5600] hidden';
    el.onclick = (e) => { if (e.target === el) closeBackdropModal('season-admin-modal'); };
    el.innerHTML = `
      <div class="kf-modal-panel w-full max-w-lg mx-4 p-6 md:p-7 border-amber-500/35">
        <button onclick="closeBackdropModal('season-admin-modal')" class="kf-icon-btn absolute top-5 right-5 !w-9 !h-9">✕</button>
        <div class="border-b border-white/10 pb-3.5 mb-4 pr-10">
          <p class="font-mono text-[10px] tracking-[0.32em] text-amber-300 uppercase mb-1">SEZON ARŞİVİ & GEÇİŞ KONSOLU</p>
          <h2 class="font-editorial italic text-3xl text-white leading-none">Sezon Yönetimi</h2>
        </div>
        <div class="space-y-3.5">
          <div class="p-3 rounded-lg bg-black/50 border border-white/10 font-mono text-xs text-zinc-300">
            Aktif Sezon: <strong id="sa-cur-label" class="text-fuchsia-300">SEZON 1</strong>
          </div>
          <div>
            <label class="font-mono text-[10px] text-zinc-400 uppercase block mb-1">YENİ SEZON ADI (ARŞİV SONRASI)</label>
            <input type="text" id="sa-next-name" placeholder="Örn: SEZON 2 · GECEYARISI" class="kf-input text-xs" />
          </div>
          <div class="space-y-2 p-3 rounded-lg bg-white/[0.03] border border-white/10 text-xs text-zinc-300">
            <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" id="sa-reset-karma" checked class="accent-purple-500" /> <span>Yeni sezonda tüm karmaları sıfırla (Sonsuz Karma hariç)</span></label>
            <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" id="sa-reset-market" class="accent-purple-500" /> <span>Kara Borsa mağaza envanterini de sıfırla</span></label>
            <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" id="sa-post-ann" checked class="accent-purple-500" /> <span>Observer duyurusu ile şampiyonları ilan et</span></label>
          </div>
          <p class="font-mono text-[10px] text-emerald-300/90">✓ Kupalar, İzleme Geçmişi, Seçkiler, İncelemeler ve VIP her zaman korunur!</p>
          <button type="button" onclick="adminArchiveAndStartNewSeason()" class="kf-btn w-full py-2.5 text-base bg-amber-500 hover:bg-amber-400 text-black">🏛️ MEVCUT SEZONU ARŞİVLE & YENİ SEZONU BAŞLAT</button>
        </div>
      </div>`;
    document.body.appendChild(el);
  }
  const sz = _seasonCurrent || { number: 1, name: 'SEZON 1 · BAŞLANGIÇ' };
  const lbl = document.getElementById('sa-cur-label');
  const nextInp = document.getElementById('sa-next-name');
  if (lbl) lbl.textContent = sz.name || `SEZON ${sz.number}`;
  if (nextInp) nextInp.value = `SEZON ${(Number(sz.number) || 1) + 1}`;
  openBackdropModal('season-admin-modal');
};

window.adminArchiveAndStartNewSeason = async function() {
  if (!isAdminUser(getCurrentUser())) return;
  const sz = _seasonCurrent || { number: 1, name: 'SEZON 1 · BAŞLANGIÇ' };
  const nextNum = (Number(sz.number) || 1) + 1;
  const nextName = (document.getElementById('sa-next-name')?.value || '').trim() || `SEZON ${nextNum}`;
  const doResetKarma = !!document.getElementById('sa-reset-karma')?.checked;
  const doResetMarket = !!document.getElementById('sa-reset-market')?.checked;
  const doPostAnn = !!document.getElementById('sa-post-ann')?.checked;

  if (!confirm(`"${sz.name}" Şeref Kürsüsüne arşivlenip "${nextName}" başlatılsın mı?`)) return;

  const snap = await database.ref('kullanicilar').once('value');
  const all = [];
  const resetUpdates = {};
  if (snap.exists()) {
    snap.forEach(c => {
      const u = c.val() || {};
      const nick = c.key.replace(/_/g, '.');
      all.push({
        key: c.key,
        nick,
        karma: u.infiniteKarma ? 999999999 : (Number(u.karma) || 0),
        karmaDisplay: formatKarma(u.karma, u.infiniteKarma),
        reviews: Number((u.stats || {}).reviewCount) || 0,
        watched: Object.keys(u.history || {}).length,
        trophies: Object.keys(u.achievements || {}).length
      });
      if (doResetKarma && !u.infiniteKarma) resetUpdates[`${c.key}/karma`] = 0;
      if (doResetMarket) {
        resetUpdates[`${c.key}/marketSatinAlimlar`] = null;
        resetUpdates[`${c.key}/marketAktif`] = null;
        resetUpdates[`${c.key}/ozelRol`] = null;
      }
    });
  }

  const byKarma = [...all].sort((a, b) => b.karma - a.karma);
  const byReviews = [...all].sort((a, b) => b.reviews - a.reviews);
  const byWatch = [...all].sort((a, b) => b.watched - a.watched);
  const byTrophy = [...all].sort((a, b) => b.trophies - a.trophies);

  const archiveRecord = {
    number: Number(sz.number) || 1,
    name: sz.name || `SEZON ${sz.number}`,
    archivedAt: Date.now(),
    top3: byKarma.slice(0, 3).map(x => ({ nick: x.nick, karmaDisplay: x.karmaDisplay })),
    topCritic: byReviews[0] && byReviews[0].reviews > 0 ? { nick: byReviews[0].nick, count: byReviews[0].reviews } : null,
    topWatcher: byWatch[0] && byWatch[0].watched > 0 ? { nick: byWatch[0].nick, count: byWatch[0].watched } : null,
    topTrophy: byTrophy[0] && byTrophy[0].trophies > 0 ? { nick: byTrophy[0].nick, count: byTrophy[0].trophies } : null
  };

  await database.ref(`sezon_arsivi/sezon_${archiveRecord.number}_${Date.now()}`).set(archiveRecord);
  await database.ref('sistem/sezon').set({ number: nextNum, name: nextName, startedAt: Date.now() });
  if (Object.keys(resetUpdates).length) {
    await database.ref('kullanicilar').update(resetUpdates);
  }
  if (doPostAnn) {
    const champs = archiveRecord.top3.map((b, i) => `${i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'} **${b.nick}** (${b.karmaDisplay})`).join(' · ');
    await database.ref('sistem_duyurulari').push({
      text: `# 🏛️ ${archiveRecord.name} KAPANDI — ${nextName} BAŞLADI!\n\n> Şeref Kürsüsüne kazınan baronlar: ${champs || 'Kayıtlandı'}\n\n- Tüm kupalarınız, seçkileriniz, izleme geçmişiniz ve VIP ilerlemeniz korundu.\n- Yeni sezonda tahtlar yeniden açıldı — iyi seyirler!`,
      timestamp: Date.now()
    });
  }

  if (typeof playSfx === 'function') playSfx('chest_open', 0.85);
  showToast(`🏛️ ${archiveRecord.name} arşivlendi · ${nextName} başladı!`, true);
  closeBackdropModal('season-admin-modal');
};

/* ==========================================================================
   5. 📊 PROFİL LETTERBOXD TARZI 5-BAR PUAN DAĞILIMI HİSTOGRAMI
   ========================================================================== */

window.renderProfileRatingHistogram = function(targetSafeNick) {
  const card = document.getElementById('up-rating-histogram-card');
  const barsDiv = document.getElementById('up-rating-bars');
  const avgEl = document.getElementById('up-rating-avg');
  const labelEl = document.getElementById('up-rating-persona');
  if (!card || !barsDiv) return;

  Promise.all([
    database.ref('yeralti_incelemeler').once('value'),
    database.ref('hizli_puanlar').once('value')
  ]).then(([revSnap, quickSnap]) => {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    const perMovieScore = new Map();

    if (quickSnap.exists()) {
      quickSnap.forEach(mNode => {
        const q = mNode.child(targetSafeNick).val();
        if (q) {
          const sc = Math.max(1, Math.min(5, Math.round(Number(q.score) || 0)));
          if (sc >= 1 && sc <= 5) perMovieScore.set(String(mNode.key), sc);
        }
      });
    }
    if (revSnap.exists()) {
      revSnap.forEach(mNode => {
        mNode.forEach(rNode => {
          const rv = rNode.val();
          if (rv && (rv.authorSafe === targetSafeNick || toSafeNick(rv.author) === targetSafeNick)) {
            const sc = Math.max(1, Math.min(5, Math.round(Number(rv.score) || 0)));
            if (sc >= 1 && sc <= 5) perMovieScore.set(String(mNode.key), sc);
          }
        });
      });
    }

    let total = 0, sum = 0;
    perMovieScore.forEach(sc => { counts[sc]++; total++; sum += sc; });

    if (total === 0) {
      card.classList.add('hidden');
      return;
    }

    card.classList.remove('hidden');
    const avg = sum / total;
    const maxCnt = Math.max(1, ...Object.values(counts));
    const tag = avg <= 2.8 ? 'ACIMASIZ ELEŞTİRMEN'
      : avg <= 3.6 ? 'DENGELİ ARŞİVCİ'
        : avg <= 4.3 ? 'SEÇİCİ SİNEFİL'
          : 'CÖMERT SİNEMASEVER';

    if (avgEl) avgEl.textContent = `★ ${avg.toFixed(1)}`;
    if (labelEl) labelEl.textContent = `${tag} · ${total} PUAN`;

    barsDiv.innerHTML = [1, 2, 3, 4, 5].map(star => {
      const cnt = counts[star];
      const hPct = cnt > 0 ? Math.max(12, Math.round((cnt / maxCnt) * 100)) : 4;
      return `
        <div class="flex-1 flex flex-col items-center gap-1.5" title="${star} Yıldız: ${cnt} film">
          <span class="font-mono text-[9px] text-zinc-400">${cnt > 0 ? cnt : ''}</span>
          <div class="w-full h-16 flex items-end">
            <div class="w-full rounded-t transition-all duration-700 ${cnt > 0 ? 'bg-gradient-to-t from-purple-700 via-fuchsia-500 to-rose-400' : 'bg-white/10'}" style="height:${hPct}%;"></div>
          </div>
          <span class="font-mono text-[10px] text-zinc-400">${star}★</span>
        </div>`;
    }).join('');
  });
};

window.initCinemaStudio = function() {
  initDailyQuoteStrip();
  initClubLoungeListeners();
};
