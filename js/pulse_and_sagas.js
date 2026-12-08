/* ==========================================================================
   🔔 KADAVRAFLIX PULSE, PRESENCE, CLUB RATINGS & SAGA COLLECTIONS (v5.0)
   1. PWA Service Worker + OS Bildirim İzni + Sinematik Bildirim Banner & SFX
   2. Sohbet @Etiketleme (Mention Highlight + Gerçek Zamanlı Ping)
   3. Canlı "Kimler Mekanda?" (Firebase .info/connected + onDisconnect)
   4. Tek Tık 1–5★ Hızlı Puanlama + "Kadavraflix Kulüp Ortalaması"
   5. Sıralı Seri Koleksiyonları & Yönetmen Maratonları (Fate, Eva, LotR, SW,
      Nolan, Tarantino, Tarkovsky, Ghibli + Admin Özel Koleksiyon Kurucu)
   ========================================================================== */

/* ==========================================================================
   1. 🔔 PWA SERVICE WORKER, OS NOTIFICATIONS & SİNEMATİK BİLDİRİM MOTORU
   ========================================================================== */

let _kdfSwReg = null;
let _pulseInitialized = false;
const _pulseSessionStart = Date.now();
const _seenRoomAlertKeys = new Set();

const KDF_NOTIF_ICON_DATA =
  "data:image/svg+xml," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 192 192'>" +
    "<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='#d91b5c'/><stop offset='100%' stop-color='#9333ea'/></linearGradient></defs>" +
    "<rect width='192' height='192' rx='36' fill='#06040b'/>" +
    "<rect x='12' y='12' width='168' height='168' rx='28' fill='none' stroke='url(#g)' stroke-width='10'/>" +
    "<text x='96' y='136' text-anchor='middle' font-family='sans-serif' font-weight='900' font-size='118' fill='url(#g)'>K</text>" +
    "</svg>"
  );

function _registerKadavraSW() {
  if (!('serviceWorker' in navigator)) return;
  if (!location.protocol.startsWith('http')) return;
  navigator.serviceWorker.register('./sw.js', { scope: './' })
    .then(reg => {
      _kdfSwReg = reg;
      _syncNotifPermissionUI();
    })
    .catch(() => {});

  if (!window._kdfSwMsgBound) {
    window._kdfSwMsgBound = true;
    navigator.serviceWorker.addEventListener('message', (event) => {
      const msg = event.data || {};
      if (msg.type !== 'KDF_NOTIF_CLICK') return;
      const act = String(msg.action || '');
      if (act === 'observer' && typeof openObserverModal === 'function') openObserverModal();
      else if (act === 'chat' && typeof toggleChat === 'function') {
        if (typeof chatOpen !== 'undefined' && !chatOpen) toggleChat();
      } else if (act === 'watchparty' && typeof openWatchPartyLobby === 'function') openWatchPartyLobby();
      else if (act === 'club' && typeof switchView === 'function') switchView('club');
      else if (act === 'notifs' && typeof toggleNotif === 'function') {
        if (typeof notifOpen !== 'undefined' && !notifOpen) toggleNotif();
      }
    });
  }
}

function _syncNotifPermissionUI() {
  const supported = ('Notification' in window);
  const perm = supported ? Notification.permission : 'unsupported';
  const btns = [
    document.getElementById('notif-os-toggle-btn'),
    document.getElementById('club-os-notif-btn')
  ].filter(Boolean);

  btns.forEach(btn => {
    const isCompact = btn.id === 'notif-os-toggle-btn';
    if (!supported) {
      btn.textContent = isCompact ? '🔕 DESTEKSİZ' : '🔕 Tarayıcı Bildirimi Desteklemiyor';
      btn.disabled = true;
      btn.classList.add('opacity-50');
      return;
    }
    if (perm === 'granted') {
      btn.innerHTML = isCompact
        ? '🔔 SİSTEM AÇIK'
        : '<span>🔔 Sistem Bildirimleri Açık</span><span class="text-xs text-emerald-400">AKTİF</span>';
      btn.classList.add('!border-emerald-500/50', '!text-emerald-300');
      btn.classList.remove('!border-amber-500/40', '!text-amber-300');
    } else if (perm === 'denied') {
      btn.innerHTML = isCompact
        ? '🚫 ENGELLİ'
        : '<span>🚫 Bildirim İzni Engellenmiş</span><span class="text-xs text-zinc-500">AYAR</span>';
      btn.classList.remove('!border-emerald-500/50', '!text-emerald-300');
    } else {
      btn.innerHTML = isCompact
        ? '🔔 BİLDİRİM AÇ'
        : '<span>🔔 Masaüstü & Mobil Bildirimleri Aç</span><span class="text-xs text-amber-300">AÇ →</span>';
      btn.classList.remove('!border-emerald-500/50', '!text-emerald-300');
    }
  });
}

window.requestSystemNotifPermission = async function() {
  if (!('Notification' in window)) {
    showToast('Bu tarayıcı sistem bildirimlerini desteklemiyor.');
    return;
  }
  if (Notification.permission === 'granted') {
    showCinematicAlert({
      kind: 'observer',
      tag: 'SİSTEM TESTİ · AKTİF',
      title: 'Kadavraflix Bildirim Hattı Açık',
      body: 'Observer direktifleri, @etiketler ve yeni seans odaları hem sitede hem masaüstü/telefonda anında ulaşır.',
      actionLabel: 'OBSERVER →',
      onAction: () => { if (typeof openObserverModal === 'function') openObserverModal(); }
    });
    triggerSystemNotification('Kadavraflix · Sistem Bildirimi Testi', 'Bildirim hattın aktif. Observer ve @etiket uyarıları hazır.', 'kdf-test', 'notifs', true);
    return;
  }
  if (Notification.permission === 'denied') {
    showToast('Tarayıcı ayarlarından bildirim iznini bu site için açman gerekiyor.', true);
    return;
  }
  try {
    const res = await Notification.requestPermission();
    _syncNotifPermissionUI();
    if (res === 'granted') {
      showCinematicAlert({
        kind: 'marathon',
        tag: 'BAĞLANTI ONAYLANDI',
        title: 'Sistem Bildirimleri Etkinleştirildi',
        body: 'Arka plandayken bile Observer duyuruları, @etiketler ve seans açılışları anında iletilecek.'
      });
      triggerSystemNotification('Kadavraflix | Sistem Hazır', 'Observer direktifleri, @etiketler ve seans açılışları artık anında ulaşacak.', 'kdf-ready', 'club', true);
    } else {
      showToast('Bildirim izni verilmedi. Site içi sinematik bildirimler aktif kalır.');
    }
  } catch (e) {
    showToast('Bildirim izni alınamadı.');
  }
};

window.triggerSystemNotification = function(title, rawBody, tag = 'kdf-alert', action = '', forceEvenIfVisible = false) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  if (!forceEvenIfVisible && typeof document !== 'undefined' && !document.hidden) return;
  const body = String(rawBody || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 180);
  const options = {
    body,
    tag,
    icon: KDF_NOTIF_ICON_DATA,
    badge: KDF_NOTIF_ICON_DATA,
    vibrate: [110, 50, 110],
    silent: false,
    data: { action, url: './index.html' }
  };
  try {
    if (_kdfSwReg && typeof _kdfSwReg.showNotification === 'function') {
      _kdfSwReg.showNotification(title, options).catch(() => {
        try { new Notification(title, options); } catch (e) {}
      });
    } else if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(reg => {
        if (reg && typeof reg.showNotification === 'function') reg.showNotification(title, options);
        else new Notification(title, options);
      }).catch(() => {
        try { new Notification(title, options); } catch (e) {}
      });
    } else {
      new Notification(title, options);
    }
  } catch (e) {}
};

function _ensureCinematicAlertStack() {
  let stack = document.getElementById('kf-cinematic-alert-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.id = 'kf-cinematic-alert-stack';
    document.body.appendChild(stack);
  }
  return stack;
}

window.showCinematicAlert = function(opts = {}) {
  const stack = _ensureCinematicAlertStack();
  const kind = opts.kind || 'default';
  const duration = Number(opts.duration) || 7400;

  const presets = {
    observer: { icon: '👁️', accent: '#e50914', tag: 'OBSERVER PROTOKOLÜ', sfx: 'observer', vol: 0.82 },
    gala:     { icon: '🍿', accent: '#d946ef', tag: 'CANLI SEANS & GALA', sfx: 'notif',    vol: 0.92 },
    mention:  { icon: '📣', accent: '#38bdf8', tag: 'SOHBETTE ETİKETLENDİN', sfx: 'notif', vol: 0.9 },
    gift:     { icon: '🎁', accent: '#f59e0b', tag: 'HEDİYE & BAHŞİŞ',   sfx: 'coin',     vol: 0.95 },
    marathon: { icon: '🏆', accent: '#10b981', tag: 'MARATON BAŞARISI',  sfx: 'win',      vol: 0.92 },
    default:  { icon: '🔔', accent: '#a855f7', tag: 'YERALTI RAPORU',    sfx: 'notif',    vol: 0.8 }
  };
  const cfg = presets[kind] || presets.default;

  if (!opts.silent && typeof playSfx === 'function') {
    try { playSfx(cfg.sfx, cfg.vol); } catch (e) {}
  }

  // Keep stack clean (max 3 live alerts)
  while (stack.children.length >= 3) {
    stack.firstElementChild?.remove();
  }

  const card = document.createElement('div');
  card.className = 'kf-cinematic-alert';
  card.style.setProperty('--alert-accent', cfg.accent);

  const safeTag = escapeHtml(opts.tag || cfg.tag);
  const safeTitle = escapeHtml(opts.title || 'Yeni Bildirim');
  const safeBody = escapeHtml(String(opts.body || '').replace(/<[^>]+>/g, '').trim()).slice(0, 180);

  card.innerHTML = `
    <div class="kf-ca-edge"></div>
    <div class="kf-ca-inner">
      <div class="kf-ca-icon">${cfg.icon}</div>
      <div class="min-w-0 flex-1">
        <div class="flex items-center justify-between gap-2 mb-0.5">
          <span class="font-mono text-[9px] font-bold tracking-[0.26em] uppercase" style="color:${cfg.accent};">${safeTag}</span>
          <button type="button" class="kf-ca-close text-zinc-500 hover:text-white text-xs leading-none px-1 cursor-pointer">✕</button>
        </div>
        <p class="font-display text-xl text-white tracking-wider leading-tight truncate">${safeTitle}</p>
        ${safeBody ? `<p class="text-xs text-zinc-300 leading-snug mt-0.5 line-clamp-2">${safeBody}</p>` : ''}
        ${opts.actionLabel ? `<button type="button" class="kf-ca-act mt-2 inline-flex items-center gap-1 font-mono text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded border transition-colors cursor-pointer" style="border-color:${cfg.accent}88;color:${cfg.accent};background:${cfg.accent}18;">${escapeHtml(opts.actionLabel)}</button>` : ''}
      </div>
    </div>
    <div class="kf-ca-bar"><div class="kf-ca-bar-fill" style="background:${cfg.accent};animation-duration:${duration}ms;"></div></div>
  `;

  let timerId = null;
  const dismiss = () => {
    if (timerId) clearTimeout(timerId);
    card.classList.add('kf-ca-out');
    setTimeout(() => card.remove(), 260);
  };

  card.querySelector('.kf-ca-close')?.addEventListener('click', (e) => {
    e.stopPropagation();
    dismiss();
  });

  const actBtn = card.querySelector('.kf-ca-act');
  if (actBtn && typeof opts.onAction === 'function') {
    actBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dismiss();
      try { opts.onAction(); } catch (err) {}
    });
  } else if (typeof opts.onAction === 'function') {
    card.style.cursor = 'pointer';
    card.addEventListener('click', () => {
      dismiss();
      try { opts.onAction(); } catch (err) {}
    });
  }

  card.addEventListener('mouseenter', () => {
    if (timerId) clearTimeout(timerId);
    const bar = card.querySelector('.kf-ca-bar-fill');
    if (bar) bar.style.animationPlayState = 'paused';
  });
  card.addEventListener('mouseleave', () => {
    const bar = card.querySelector('.kf-ca-bar-fill');
    if (bar) bar.style.animationPlayState = 'running';
    timerId = setTimeout(dismiss, 2800);
  });

  stack.appendChild(card);
  timerId = setTimeout(dismiss, duration);
};

window.markObserverSeen = function(tsOverride = null) {
  const ts = Number(tsOverride) || (typeof latestAnnTimestamp === 'number' && latestAnnTimestamp > 0 ? latestAnnTimestamp : Date.now());
  try { localStorage.setItem('kadavra_last_seen_ann_ts', String(ts)); } catch (e) {}
};

window.onObserverAnnouncementEvent = function(newest, isInitial) {
  if (!newest || !newest.timestamp) return;
  const preview = String(newest.text || '')
    .replace(/^#+\s*/gm, '')
    .replace(/[*`>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 125);

  if (!isInitial) {
    showCinematicAlert({
      kind: 'observer',
      tag: 'OBSERVER SİSTEME MÜDAHALE ETTİ',
      title: 'Yeni Yeraltı Direktifi Yayınlandı',
      body: preview || 'Observer protokollerini kontrol et.',
      actionLabel: 'PROTOKOLÜ OKU →',
      onAction: () => { if (typeof openObserverModal === 'function') openObserverModal(); },
      duration: 9200
    });
    triggerSystemNotification('👁️ Observer Sisteme Müdahale Etti', preview || 'Yeni direktif yayınlandı.', 'kdf-observer', 'observer');
    return;
  }

  // Offline catch-up on login: if there's an unseen Observer directive from the last 14 days
  const lastSeen = Number(localStorage.getItem('kadavra_last_seen_ann_ts') || 0);
  const ageMs = Date.now() - Number(newest.timestamp);
  if (Number(newest.timestamp) > lastSeen && ageMs < 14 * 24 * 60 * 60 * 1000) {
    setTimeout(() => {
      showCinematicAlert({
        kind: 'observer',
        tag: 'KAÇIRDIĞIN OBSERVER PROTOKOLÜ',
        title: 'Sen Yokken Yeni Direktif Geldi',
        body: preview || 'Güncel Observer duyurusunu aç.',
        actionLabel: 'OKU →',
        onAction: () => { if (typeof openObserverModal === 'function') openObserverModal(); },
        duration: 8500
      });
    }, 1700);
  }
};

window.onLiveNotificationArrived = function(notif) {
  if (!notif || !notif.message) return;
  const plain = String(notif.message).replace(/<[^>]+>/g, '').trim();
  let kind = 'default';
  let title = 'Yeni Yeraltı Raporu';
  let actionLabel = 'RAPORLARI AÇ →';
  let swAction = 'notifs';
  let onAction = () => { if (typeof toggleNotif === 'function' && typeof notifOpen !== 'undefined' && !notifOpen) toggleNotif(); };

  if (notif.icon === '📣' || /etiketledi/i.test(plain)) {
    kind = 'mention';
    title = 'Sohbette Etiketlendin';
    actionLabel = 'SOHBETİ AÇ →';
    swAction = 'chat';
    onAction = () => { if (typeof toggleChat === 'function' && typeof chatOpen !== 'undefined' && !chatOpen) toggleChat(); };
  } else if (/hediye|bahşiş|gönderdi|karma/i.test(plain) && /🎁|⚡|hediye|bahşiş/i.test(plain)) {
    kind = 'gift';
    title = 'Hediye / Bahşiş Geldi';
  } else if (/seans|gala|kör gösterim|odası açıldı/i.test(plain)) {
    kind = 'gala';
    title = 'Özel Seans Başladı!';
    actionLabel = 'KULÜBE GİT →';
    swAction = 'club';
    onAction = () => { if (typeof switchView === 'function') switchView('club'); };
  }

  showCinematicAlert({ kind, title, body: plain, actionLabel, onAction, duration: 7600 });
  triggerSystemNotification(`Kadavraflix · ${title}`, plain, `kdf-${kind}`, swAction);
};

/* ==========================================================================
   2. 📣 SOHBET @ETİKETLEME (MENTION HIGHLIGHT + CANLI BİLDİRİM PİNGİ)
   ========================================================================== */

window.formatChatTextWithMentions = function(rawText) {
  const baseHtml = (typeof formatSpoilerText === 'function') ? formatSpoilerText(rawText) : escapeHtml(rawText);
  const meLow = String(getCurrentUser() || '').trim().toLowerCase();
  const meSafe = toSafeNick(meLow);

  // Replace @nick ONLY in text nodes outside HTML tags
  return baseHtml.split(/(<[^>]+>)/g).map(seg => {
    if (seg.startsWith('<')) return seg;
    return seg.replace(/(^|[\s([{-])@([A-Za-z0-9_.çğıöşüÇĞİÖŞÜ-]{2,28})/g, (m, lead, nick) => {
      const nLow = nick.toLowerCase();
      const isMe = meLow && (nLow === meLow || toSafeNick(nick) === meSafe);
      const cls = isMe ? 'kf-mention kf-mention-me' : 'kf-mention';
      return `${lead}<span class="${cls}" onclick="event.stopPropagation(); openProfilePage('${escapeAttr(nick)}')" title="@${escapeAttr(nick)} profilini aç">@${escapeHtml(nick)}</span>`;
    });
  }).join('');
};

window.notifyChatMentions = function(rawText, senderNick, roomLabel = 'Kulüp Sohbeti') {
  const matches = [];
  const rx = /(?:^|[\s([{-])@([A-Za-z0-9_.çğıöşüÇĞİÖŞÜ-]{2,28})/g;
  let m;
  while ((m = rx.exec(String(rawText || ''))) !== null) {
    if (m[1]) matches.push(m[1]);
  }
  if (!matches.length) return;
  const uniqueMentions = Array.from(new Set(matches.map(x => x.toLowerCase()))).slice(0, 5);
  const senderSafe = toSafeNick(senderNick);
  const snippet = String(rawText || '').trim().slice(0, 95);

  database.ref('kullanicilar').once('value').then(snap => {
    if (!snap.exists()) return;
    const notified = new Set();
    snap.forEach(c => {
      const key = c.key;
      const keyLow = key.toLowerCase();
      const keyDot = keyLow.replace(/_/g, '.');
      if (key === senderSafe) return;
      const hit = uniqueMentions.some(tok => tok === keyLow || tok === keyDot || toSafeNick(tok) === key);
      if (hit && !notified.has(key)) {
        notified.add(key);
        database.ref(`kullanicilar/${key}/notifications`).push({
          icon: '📣',
          message: `<strong>${escapeHtml(senderNick)}</strong> seni ${escapeHtml(roomLabel)}'nde etiketledi: "${escapeHtml(snippet)}"`,
          timestamp: Date.now(),
          read: false
        });
      }
    });
  }).catch(() => {});
};

window.insertChatMention = function(nick) {
  const inp = document.getElementById('chat-input');
  if (!inp || !nick) return;
  const tag = `@${nick} `;
  if (!inp.value.includes(tag)) {
    inp.value = (inp.value ? inp.value.trimEnd() + ' ' : '') + tag;
  }
  inp.focus();
};

/* ==========================================================================
   3. 🟢 CANLI "KİMLER MEKANDA?" (REAL-TIME ONLINE PRESENCE)
   ========================================================================== */

let _presenceInitialized = false;
let _presenceStatus = 'geziyor';
let _presenceWatching = '';
let _onlineMembersCache = [];

function _writePresenceNow() {
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);
  const pp = (typeof _liveUserData === 'object' && _liveUserData && _liveUserData.pp) ? _liveUserData.pp : '';
  const ref = database.ref(`mekan_aktif/${safeNick}`);
  try { ref.onDisconnect().remove(); } catch (e) {}
  ref.set({
    nick: user,
    safeNick,
    pp,
    status: _presenceStatus,
    watchingTitle: _presenceWatching || '',
    lastSeen: firebase.database.ServerValue.TIMESTAMP
  }).catch(() => {});
}

window.setPresenceActivity = function(status = 'geziyor', watchingTitle = '') {
  _presenceStatus = status;
  _presenceWatching = watchingTitle || '';
  const user = getCurrentUser();
  if (!user) return;
  const safeNick = toSafeNick(user);
  database.ref(`mekan_aktif/${safeNick}`).update({
    status: _presenceStatus,
    watchingTitle: _presenceWatching,
    lastSeen: firebase.database.ServerValue.TIMESTAMP
  }).catch(() => {});
};

window.removeMyOnlinePresence = function() {
  const user = getCurrentUser();
  if (!user) return;
  database.ref(`mekan_aktif/${toSafeNick(user)}`).remove().catch(() => {});
};

function _renderOnlinePresenceUI() {
  const list = _onlineMembersCache;

  // 1) Compact live strip at top of Club Chat drawer
  const chatStrip = document.getElementById('chat-online-strip');
  if (chatStrip) {
    if (!list.length) {
      chatStrip.innerHTML = `<span class="font-mono text-[10px] text-zinc-500">● Mekan şu an sessiz</span>`;
    } else {
      const chips = list.map(m => {
        const badge = m.status === 'odada' ? '🍿' : m.status === 'izliyor' ? '🎬' : '';
        const titleTip = m.watchingTitle
          ? `${m.nick} — ${m.status === 'odada' ? 'Seans odasında: ' : 'İzliyor: '}${m.watchingTitle} (Etiketlemek için tıkla)`
          : `${m.nick} — Mekanda (@etiketlemek için tıkla)`;
        return `
          <button type="button" onclick="insertChatMention('${escapeAttr(m.nick)}')" title="${escapeAttr(titleTip)}" class="inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-full bg-white/[0.05] hover:bg-purple-600/30 border border-white/10 hover:border-purple-400/50 transition-colors shrink-0 cursor-pointer">
            <span class="relative w-4 h-4 rounded-full overflow-hidden bg-zinc-900 shrink-0">
              <img src="${escapeAttr(m.pp || getAvatar(m.nick))}" onerror="this.src='${getAvatar(m.nick)}'" alt="" class="w-full h-full object-cover" />
              <span class="absolute bottom-0 right-0 w-1.5 h-1.5 rounded-full ${m.status === 'odada' ? 'bg-fuchsia-400' : m.status === 'izliyor' ? 'bg-amber-400' : 'bg-emerald-400'}"></span>
            </span>
            <span class="font-mono text-[10px] text-zinc-200 max-w-[82px] truncate">${badge}${escapeHtml(m.nick)}</span>
          </button>`;
      }).join('');
      chatStrip.innerHTML = `
        <div class="flex items-center gap-2 overflow-x-auto scrollbar-none">
          <span class="font-mono text-[9px] font-bold text-emerald-400 tracking-widest uppercase shrink-0 flex items-center gap-1">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>${list.length} AKTİF
          </span>
          ${chips}
        </div>`;
    }
  }

  // 2) Full "Kimler Mekanda?" card inside Kulüp Salonu (#view-club)
  const clubBox = document.getElementById('club-online-members');
  const clubCount = document.getElementById('club-online-count');
  if (clubCount) clubCount.textContent = `${list.length} ÇEVRİMİÇİ`;
  if (clubBox) {
    if (!list.length) {
      clubBox.innerHTML = `<p class="font-mono text-[11px] text-zinc-500 py-2">Şu an aktif üye bekleniyor...</p>`;
    } else {
      clubBox.innerHTML = list.map(m => {
        const subText = m.status === 'odada'
          ? `🍿 Odada${m.watchingTitle ? ' · ' + m.watchingTitle : ''}`
          : m.status === 'izliyor'
            ? `🎬 İzliyor${m.watchingTitle ? ' · ' + m.watchingTitle : ''}`
            : '● Mekanda geziniyor';
        const dotCls = m.status === 'odada' ? 'bg-fuchsia-400' : m.status === 'izliyor' ? 'bg-amber-400' : 'bg-emerald-400';
        return `
          <div onclick="openProfilePage('${escapeAttr(m.nick)}')" class="flex items-center gap-2.5 p-2 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 hover:border-purple-400/40 transition-colors cursor-pointer">
            <div class="relative w-8 h-8 rounded-lg overflow-hidden bg-black border border-white/15 shrink-0">
              <img src="${escapeAttr(m.pp || getAvatar(m.nick))}" onerror="this.src='${getAvatar(m.nick)}'" alt="" class="w-full h-full object-cover" />
              <span class="absolute bottom-0.5 right-0.5 w-2 h-2 rounded-full ${dotCls} ring-2 ring-[#0a0812]"></span>
            </div>
            <div class="min-w-0 flex-1">
              <p class="font-display text-base text-white tracking-wider leading-none truncate">${escapeHtml(m.nick)}</p>
              <p class="font-mono text-[9px] text-zinc-400 truncate mt-0.5">${escapeHtml(subText)}</p>
            </div>
          </div>`;
      }).join('');
    }
  }
}

window.initOnlinePresence = function() {
  if (_presenceInitialized) return;
  const user = getCurrentUser();
  if (!user) return;
  _presenceInitialized = true;

  database.ref('.info/connected').on('value', snap => {
    if (snap.val() === true) {
      _writePresenceNow();
    }
  });

  // Refresh avatar once _liveUserData loads
  setTimeout(_writePresenceNow, 2200);

  database.ref('mekan_aktif').on('value', snap => {
    const arr = [];
    const now = Date.now();
    if (snap.exists()) {
      snap.forEach(c => {
        const v = c.val();
        if (!v || !v.nick) return;
        const ls = Number(v.lastSeen) || now;
        if (now - ls > 12 * 60 * 60 * 1000) return;
        arr.push({ key: c.key, ...v });
      });
    }
    arr.sort((a, b) => {
      const rank = s => s === 'odada' ? 3 : s === 'izliyor' ? 2 : 1;
      return (rank(b.status) - rank(a.status)) || ((Number(b.lastSeen) || 0) - (Number(a.lastSeen) || 0));
    });
    _onlineMembersCache = arr;
    _renderOnlinePresenceUI();
  });
};

/* ==========================================================================
   4. ⭐ TEK TIK HIZLI 1–5★ PUANLAMA + "KADAVRAFLIX KULÜP ORTALAMASI"
   ========================================================================== */

let _quickRatingMovieCtx = null;

window.loadMovieClubRating = function(item, type = 'movie') {
  const bar = document.getElementById('modal-club-rating-bar');
  if (!bar || !item || !item.id) return;
  _quickRatingMovieCtx = {
    id: item.id,
    title: item.title || item.name || '',
    poster_path: item.poster_path || '',
    media_type: type || item.media_type || 'movie'
  };

  const movieId = String(item.id);
  const me = getCurrentUser();
  const mySafe = me ? toSafeNick(me) : '';

  bar.innerHTML = `<span class="font-mono text-[10px] text-zinc-500">Kulüp puanı ölçülüyor...</span>`;

  Promise.all([
    database.ref(`hizli_puanlar/${movieId}`).once('value'),
    database.ref(`yeralti_incelemeler/${movieId}`).once('value')
  ]).then(async ([qSnap, rSnap]) => {
    if (!_quickRatingMovieCtx || String(_quickRatingMovieCtx.id) !== movieId) return;

    const byUser = new Map();
    const memberEntry = new Map(); // safeKey -> { nick, score, watched }
    let myQuickScore = 0;

    if (qSnap.exists()) {
      qSnap.forEach(c => {
        const v = c.val();
        if (!v) return;
        const sc = Math.max(1, Math.min(5, Math.round(Number(v.score) || 0)));
        if (sc >= 1 && sc <= 5) {
          byUser.set(c.key, sc);
          memberEntry.set(c.key, { safeKey: c.key, nick: v.nick || c.key.replace(/_/g, '.'), score: sc, watched: true });
          if (c.key === mySafe) myQuickScore = sc;
        }
      });
    }
    if (rSnap.exists()) {
      rSnap.forEach(c => {
        const rv = c.val();
        if (!rv) return;
        const uKey = rv.authorSafe || toSafeNick(rv.author);
        const sc = Math.max(1, Math.min(5, Math.round(Number(rv.score) || 0)));
        if (uKey && sc >= 1 && sc <= 5) {
          byUser.set(uKey, sc);
          memberEntry.set(uKey, { safeKey: uKey, nick: rv.author || uKey.replace(/_/g, '.'), score: sc, watched: true, hasReview: true });
          if (uKey === mySafe && !myQuickScore) myQuickScore = sc;
        }
      });
    }

    // Also pull club members who watched this movie (>= 2 min) & grab avatars from cache
    const avatarBySafe = new Map();
    const scanMemberObj = (safeKey, nick, uData) => {
      if (!uData || (uData.banned && uData.banned.active)) return;
      avatarBySafe.set(safeKey, uData.pp || getAvatar(nick));
      const h = uData.history && (uData.history[`tmdb_${movieId}`] || uData.history[movieId]);
      const isValidWatch = h && !(typeof h.durationWatchedSec === 'number' && h.durationWatchedSec > 0 && h.durationWatchedSec < 120);
      if (isValidWatch && !memberEntry.has(safeKey)) {
        memberEntry.set(safeKey, { safeKey, nick, score: 0, watched: true });
      }
    };

    if (typeof _allMembersCache !== 'undefined' && Array.isArray(_allMembersCache) && _allMembersCache.length) {
      _allMembersCache.forEach(m => scanMemberObj(m.safeKey || toSafeNick(m.nick), m.nick, m.data));
    } else {
      try {
        const uSnap = await database.ref('kullanicilar').once('value');
        if (uSnap.exists()) {
          uSnap.forEach(c => scanMemberObj(c.key, c.key.replace(/_/g, '.'), c.val()));
        }
      } catch (e) {}
    }

    if (!_quickRatingMovieCtx || String(_quickRatingMovieCtx.id) !== movieId) return;

    const totalVotes = byUser.size;
    let sum = 0;
    byUser.forEach(v => { sum += v; });
    const avg = totalVotes > 0 ? (sum / totalVotes) : 0;

    const avgBadgeHtml = totalVotes > 0
      ? `<div class="flex items-center gap-2">
           <span class="px-2 py-0.5 rounded bg-fuchsia-600/20 border border-fuchsia-400/45 font-mono text-[10px] font-bold text-fuchsia-200 tracking-wider">KDF KULÜP ORT.</span>
           <span class="font-display text-2xl text-white leading-none">★ ${avg.toFixed(1)}</span>
           <span class="font-mono text-[10px] text-zinc-400">(${totalVotes} üye)</span>
         </div>`
      : `<div class="flex items-center gap-2">
           <span class="px-2 py-0.5 rounded bg-white/[0.05] border border-white/15 font-mono text-[10px] font-bold text-zinc-300 tracking-wider">KDF KULÜP ORT.</span>
           <span class="font-mono text-[11px] text-zinc-400">İlk puanı sen ver!</span>
         </div>`;

    const starsHtml = [1, 2, 3, 4, 5].map(st => {
      const filled = st <= myQuickScore;
      return `<button type="button" onclick="submitQuickMovieRating(${st})" data-qstar="${st}" class="kf-quick-star text-2xl leading-none transition-transform hover:scale-125 cursor-pointer ${filled ? 'text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.55)]' : 'text-zinc-600 hover:text-amber-300'}" title="${st}/5 Yıldız ver">★</button>`;
    }).join('');

    // Build "Kulüpten Kimler İzledi / Kaç Verdi?" compact avatar strip
    const roster = Array.from(memberEntry.values()).sort((a, b) => (b.score - a.score) || a.nick.localeCompare(b.nick));
    const rosterHtml = roster.length
      ? `<div class="w-full pt-2.5 mt-2 border-t border-white/10 flex flex-wrap items-center gap-1.5">
           <span class="font-mono text-[9px] tracking-[0.22em] text-zinc-400 uppercase mr-1">KULÜPTEN İZLEYENLER (${roster.length}):</span>
           ${roster.slice(0, 12).map(m => {
             const pp = avatarBySafe.get(m.safeKey) || getAvatar(m.nick);
             const pillCls = m.score >= 4
               ? 'bg-amber-500/12 border-amber-400/40 text-amber-200 hover:border-amber-300'
               : m.score === 3
                 ? 'bg-white/[0.05] border-white/15 text-zinc-200 hover:border-purple-400'
                 : m.score > 0
                   ? 'bg-rose-500/12 border-rose-400/40 text-rose-200 hover:border-rose-300'
                   : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200 hover:border-emerald-300';
             const tag = m.score > 0 ? `★${m.score}${m.hasReview ? ' ✍️' : ''}` : '👁️';
             return `<button type="button" onclick="openProfilePage('${escapeAttr(m.nick)}')" title="${escapeAttr(m.nick)} profilini aç" class="inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-full border text-[10px] font-mono transition-colors cursor-pointer ${pillCls}">
               <img src="${escapeAttr(pp)}" onerror="this.src='${getAvatar(m.nick)}'" class="w-4 h-4 rounded-full object-cover bg-zinc-900 shrink-0" />
               <span class="text-white font-semibold max-w-[92px] truncate">${escapeHtml(m.nick)}</span>
               <span class="font-bold">${tag}</span>
             </button>`;
           }).join('')}
           ${roster.length > 12 ? `<span class="font-mono text-[10px] text-zinc-500">+${roster.length - 12} kişi</span>` : ''}
         </div>`
      : '';

    bar.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3 w-full">
        ${avgBadgeHtml}
        <div class="flex items-center gap-2">
          <span class="font-mono text-[10px] text-zinc-400 uppercase tracking-widest">${myQuickScore ? `PUANIN (${myQuickScore}/5):` : 'TEK TIK PUANLA:'}</span>
          <div class="flex items-center gap-0.5">${starsHtml}</div>
          ${!myQuickScore ? `<span class="font-mono text-[9px] text-emerald-400 hidden sm:inline">+25 ⚡</span>` : ''}
        </div>
      </div>
      ${rosterHtml}`;
  }).catch(() => {
    bar.innerHTML = '';
  });
};

window.submitQuickMovieRating = async function(score) {
  const me = getCurrentUser();
  if (!me || !_quickRatingMovieCtx) {
    showToast('Puanlamak için giriş yapmalısın.');
    return;
  }
  const cleanScore = Math.max(1, Math.min(5, Math.round(Number(score) || 0)));
  const ctx = _quickRatingMovieCtx;
  const movieId = String(ctx.id);
  const mySafe = toSafeNick(me);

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

  if (typeof playSfx === 'function') playSfx('tick', 0.65);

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
      if (!u.infiniteKarma) {
        const mult = typeof getKarmaMultiplier === 'function' ? getKarmaMultiplier(u, me, false) : 1;
        const gain = Math.round(25 * mult);
        database.ref(`kullanicilar/${mySafe}/karma`).set((Number(u.karma) || 0) + gain);
        if (typeof logKarmaEvent === 'function') logKarmaEvent('izleme', gain, `Hızlı Puan: ${ctx.title} (${cleanScore}★)`);
      }
    });
    showToast(`★ ${cleanScore}/5 KULÜP PUANIN KAYDEDİLDİ (+25 ⚡)`, true);
  } else {
    showToast(`★ ${cleanScore}/5 PUANIN GÜNCELLENDİ`);
  }

  if (typeof initClubAvgCache === 'function') initClubAvgCache();
  loadMovieClubRating(ctx, ctx.media_type);
};

/* ==========================================================================
   5. 📚 SIRALI SERİ KOLEKSİYONLARI & YÖNETMEN MARATONLARI (WATCH-ORDER HUB)
   ========================================================================== */

const SAGA_MARATHON_REWARD = 3000;

const CURATED_SAGA_COLLECTIONS = [
  {
    id: 'fate',
    category: 'franchise',
    title: 'Fate Evreni · Kutsal Kase İzleme Sırası',
    subtitle: '4. Kutsal Kase Savaşı’ndan Heaven’s Feel finaline, Apocrypha ve Babilonya’ya kadar eksiksiz sıra.',
    badge: 'ANİME SERİSİ',
    accent: '#e11d48',
    backdrop: '/oLOSjFRONzNmrZWb2U3muznu555.jpg',
    items: [
      { id: 45845,  type: 'tv',    title: 'Fate/Zero', year: '2011', poster: '/chUbHBiMX7buj8TzOEIjHHPCJfF.jpg', note: 'Başlangıç · 4. Kutsal Kase Savaşı (Prequel)' },
      { id: 61415,  type: 'tv',    title: 'Fate/stay night [Unlimited Blade Works]', year: '2014', poster: '/jyqi5BkDoKKIA2WAoz3HBtRHld3.jpg', note: 'Ana Rota · 5. Savaş (Rin & Archer Yolu)' },
      { id: 283984, type: 'movie', title: "Fate/stay night: Heaven's Feel I. Presage Flower", year: '2017', poster: '/6nEtmBg07DA5BWjcrmD49rxHsVQ.jpg', note: 'Karanlık Rota Film I · Sakura’nın Sırrı' },
      { id: 390634, type: 'movie', title: "Fate/stay night: Heaven's Feel II. Lost Butterfly", year: '2019', poster: '/4tS0iyKQBDFqVpVcH21MSJwXZdq.jpg', note: 'Karanlık Rota Film II · Kırılma Noktası' },
      { id: 390635, type: 'movie', title: "Fate/stay night: Heaven's Feel III. Spring Song", year: '2020', poster: '/hIK5kEdFwOHnHTa06ntTVSfG9im.jpg', note: 'Karanlık Rota Film III · Ana Hikâye Finali' },
      { id: 72304,  type: 'tv',    title: 'Fate/Apocrypha', year: '2017', poster: '/aQvABf8fwwHSdYbMk1Ir3NnvcSp.jpg', note: 'Alternatif Evren · 7 vs 7 Büyük Savaş' },
      { id: 90677,  type: 'tv',    title: 'Fate/Grand Order: Babylonia', year: '2019', poster: '/4XjD4Hbyhnn9wakIehZJJ5rtqxn.jpg', note: 'Grand Order · Antik Babilonya Seferi' }
    ]
  },
  {
    id: 'eva',
    category: 'franchise',
    title: 'Neon Genesis Evangelion · Tam İzleme Sırası',
    subtitle: '1995 orijinal kült seriden End of Evangelion travmasına ve Rebuild dörtlemesinin kapanışına.',
    badge: 'ANİME SERİSİ',
    accent: '#9333ea',
    backdrop: '/2NNKYsWXoO9w8fMctWX7utqyh95.jpg',
    items: [
      { id: 890,    type: 'tv',    title: 'Neon Genesis Evangelion', year: '1995', poster: '/y2ah9t0navXyIvoHg1uIbIHO3tt.jpg', note: '1–26. Bölümler · Orijinal 1995 Başyapıtı' },
      { id: 18491,  type: 'movie', title: 'The End of Evangelion', year: '1997', poster: '/j6G24dqI4WgUtChhWjfnI4lnmiK.jpg', note: 'Orijinal Serinin Gerçek Sinema Finali' },
      { id: 15137,  type: 'movie', title: 'Evangelion: 1.0 You Are (Not) Alone', year: '2007', poster: '/pETU4GurpeEjBOM8oytMH0yNBHx.jpg', note: 'Rebuild I · Modern Yeniden Başlangıç' },
      { id: 22843,  type: 'movie', title: 'Evangelion: 2.0 You Can (Not) Advance', year: '2009', poster: '/7VLYN2CfJpB6PrcuzDKKqdGSUi6.jpg', note: 'Rebuild II · Zaman Çizgisinin Ayrılışı' },
      { id: 75629,  type: 'movie', title: 'Evangelion: 3.0 You Can (Not) Redo', year: '2012', poster: '/d0s1xvykzl0kz7fP5S2ROYqphdz.jpg', note: 'Rebuild III · 14 Yıl Sonra' },
      { id: 283566, type: 'movie', title: 'Evangelion: 3.0+1.0 Thrice Upon a Time', year: '2021', poster: '/md5wZRRj8biHrGtyitgBZo7674t.jpg', note: 'Rebuild Final · Hideaki Anno’nun Vedası' }
    ]
  },
  {
    id: 'lotr',
    category: 'franchise',
    title: 'Orta Dünya · Kronolojik Destan',
    subtitle: 'Bilbo’nun Yalnız Dağ yolculuğundan Tek Yüzük’ün Hüküm Dağı’nda yok edilişine 6 filmlik efsane.',
    badge: 'FİLM SERİSİ',
    accent: '#d97706',
    backdrop: '/oiwc338EoBgS4sEI2ixAny4KQKg.jpg',
    items: [
      { id: 49051,  type: 'movie', title: 'The Hobbit: An Unexpected Journey', year: '2012', poster: '/yHA9Fc37VmpUA5UncTxxo3rTGVA.jpg', note: 'Kronolojik 1 · Shire’dan İlk Çıkış' },
      { id: 57158,  type: 'movie', title: 'The Hobbit: The Desolation of Smaug', year: '2013', poster: '/xQYiXsheRCDBA39DOrmaw1aSpbk.jpg', note: 'Kronolojik 2 · Ejderha Smaug’un Uyanışı' },
      { id: 122917, type: 'movie', title: 'The Hobbit: The Battle of the Five Armies', year: '2014', poster: '/xT98tLqatZPQApyRmlPL12LtiWp.jpg', note: 'Kronolojik 3 · Beş Ordunun Savaşı' },
      { id: 120,    type: 'movie', title: 'The Lord of the Rings: The Fellowship of the Ring', year: '2001', poster: '/6oom5QYQ2yQTMJIbnvbkBL9cHo6.jpg', note: 'Ana Üçleme I · Yüzük Kardeşliği' },
      { id: 121,    type: 'movie', title: 'The Lord of the Rings: The Two Towers', year: '2002', poster: '/5VTN0pR8gcqV3EPUHHfMGnJYN9L.jpg', note: 'Ana Üçleme II · Miğfer Dibi Savunması' },
      { id: 122,    type: 'movie', title: 'The Lord of the Rings: The Return of the King', year: '2003', poster: '/rCzpDGLbOoPwLjy3OAm5NUPOTrC.jpg', note: 'Ana Üçleme Final · Kralın Dönüşü' }
    ]
  },
  {
    id: 'sw',
    category: 'franchise',
    title: 'Star Wars · Kronolojik Ana Saga',
    subtitle: 'Anakin Skywalker’ın yükselişi ve düşüşünden Rogue One köprüsüne ve İmparatorluğun yıkılışına.',
    badge: 'FİLM SERİSİ',
    accent: '#0284c7',
    backdrop: '/zqkmTXzjkAgXmEWLRsY4UpTWCeo.jpg',
    items: [
      { id: 1893,   type: 'movie', title: 'Star Wars: Episode I - The Phantom Menace', year: '1999', poster: '/6wkfovpn7Eq8dYNKaG5PY3q2oq6.jpg', note: 'Bölüm I · Cumhuriyetin Son Çağı' },
      { id: 1894,   type: 'movie', title: 'Star Wars: Episode II - Attack of the Clones', year: '2002', poster: '/oZNPzxqM2s5DyVWab09NTQScDQt.jpg', note: 'Bölüm II · Klon Savaşlarının Başlangıcı' },
      { id: 1895,   type: 'movie', title: 'Star Wars: Episode III - Revenge of the Sith', year: '2005', poster: '/xfSAoBEm9MNBjmlNcDYLvLSMlnq.jpg', note: 'Bölüm III · Darth Vader’ın Doğuşu' },
      { id: 330459, type: 'movie', title: 'Rogue One: A Star Wars Story', year: '2016', poster: '/1zoZ0e2q34FUnT7xuEnGazBFrbL.jpg', note: 'Köprü Film · Ölüm Yıldızı Planlarının Çalınışı' },
      { id: 11,     type: 'movie', title: 'Star Wars: Episode IV - A New Hope', year: '1977', poster: '/fai0rspsNeJCS69wHNjOdWxcI7P.jpg', note: 'Bölüm IV · 1977 Efsanesinin Başlangıcı' },
      { id: 1891,   type: 'movie', title: 'The Empire Strikes Back', year: '1980', poster: '/nNAeTmF4CtdSgMDplXTDPOpYzsX.jpg', note: 'Bölüm V · Galaksinin En Karanlık Perdesi' },
      { id: 1892,   type: 'movie', title: 'Return of the Jedi', year: '1983', poster: '/jQYlydvHm3kUix1f8prMucrplhm.jpg', note: 'Bölüm VI · Klasik Üçleme Finali' }
    ]
  },
  {
    id: 'nolan',
    category: 'marathon',
    title: 'Christopher Nolan · Zaman & Akıl Maratonu',
    subtitle: 'Tersine akan hafızadan rüya katmanlarına, kara deliklerden atomun parçalanışına 6 başyapıt.',
    badge: 'YÖNETMEN MARATONU',
    accent: '#6366f1',
    backdrop: '/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg',
    items: [
      { id: 77,     type: 'movie', title: 'Memento', year: '2000', poster: '/nzlv62aC0octS5AklAiWpXLX9Z0.jpg', note: 'Perde I · Hafıza ve Kurgu Dersi' },
      { id: 1124,   type: 'movie', title: 'The Prestige', year: '2006', poster: '/Ag2B2KHKQPukjH7WutmgnnSNurZ.jpg', note: 'Perde II · Saplantı ve İllüzyon' },
      { id: 155,    type: 'movie', title: 'The Dark Knight', year: '2008', poster: '/qJ2tW6WMUDux911r6m7haRef0WH.jpg', note: 'Perde III · Gotham’da Kaos Teorisi' },
      { id: 27205,  type: 'movie', title: 'Inception', year: '2010', poster: '/ljsZTbVsrQSqZgWeep2B1QiDKuh.jpg', note: 'Perde IV · Bilinçaltı Mimari Soygun' },
      { id: 157336, type: 'movie', title: 'Interstellar', year: '2014', poster: '/yQvGrMoipbRoddT0ZR8tPoR7NfX.jpg', note: 'Perde V · Zaman Genişlemesi ve Gargantua' },
      { id: 872585, type: 'movie', title: 'Oppenheimer', year: '2023', poster: '/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg', note: 'Perde VI · 70mm IMAX Zirvesi' }
    ]
  },
  {
    id: 'tarantino',
    category: 'marathon',
    title: 'Quentin Tarantino · Kült Filmografi',
    subtitle: 'Keskin diyaloglar, kırık zaman çizelgeleri, intikam ve 35mm sinema aşkının en saf hali.',
    badge: 'YÖNETMEN MARATONU',
    accent: '#eab308',
    backdrop: '/suaEOtk1N1sgg2MTM7oZd2cfVp3.jpg',
    items: [
      { id: 500,   type: 'movie', title: 'Reservoir Dogs', year: '1992', poster: '/xi8Iu6qyTfyZVDVy60raIOYJJmk.jpg', note: '92 Çıkışı · Tek Depoda Gerilim' },
      { id: 680,   type: 'movie', title: 'Pulp Fiction', year: '1994', poster: '/vQWk5YBFWF4bZaofAbv0tShwBvQ.jpg', note: 'Altın Palmiye · 90’lar Sinema Devrimi' },
      { id: 24,    type: 'movie', title: 'Kill Bill: Vol. 1', year: '2003', poster: '/v7TaX8kXMXs5yFFGR41guUDNcnB.jpg', note: 'İntikam I · Tokyo & Samuray Estetiği' },
      { id: 393,   type: 'movie', title: 'Kill Bill: Vol. 2', year: '2004', poster: '/2yhg0mZQMhDyvUQ4rG1IZ4oIA8L.jpg', note: 'İntikam II · Hesaplaşma' },
      { id: 16869, type: 'movie', title: 'Inglourious Basterds', year: '2009', poster: '/aupnPtagH9JVBuMrGEanf4iqXEQ.jpg', note: 'Alternatif Tarih · Gerilim Zirvesi' },
      { id: 68718, type: 'movie', title: 'Django Unchained', year: '2012', poster: '/7oWY8VDWW7thTzWh3OKYRkWUlD5.jpg', note: 'Spaghetti Western Saygı Duruşu' }
    ]
  },
  {
    id: 'tarkovsky',
    category: 'marathon',
    title: 'Andrei Tarkovsky · Şiirsel Sinema Maratonu',
    subtitle: 'Zamanı heykel gibi yontan uzun planlar, yağmur, rüya ve insan ruhunun derinlikleri.',
    badge: 'KÜLT MARATON',
    accent: '#64748b',
    backdrop: '/mCilWem3lYS16WcE5Idje5Q4lIM.jpg',
    items: [
      { id: 31442, type: 'movie', title: "Ivan's Childhood", year: '1962', poster: '/trY9ADhXgSExH3DLlFhV5C8aDtw.jpg', note: '1962 · İlk Uzun Metraj, Venedik Altın Aslan' },
      { id: 895,   type: 'movie', title: 'Andrei Rublev', year: '1966', poster: '/jUihkn16SwPPIjuOyo6orHWUep6.jpg', note: '1966 · Ortaçağ Rusyası’nda Sanat & İnanç' },
      { id: 593,   type: 'movie', title: 'Solaris', year: '1972', poster: '/pgqj7QoBPWFLLKtLEpPmFYFRMgB.jpg', note: '1972 · Uzayda Bellek ve Vicdan' },
      { id: 1396,  type: 'movie', title: 'Mirror', year: '1975', poster: '/AttDP5OEsMxtHPPN7Z92p2Ntnmd.jpg', note: '1975 · Bilinç Akışı ve Çocukluk Anıları' },
      { id: 1398,  type: 'movie', title: 'Stalker', year: '1979', poster: '/1qhOyf5C4s9ZdvY8d5JDx9DFMeT.jpg', note: '1979 · Yasak Bölge (The Zone) Yolculuğu' }
    ]
  },
  {
    id: 'ghibli',
    category: 'marathon',
    title: 'Studio Ghibli · Miyazaki Başyapıtları',
    subtitle: 'El çizimi animasyonun zirvesi: rüzgâr, doğa, melankoli ve büyüleyici dünyalar.',
    badge: 'STÜDYO MARATONU',
    accent: '#10b981',
    backdrop: '/mSDsSDwaP3E7dEfUPWy4J0djt4O.jpg',
    items: [
      { id: 81,     type: 'movie', title: 'Nausicaä of the Valley of the Wind', year: '1984', poster: '/tcrkfB8SRPQCgwI88hQScua6nxh.jpg', note: '1984 · Ghibli’yi Doğuran Efsane' },
      { id: 128,    type: 'movie', title: 'Princess Mononoke', year: '1997', poster: '/cMYCDADoLKLbB83g4WnJegaZimC.jpg', note: '1997 · Doğa ve İnsan Çatışması' },
      { id: 129,    type: 'movie', title: 'Spirited Away', year: '2001', poster: '/jUo8cNmU400WtZiJss45HNXlQ2e.jpg', note: '2001 · Oscarlı Ruhlar Dünyası' },
      { id: 4935,   type: 'movie', title: "Howl's Moving Castle", year: '2004', poster: '/13kOl2v0nD2OLbVSHnHk8GUFEhO.jpg', note: '2004 · Yürüyen Şato ve Savaş Karşıtı Masal' },
      { id: 508883, type: 'movie', title: 'The Boy and the Heron', year: '2023', poster: '/4GKye5dR4uJyYbcyTveSue1gATD.jpg', note: '2023 · Miyazaki’nin Olgunluk Vasiyeti' }
    ]
  }
];

let _customSagaCollections = [];
let _sagaFilter = 'all';
let _sagaActiveDetailId = null;
let _sagaBuilderItems = [];
let _sagasListenerBound = false;

function _getAllSagas() {
  return [..._customSagaCollections, ...CURATED_SAGA_COLLECTIONS];
}

function _isItemWatchedInHistory(itemId) {
  const hist = (typeof _liveUserData === 'object' && _liveUserData && _liveUserData.history) ? _liveUserData.history : {};
  if (hist[`tmdb_${itemId}`]) return true;
  const target = String(itemId);
  return Object.values(hist).some(h => h && String(h.id) === target);
}

function _getSagaProgress(saga) {
  const items = Array.isArray(saga.items) ? saga.items : [];
  let watchedCount = 0;
  let nextUnwatched = null;
  const itemStates = items.map(it => {
    const done = _isItemWatchedInHistory(it.id);
    if (done) watchedCount++;
    else if (!nextUnwatched) nextUnwatched = it;
    return { ...it, watched: done };
  });
  const total = items.length;
  const pct = total > 0 ? Math.round((watchedCount / total) * 100) : 0;
  const claims = (typeof _liveUserData === 'object' && _liveUserData && _liveUserData.marathonClaims) ? _liveUserData.marathonClaims : {};
  const rewardClaimed = !!claims[saga.id];
  return {
    items: itemStates,
    watchedCount,
    total,
    pct,
    nextUnwatched,
    isComplete: total > 0 && watchedCount >= total,
    rewardClaimed
  };
}

function _initSagaCollectionsListener() {
  if (_sagasListenerBound) return;
  _sagasListenerBound = true;
  database.ref('seri_koleksiyonlari').on('value', snap => {
    const arr = [];
    if (snap.exists()) {
      snap.forEach(c => {
        const v = c.val();
        if (v && v.title && Array.isArray(v.items) && v.items.length) {
          arr.push({ id: c.key, isCustom: true, ...v });
        }
      });
    }
    arr.sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
    _customSagaCollections = arr;
    renderHomeSagasShelf();
    if (!document.getElementById('saga-collections-modal')?.classList.contains('hidden')) {
      _renderSagaCollectionsGrid();
    }
    if (_sagaActiveDetailId && !document.getElementById('saga-detail-modal')?.classList.contains('hidden')) {
      openSagaDetailModal(_sagaActiveDetailId);
    }
  });
}

window.renderHomeSagasShelf = function() {
  const row = document.getElementById('home-sagas-row');
  if (!row) return;
  const sagas = _getAllSagas();

  const tmdbSpotlightCards = CURATED_TMDB_COLLECTIONS.slice(0, 6).map(col => `
    <div onclick="openTmdbCollectionDetail(${col.id})" class="saga-shelf-card shrink-0 w-[270px] sm:w-[300px] rounded-2xl overflow-hidden border border-white/12 hover:border-amber-400/55 bg-[#0e0a18] relative cursor-pointer transition-all group">
      <div class="h-32 relative overflow-hidden bg-black">
        <img src="${IMG_BASE}w780${escapeAttr(col.backdrop)}" alt="" class="w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-500" loading="lazy" />
        <div class="absolute inset-0 bg-gradient-to-t from-[#0e0a18] via-[#0e0a18]/40 to-transparent"></div>
        <div class="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2">
          <span class="px-2 py-0.5 rounded-full font-mono text-[9px] font-bold tracking-widest uppercase border" style="background:${col.accent}30;border-color:${col.accent}85;color:#fff;">TMDB SERİ</span>
          <span class="font-mono text-[10px] text-zinc-200 bg-black/70 px-2 py-0.5 rounded-full border border-white/15">${col.count} FİLM</span>
        </div>
      </div>
      <div class="p-3.5">
        <h3 class="font-display text-xl text-white tracking-wider leading-tight line-clamp-1 group-hover:text-amber-200 transition-colors">${escapeHtml(col.name)}</h3>
        <p class="font-mono text-[10px] text-zinc-400 mt-1">${escapeHtml(col.tag)} · Kronolojik Liste →</p>
      </div>
    </div>`).join('');

  const directorHubCard = `
    <div onclick="openSagaCollectionsModal('tmdb_directors')" class="saga-shelf-card shrink-0 w-[270px] sm:w-[300px] rounded-2xl overflow-hidden border border-purple-400/40 hover:border-fuchsia-300 bg-gradient-to-br from-purple-950/55 via-[#110a1f] to-rose-950/35 relative cursor-pointer transition-all group flex flex-col justify-between p-4">
      <div class="flex -space-x-2.5 mb-2">
        ${CURATED_TMDB_DIRECTORS.slice(0, 5).map(d => `<img src="${IMG_BASE}w185${escapeAttr(d.profile)}" alt="${escapeAttr(d.name)}" class="w-11 h-11 rounded-full object-cover border-2 border-[#0e0a18] shadow-lg" loading="lazy" />`).join('')}
      </div>
      <div>
        <span class="font-mono text-[9px] tracking-[0.26em] text-fuchsia-300 uppercase font-bold">20+ KÜLT YÖNETMEN · TMDB CANLI</span>
        <h3 class="font-editorial italic text-2xl text-white leading-tight mt-0.5 group-hover:text-fuchsia-200">Yönetmen Filmografileri</h3>
        <p class="font-mono text-[10px] text-zinc-400 mt-1">Nolan, Kubrick, Tarkovsky, Lynch, Miyazaki ve tüm yönetmenler →</p>
      </div>
    </div>`;

  const animeCards = sagas.slice(0, 4).map(saga => {
    const prog = _getSagaProgress(saga);
    const accent = saga.accent || '#9333ea';
    const previewPosters = (saga.items || []).slice(0, 3).map(it => it.poster).filter(Boolean);
    const bgUrl = saga.backdrop ? `${IMG_BASE}w780${saga.backdrop}` : (previewPosters[0] ? `${IMG_BASE}w500${previewPosters[0]}` : '');

    return `
      <div onclick="openSagaDetailModal('${escapeAttr(saga.id)}')" class="saga-shelf-card shrink-0 w-[270px] sm:w-[300px] rounded-2xl overflow-hidden border border-white/12 hover:border-white/35 bg-[#0e0a18] relative cursor-pointer transition-all group">
        <div class="h-32 relative overflow-hidden bg-black">
          ${bgUrl ? `<img src="${escapeAttr(bgUrl)}" alt="" class="w-full h-full object-cover opacity-50 group-hover:scale-105 transition-transform duration-500" loading="lazy" />` : ''}
          <div class="absolute inset-0 bg-gradient-to-t from-[#0e0a18] via-[#0e0a18]/45 to-transparent"></div>
          <div class="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2">
            <span class="px-2 py-0.5 rounded-full font-mono text-[9px] font-bold tracking-widest uppercase border" style="background:${accent}28;border-color:${accent}80;color:#fff;">${escapeHtml(saga.badge || 'MARATON')}</span>
            <span class="font-mono text-[10px] text-zinc-200 bg-black/65 px-2 py-0.5 rounded-full border border-white/10">${prog.total} YAPIM</span>
          </div>
          <div class="absolute bottom-2 right-3 flex -space-x-2.5">
            ${previewPosters.map(p => `<img src="${IMG_BASE}w185${escapeAttr(p)}" alt="" class="w-9 h-13 rounded object-cover border border-white/30 shadow-lg" loading="lazy" />`).join('')}
          </div>
        </div>
        <div class="p-3.5">
          <h3 class="font-display text-xl text-white tracking-wider leading-tight line-clamp-1 group-hover:text-fuchsia-200 transition-colors">${escapeHtml(saga.title)}</h3>
          <div class="mt-2.5 flex items-center justify-between gap-2 font-mono text-[10px] mb-1">
            <span class="${prog.isComplete ? 'text-emerald-400 font-bold' : 'text-zinc-300'}">${prog.isComplete ? (prog.rewardClaimed ? '✓ TAMAMLANDI' : '🏆 ÖDÜL HAZIR!') : `${prog.watchedCount} / ${prog.total} İZLENDİ`}</span>
            <span class="text-zinc-500">%${prog.pct}</span>
          </div>
          <div class="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
            <div class="h-full rounded-full transition-all duration-500" style="width:${prog.pct}%;background:${accent};"></div>
          </div>
        </div>
      </div>`;
  }).join('');

  row.innerHTML = directorHubCard + tmdbSpotlightCards + animeCards;
};

const CURATED_TMDB_COLLECTIONS = [
  { id: 119, name: 'Yüzüklerin Efendisi', tag: 'FANTASTİK EPİK', count: 3, accent: '#d97706', backdrop: '/bccR2CGTWVVSZAG0yqmy3DIvhTX.jpg' },
  { id: 10, name: 'Star Wars · Skywalker Serisi', tag: 'BİLİM KURGU', count: 9, accent: '#38bdf8', backdrop: '/iY2ujEY2m68OTTlPFTiHub9joHS.jpg' },
  { id: 2344, name: 'The Matrix Serisi', tag: 'SİBERPUNK KÜLT', count: 4, accent: '#10b981', backdrop: '/bRm2DEgUiYciDw3myHuYFInD7la.jpg' },
  { id: 230, name: 'The Godfather (Baba)', tag: 'SUÇ BAŞYAPITI', count: 3, accent: '#b45309', backdrop: '/28eqCQ51SuLfkbzhQE7jCmTfYfy.jpg' },
  { id: 263, name: 'The Dark Knight Üçlemesi', tag: 'NOIR SÜPERKAHRAMAN', count: 3, accent: '#6366f1', backdrop: '/xyhrCEdB4XRkelfVsqXeUZ6rLHi.jpg' },
  { id: 726871, name: 'Dune Serisi', tag: 'ARRAKİS EPİĞİ', count: 3, accent: '#f59e0b', backdrop: '/ygVSGv86R0BTOKJIb8RQ1sFxs4q.jpg' },
  { id: 1241, name: 'Harry Potter Koleksiyonu', tag: 'BÜYÜ EVRENİ', count: 8, accent: '#a855f7', backdrop: '/kmEsQL2vOTA0jnM28fXS45Ky8kX.jpg' },
  { id: 404609, name: 'John Wick Serisi', tag: 'NEO-NOIR AKSİYON', count: 4, accent: '#e11d48', backdrop: '/fSwYa5q2xRkBoOOjueLpkLf3N1m.jpg' },
  { id: 8945, name: 'Mad Max Koleksiyonu', tag: 'POST-APOKALİPTİK', count: 6, accent: '#ea580c', backdrop: '/zI0q2ENcQOLECbe0gAEGlncVh2j.jpg' },
  { id: 8091, name: 'Alien (Yaratık) Serisi', tag: 'BİLİM KURGU KORKU', count: 4, accent: '#22c55e', backdrop: '/6X42JnSMdo3dPAswOHUuvebdTq7.jpg' },
  { id: 422837, name: 'Blade Runner Serisi', tag: 'SİBERPUNK NOIR', count: 2, accent: '#06b6d4', backdrop: '/li3buIx57ph3RX5XlbpMzJPewZ0.jpg' },
  { id: 573436, name: 'Spider-Verse Serisi', tag: 'ANİMASYON', count: 3, accent: '#ec4899', backdrop: '/xLg6LRJ6VqwJX3ZiB6mRhLYAg3I.jpg' },
  { id: 264, name: 'Geleceğe Dönüş Üçlemesi', tag: 'KLASİK BİLİM KURGU', count: 3, accent: '#f97316', backdrop: '/c9C9Pg2QctyjZHRmS0P8rZg1OTA.jpg' },
  { id: 2883, name: 'Kill Bill Vol. 1 & 2', tag: 'TARANTINO KÜLT', count: 2, accent: '#eab308', backdrop: '/voSMLsbi3f0YMGuC8DvflOEB3lo.jpg' },
  { id: 295, name: 'Karayip Korsanları', tag: 'MACERA', count: 5, accent: '#0284c7', backdrop: '/wxgD3fB5lQ2sGJLog0rvXW049Pf.jpg' },
  { id: 84, name: 'Indiana Jones Koleksiyonu', tag: 'KLASİK MACERA', count: 5, accent: '#ca8a04', backdrop: '/6kh59mZizZsttZPR0HAdXk6Ve2n.jpg' },
  { id: 173710, name: 'Maymunlar Cehennemi', tag: 'BİLİM KURGU DRAM', count: 4, accent: '#14b8a6', backdrop: '/iMhm0g555HgQNIXAMvnlgOiW5Rz.jpg' },
  { id: 10194, name: 'Oyuncak Hikayesi', tag: 'PIXAR KLASİĞİ', count: 5, accent: '#3b82f6', backdrop: '/hApclyB9NEZEQujAVajzi5iWE4a.jpg' }
];

const CURATED_TMDB_DIRECTORS = [
  { id: 525, name: 'Christopher Nolan', tag: 'ZAMAN & BİLİM KURGU', accent: '#0ea5e9', profile: '/7ROU8J8CymyVMotrNqDAkLNyTTV.jpg' },
  { id: 138, name: 'Quentin Tarantino', tag: 'DİYALOG & PULP KÜLT', accent: '#eab308', profile: '/1gjcpAa99FAOWGnrUvHEXXsRs7o.jpg' },
  { id: 240, name: 'Stanley Kubrick', tag: 'MUTLAK AUTEUR', accent: '#e11d48', profile: '/yFT0VyIelI9aegZrsAwOG5iVP4v.jpg' },
  { id: 8452, name: 'Andrei Tarkovsky', tag: 'ŞİİRSEL SİNEMA', accent: '#94a3b8', profile: '/mytn9s5kc6CqzKZtbuJ73oA6ujy.jpg' },
  { id: 1032, name: 'Martin Scorsese', tag: 'SUÇ & NEW YORK', accent: '#ef4444', profile: '/g3DjfKsgZQWZiw30I20hZVk1oMX.jpg' },
  { id: 137427, name: 'Denis Villeneuve', tag: 'ATMOSFERİK EPİK', accent: '#f59e0b', profile: '/433lXlkdMGXzrpwnKM4Ul1sln15.jpg' },
  { id: 7467, name: 'David Fincher', tag: 'KARANLIK GERİLİM', accent: '#64748b', profile: '/tpEczFclQZeKAiCeKZZ0adRvtfz.jpg' },
  { id: 608, name: 'Hayao Miyazaki', tag: 'STUDIO GHIBLI', accent: '#10b981', profile: '/ouhjt9KugzhWtdEyBPipihB3ic8.jpg' },
  { id: 40333, name: 'Satoshi Kon', tag: 'PSİKOLOJİK ANİME', accent: '#ec4899', profile: '/b7Oqg1bjS0e2iEzEjYWnsyVVagt.jpg' },
  { id: 12453, name: 'Wong Kar-wai', tag: 'NEON MELANKOLİ', accent: '#f43f5e', profile: '/cHW4xmQaHkoXIg5TZ0om6XyHuSJ.jpg' },
  { id: 21684, name: 'Bong Joon-ho', tag: 'KORE SİNEMASI', accent: '#22c55e', profile: '/stwnTvZAoD8gEJEDHpDQyLCyDy5.jpg' },
  { id: 10099, name: 'Park Chan-wook', tag: 'İNTİKAM ÜÇLEMESİ', accent: '#c084fc', profile: '/jsSFCVB7MhuVbSLwTgESiXEiNjt.jpg' },
  { id: 5026, name: 'Akira Kurosawa', tag: 'SAMURAY USTASI', accent: '#d97706', profile: '/ca8fRqLDfTJTCamLKHp70up23ET.jpg' },
  { id: 5602, name: 'David Lynch', tag: 'SÜRREAL KABUS', accent: '#a855f7', profile: '/wwBzRDoIW6Ld64h6OkQ6ImCZKsR.jpg' },
  { id: 1776, name: 'Francis Ford Coppola', tag: 'YENİ HOLLYWOOD', accent: '#b45309', profile: '/IwGgkmW6IoJ9vuNF0T9CU3FYUX.jpg' },
  { id: 4385, name: 'Sergio Leone', tag: 'SPAGETTİ WESTERN', accent: '#ca8a04', profile: '/2576qoW8l9Z1nKGM10ar60aIwUu.jpg' },
  { id: 5655, name: 'Wes Anderson', tag: 'SİMETRİ & PASTEL', accent: '#fb7185', profile: '/s03CeUeC5yAXyB1acqP0zGNo2SC.jpg' },
  { id: 4762, name: 'Paul Thomas Anderson', tag: 'KARAKTER ETÜDÜ', accent: '#818cf8', profile: '/wKAs2LtLYSUzt3ZZ8pnxMwuEWuR.jpg' },
  { id: 56214, name: 'Nuri Bilge Ceylan', tag: 'ANADOLU AUTEURÜ', accent: '#38bdf8', profile: '/32Xm1HyO2GuwoefCoTJchPsXV7L.jpg' },
  { id: 145518, name: 'Zeki Demirkubuz', tag: 'YERALTI DRAM', accent: '#9ca3af', profile: '/euCkK85wRRxNDU7a1hdoLhbhLYs.jpg' }
];

let _sagaSearchTimer = null;
let _tmdbLiveSearchResults = null;
let _tmdbLiveSearchQuery = '';
let _tmdbColDetailCache = {};
let _tmdbDirDetailCache = {};
let _activeDirectorDetail = null;
let _activeDirectorSort = 'rating';
let _activeTmdbColDetail = null;

function _isItemWatchedByMe(id) {
  const hist = (_liveUserData && _liveUserData.history) ? _liveUserData.history : {};
  const watchedEps = (_liveUserData && _liveUserData.watchedEpisodes) ? _liveUserData.watchedEpisodes : {};
  const idStr = String(id);
  const h = hist[`tmdb_${idStr}`] || hist[idStr];
  const validH = !!(h && !(typeof h.durationWatchedSec === 'number' && h.durationWatchedSec > 0 && h.durationWatchedSec < 120));
  return validH || !!(watchedEps[idStr] && Object.keys(watchedEps[idStr]).length > 0);
}

window.openSagaCollectionsModal = function(initialTab = 'tmdb_series') {
  const validTabs = ['tmdb_series', 'tmdb_directors', 'sagas'];
  _sagaFilter = validTabs.includes(initialTab) ? initialTab : 'tmdb_series';
  _tmdbLiveSearchResults = null;
  _tmdbLiveSearchQuery = '';
  if (!document.getElementById('saga-collections-modal')) {
    const el = document.createElement('div');
    el.id = 'saga-collections-modal';
    el.className = 'kf-modal-backdrop z-[5450] hidden';
    el.onclick = (e) => { if (e.target === el) closeBackdropModal('saga-collections-modal'); };
    el.innerHTML = `
      <div class="kf-modal-panel w-full max-w-6xl mx-4 p-5 md:p-7 max-h-[91vh] flex flex-col border-purple-500/35">
        <button onclick="closeBackdropModal('saga-collections-modal')" class="kf-icon-btn absolute top-5 right-5 !w-9 !h-9">✕</button>
        <div class="border-b border-white/10 pb-4 mb-4 pr-10 shrink-0 space-y-3.5">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p class="font-mono text-[10px] tracking-[0.34em] text-fuchsia-300 uppercase mb-1">TMDB CANLI SERİ ARŞİVİ · KÜLT YÖNETMENLER · ANİME MARATONLARI</p>
              <h2 class="font-editorial italic text-4xl text-white leading-none">Seri Koleksiyonları & Yönetmenler</h2>
            </div>
            <div class="flex flex-wrap items-center gap-1.5" id="saga-filter-bar"></div>
          </div>
          <div class="relative">
            <input type="text" id="saga-search-input" oninput="onSagaSearchInput(this.value)" placeholder="TMDB'den herhangi bir seri veya yönetmen ara... (Örn: Matrix, Rocky, Kubrick, Nuri Bilge Ceylan)" class="kf-input !py-2.5 !pl-9 !text-xs !rounded-xl !bg-black/50" />
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 text-xs pointer-events-none">🔍</span>
          </div>
        </div>
        <div id="saga-collections-grid" class="flex-1 min-h-0 overflow-y-auto scrollbar-thin pr-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"></div>
      </div>`;
    document.body.appendChild(el);
  }
  const inp = document.getElementById('saga-search-input');
  if (inp) inp.value = '';
  _renderSagaCollectionsGrid();
  openBackdropModal('saga-collections-modal');
};

window.setSagaFilter = function(f) {
  _sagaFilter = f;
  _tmdbLiveSearchResults = null;
  _tmdbLiveSearchQuery = '';
  const inp = document.getElementById('saga-search-input');
  if (inp) {
    if (f === 'tmdb_series') inp.placeholder = "TMDB'de film serisi ara... (Örn: Harry Potter, Rocky, Alien, Conjuring, Fast, Saw)";
    else if (f === 'tmdb_directors') inp.placeholder = "TMDB'de herhangi bir yönetmen ara... (Örn: Kubrick, Hitchcock, Spielberg, Zeki Demirkubuz)";
    else inp.placeholder = "Anime veya özel maraton ara... (Örn: Fate, Evangelion, JoJo)";
  }
  const q = (inp?.value || '').trim();
  if (q.length >= 2 && (f === 'tmdb_series' || f === 'tmdb_directors')) {
    onSagaSearchInput(q);
  } else {
    _renderSagaCollectionsGrid();
  }
};

window.onSagaSearchInput = function(rawVal) {
  const q = String(rawVal || '').trim();
  if (_sagaSearchTimer) clearTimeout(_sagaSearchTimer);
  if (!q) {
    _tmdbLiveSearchResults = null;
    _tmdbLiveSearchQuery = '';
    _renderSagaCollectionsGrid();
    return;
  }
  if (_sagaFilter === 'sagas') {
    _renderSagaCollectionsGrid();
    return;
  }
  _renderSagaCollectionsGrid();
  if (q.length < 2 || typeof tmdb !== 'function') return;
  _sagaSearchTimer = setTimeout(async () => {
    try {
      if (_sagaFilter === 'tmdb_series') {
        const res = await tmdb('/search/collection', { query: q });
        const curQ = (document.getElementById('saga-search-input')?.value || '').trim();
        if (curQ !== q) return;
        _tmdbLiveSearchQuery = q;
        _tmdbLiveSearchResults = (res.results || []).filter(c => c && c.id && c.name).slice(0, 18);
        _renderSagaCollectionsGrid();
      } else if (_sagaFilter === 'tmdb_directors') {
        const res = await tmdb('/search/person', { query: q });
        const curQ = (document.getElementById('saga-search-input')?.value || '').trim();
        if (curQ !== q) return;
        _tmdbLiveSearchQuery = q;
        const people = (res.results || []).filter(p => p && p.id && p.name);
        people.sort((a, b) => {
          const da = a.known_for_department === 'Directing' ? 1 : 0;
          const db = b.known_for_department === 'Directing' ? 1 : 0;
          return (db - da) || ((b.popularity || 0) - (a.popularity || 0));
        });
        _tmdbLiveSearchResults = people.slice(0, 18);
        _renderSagaCollectionsGrid();
      }
    } catch (e) {}
  }, 260);
};

function _renderSagaCollectionsGrid() {
  const bar = document.getElementById('saga-filter-bar');
  const grid = document.getElementById('saga-collections-grid');
  if (!grid) return;
  const isAdm = isAdminUser(getCurrentUser());
  const q = (document.getElementById('saga-search-input')?.value || '').trim().toLowerCase();

  if (bar) {
    const tabs = [
      { id: 'tmdb_series', label: '🎞️ FİLM SERİLERİ (TMDB)' },
      { id: 'tmdb_directors', label: '🎥 KÜLT YÖNETMENLER' },
      { id: 'sagas', label: '📺 ANİME & ÖZEL MARATONLAR' }
    ];
    bar.innerHTML = tabs.map(t => `
      <button type="button" onclick="setSagaFilter('${t.id}')" class="kf-settings-tab ${_sagaFilter === t.id ? 'active' : ''}">${t.label}</button>
    `).join('') + (isAdm ? `<button type="button" onclick="openAdminCreateSagaModal()" class="px-3 py-2 rounded-lg font-mono text-[10px] font-bold tracking-widest bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer">+ ÖZEL MARATON</button>` : '');
  }

  /* --- TAB 1: LIVE TMDB OFFICIAL FILM COLLECTIONS --- */
  if (_sagaFilter === 'tmdb_series') {
    const localHits = CURATED_TMDB_COLLECTIONS.filter(c => !q || c.name.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q));
    let combined = localHits.map(c => ({ ...c, isCurated: true }));
    if (q && _tmdbLiveSearchResults && _tmdbLiveSearchQuery.toLowerCase() === q) {
      const seen = new Set(combined.map(c => String(c.id)));
      _tmdbLiveSearchResults.forEach(r => {
        if (!seen.has(String(r.id))) {
          seen.add(String(r.id));
          combined.push({
            id: r.id,
            name: r.name,
            tag: 'TMDB CANLI SERİ',
            count: null,
            accent: '#a855f7',
            backdrop: r.backdrop_path || r.poster_path || ''
          });
        }
      });
    }
    if (!combined.length) {
      grid.innerHTML = `<p class="font-mono text-xs text-zinc-400 col-span-full text-center py-12">${q.length >= 2 ? `"${escapeHtml(q)}" için TMDB serileri aranıyor veya eşleşme bulunamadı...` : 'Koleksiyon bulunamadı.'}</p>`;
      return;
    }
    grid.innerHTML = combined.map(col => {
      const bgUrl = col.backdrop ? `${IMG_BASE}w780${col.backdrop}` : '';
      const accent = col.accent || '#a855f7';
      return `
        <article onclick="openTmdbCollectionDetail(${col.id})" class="kf-boutique-card !p-0 overflow-hidden cursor-pointer group">
          <div class="h-36 relative overflow-hidden bg-black shrink-0">
            ${bgUrl ? `<img src="${escapeAttr(bgUrl)}" alt="" class="w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-500" loading="lazy" />` : `<div class="w-full h-full bg-gradient-to-br from-purple-950/60 to-black flex items-center justify-center text-4xl">🎞️</div>`}
            <div class="absolute inset-0 bg-gradient-to-t from-[#0b0813] via-[#0b0813]/40 to-transparent"></div>
            <div class="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
              <span class="px-2.5 py-0.5 rounded-full font-mono text-[9px] font-bold tracking-widest uppercase border backdrop-blur-sm" style="background:${accent}2e;border-color:${accent}85;color:#fff;">${escapeHtml(col.tag)}</span>
              ${col.count ? `<span class="font-mono text-[10px] text-zinc-200 bg-black/75 px-2 py-0.5 rounded-full border border-white/15">${col.count} FİLM</span>` : `<span class="font-mono text-[9px] text-fuchsia-300 bg-black/75 px-2 py-0.5 rounded-full border border-fuchsia-400/35">TMDB CANLI</span>`}
            </div>
          </div>
          <div class="p-4 flex items-center justify-between gap-3">
            <div class="min-w-0">
              <h3 class="font-display text-2xl text-white tracking-wider leading-tight truncate group-hover:text-fuchsia-200 transition-colors">${escapeHtml(col.name)}</h3>
              <p class="font-mono text-[10px] text-zinc-400 mt-0.5">Kronolojik sıra & izleme takibi →</p>
            </div>
            <span class="w-8 h-8 rounded-full bg-white/[0.06] group-hover:bg-purple-600 border border-white/15 flex items-center justify-center text-xs text-white shrink-0 transition-colors">→</span>
          </div>
        </article>`;
    }).join('');
    return;
  }

  /* --- TAB 2: LIVE TMDB CULT & AUTEUR DIRECTORS --- */
  if (_sagaFilter === 'tmdb_directors') {
    const localHits = CURATED_TMDB_DIRECTORS.filter(d => !q || d.name.toLowerCase().includes(q) || d.tag.toLowerCase().includes(q));
    let combined = localHits.map(d => ({ ...d, isCurated: true }));
    if (q && _tmdbLiveSearchResults && _tmdbLiveSearchQuery.toLowerCase() === q) {
      const seen = new Set(combined.map(d => String(d.id)));
      _tmdbLiveSearchResults.forEach(p => {
        if (!seen.has(String(p.id))) {
          seen.add(String(p.id));
          combined.push({
            id: p.id,
            name: p.name,
            tag: p.known_for_department === 'Directing' ? 'YÖNETMEN · TMDB' : (p.known_for_department || 'SİNEMACI'),
            accent: '#c084fc',
            profile: p.profile_path || ''
          });
        }
      });
    }
    if (!combined.length) {
      grid.innerHTML = `<p class="font-mono text-xs text-zinc-400 col-span-full text-center py-12">${q.length >= 2 ? `"${escapeHtml(q)}" için TMDB yönetmenleri aranıyor veya sonuç yok...` : 'Yönetmen bulunamadı.'}</p>`;
      return;
    }
    grid.innerHTML = combined.map(dir => {
      const pUrl = dir.profile ? `${IMG_BASE}w185${dir.profile}` : '';
      const accent = dir.accent || '#c084fc';
      return `
        <article onclick="openTmdbDirectorDetail(${dir.id}, '${escapeAttr(dir.name)}')" class="kf-boutique-card !p-4 cursor-pointer group flex-row items-center gap-4">
          <div class="w-16 h-20 rounded-xl overflow-hidden bg-zinc-900 border border-white/15 shrink-0 shadow-lg">
            ${pUrl ? `<img src="${escapeAttr(pUrl)}" alt="${escapeAttr(dir.name)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />` : `<div class="w-full h-full flex items-center justify-center text-2xl">🎥</div>`}
          </div>
          <div class="min-w-0 flex-1">
            <span class="font-mono text-[9px] font-bold tracking-[0.2em] uppercase" style="color:${accent};">${escapeHtml(dir.tag)}</span>
            <h3 class="font-editorial italic text-2xl text-white leading-tight truncate group-hover:text-fuchsia-200 transition-colors mt-0.5">${escapeHtml(dir.name)}</h3>
            <p class="font-mono text-[10px] text-zinc-400 mt-1">Tüm filmografiyi TMDB’den aç →</p>
          </div>
        </article>`;
    }).join('');
    return;
  }

  /* --- TAB 3: CURATED ANIME WATCH-ORDERS & CUSTOM MARATHONS --- */
  const sagas = _getAllSagas().filter(s =>
    !q || s.title.toLowerCase().includes(q) || (s.subtitle || '').toLowerCase().includes(q) || (s.items || []).some(it => (it.title || '').toLowerCase().includes(q))
  );
  if (!sagas.length) {
    grid.innerHTML = `<p class="font-mono text-xs text-zinc-500 col-span-full text-center py-10">Bu aramayla eşleşen özel maraton bulunamadı.</p>`;
    return;
  }

  grid.innerHTML = sagas.map(saga => {
    const prog = _getSagaProgress(saga);
    const accent = saga.accent || '#9333ea';
    const posters = (saga.items || []).slice(0, 4).map(it => it.poster).filter(Boolean);
    const bgUrl = saga.backdrop ? `${IMG_BASE}w780${saga.backdrop}` : (posters[0] ? `${IMG_BASE}w500${posters[0]}` : '');

    return `
      <article onclick="openSagaDetailModal('${escapeAttr(saga.id)}')" class="kf-boutique-card !p-0 overflow-hidden cursor-pointer group">
        <div class="h-36 relative overflow-hidden bg-black shrink-0">
          ${bgUrl ? `<img src="${escapeAttr(bgUrl)}" alt="" class="w-full h-full object-cover opacity-50 group-hover:scale-105 transition-transform duration-500" loading="lazy" />` : ''}
          <div class="absolute inset-0 bg-gradient-to-t from-[#0b0813] via-[#0b0813]/45 to-transparent"></div>
          <div class="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <span class="px-2.5 py-0.5 rounded-full font-mono text-[9px] font-bold tracking-widest uppercase border" style="background:${accent}30;border-color:${accent}85;color:#fff;">${escapeHtml(saga.badge || (saga.category === 'marathon' ? 'MARATON' : 'İZLEME SIRASI'))}</span>
            <span class="font-mono text-[10px] text-amber-300 bg-black/70 px-2 py-0.5 rounded-full border border-amber-500/35">🏆 +${formatKarma(SAGA_MARATHON_REWARD)} ⚡</span>
          </div>
          <div class="absolute bottom-2.5 left-3 flex -space-x-2">
            ${posters.map(p => `<img src="${IMG_BASE}w185${escapeAttr(p)}" alt="" class="w-9 h-13 rounded object-cover border border-white/35 shadow-lg" loading="lazy" />`).join('')}
          </div>
        </div>
        <div class="p-4 flex-1 flex flex-col justify-between">
          <div>
            <h3 class="font-display text-2xl text-white tracking-wider leading-tight group-hover:text-fuchsia-200 transition-colors">${escapeHtml(saga.title)}</h3>
            <p class="text-xs text-zinc-400 mt-1 leading-relaxed line-clamp-2">${escapeHtml(saga.subtitle || '')}</p>
          </div>
          <div class="mt-4 pt-3 border-t border-white/10">
            <div class="flex items-center justify-between font-mono text-[10px] mb-1.5">
              <span class="${prog.isComplete ? 'text-emerald-400 font-bold' : 'text-zinc-300'}">${prog.watchedCount} / ${prog.total} İZLENDİ</span>
              <span class="font-bold" style="color:${accent};">%${prog.pct}</span>
            </div>
            <div class="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
              <div class="h-full rounded-full transition-all duration-500" style="width:${prog.pct}%;background:${accent};"></div>
            </div>
          </div>
        </div>
      </article>`;
  }).join('');
}

function _ensureSagaDetailModalShell() {
  if (!document.getElementById('saga-detail-modal')) {
    const el = document.createElement('div');
    el.id = 'saga-detail-modal';
    el.className = 'kf-modal-backdrop z-[5500] hidden';
    el.onclick = (e) => { if (e.target === el) closeBackdropModal('saga-detail-modal'); };
    el.innerHTML = `
      <div class="kf-modal-panel w-full max-w-4xl mx-4 p-0 max-h-[90vh] flex flex-col overflow-hidden border-white/15" id="saga-detail-panel"></div>`;
    document.body.appendChild(el);
  }
  return document.getElementById('saga-detail-panel');
}

window.openTmdbCollectionDetail = async function(collectionId) {
  if (!collectionId || typeof tmdb !== 'function') return;
  const panel = _ensureSagaDetailModalShell();
  panel.innerHTML = `<div class="p-12 text-center font-mono text-xs text-zinc-400">TMDB seri koleksiyonu yükleniyor...</div>`;
  openBackdropModal('saga-detail-modal');

  const key = String(collectionId);
  let data = _tmdbColDetailCache[key];
  if (!data) {
    try {
      const ss = sessionStorage.getItem(`kdf_tmdb_col_${key}`);
      if (ss) {
        const p = JSON.parse(ss);
        if (p && (Date.now() - (p._ts || 0)) < 86400000) data = p;
      }
    } catch (e) {}
  }
  if (!data) {
    try {
      const fetched = await tmdb(`/collection/${collectionId}`);
      if (fetched && fetched.id) {
        data = { ...fetched, _ts: Date.now() };
        _tmdbColDetailCache[key] = data;
        try { sessionStorage.setItem(`kdf_tmdb_col_${key}`, JSON.stringify(data)); } catch (e) {}
      }
    } catch (e) {}
  }

  if (!data || !data.parts) {
    panel.innerHTML = `<div class="p-10 text-center space-y-3"><button onclick="closeBackdropModal('saga-detail-modal')" class="kf-icon-btn absolute top-4 right-4 !w-9 !h-9">✕</button><p class="font-mono text-xs text-red-400">TMDB koleksiyon verisi alınamadı.</p></div>`;
    return;
  }
  _activeTmdbColDetail = data;
  _renderTmdbCollectionDetailBody('');
};

window._renderTmdbCollectionDetailBody = function(filterQ = '') {
  const data = _activeTmdbColDetail;
  const panel = document.getElementById('saga-detail-panel');
  if (!data || !panel) return;
  const q = String(filterQ || '').trim().toLowerCase();

  const parts = [...(data.parts || [])]
    .sort((a, b) => String(a.release_date || '9999').localeCompare(String(b.release_date || '9999')))
    .map(p => ({
      id: p.id,
      type: 'movie',
      title: p.title || p.original_title || 'İsimsiz',
      year: (p.release_date || '').slice(0, 4),
      poster: p.poster_path || '',
      rating: p.vote_average ? p.vote_average.toFixed(1) : '',
      overview: p.overview || '',
      watched: _isItemWatchedByMe(p.id)
    }));

  const watchedCount = parts.filter(p => p.watched).length;
  const total = parts.length;
  const pct = total ? Math.round((watchedCount / total) * 100) : 0;
  const nextUnwatched = parts.find(p => !p.watched) || null;
  const sagaClaimId = `tmdb_col_${data.id}`;
  const claimed = !!(_liveUserData && _liveUserData.marathonClaims && _liveUserData.marathonClaims[sagaClaimId]);
  const bgUrl = data.backdrop_path ? `${IMG_BASE}w1280${data.backdrop_path}` : (parts[0]?.poster ? `${IMG_BASE}w780${parts[0].poster}` : '');

  let ctaHtml = '';
  if (total >= 3 && watchedCount >= total && !claimed) {
    ctaHtml = `<button type="button" onclick="claimTmdbCollectionReward('${escapeAttr(sagaClaimId)}', '${escapeAttr(data.name)}')" class="kf-btn px-5 py-2.5 text-sm bg-emerald-500 hover:bg-emerald-400 text-black font-bold animate-pulse">🏆 +${formatKarma(SAGA_MARATHON_REWARD)} ⚡ SERİ ÖDÜLÜNÜ AL</button>`;
  } else if (total >= 3 && watchedCount >= total && claimed) {
    ctaHtml = `<span class="inline-flex items-center px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/50 font-mono text-xs font-bold text-emerald-300">✓ SERİ TAMAMLANDI</span>`;
  } else if (nextUnwatched) {
    ctaHtml = `<button type="button" onclick="openSagaEntryMovie(${nextUnwatched.id}, 'movie')" class="kf-btn kf-btn-primary px-5 py-2.5 text-sm">▶ SIRADAKİNİ AÇ: ${escapeHtml(nextUnwatched.title).slice(0, 28)}</button>`;
  }

  const visibleParts = q ? parts.filter(p => p.title.toLowerCase().includes(q) || p.year.includes(q)) : parts;

  panel.innerHTML = `
    <div class="relative p-6 sm:p-7 border-b border-white/10 shrink-0 overflow-hidden bg-black">
      ${bgUrl ? `<img src="${escapeAttr(bgUrl)}" alt="" class="absolute inset-0 w-full h-full object-cover opacity-35" />` : ''}
      <div class="absolute inset-0 bg-gradient-to-t from-[#0b0813] via-[#0b0813]/75 to-black/45"></div>
      <button onclick="closeBackdropModal('saga-detail-modal')" class="kf-icon-btn absolute top-4 right-4 !w-9 !h-9 z-20">✕</button>
      <div class="relative z-10 pr-10">
        <span class="font-mono text-[10px] tracking-[0.3em] text-amber-300 uppercase">TMDB RESMİ FİLM SERİSİ · ${total} FİLM</span>
        <h2 class="font-editorial italic text-4xl sm:text-5xl text-white leading-none mt-1">${escapeHtml(data.name)}</h2>
        ${data.overview ? `<p class="text-xs sm:text-sm text-zinc-300 mt-2 max-w-2xl line-clamp-2">${escapeHtml(data.overview)}</p>` : ''}
        <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div class="flex-1 min-w-[200px] max-w-md">
            <div class="flex items-center justify-between font-mono text-[11px] mb-1">
              <span class="text-zinc-200 font-bold">${watchedCount} / ${total} İZLENDİ</span>
              <span class="font-bold text-amber-300">%${pct}</span>
            </div>
            <div class="h-2 w-full bg-white/10 rounded-full overflow-hidden">
              <div class="h-full rounded-full bg-gradient-to-r from-amber-400 to-fuchsia-500 transition-all duration-500" style="width:${pct}%;"></div>
            </div>
          </div>
          <div class="shrink-0">${ctaHtml}</div>
        </div>
      </div>
    </div>

    ${total > 5 ? `<div class="px-5 pt-4 pb-1 bg-[#0b0813] shrink-0"><input type="text" value="${escapeAttr(filterQ)}" oninput="_renderTmdbCollectionDetailBody(this.value)" placeholder="Seri içinde film ara..." class="kf-input !py-2 !text-xs !rounded-xl !bg-black/50" /></div>` : ''}

    <div class="flex-1 min-h-0 overflow-y-auto scrollbar-thin p-5 sm:p-6 space-y-2.5 bg-[#0b0813]">
      ${visibleParts.map((it, idx) => {
        const isNext = nextUnwatched && nextUnwatched.id === it.id;
        const stepNo = String(idx + 1).padStart(2, '0');
        const posterUrl = it.poster ? `${IMG_BASE}w185${it.poster}` : '';
        return `
          <div onclick="openSagaEntryMovie(${it.id}, 'movie')" class="flex items-center gap-3.5 p-3 rounded-xl border transition-all cursor-pointer group ${it.watched ? 'bg-emerald-950/15 border-emerald-500/35 hover:border-emerald-400/70' : isNext ? 'bg-purple-950/25 border-fuchsia-400/60' : 'bg-white/[0.025] border-white/10 hover:border-white/30'}">
            <div class="w-9 text-center shrink-0">
              <span class="font-display text-3xl leading-none ${it.watched ? 'text-emerald-400' : isNext ? 'text-fuchsia-300' : 'text-zinc-500'}">${stepNo}</span>
            </div>
            ${posterUrl ? `<img src="${escapeAttr(posterUrl)}" alt="" class="w-12 h-18 rounded-md object-cover border border-white/15 shrink-0 shadow-md" loading="lazy" />` : `<div class="w-12 h-18 rounded-md bg-zinc-900 border border-white/10 shrink-0"></div>`}
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-1.5 mb-0.5">
                ${it.year ? `<span class="font-mono text-[10px] text-zinc-400">${escapeHtml(it.year)}</span>` : ''}
                ${it.rating ? `<span class="font-mono text-[10px] text-amber-300 font-bold">★ ${it.rating}</span>` : ''}
                ${it.watched ? `<span class="font-mono text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/45 text-emerald-300">✓ İZLENDİ</span>` : ''}
                ${isNext ? `<span class="font-mono text-[9px] font-bold px-2 py-0.5 rounded bg-fuchsia-600/30 border border-fuchsia-400/60 text-fuchsia-200">▶ SIRADAKİ</span>` : ''}
              </div>
              <h4 class="font-display text-xl sm:text-2xl text-white tracking-wider leading-tight group-hover:text-fuchsia-200 transition-colors truncate">${escapeHtml(it.title)}</h4>
              ${it.overview ? `<p class="text-[11px] text-zinc-400 mt-0.5 line-clamp-1">${escapeHtml(it.overview)}</p>` : ''}
            </div>
            <span class="font-mono text-[11px] text-zinc-400 group-hover:text-white px-2.5 py-1.5 rounded border border-white/10 group-hover:border-white/35 shrink-0 hidden sm:inline">AÇ →</span>
          </div>`;
      }).join('')}
    </div>`;
};

window.claimTmdbCollectionReward = async function(claimId, title) {
  const me = getCurrentUser();
  if (!me || !claimId) return;
  const mySafe = toSafeNick(me);
  const ref = database.ref(`kullanicilar/${mySafe}/marathonClaims/${claimId}`);
  const snap = await ref.once('value');
  if (snap.exists()) { showToast('Bu seri ödülünü zaten aldın!'); return; }
  await ref.set({ title: title || claimId, claimedAt: Date.now(), reward: SAGA_MARATHON_REWARD });
  const uSnap = await database.ref(`kullanicilar/${mySafe}`).once('value');
  const u = uSnap.val() || {};
  if (!u.infiniteKarma) {
    await database.ref(`kullanicilar/${mySafe}/karma`).set((Number(u.karma) || 0) + SAGA_MARATHON_REWARD);
    if (typeof logKarmaEvent === 'function') logKarmaEvent('kasa', SAGA_MARATHON_REWARD, `Seri Tamamlandı: ${title}`);
  }
  if (typeof playSfx === 'function') playSfx('chest_open', 0.9);
  if (typeof spawnConfettiBurst === 'function') spawnConfettiBurst(window.innerWidth / 2, window.innerHeight * 0.35, ['#f59e0b', '#a855f7', '#10b981', '#ffffff'], 90);
  showToast(`🏆 SERİ TAMAMLANDI! +${SAGA_MARATHON_REWARD.toLocaleString('tr-TR')} KARMA!`, true);
  _renderTmdbCollectionDetailBody('');
};

window.openTmdbDirectorDetail = async function(personId, fallbackName = '') {
  if (!personId || typeof tmdb !== 'function') return;
  const panel = _ensureSagaDetailModalShell();
  panel.innerHTML = `<div class="p-12 text-center font-mono text-xs text-zinc-400">${escapeHtml(fallbackName || 'Yönetmen')} filmografisi TMDB'den çekiliyor...</div>`;
  openBackdropModal('saga-detail-modal');

  const key = String(personId);
  let data = _tmdbDirDetailCache[key];
  if (!data) {
    try {
      const ss = sessionStorage.getItem(`kdf_tmdb_dir_${key}`);
      if (ss) {
        const p = JSON.parse(ss);
        if (p && (Date.now() - (p._ts || 0)) < 86400000) data = p;
      }
    } catch (e) {}
  }
  if (!data) {
    try {
      const [person, credits] = await Promise.all([
        tmdb(`/person/${personId}`),
        tmdb(`/person/${personId}/movie_credits`)
      ]);
      const seen = new Set();
      const directed = ((credits && credits.crew) || [])
        .filter(c => c && c.job === 'Director' && c.id && c.poster_path && !seen.has(c.id) && (seen.add(c.id), true))
        .map(c => ({
          id: c.id,
          title: c.title || c.original_title || '',
          year: (c.release_date || '').slice(0, 4),
          release_date: c.release_date || '',
          poster: c.poster_path || '',
          vote_average: Number(c.vote_average) || 0,
          vote_count: Number(c.vote_count) || 0,
          overview: c.overview || ''
        }));
      data = {
        id: personId,
        name: (person && person.name) || fallbackName || 'Yönetmen',
        profile: (person && person.profile_path) || '',
        birthplace: (person && person.place_of_birth) || '',
        birthday: (person && person.birthday) ? person.birthday.slice(0, 4) : '',
        biography: (person && person.biography) || '',
        films: directed,
        _ts: Date.now()
      };
      _tmdbDirDetailCache[key] = data;
      try { sessionStorage.setItem(`kdf_tmdb_dir_${key}`, JSON.stringify(data)); } catch (e) {}
    } catch (e) {}
  }

  if (!data) {
    panel.innerHTML = `<div class="p-10 text-center space-y-3"><button onclick="closeBackdropModal('saga-detail-modal')" class="kf-icon-btn absolute top-4 right-4 !w-9 !h-9">✕</button><p class="font-mono text-xs text-red-400">Yönetmen bilgisi alınamadı.</p></div>`;
    return;
  }
  _activeDirectorDetail = data;
  _activeDirectorSort = 'rating';
  _renderTmdbDirectorDetailBody('');
};

window.setTmdbDirectorSort = function(mode) {
  _activeDirectorSort = mode === 'chrono' ? 'chrono' : 'rating';
  const inp = document.getElementById('dir-detail-search');
  _renderTmdbDirectorDetailBody(inp ? inp.value : '');
};

window._renderTmdbDirectorDetailBody = function(filterQ = '') {
  const data = _activeDirectorDetail;
  const panel = document.getElementById('saga-detail-panel');
  if (!data || !panel) return;
  const q = String(filterQ || '').trim().toLowerCase();

  const films = (data.films || []).map(f => ({ ...f, watched: _isItemWatchedByMe(f.id) }));
  if (_activeDirectorSort === 'chrono') {
    films.sort((a, b) => String(a.release_date || '9999').localeCompare(String(b.release_date || '9999')));
  } else {
    films.sort((a, b) => ((b.vote_count >= 50 ? b.vote_average : b.vote_average * 0.65) - (a.vote_count >= 50 ? a.vote_average : a.vote_average * 0.65)) || (b.vote_count - a.vote_count));
  }

  const watchedCount = films.filter(f => f.watched).length;
  const total = films.length;
  const pct = total ? Math.round((watchedCount / total) * 100) : 0;
  const visible = q ? films.filter(f => f.title.toLowerCase().includes(q) || f.year.includes(q)) : films;
  const portrait = data.profile ? `${IMG_BASE}w185${data.profile}` : '';

  panel.innerHTML = `
    <div class="relative p-6 sm:p-7 border-b border-white/10 shrink-0 bg-gradient-to-br from-purple-950/35 via-[#0e0a1a] to-[#08060e]">
      <button onclick="closeBackdropModal('saga-detail-modal')" class="kf-icon-btn absolute top-4 right-4 !w-9 !h-9 z-20">✕</button>
      <div class="flex flex-col sm:flex-row items-start sm:items-center gap-5 pr-10">
        ${portrait ? `<img src="${escapeAttr(portrait)}" alt="${escapeAttr(data.name)}" class="w-20 h-26 rounded-2xl object-cover border-2 border-purple-400/45 shadow-2xl shrink-0" />` : `<div class="w-20 h-26 rounded-2xl bg-zinc-900 border border-white/15 flex items-center justify-center text-3xl shrink-0">🎥</div>`}
        <div class="min-w-0 flex-1">
          <span class="font-mono text-[10px] tracking-[0.32em] text-fuchsia-300 uppercase">TMDB CANLI YÖNETMEN FİLMOGRAFİSİ · ${total} FİLM</span>
          <h2 class="font-editorial italic text-4xl sm:text-5xl text-white leading-none mt-1">${escapeHtml(data.name)}</h2>
          ${(data.birthday || data.birthplace) ? `<p class="font-mono text-[10px] text-zinc-400 mt-1.5">${data.birthday ? data.birthday : ''}${data.birthplace ? ' · ' + escapeHtml(data.birthplace) : ''}</p>` : ''}
          <div class="mt-3 max-w-md">
            <div class="flex items-center justify-between font-mono text-[10px] mb-1">
              <span class="text-zinc-200 font-bold">${watchedCount} / ${total} FİLM İZLENDİ</span>
              <span class="text-fuchsia-300 font-bold">%${pct}</span>
            </div>
            <div class="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
              <div class="h-full rounded-full bg-gradient-to-r from-purple-500 to-rose-500" style="width:${pct}%;"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="px-5 py-3 bg-[#090711] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0">
      <div class="relative flex-1 min-w-[180px]">
        <input type="text" id="dir-detail-search" value="${escapeAttr(filterQ)}" oninput="_renderTmdbDirectorDetailBody(this.value)" placeholder="Filmografide ara... (Film adı veya yıl)" class="kf-input !py-1.5 !pl-8 !text-xs !rounded-xl !bg-black/50" />
        <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500 text-xs pointer-events-none">🔍</span>
      </div>
      <div class="flex gap-1 bg-black/55 p-1 rounded-xl border border-white/10 shrink-0">
        <button type="button" onclick="setTmdbDirectorSort('rating')" class="px-2.5 py-1 rounded-lg font-mono text-[10px] cursor-pointer ${_activeDirectorSort === 'rating' ? 'bg-purple-600 text-white font-bold' : 'text-zinc-400 hover:text-white'}">★ EN İYİLER</button>
        <button type="button" onclick="setTmdbDirectorSort('chrono')" class="px-2.5 py-1 rounded-lg font-mono text-[10px] cursor-pointer ${_activeDirectorSort === 'chrono' ? 'bg-purple-600 text-white font-bold' : 'text-zinc-400 hover:text-white'}">📅 KRONOLOJİK</button>
      </div>
    </div>

    <div class="flex-1 min-h-0 overflow-y-auto scrollbar-thin p-5 bg-[#0b0813] grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
      ${visible.length ? visible.map(f => `
        <article onclick="openSagaEntryMovie(${f.id}, 'movie')" class="rounded-xl overflow-hidden border transition-all cursor-pointer group flex flex-col ${f.watched ? 'border-emerald-500/45 bg-emerald-950/15' : 'border-white/10 bg-white/[0.025] hover:border-purple-400/55'}">
          <div class="aspect-[2/3] relative bg-black overflow-hidden">
            <img src="${IMG_BASE}w342${escapeAttr(f.poster)}" alt="${escapeAttr(f.title)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            ${f.watched ? `<span class="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-emerald-500 text-black font-mono text-[9px] font-black">✓ İZLENDİ</span>` : ''}
            ${f.vote_average ? `<span class="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 border border-amber-400/40 font-mono text-[9px] font-bold text-amber-300">★ ${f.vote_average.toFixed(1)}</span>` : ''}
          </div>
          <div class="p-2.5">
            <p class="text-xs font-semibold text-white truncate group-hover:text-fuchsia-200">${escapeHtml(f.title)}</p>
            <p class="font-mono text-[9px] text-zinc-500 mt-0.5">${f.year || '—'}</p>
          </div>
        </article>`).join('') : `<p class="col-span-full text-center font-mono text-xs text-zinc-500 py-10">Bu aramayla eşleşen film yok.</p>`}
    </div>`;
};

window.openSagaDetailModal = function(sagaId) {
  const saga = _getAllSagas().find(s => s.id === sagaId);
  if (!saga) return;
  _sagaActiveDetailId = sagaId;

  const panel = _ensureSagaDetailModalShell();
  const prog = _getSagaProgress(saga);
  const accent = saga.accent || '#9333ea';
  const isAdm = isAdminUser(getCurrentUser());
  const bgUrl = saga.backdrop ? `${IMG_BASE}w1280${saga.backdrop}` : (saga.items[0]?.poster ? `${IMG_BASE}w780${saga.items[0].poster}` : '');

  let primaryCtaHtml = '';
  if (prog.isComplete && !prog.rewardClaimed) {
    primaryCtaHtml = `<button type="button" onclick="claimSagaMarathonReward('${escapeAttr(saga.id)}')" class="kf-btn px-5 py-2.5 text-base bg-emerald-500 hover:bg-emerald-400 text-black font-bold animate-pulse">🏆 +${formatKarma(SAGA_MARATHON_REWARD)} ⚡ MARATON ÖDÜLÜNÜ AL</button>`;
  } else if (prog.isComplete && prog.rewardClaimed) {
    primaryCtaHtml = `<span class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500/20 border border-emerald-400/50 font-mono text-xs font-bold text-emerald-300">✓ MARATON TAMAMLANDI · ÖDÜL ALINDI</span>`;
  } else if (prog.nextUnwatched) {
    primaryCtaHtml = `<button type="button" onclick="openSagaEntryMovie(${prog.nextUnwatched.id}, '${escapeAttr(prog.nextUnwatched.type || 'movie')}')" class="kf-btn kf-btn-primary px-5 py-2.5 text-base">▶ SIRADAKİNİ AÇ: ${escapeHtml(prog.nextUnwatched.title).slice(0, 32)}</button>`;
  }

  panel.innerHTML = `
    <div class="relative p-6 sm:p-7 border-b border-white/10 shrink-0 overflow-hidden bg-black">
      ${bgUrl ? `<img src="${escapeAttr(bgUrl)}" alt="" class="absolute inset-0 w-full h-full object-cover opacity-35" />` : ''}
      <div class="absolute inset-0 bg-gradient-to-t from-[#0b0813] via-[#0b0813]/75 to-black/45"></div>
      <button onclick="closeBackdropModal('saga-detail-modal')" class="kf-icon-btn absolute top-4 right-4 !w-9 !h-9 z-20">✕</button>

      <div class="relative z-10 pr-10">
        <div class="flex flex-wrap items-center gap-2 mb-2">
          <span class="px-2.5 py-0.5 rounded font-mono text-[10px] font-bold tracking-widest uppercase border" style="background:${accent}30;border-color:${accent}85;color:#fff;">${escapeHtml(saga.badge || (saga.category === 'marathon' ? 'MARATON' : 'İZLEME SIRASI'))}</span>
          <span class="font-mono text-[10px] text-zinc-300">${prog.total} YAPIM · SIRALI İZLEME REHBERİ</span>
          ${saga.isCustom && isAdm ? `<button type="button" onclick="adminDeleteCustomSaga('${escapeAttr(saga.id)}')" class="font-mono text-[10px] text-red-400 hover:text-white border border-red-500/40 px-2 py-0.5 rounded ml-auto cursor-pointer">🗑️ SİL</button>` : ''}
        </div>
        <h2 class="font-display text-3xl sm:text-5xl text-white tracking-wider leading-none">${escapeHtml(saga.title)}</h2>
        ${saga.subtitle ? `<p class="text-xs sm:text-sm text-zinc-300 mt-2 max-w-2xl leading-relaxed">${escapeHtml(saga.subtitle)}</p>` : ''}

        <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div class="flex-1 min-w-[200px] max-w-md">
            <div class="flex items-center justify-between font-mono text-[11px] mb-1">
              <span class="text-zinc-200 font-bold">${prog.watchedCount} / ${prog.total} TAMAMLANDI</span>
              <span class="font-bold" style="color:${accent};">%${prog.pct}</span>
            </div>
            <div class="h-2 w-full bg-white/10 rounded-full overflow-hidden">
              <div class="h-full rounded-full transition-all duration-500" style="width:${prog.pct}%;background:${accent};"></div>
            </div>
          </div>
          <div class="shrink-0">${primaryCtaHtml}</div>
        </div>
      </div>
    </div>

    <div class="flex-1 min-h-0 overflow-y-auto scrollbar-thin p-5 sm:p-6 space-y-2.5 bg-[#0b0813]">
      ${prog.items.map((it, idx) => {
        const isNext = prog.nextUnwatched && String(prog.nextUnwatched.id) === String(it.id);
        const stepNo = String(idx + 1).padStart(2, '0');
        const posterUrl = it.poster ? `${IMG_BASE}w185${it.poster}` : '';
        return `
          <div onclick="openSagaEntryMovie(${it.id}, '${escapeAttr(it.type || 'movie')}')" class="flex items-center gap-3.5 p-3 rounded-xl border transition-all cursor-pointer group ${it.watched ? 'bg-emerald-950/15 border-emerald-500/35 hover:border-emerald-400/70' : isNext ? 'bg-purple-950/25 border-fuchsia-400/60 shadow-[0_0_24px_rgba(217,70,239,0.16)]' : 'bg-white/[0.025] border-white/10 hover:border-white/30'}">
            <div class="w-9 text-center shrink-0">
              <span class="font-display text-3xl leading-none ${it.watched ? 'text-emerald-400' : isNext ? 'text-fuchsia-300' : 'text-zinc-500'}">${stepNo}</span>
            </div>
            ${posterUrl ? `<img src="${escapeAttr(posterUrl)}" alt="" class="w-12 h-18 rounded-md object-cover border border-white/15 shrink-0 shadow-md" loading="lazy" />` : `<div class="w-12 h-18 rounded-md bg-zinc-900 border border-white/10 shrink-0"></div>`}
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-1.5 mb-0.5">
                <span class="font-mono text-[9px] px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-zinc-300 uppercase">${it.type === 'tv' ? 'DİZİ / ANİME' : 'FİLM'}</span>
                ${it.year ? `<span class="font-mono text-[10px] text-zinc-500">${escapeHtml(it.year)}</span>` : ''}
                ${it.watched ? `<span class="font-mono text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/45 text-emerald-300">✓ İZLENDİ</span>` : ''}
                ${isNext ? `<span class="font-mono text-[9px] font-bold px-2 py-0.5 rounded bg-fuchsia-600/30 border border-fuchsia-400/60 text-fuchsia-200 animate-pulse">▶ SIRADAKİ ADIM</span>` : ''}
              </div>
              <h4 class="font-display text-xl sm:text-2xl text-white tracking-wider leading-tight group-hover:text-fuchsia-200 transition-colors truncate">${escapeHtml(it.title)}</h4>
              ${it.note ? `<p class="font-mono text-[10px] text-zinc-400 mt-0.5 line-clamp-1">${escapeHtml(it.note)}</p>` : ''}
            </div>
            <span class="font-mono text-[11px] text-zinc-400 group-hover:text-white px-2.5 py-1.5 rounded border border-white/10 group-hover:border-white/35 shrink-0 hidden sm:inline">AÇ →</span>
          </div>`;
      }).join('')}
    </div>`;

  openBackdropModal('saga-detail-modal');
};

window.openSagaEntryMovie = function(id, type = 'movie') {
  closeBackdropModal('saga-detail-modal');
  closeBackdropModal('saga-collections-modal');
  if (typeof _featOpenMovie === 'function') {
    _featOpenMovie(id, type);
  } else if (typeof openModal === 'function' && typeof tmdb === 'function') {
    tmdb(`/${type}/${id}`).then(item => { if (item && item.id) openModal(item, type); }).catch(() => {});
  }
};

window.claimSagaMarathonReward = async function(sagaId) {
  const me = getCurrentUser();
  if (!me) return;
  const saga = _getAllSagas().find(s => s.id === sagaId);
  if (!saga) return;
  const prog = _getSagaProgress(saga);
  if (!prog.isComplete) {
    showToast('Bu koleksiyondaki tüm yapımları izlemen gerekiyor.');
    return;
  }
  const mySafe = toSafeNick(me);
  const claimRef = database.ref(`kullanicilar/${mySafe}/marathonClaims/${sagaId}`);
  const cSnap = await claimRef.once('value');
  if (cSnap.exists()) {
    showToast('Bu maraton ödülünü zaten aldın!');
    return;
  }

  await claimRef.set({ title: saga.title, claimedAt: Date.now(), reward: SAGA_MARATHON_REWARD });

  const uSnap = await database.ref(`kullanicilar/${mySafe}`).once('value');
  const u = uSnap.val() || {};
  if (!u.infiniteKarma) {
    const mult = typeof getKarmaMultiplier === 'function' ? getKarmaMultiplier(u, me, false) : 1;
    const gain = Math.round(SAGA_MARATHON_REWARD * mult);
    await database.ref(`kullanicilar/${mySafe}/karma`).set((Number(u.karma) || 0) + gain);
    if (typeof logKarmaEvent === 'function') logKarmaEvent('görev', gain, `Seri Maratonu Tamamlandı: ${saga.title}`);
  }

  if (typeof fireConfettiBurst === 'function') fireConfettiBurst(['#10b981', '#facc15', '#c084fc', '#ffffff']);
  showCinematicAlert({
    kind: 'marathon',
    tag: 'SERİ MARATONU TAMAMLANDI',
    title: saga.title,
    body: `+${formatKarma(SAGA_MARATHON_REWARD)} ⚡ Karma hesabına aktarıldı! Sıradaki evrene geçmeye hazırsın.`
  });
  setTimeout(() => {
    renderHomeSagasShelf();
    openSagaDetailModal(sagaId);
  }, 350);
};

window.adminDeleteCustomSaga = function(sagaId) {
  if (!isAdminUser(getCurrentUser())) return;
  if (!confirm('Bu özel seri koleksiyonunu kalıcı olarak silmek istediğine emin misin?')) return;
  database.ref(`seri_koleksiyonlari/${sagaId}`).remove().then(() => {
    closeBackdropModal('saga-detail-modal');
    showToast('Özel seri koleksiyonu silindi.');
  });
};

/* ==========================================================================
   ADMIN ÖZEL SERİ KOLEKSİYONU OLUŞTURUCU (FİLM + ANİME + DİZİ + SIRA NOTU)
   ========================================================================== */

window.openAdminCreateSagaModal = function() {
  if (!isAdminUser(getCurrentUser())) return;
  if (!document.getElementById('admin-saga-builder-modal')) {
    const el = document.createElement('div');
    el.id = 'admin-saga-builder-modal';
    el.className = 'kf-modal-backdrop z-[5600] hidden';
    el.onclick = (e) => { if (e.target === el) closeBackdropModal('admin-saga-builder-modal'); };
    el.innerHTML = `
      <div class="kf-modal-panel w-full max-w-2xl mx-4 p-6 max-h-[90vh] flex flex-col border-emerald-500/40">
        <button onclick="closeBackdropModal('admin-saga-builder-modal')" class="kf-icon-btn absolute top-4 right-4 !w-9 !h-9">✕</button>
        <div class="border-b border-white/10 pb-3.5 mb-4 pr-10 shrink-0">
          <p class="font-mono text-[10px] tracking-[0.32em] text-emerald-400 uppercase mb-1">ADMİN KÜRATÖR STÜDYOSU</p>
          <h2 class="font-editorial italic text-3xl text-white leading-none">Yeni Seri Koleksiyonu Kur</h2>
        </div>

        <div class="flex-1 min-h-0 overflow-y-auto scrollbar-thin pr-1 space-y-3">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input type="text" id="sb-title" placeholder="Koleksiyon Adı (Örn: Monogatari İzleme Sırası)" class="kf-input text-xs" />
            <div class="flex gap-2">
              <select id="sb-category" class="kf-input text-xs bg-[#121218] flex-1 cursor-pointer">
                <option value="franchise">Seri İzleme Sırası</option>
                <option value="marathon">Yönetmen / Tema Maratonu</option>
              </select>
              <input type="color" id="sb-accent" value="#d91b5c" class="h-10 w-12 rounded bg-transparent border border-white/15 cursor-pointer shrink-0" title="Vurgu Rengi" />
            </div>
          </div>
          <input type="text" id="sb-subtitle" placeholder="Kısa açıklama (Örn: Tüm sezon ve filmlerin kronolojik izleme rehberi)" class="kf-input text-xs" />

          <div class="p-3.5 rounded-xl bg-black/45 border border-white/10 space-y-2.5">
            <p class="font-mono text-[10px] text-purple-300 tracking-widest uppercase">1. TMDB’DEN FİLM / ANİME / DİZİ EKLE</p>
            <div class="flex gap-2">
              <input type="text" id="sb-search" placeholder="Film veya dizi adı yaz... (Örn: Fate, JoJo, Dune)" class="kf-input text-xs flex-1" onkeydown="if(event.key==='Enter') sagaBuilderSearch()" />
              <button type="button" onclick="sagaBuilderSearch()" class="kf-btn kf-btn-ghost px-4 text-xs">ARA</button>
            </div>
            <div id="sb-search-results" class="space-y-1.5 max-h-40 overflow-y-auto scrollbar-thin"></div>
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <p class="font-mono text-[10px] text-emerald-300 tracking-widest uppercase">2. İZLEME SIRASI (<span id="sb-items-count">0</span> YAPIM)</p>
              <span class="font-mono text-[9px] text-zinc-500">↑/↓ ile sırayı değiştir · her adıma not ekle</span>
            </div>
            <div id="sb-selected-list" class="space-y-2"></div>
          </div>
        </div>

        <div class="pt-4 mt-4 border-t border-white/10 shrink-0">
          <button type="button" onclick="saveAdminCustomSaga()" class="kf-btn kf-btn-primary w-full py-3 text-xl">KOLEKSİYONU KULÜBE YAYINLA</button>
        </div>
      </div>`;
    document.body.appendChild(el);
  }
  _sagaBuilderItems = [];
  document.getElementById('sb-title').value = '';
  document.getElementById('sb-subtitle').value = '';
  document.getElementById('sb-search').value = '';
  document.getElementById('sb-search-results').innerHTML = '';
  _renderSagaBuilderList();
  openBackdropModal('admin-saga-builder-modal');
};

window.sagaBuilderSearch = async function() {
  const q = (document.getElementById('sb-search')?.value || '').trim();
  const box = document.getElementById('sb-search-results');
  if (!q || !box) return;
  box.innerHTML = `<p class="font-mono text-[10px] text-zinc-500">Aranıyor...</p>`;
  try {
    const data = await tmdb('/search/multi', { query: q });
    const items = (data.results || []).filter(x => x.media_type === 'movie' || x.media_type === 'tv').slice(0, 8);
    if (!items.length) {
      box.innerHTML = `<p class="font-mono text-[10px] text-zinc-500">Sonuç bulunamadı.</p>`;
      return;
    }
    window._sbSearchCache = items;
    box.innerHTML = items.map((it, idx) => {
      const title = it.title || it.name || '';
      const yr = (it.release_date || it.first_air_date || '').slice(0, 4);
      const poster = it.poster_path ? `${IMG_BASE}w92${it.poster_path}` : '';
      return `
        <div class="flex items-center justify-between gap-2.5 p-2 rounded-lg bg-white/[0.04] border border-white/10">
          <div class="flex items-center gap-2.5 min-w-0">
            ${poster ? `<img src="${escapeAttr(poster)}" class="w-8 h-11 rounded object-cover shrink-0" />` : ''}
            <div class="min-w-0">
              <p class="text-xs text-white font-medium truncate">${escapeHtml(title)}</p>
              <p class="font-mono text-[9px] text-zinc-400">${it.media_type === 'tv' ? 'DİZİ / ANİME' : 'FİLM'}${yr ? ' · ' + yr : ''}</p>
            </div>
          </div>
          <button type="button" onclick="sagaBuilderAddItem(${idx})" class="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-[10px] font-bold shrink-0 cursor-pointer">+ EKLE</button>
        </div>`;
    }).join('');
  } catch (e) {
    box.innerHTML = `<p class="font-mono text-[10px] text-red-400">TMDB araması başarısız.</p>`;
  }
};

window.sagaBuilderAddItem = function(idx) {
  const it = (window._sbSearchCache || [])[idx];
  if (!it) return;
  if (_sagaBuilderItems.some(x => String(x.id) === String(it.id) && x.type === it.media_type)) {
    showToast('Bu yapım zaten listede.');
    return;
  }
  _sagaBuilderItems.push({
    id: it.id,
    type: it.media_type || 'movie',
    title: it.title || it.name || '',
    year: (it.release_date || it.first_air_date || '').slice(0, 4),
    poster: it.poster_path || '',
    backdrop: it.backdrop_path || '',
    note: ''
  });
  _renderSagaBuilderList();
};

window.sagaBuilderMove = function(idx, dir) {
  const ni = idx + dir;
  if (ni < 0 || ni >= _sagaBuilderItems.length) return;
  const tmp = _sagaBuilderItems[idx];
  _sagaBuilderItems[idx] = _sagaBuilderItems[ni];
  _sagaBuilderItems[ni] = tmp;
  _renderSagaBuilderList();
};

window.sagaBuilderRemove = function(idx) {
  _sagaBuilderItems.splice(idx, 1);
  _renderSagaBuilderList();
};

window.sagaBuilderSetNote = function(idx, val) {
  if (_sagaBuilderItems[idx]) _sagaBuilderItems[idx].note = val;
};

function _renderSagaBuilderList() {
  const cnt = document.getElementById('sb-items-count');
  const box = document.getElementById('sb-selected-list');
  if (cnt) cnt.textContent = String(_sagaBuilderItems.length);
  if (!box) return;
  if (!_sagaBuilderItems.length) {
    box.innerHTML = `<p class="font-mono text-[11px] text-zinc-500 py-4 text-center border border-dashed border-white/10 rounded-xl">Henüz yapım eklenmedi. Yukarıdan arayıp sırayla ekle.</p>`;
    return;
  }
  box.innerHTML = _sagaBuilderItems.map((it, idx) => `
    <div class="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center gap-2.5">
      <span class="font-display text-2xl text-purple-300 w-7 text-center shrink-0">${String(idx + 1).padStart(2, '0')}</span>
      ${it.poster ? `<img src="${IMG_BASE}w92${escapeAttr(it.poster)}" class="w-9 h-13 rounded object-cover shrink-0" />` : ''}
      <div class="min-w-0 flex-1 space-y-1">
        <p class="text-xs text-white font-semibold truncate">${escapeHtml(it.title)} <span class="font-mono text-[9px] text-zinc-500">${it.year ? '(' + escapeHtml(it.year) + ')' : ''}</span></p>
        <input type="text" value="${escapeAttr(it.note || '')}" oninput="sagaBuilderSetNote(${idx}, this.value)" placeholder="İzleme notu (Örn: Başlangıç · 1. Sezon · Final)" class="kf-input !py-1 !text-[11px]" />
      </div>
      <div class="flex flex-col gap-1 shrink-0">
        <button type="button" onclick="sagaBuilderMove(${idx}, -1)" class="px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/15 font-mono text-[10px] text-zinc-300 cursor-pointer">↑</button>
        <button type="button" onclick="sagaBuilderMove(${idx}, 1)" class="px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/15 font-mono text-[10px] text-zinc-300 cursor-pointer">↓</button>
      </div>
      <button type="button" onclick="sagaBuilderRemove(${idx})" class="text-zinc-500 hover:text-red-400 text-xs px-1 cursor-pointer">✕</button>
    </div>`).join('');
}

window.saveAdminCustomSaga = async function() {
  if (!isAdminUser(getCurrentUser())) return;
  const title = (document.getElementById('sb-title')?.value || '').trim();
  const subtitle = (document.getElementById('sb-subtitle')?.value || '').trim();
  const category = document.getElementById('sb-category')?.value || 'franchise';
  const accent = document.getElementById('sb-accent')?.value || '#d91b5c';
  if (!title) { showToast('Koleksiyon adı gir!'); return; }
  if (_sagaBuilderItems.length < 2) { showToast('En az 2 yapım eklemelisin.'); return; }

  const slug = 'custom_' + Date.now();
  const firstBackdrop = _sagaBuilderItems.find(x => x.backdrop)?.backdrop || '';
  const cleanItems = _sagaBuilderItems.map(x => ({
    id: x.id,
    type: x.type || 'movie',
    title: x.title,
    year: x.year || '',
    poster: x.poster || '',
    note: (x.note || '').trim()
  }));

  await database.ref(`seri_koleksiyonlari/${slug}`).set({
    title,
    subtitle,
    category,
    badge: category === 'marathon' ? 'ÖZEL MARATON' : 'İZLEME SIRASI',
    accent,
    backdrop: firstBackdrop,
    createdBy: getCurrentUser(),
    createdAt: Date.now(),
    items: cleanItems
  });

  closeBackdropModal('admin-saga-builder-modal');
  showCinematicAlert({
    kind: 'marathon',
    tag: 'YENİ KOLEKSİYON YAYINLANDI',
    title,
    body: `${cleanItems.length} yapımlık sıralı koleksiyon tüm kulübe açıldı!`
  });
};

/* ==========================================================================
   6. BOOTSTRAPPER (GİRİŞ SONRASI TEK NOKTADAN BAŞLATMA)
   ========================================================================== */

window.initCinematicPulse = function() {
  _registerKadavraSW();
  _syncNotifPermissionUI();
  _initSagaCollectionsListener();
  renderHomeSagasShelf();
  initOnlinePresence();

  if (_pulseInitialized) return;
  _pulseInitialized = true;

  // Live Watch Party room alert (fires ONLY for genuinely new rooms created after session start by others)
  database.ref('watch_rooms').on('child_added', snap => {
    const r = snap.val();
    if (!r || !r.code || !r.createdAt) return;
    if (_seenRoomAlertKeys.has(r.code)) return;
    _seenRoomAlertKeys.add(r.code);
    if (Number(r.createdAt) < _pulseSessionStart - 4000) return;
    const me = getCurrentUser();
    if (me && toSafeNick(r.host) === toSafeNick(me)) return;

    showCinematicAlert({
      kind: 'gala',
      tag: 'YENİ BİRLİKTE İZLE ODASI',
      title: r.title || 'Canlı Seans Odası',
      body: `${r.host || 'Bir üye'} seans odası açtı (${r.code}). Katılıp senkron izle!`,
      actionLabel: 'ODAYA KATIL →',
      onAction: () => { if (typeof enterWatchPartyRoom === 'function') enterWatchPartyRoom(r.code); },
      duration: 9000
    });
    triggerSystemNotification(`🍿 Yeni Seans Odası: ${r.title || r.code}`, `${r.host} birlikte izleme odası açtı (${r.code}).`, `kdf-room-${r.code}`, 'watchparty');
  });

  // Live Ortak Film Çekilişi (Veto Draw) room alert
  database.ref('film_cekilisi').on('child_added', snap => {
    const r = snap.val();
    if (!r || !r.code || !r.createdAt) return;
    const key = 'veto_' + r.code;
    if (_seenRoomAlertKeys.has(key)) return;
    _seenRoomAlertKeys.add(key);
    if (Number(r.createdAt) < _pulseSessionStart - 4000) return;
    const me = getCurrentUser();
    if (me && toSafeNick(r.host) === toSafeNick(me)) return;

    showCinematicAlert({
      kind: 'gala',
      tag: '🎯 ORTAK FİLM ÇEKİLİŞİ AÇILDI',
      title: `${r.host || 'Bir üye'} karar masası kurdu!`,
      body: `Adayını at, istemediğini veto et — kazanan filmle seans açılsın (${r.code}).`,
      actionLabel: 'MASAYA KATIL →',
      onAction: () => { if (typeof openVetoDrawModal === 'function') openVetoDrawModal(r.code); },
      duration: 9000
    });
    triggerSystemNotification(`🎯 Ortak Film Çekilişi (${r.code})`, `${r.host} film çekilişi odası açtı, adayını at!`, `kdf-veto-${r.code}`, 'club');
  });
};

// Auto-register Service Worker early on page load (for PWA installability even before login)
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { _registerKadavraSW(); _syncNotifPermissionUI(); });
} else {
  _registerKadavraSW();
  _syncNotifPermissionUI();
}
