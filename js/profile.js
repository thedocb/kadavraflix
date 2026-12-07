/* ==========================================================================
   KADAVRAFLIX — DEDICATED PROFILE PAGE ENGINE (profile.html?u=username)
   Isolated Theme Engine + Themed Avatar Frames + Profile Music Dock
   (YouTube / Catbox MP3 / Spotify) + Expanded Customization
   ========================================================================== */

let targetNick = '';
let targetSafeNick = '';
let targetUserData = null;
let profileThemeId = null;
let profileThemeHidden = false;

let _profileRef = null;
let _wallRef = null;
let _collectionsRef = null;

// Music Player State
let _musicAudio = null;
let _musicCurrentUrl = '';
let _musicPlaying = false;
let _musicSourceType = null;
let _musicYtPlayer = null;
let _musicSynthCtx = null;
let _musicSynthGain = null;
let _musicSynthTimer = null;
let _musicVolume = 45;

function openBackdropModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('hidden');
  requestAnimationFrame(() => {
    el.classList.add('open');
    const panel = el.querySelector('.kf-modal-panel');
    if (window.gsap && panel) {
      gsap.fromTo(panel, { y: 24, scale: 0.94, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.34, ease: 'power3.out', clearProps: 'transform,opacity' });
    }
  });
}

function closeBackdropModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('open');
  setTimeout(() => { if (!el.classList.contains('open')) el.classList.add('hidden'); }, 240);
}

function goToMyProfile() {
  const me = getCurrentUser();
  if (me) openProfilePage(me);
  else window.location.href = 'index.html';
}

function copyProfileLink() {
  const url = window.location.href;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(() => showToast('PROFİL LİNKİ KOPYALANDI!'));
  } else {
    showToast(url, true);
  }
}

function toggleProfileThemeView() {
  profileThemeHidden = !profileThemeHidden;
  const btn = document.getElementById('toggle-theme-view-btn');
  const ppEl = document.getElementById('up-pp');
  const overlayEl = document.getElementById('up-pp-frame-overlay');
  const aktifCerceve = (targetUserData && targetUserData.marketAktif) ? targetUserData.marketAktif.frames : null;

  if (profileThemeHidden) {
    applyBodyTheme(null, true);
    applyCustomAccentAndShape(targetUserData, false);
    applyAvatarFrame(aktifCerceve, ppEl, overlayEl, null);
    if (btn) btn.textContent = 'TEMAYI GÖSTER';
    showToast('Profil teması geçici olarak gizlendi.');
  } else {
    applyBodyTheme(profileThemeId, true);
    applyCustomAccentAndShape(targetUserData, !!profileThemeId);
    applyAvatarFrame(aktifCerceve, ppEl, overlayEl, profileThemeId);
    if (btn) btn.textContent = 'TEMAYI GİZLE';
    showToast('Profil teması aktif.');
  }
}

function openMovieInHub(id, type) {
  window.location.href = `index.html?open=${encodeURIComponent(type || 'movie')}:${encodeURIComponent(id)}`;
}

/* ==========================================================================
   CUSTOM ACCENT COLOR & AVATAR SHAPE (WHEN NO MEGA THEME OVERRIDES)
   ========================================================================== */

function applyCustomAccentAndShape(data, hasActiveTheme) {
  const rootStyle = document.documentElement.style;
  const shell = document.getElementById('up-pp-wrapper');
  const img = document.getElementById('up-pp');

  if (!hasActiveTheme && data && data.accentColor && /^#[0-9a-fA-F]{6}$/.test(data.accentColor)) {
    rootStyle.setProperty('--accent', data.accentColor);
    rootStyle.setProperty('--accent-bright', data.accentColor);
  } else {
    rootStyle.removeProperty('--accent');
    rootStyle.removeProperty('--accent-bright');
  }

  if (shell && img) {
    shell.classList.remove('rounded-xl', 'rounded-full', 'rounded-none');
    img.classList.remove('rounded-lg', 'rounded-full', 'rounded-none');
    const shape = (!hasActiveTheme && data && data.avatarShape) ? data.avatarShape : 'rounded';
    if (shape === 'circle') {
      shell.classList.add('rounded-full');
      img.classList.add('rounded-full');
    } else if (shape === 'square') {
      shell.classList.add('rounded-none');
      img.classList.add('rounded-none');
    } else {
      shell.classList.add('rounded-xl');
      img.classList.add('rounded-lg');
    }
  }
}

/* ==========================================================================
   BULLETPROOF PROFILE MUSIC PLAYER (YOUTUBE API / CATBOX MP3 / SPOTIFY / SYNTH)
   ========================================================================== */

let _ytApiLoaded = false;
let _ytReadyQueue = [];

function _ensureYouTubeApi(cb) {
  if (window.YT && window.YT.Player) { cb(); return; }
  _ytReadyQueue.push(cb);
  if (_ytApiLoaded) return;
  _ytApiLoaded = true;
  const prev = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = () => {
    if (typeof prev === 'function') prev();
    while (_ytReadyQueue.length) {
      const fn = _ytReadyQueue.shift();
      try { fn(); } catch (e) {}
    }
  };
  const tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(tag);
}

function _stopProfileMusicAll() {
  if (_musicAudio) {
    try { _musicAudio.pause(); _musicAudio.src = ''; } catch (e) {}
    _musicAudio = null;
  }
  if (_musicYtPlayer) {
    try { _musicYtPlayer.destroy(); } catch (e) {}
    _musicYtPlayer = null;
  }
  if (_musicSynthTimer) {
    clearInterval(_musicSynthTimer);
    _musicSynthTimer = null;
  }
  if (_musicSynthCtx) {
    try { _musicSynthCtx.close(); } catch (e) {}
    _musicSynthCtx = null;
    _musicSynthGain = null;
  }
  _musicPlaying = false;
}

function _formatAudioTime(sec) {
  if (!isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function setupProfileMusic(musicUrl, musicTitle) {
  const dock = document.getElementById('profile-music-dock');
  if (!dock) return;

  const cleanUrl = String(musicUrl || '').trim();
  if (cleanUrl === _musicCurrentUrl) {
    const titleEl = document.getElementById('pm-track-title');
    if (titleEl && musicTitle) titleEl.textContent = musicTitle;
    return;
  }

  _stopProfileMusicAll();
  _musicCurrentUrl = cleanUrl;
  _musicSourceType = null;

  if (!cleanUrl) {
    dock.classList.add('hidden');
    dock.innerHTML = '';
    return;
  }

  const parsed = parseProfileMusicSource(cleanUrl);
  if (!parsed) {
    dock.classList.add('hidden');
    return;
  }

  _musicSourceType = parsed.type;
  const label = escapeHtml(musicTitle || (
    parsed.type === 'youtube' ? 'YouTube Profil Müziği'
      : parsed.type === 'spotify' ? 'Spotify Parçası'
        : parsed.type === 'synth' ? 'Yeraltı Ambient Parçası'
          : 'Profil Müziği'
  ));
  dock.classList.remove('hidden');

  if (parsed.type === 'spotify') {
    dock.innerHTML = `
      <div class="kf-glass rounded-xl p-2.5 border border-white/15 shadow-[0_18px_50px_rgba(0,0,0,0.9)]">
        <div class="flex items-center justify-between px-1 mb-1.5">
          <span class="font-mono text-[10px] text-emerald-400 tracking-widest uppercase truncate">🎵 ${label}</span>
          <button onclick="document.getElementById('profile-music-dock').classList.add('hidden')" class="text-zinc-500 hover:text-white text-xs font-mono">✕</button>
        </div>
        <iframe style="border-radius:8px;" src="https://open.spotify.com/embed/${parsed.kind}/${parsed.id}?utm_source=generator&theme=0" width="100%" height="80" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>
      </div>
    `;
    return;
  }

  if (parsed.type === 'youtube') {
    const isLocalFile = window.location.protocol === 'file:';
    dock.innerHTML = `
      <div class="kf-glass rounded-xl p-3 border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.92)]">
        <div class="flex items-center justify-between gap-2 mb-2">
          <div class="flex items-center gap-2 min-w-0">
            <div id="pm-eq" class="flex items-end gap-0.5 h-3 shrink-0">
              <span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span>
            </div>
            <p id="pm-track-title" class="text-xs font-semibold text-white truncate">${label}</p>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <a href="https://youtu.be/${parsed.id}" target="_blank" rel="noopener" title="YouTube'da Aç" class="text-[10px] font-mono text-zinc-400 hover:text-white px-1.5 py-0.5 rounded bg-white/5">YT ↗</a>
            <button onclick="_stopProfileMusicAll(); document.getElementById('profile-music-dock').classList.add('hidden');" class="text-zinc-500 hover:text-white text-xs font-mono px-1">✕</button>
          </div>
        </div>
        <!-- Görünür Mini YouTube Oynatıcı (Gizli 1px iframe'leri YouTube blokladığı için görünür tutulur!) -->
        <div class="rounded-lg overflow-hidden bg-black border border-white/10 mb-2.5 aspect-video">
          <div id="pm-yt-mount" class="w-full h-full"></div>
        </div>
        <div class="flex items-center gap-2.5">
          <button id="pm-play-btn" onclick="toggleProfileMusic()" class="px-3 py-1.5 rounded bg-red-600 hover:bg-red-500 text-white font-mono text-xs font-bold shrink-0 transition-colors">
            <span id="pm-play-icon">▶ OYNAT</span>
          </button>
          <span class="font-mono text-[9px] text-zinc-400">SES</span>
          <input type="range" id="pm-vol" min="0" max="100" value="${_musicVolume}" oninput="setProfileMusicVolume(this.value)" class="w-full h-1 accent-red-500 cursor-pointer" />
        </div>
        <p id="pm-status" class="font-mono text-[10px] ${isLocalFile ? 'text-amber-400' : 'text-zinc-400'} mt-2 leading-snug">
          ${isLocalFile ? 'Not: Yerel file:// modunda YouTube gömülü oynatıcı kısıtlanabilir; canlı sitede veya catbox.moe .mp3 ile tam çalışır.' : 'Oynatmak için ▶ butonuna veya videoya tıkla.'}
        </p>
      </div>
    `;

    _ensureYouTubeApi(() => {
      const mount = document.getElementById('pm-yt-mount');
      if (!mount || _musicCurrentUrl !== cleanUrl) return;
      _musicYtPlayer = new YT.Player('pm-yt-mount', {
        width: '100%',
        height: '100%',
        videoId: parsed.id,
        playerVars: { autoplay: 0, controls: 1, loop: 1, playlist: parsed.id, modestbranding: 1, rel: 0 },
        events: {
          onReady: (ev) => {
            try { ev.target.setVolume(_musicVolume); } catch (e) {}
          },
          onStateChange: (ev) => {
            _musicPlaying = (ev.data === YT.PlayerState.PLAYING);
            _syncMusicDockUI();
            const st = document.getElementById('pm-status');
            if (st) st.textContent = _musicPlaying ? 'ÇALIYOR (YOUTUBE)' : 'DURAKLATILDI';
          },
          onError: () => {
            const st = document.getElementById('pm-status');
            if (st) {
              st.className = 'font-mono text-[10px] text-amber-400 mt-2 leading-snug';
              st.textContent = 'Bu YouTube videosu gömülü oynatmaya kapalı. Başka bir YouTube linki veya catbox.moe .mp3 dene.';
            }
          }
        }
      });
    });
    return;
  }

  if (parsed.type === 'synth') {
    dock.innerHTML = `
      <div class="kf-glass rounded-xl p-3.5 border border-white/15 shadow-[0_18px_50px_rgba(0,0,0,0.9)]">
        <div class="flex items-center gap-3">
          <button id="pm-play-btn" onclick="toggleProfileMusic()" class="w-11 h-11 rounded-lg bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shrink-0 transition-colors shadow-[0_0_16px_rgba(229,9,20,0.45)] animate-pulse">
            <span id="pm-play-icon" class="text-sm font-bold">▶</span>
          </button>
          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between gap-2">
              <p id="pm-track-title" class="text-xs font-semibold text-white truncate">${label}</p>
              <div id="pm-eq" class="flex items-end gap-0.5 h-3 shrink-0">
                <span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span>
              </div>
            </div>
            <p id="pm-status" class="font-mono text-[9px] text-amber-400 uppercase mt-0.5">BAŞLATMAK İÇİN ▶ TIKLA</p>
            <div class="flex items-center gap-2 mt-1.5">
              <span class="font-mono text-[9px] text-zinc-400">SES</span>
              <input type="range" id="pm-vol" min="0" max="100" value="${_musicVolume}" oninput="setProfileMusicVolume(this.value)" class="w-full h-1 accent-red-500 cursor-pointer" />
            </div>
          </div>
          <button onclick="_stopProfileMusicAll(); document.getElementById('profile-music-dock').classList.add('hidden');" class="text-zinc-500 hover:text-white text-xs font-mono self-start">✕</button>
        </div>
      </div>
    `;
    dock.dataset.synthPreset = parsed.preset;
    return;
  }

  // DIRECT AUDIO (Catbox.moe / Direct MP3 / WAV / OGG — Mounted directly in DOM, NO CORS block!)
  dock.innerHTML = `
    <div class="kf-glass rounded-xl p-3.5 border border-white/15 shadow-[0_18px_50px_rgba(0,0,0,0.9)]">
      <div class="flex items-center gap-3">
        <button id="pm-play-btn" onclick="toggleProfileMusic()" class="w-11 h-11 rounded-lg bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shrink-0 transition-colors shadow-[0_0_16px_rgba(229,9,20,0.45)]">
          <span id="pm-play-icon" class="text-sm font-bold">▶</span>
        </button>
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between gap-2">
            <p id="pm-track-title" class="text-xs font-semibold text-white truncate">${label}</p>
            <div id="pm-eq" class="flex items-end gap-0.5 h-3 shrink-0">
              <span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span>
            </div>
          </div>
          <p id="pm-status" class="font-mono text-[9px] text-zinc-400 uppercase mt-0.5">YÜKLENİYOR...</p>
          <div class="flex items-center gap-2 mt-1.5">
            <span id="pm-time" class="font-mono text-[9px] text-zinc-400 w-14 shrink-0">0:00</span>
            <input type="range" id="pm-vol" min="0" max="100" value="${_musicVolume}" oninput="setProfileMusicVolume(this.value)" class="w-full h-1 accent-red-500 cursor-pointer" />
          </div>
        </div>
        <button onclick="_stopProfileMusicAll(); document.getElementById('profile-music-dock').classList.add('hidden');" class="text-zinc-500 hover:text-white text-xs font-mono self-start">✕</button>
      </div>
      <div class="h-1 w-full bg-white/10 rounded-full overflow-hidden mt-2.5">
        <div id="pm-progress" class="h-full bg-red-500 w-0 transition-all"></div>
      </div>
      <audio id="pm-audio-el" preload="auto" loop playsinline src="${escapeAttr(parsed.url)}"></audio>
    </div>
  `;

  _musicAudio = document.getElementById('pm-audio-el');
  if (_musicAudio) {
    _musicAudio.volume = _musicVolume / 100;
    _musicAudio.addEventListener('timeupdate', () => {
      const tEl = document.getElementById('pm-time');
      const pEl = document.getElementById('pm-progress');
      if (tEl) tEl.textContent = `${_formatAudioTime(_musicAudio.currentTime)}`;
      if (pEl && _musicAudio.duration) pEl.style.width = `${(_musicAudio.currentTime / _musicAudio.duration) * 100}%`;
    });
    _musicAudio.addEventListener('playing', () => {
      _musicPlaying = true;
      _syncMusicDockUI();
      const st = document.getElementById('pm-status');
      if (st) { st.textContent = 'ÇALIYOR'; st.className = 'font-mono text-[9px] text-emerald-400 uppercase mt-0.5'; }
    });
    _musicAudio.addEventListener('pause', () => {
      _musicPlaying = false;
      _syncMusicDockUI();
      const st = document.getElementById('pm-status');
      if (st) { st.textContent = 'DURAKLATILDI'; st.className = 'font-mono text-[9px] text-zinc-400 uppercase mt-0.5'; }
    });
    _musicAudio.addEventListener('error', () => {
      _musicPlaying = false;
      _syncMusicDockUI();
      const st = document.getElementById('pm-status');
      if (st) { st.textContent = 'SES LİNKİ AÇILAMADI (DİREKT .MP3 KULLAN)'; st.className = 'font-mono text-[9px] text-red-400 uppercase mt-0.5'; }
    });

    _musicAudio.play().catch(() => {
      const st = document.getElementById('pm-status');
      const btn = document.getElementById('pm-play-btn');
      if (st) { st.textContent = 'BAŞLATMAK İÇİN ▶ TIKLA'; st.className = 'font-mono text-[9px] text-amber-400 uppercase mt-0.5'; }
      if (btn) btn.classList.add('animate-pulse');
    });
  }
}

function _startSynthTrack(preset) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  if (!_musicSynthCtx) {
    _musicSynthCtx = new AudioCtx();
    _musicSynthGain = _musicSynthCtx.createGain();
    _musicSynthGain.gain.value = (_musicVolume / 100) * 0.28;
    _musicSynthGain.connect(_musicSynthCtx.destination);
  }
  if (_musicSynthCtx.state === 'suspended') _musicSynthCtx.resume();

  const chords = {
    noir: [[110, 130.8, 164.8, 196], [98, 123.5, 146.8, 196], [87.3, 110, 130.8, 174.6], [82.4, 123.5, 164.8, 196]],
    cyber: [[146.8, 220, 293.6, 349.2], [116.5, 174.6, 233.1, 293.6], [130.8, 196, 261.6, 329.6], [110, 164.8, 220, 261.6]],
    calamity: [[65.4, 98, 123.5, 155.6], [61.7, 92.5, 123.5, 146.8], [55, 82.4, 110, 130.8], [65.4, 98, 116.5, 155.6]],
    lofi: [[174.6, 220, 261.6, 329.6], [164.8, 196, 246.9, 293.6], [146.8, 174.6, 220, 261.6], [130.8, 164.8, 196, 246.9]]
  };
  const prog = chords[preset] || chords.noir;
  let step = 0;

  const playStep = () => {
    if (!_musicSynthCtx || !_musicSynthGain) return;
    const now = _musicSynthCtx.currentTime;
    const notes = prog[step % prog.length];
    step++;
    notes.forEach((freq, i) => {
      const osc = _musicSynthCtx.createOscillator();
      const filter = _musicSynthCtx.createBiquadFilter();
      const g = _musicSynthCtx.createGain();
      osc.type = preset === 'cyber' ? 'sawtooth' : (i === 0 ? 'triangle' : 'sine');
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(preset === 'cyber' ? 950 : 650, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.34 : 0.16, now + 0.45);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.75);
      osc.connect(filter); filter.connect(g); g.connect(_musicSynthGain);
      osc.start(now); osc.stop(now + 2.8);
    });
  };

  playStep();
  _musicSynthTimer = setInterval(playStep, 2600);
}

function _syncMusicDockUI() {
  const icon = document.getElementById('pm-play-icon');
  const eq = document.getElementById('pm-eq');
  const btn = document.getElementById('pm-play-btn');
  if (icon) {
    if (_musicSourceType === 'youtube') icon.textContent = _musicPlaying ? '❚❚ DURAKLAT' : '▶ OYNAT';
    else icon.textContent = _musicPlaying ? '❚❚' : '▶';
  }
  if (eq) eq.classList.toggle('eq-playing', _musicPlaying);
  if (btn && _musicPlaying) btn.classList.remove('animate-pulse');
}

function toggleProfileMusic() {
  if (_musicSourceType === 'audio' && _musicAudio) {
    if (_musicPlaying) {
      _musicAudio.pause();
    } else {
      _musicAudio.volume = _musicVolume / 100;
      _musicAudio.play().catch(() => {
        showToast('Ses dosyası oynatılamadı. Direkt .mp3 (catbox.moe) veya hazır parça dene.', true);
      });
    }
  } else if (_musicSourceType === 'youtube') {
    if (!_musicYtPlayer) { showToast('YouTube oynatıcısı hazırlanıyor...'); return; }
    try {
      if (_musicPlaying) {
        _musicYtPlayer.pauseVideo();
      } else {
        _musicYtPlayer.unMute();
        _musicYtPlayer.setVolume(_musicVolume);
        _musicYtPlayer.playVideo();
      }
    } catch (e) {
      showToast('Videonun kendi oynat butonuna tıkla.');
    }
  } else if (_musicSourceType === 'synth') {
    const dock = document.getElementById('profile-music-dock');
    const st = document.getElementById('pm-status');
    if (_musicPlaying) {
      if (_musicSynthTimer) { clearInterval(_musicSynthTimer); _musicSynthTimer = null; }
      _musicPlaying = false;
      if (st) { st.textContent = 'DURAKLATILDI'; st.className = 'font-mono text-[9px] text-zinc-400 uppercase mt-0.5'; }
    } else {
      _startSynthTrack(dock?.dataset.synthPreset || 'noir');
      _musicPlaying = true;
      if (st) { st.textContent = 'ÇALIYOR (YERALTI SYNTH)'; st.className = 'font-mono text-[9px] text-emerald-400 uppercase mt-0.5'; }
    }
    _syncMusicDockUI();
  }
}

function setProfileMusicVolume(val) {
  _musicVolume = Math.max(0, Math.min(100, parseInt(val, 10) || 0));
  if (_musicSourceType === 'audio' && _musicAudio) {
    _musicAudio.volume = _musicVolume / 100;
  } else if (_musicSourceType === 'youtube' && _musicYtPlayer) {
    try { _musicYtPlayer.setVolume(_musicVolume); } catch (e) {}
  } else if (_musicSourceType === 'synth' && _musicSynthGain) {
    _musicSynthGain.gain.value = (_musicVolume / 100) * 0.28;
  }
}

/* ==========================================================================
   LOAD PROFILE FROM URL (?u=username)
   ========================================================================== */

function bootProfilePage() {
  const params = new URLSearchParams(window.location.search);
  const requested = (params.get('u') || '').trim();
  const me = getCurrentUser();

  targetNick = requested || me;
  if (!targetNick) {
    document.getElementById('profile-state-msg').textContent = 'KULLANICI BELİRTİLMEDİ. ANA MERKEZE DÖNÜP GİRİŞ YAPIN.';
    return;
  }

  targetSafeNick = toSafeNick(targetNick);
  document.title = `${targetNick} | Kadavraflix Profil`;

  if (_profileRef) _profileRef.off('value');
  _profileRef = database.ref('kullanicilar/' + targetSafeNick);

  _profileRef.on('value', snap => {
    const isMe = me && me.toLowerCase() === targetNick.toLowerCase();
    if (!snap.exists() && !isMe) {
      document.getElementById('profile-root').classList.add('hidden');
      document.getElementById('profile-state-box').classList.remove('hidden');
      document.getElementById('profile-state-msg').textContent = `"${targetNick}" KOD ADLI ÜYE BULUNAMADI.`;
      return;
    }

    targetUserData = snap.val() || {};
    document.getElementById('profile-state-box').classList.add('hidden');
    document.getElementById('profile-root').classList.remove('hidden');
    renderProfileUI(targetUserData, isMe);
  });

  attachWallListener(targetSafeNick);
  attachCollectionsListener(targetSafeNick);
}

function renderProfileUI(data, isMe) {
  const myUser = getCurrentUser();
  const mySafeNick = toSafeNick(myUser);

  document.getElementById('up-name').textContent = targetNick;
  document.getElementById('up-rank').textContent = calculateFinalRank(data, targetNick);
  document.getElementById('up-location').textContent = data.loc || 'Yeraltı';
  document.getElementById('up-bio').textContent = data.bio || 'Henüz bir biyografi yazılmamış.';
  document.getElementById('up-stat-karma').textContent = formatKarma(data.karma, data.infiniteKarma);

  // Status Tagline
  const statusEl = document.getElementById('up-status');
  if (statusEl) {
    if (data.statusText && data.statusText.trim()) {
      statusEl.textContent = `"${data.statusText.trim()}"`;
      statusEl.classList.remove('hidden');
    } else {
      statusEl.classList.add('hidden');
    }
  }

  // Favorite Movies (Sinematik DNA)
  const favCard = document.getElementById('up-favs-card');
  const favList = document.getElementById('up-favs-list');
  if (favCard && favList) {
    const items = String(data.favMovies || '').split(',').map(s => s.trim()).filter(Boolean);
    if (items.length) {
      favCard.classList.remove('hidden');
      favList.innerHTML = items.slice(0, 6).map(m =>
        `<span class="font-mono text-xs px-3 py-1 rounded-md bg-black/55 border border-white/15 text-zinc-200">🎬 ${escapeHtml(m)}</span>`
      ).join('');
    } else {
      favCard.classList.add('hidden');
    }
  }

  const followersCount = data.followers ? Object.keys(data.followers).length : 0;
  const followingCount = data.following ? Object.keys(data.following).length : 0;
  document.getElementById('up-stat-followers').textContent = followersCount;
  document.getElementById('up-stat-following').textContent = followingCount;

  // Avatar & Cover
  const ppEl = document.getElementById('up-pp');
  ppEl.src = data.pp || getAvatar(targetNick);
  ppEl.alt = targetNick;

  const bgEl = document.getElementById('up-bg');
  if (data.bg) {
    bgEl.src = data.bg;
    bgEl.classList.remove('hidden');
  } else {
    bgEl.classList.add('hidden');
    bgEl.src = '';
  }

  // Isolated Domain Expansion Theme Engine + Matching Themed Avatar Frame
  const aktifTema = (data.marketAktif && data.marketAktif.themes) ? data.marketAktif.themes : null;
  const aktifCerceve = (data.marketAktif && data.marketAktif.frames) ? data.marketAktif.frames : null;

  profileThemeId = aktifTema;
  const themePill = document.getElementById('profile-theme-pill');
  const toggleBtn = document.getElementById('toggle-theme-view-btn');
  const effectiveTheme = (aktifTema && !profileThemeHidden) ? aktifTema : null;

  if (aktifTema) {
    const themeMeta = findMarketItemById('themes', aktifTema);
    if (themePill && themeMeta) {
      themePill.textContent = `${themeMeta.icon} ${themeMeta.name}`;
      themePill.classList.remove('hidden');
    }
    toggleBtn?.classList.remove('hidden');
    applyBodyTheme(effectiveTheme, true);
  } else {
    themePill?.classList.add('hidden');
    toggleBtn?.classList.add('hidden');
    applyBodyTheme(null, true);
  }

  applyCustomAccentAndShape(data, !!effectiveTheme);
  const overlayEl = document.getElementById('up-pp-frame-overlay');
  applyAvatarFrame(aktifCerceve, ppEl, overlayEl, effectiveTheme);

  // Profile Background Music Dock
  setupProfileMusic(data.musicUrl, data.musicTitle);

  // Action Buttons
  const actionsDiv = document.getElementById('up-actions');
  if (isMe) {
    actionsDiv.innerHTML = `<button onclick="openProfileSettings()" class="kf-btn kf-btn-white px-5 py-2.5 text-lg">PROFİLİ DÜZENLE</button>`;
  } else if (myUser) {
    const isFollowing = !!(data.followers && data.followers[mySafeNick]);
    actionsDiv.innerHTML = `
      <button onclick="toggleFollow()" class="kf-btn ${isFollowing ? 'kf-btn-ghost' : 'kf-btn-primary'} px-5 py-2.5 text-lg">
        ${isFollowing ? '✓ TAKİP EDİLİYOR' : '+ TAKİP ET'}
      </button>
      <button onclick="giveProfileSuku()" class="kf-btn kf-btn-outline-accent px-5 py-2.5 text-lg">ŞUKULA</button>
    `;
  } else {
    actionsDiv.innerHTML = `<a href="index.html" class="kf-btn kf-btn-primary px-5 py-2.5 text-lg">GİRİŞ YAP</a>`;
  }

  // Recent History
  const histDiv = document.getElementById('up-history-feed');
  histDiv.innerHTML = '';
  let histCount = 0;
  if (data.history) {
    const hist = Object.values(data.history).filter(x => x && x.poster_path);
    hist.sort((a, b) => (b.watchedAt || 0) - (a.watchedAt || 0));
    histCount = hist.length;
    hist.slice(0, 6).forEach(item => {
      histDiv.innerHTML += `
        <button onclick="openMovieInHub('${item.id}', '${escapeAttr(item.media_type || 'movie')}')" title="${escapeAttr(item.title || item.name || '')}" class="group relative rounded overflow-hidden border border-white/10 hover:border-red-500 transition-all aspect-[2/3] bg-black">
          <img src="${IMG_BASE}w185${item.poster_path}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform" />
        </button>`;
    });
  }
  if (!histCount) histDiv.innerHTML = '<p class="col-span-full font-mono text-xs text-zinc-500">Henüz izleme kaydı yok.</p>';
  document.getElementById('up-stat-history').textContent = histCount;

  // Watchlist
  const watchDiv = document.getElementById('up-watchlist-feed');
  watchDiv.innerHTML = '';
  const watchItems = data.watchlist ? Object.values(data.watchlist).filter(x => x && x.poster_path) : [];
  watchItems.sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
  if (watchItems.length) {
    watchItems.slice(0, 6).forEach(item => {
      watchDiv.innerHTML += `
        <button onclick="openMovieInHub('${item.id}', '${escapeAttr(item.media_type || 'movie')}')" title="${escapeAttr(item.title || item.name || '')}" class="group relative rounded overflow-hidden border border-white/10 hover:border-emerald-500 transition-all aspect-[2/3] bg-black">
          <img src="${IMG_BASE}w185${item.poster_path}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform" />
        </button>`;
    });
  } else {
    watchDiv.innerHTML = '<p class="col-span-full font-mono text-xs text-zinc-500">Hedef listesi boş.</p>';
  }
}

/* ==========================================================================
   FOLLOW / UNFOLLOW & ŞUKU
   ========================================================================== */

function toggleFollow() {
  const myUser = getCurrentUser();
  if (!myUser) { showToast('Takip etmek için giriş yapmalısın.'); return; }
  const mySafe = toSafeNick(myUser);
  if (mySafe === targetSafeNick) return;

  const followerRef = database.ref(`kullanicilar/${targetSafeNick}/followers/${mySafe}`);
  const followingRef = database.ref(`kullanicilar/${mySafe}/following/${targetSafeNick}`);

  followerRef.once('value').then(snap => {
    if (snap.exists()) {
      Promise.all([followerRef.remove(), followingRef.remove()]).then(() => showToast(`${targetNick} takipten çıkarıldı.`));
    } else {
      Promise.all([followerRef.set(true), followingRef.set(true)]).then(() => {
        showToast(`${targetNick} takip edildi!`);
        playSfx('notif');
        sendNotification(targetNick, 'follow', `<strong>${escapeHtml(myUser)}</strong> seni takip etmeye başladı.`);
      });
    }
  });
}

function giveProfileSuku() {
  const myUser = getCurrentUser();
  if (!myUser) { showToast('Önce giriş yapmalısın.'); return; }
  const safeMe = myUser.replace(/[.#$\[\]]/g, '_');
  database.ref(`tayfa_akis/${targetSafeNick}/likes/${safeMe}`).once('value').then(snap => {
    if (snap.exists()) {
      snap.ref.remove();
      showToast('Şuku geri alındı.');
    } else {
      snap.ref.set(true);
      showToast(`${targetNick} şukulandı!`);
      playSfx('coin');
      progressTask('t4');
      sendNotification(targetNick, 'like', `<strong>${escapeHtml(myUser)}</strong> profilini şukuladı.`);
    }
  });
}

function openFollowList(type) {
  const title = document.getElementById('follow-list-title');
  const content = document.getElementById('follow-list-content');
  title.textContent = type === 'followers' ? 'TAKİPÇİLER' : 'TAKİP EDİLENLER';
  content.innerHTML = '<p class="text-xs text-zinc-500 font-mono py-4 text-center">Yükleniyor...</p>';
  openBackdropModal('follow-list-modal');

  database.ref(`kullanicilar/${targetSafeNick}/${type}`).once('value').then(snap => {
    content.innerHTML = '';
    if (!snap.exists()) {
      content.innerHTML = '<p class="text-xs text-zinc-500 font-mono py-4 text-center">Kayıt bulunamadı.</p>';
      return;
    }
    snap.forEach(c => {
      const nick = c.key.replace(/_/g, '.');
      content.innerHTML += `
        <a href="profile.html?u=${encodeURIComponent(nick)}" class="kf-surface p-3 flex items-center gap-3 hover:border-red-500/60">
          <div class="w-9 h-9 rounded bg-zinc-900 border border-white/15 flex items-center justify-center font-display text-xl text-white shrink-0">${escapeHtml(nick.charAt(0).toUpperCase())}</div>
          <span class="font-display text-xl text-white tracking-wider uppercase truncate">${escapeHtml(nick)}</span>
        </a>`;
    });
  });
}

function closeFollowList() { closeBackdropModal('follow-list-modal'); }

/* ==========================================================================
   WALL ("YERALTI DUVARI")
   ========================================================================== */

function attachWallListener(safeNick) {
  if (_wallRef) _wallRef.off('value');
  _wallRef = database.ref(`kullanicilar/${safeNick}/duvar`);

  _wallRef.on('value', snap => {
    const feed = document.getElementById('up-wall-feed');
    if (!feed) return;
    feed.innerHTML = '';

    if (!snap.exists()) {
      feed.innerHTML = '<p class="text-xs text-zinc-500 font-mono text-center py-8 border border-dashed border-white/10 rounded-lg">Duvar tertemiz. İlk notu sen bırak.</p>';
      return;
    }

    const me = getCurrentUser();
    const isMe = me.toLowerCase() === targetNick.toLowerCase();
    const isAdm = isAdminUser(me);

    const msgs = [];
    snap.forEach(c => msgs.push({ key: c.key, ...c.val() }));
    msgs.sort((a, b) => (b.tarih || 0) - (a.tarih || 0));

    msgs.forEach(msg => {
      const dateStr = new Date(msg.tarih).toLocaleDateString('tr-TR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      const canDelete = isMe || (msg.yazar && msg.yazar.toLowerCase() === me.toLowerCase()) || isAdm;
      feed.innerHTML += `
        <div class="bg-black/45 border border-white/10 rounded-lg p-3.5 hover:border-white/25 transition-colors">
          <div class="flex items-center justify-between gap-2 mb-2 border-b border-white/5 pb-1.5">
            <a href="profile.html?u=${encodeURIComponent(msg.yazar || '')}" class="font-display text-lg tracking-wider hover:underline" style="color:var(--accent-bright);">${escapeHtml(msg.yazar || 'Anonim')}</a>
            <div class="flex items-center gap-2.5">
              <span class="text-[10px] font-mono text-zinc-500">${dateStr}</span>
              ${canDelete ? `<button onclick="deleteWallPost('${escapeAttr(msg.key)}')" class="text-zinc-500 hover:text-red-500 font-mono text-xs" title="Sil">✕</button>` : ''}
            </div>
          </div>
          <p class="text-sm text-zinc-200 whitespace-pre-wrap break-words leading-relaxed">${escapeHtml(msg.mesaj || '')}</p>
        </div>`;
    });
  });
}

function postToWall() {
  const input = document.getElementById('wall-input');
  const text = input.value.trim();
  const me = getCurrentUser();
  if (!me) { showToast('Duvara yazmak için giriş yapmalısın.'); return; }
  if (!text) return;

  database.ref(`kullanicilar/${targetSafeNick}/duvar`).push({ yazar: me, mesaj: text, tarih: Date.now() }).then(() => {
    input.value = '';
    showToast('Duvara not bırakıldı!');
    progressTask('t1');
    sendNotification(targetNick, 'wall', `<strong>${escapeHtml(me)}</strong> duvarına yeni bir not bıraktı.`);
  });
}

function deleteWallPost(postKey) {
  if (confirm('Bu duvar yazısını sil?')) {
    database.ref(`kullanicilar/${targetSafeNick}/duvar/${postKey}`).remove();
    showToast('Yazı silindi.');
  }
}

/* ==========================================================================
   SHARED COLLECTIONS (ARCHIVES)
   ========================================================================== */

function attachCollectionsListener(safeNick) {
  if (_collectionsRef) _collectionsRef.off('value');
  _collectionsRef = database.ref('koleksiyonlar');

  _collectionsRef.on('value', snap => {
    const div = document.getElementById('up-custom-playlists');
    if (!div) return;
    div.innerHTML = '';
    let has = false;
    if (snap.exists()) {
      snap.forEach(c => {
        const col = c.val();
        if (col && col.ortaklar && col.ortaklar[safeNick]) {
          has = true;
          const count = col.filmler ? Object.keys(col.filmler).length : 0;
          const partners = Object.keys(col.ortaklar).join(', ').replace(/_/g, '.');
          div.innerHTML += `
            <div onclick="viewCollection('${escapeAttr(c.key)}')" class="bg-black/45 border border-white/10 hover:border-amber-500/60 rounded-lg p-3.5 cursor-pointer transition-colors">
              <p class="font-display text-xl text-amber-400 tracking-wider leading-none">${escapeHtml(col.ad)}</p>
              <p class="font-mono text-[10px] text-zinc-400 mt-1.5">${count} KAYIT · ORTAKLAR: <span class="text-zinc-200">${escapeHtml(partners)}</span></p>
            </div>`;
        }
      });
    }
    if (!has) div.innerHTML = '<p class="text-xs text-zinc-500 font-mono">Henüz ortak arşiv yok.</p>';
  });
}

function viewCollection(colId) {
  const me = getCurrentUser();
  const mySafe = toSafeNick(me);
  database.ref(`koleksiyonlar/${colId}`).once('value').then(snap => {
    if (!snap.exists()) { closeCollectionView(); return; }
    const col = snap.val();
    document.getElementById('cv-title').textContent = col.ad;
    document.getElementById('cv-partners').textContent = 'ORTAKLAR: ' + Object.keys(col.ortaklar || {}).join(', ').replace(/_/g, '.').toUpperCase();

    const isCreator = col.olusturan && toSafeNick(col.olusturan) === mySafe;
    const isPartner = col.ortaklar && col.ortaklar[mySafe];
    const actionsDiv = document.getElementById('cv-actions');
    if (isCreator) {
      actionsDiv.innerHTML = `<button onclick="deleteCollection('${escapeAttr(colId)}')" class="kf-btn kf-btn-outline-accent px-4 py-1.5 text-sm">ARŞİVİ SİL</button>`;
    } else if (isPartner) {
      actionsDiv.innerHTML = `<button onclick="leaveCollection('${escapeAttr(colId)}')" class="kf-btn kf-btn-ghost px-4 py-1.5 text-sm">ORTAKLIKTAN AYRIL</button>`;
    } else {
      actionsDiv.innerHTML = '';
    }

    const moviesDiv = document.getElementById('cv-movies');
    moviesDiv.innerHTML = '';
    if (col.filmler) {
      const movies = Object.values(col.filmler).sort((a, b) => (b.eklenmeTarihi || 0) - (a.eklenmeTarihi || 0));
      movies.forEach(m => {
        moviesDiv.innerHTML += `
          <div class="relative group rounded-lg overflow-hidden border border-white/10 hover:border-red-500/60 bg-black">
            <img src="${IMG_BASE}w342${m.poster_path}" onclick="openMovieInHub('${m.id}', '${escapeAttr(m.media_type || 'movie')}')" class="w-full aspect-[2/3] object-cover cursor-pointer group-hover:scale-105 transition-transform" />
            ${(isCreator || isPartner) ? `<button onclick="event.stopPropagation(); removeMovieFromCollection('${escapeAttr(colId)}', '${m.id}')" class="absolute top-2 right-2 w-7 h-7 rounded bg-black/85 border border-white/20 hover:bg-red-600 text-white text-xs font-mono opacity-0 group-hover:opacity-100 transition-opacity">✕</button>` : ''}
          </div>`;
      });
    } else {
      moviesDiv.innerHTML = '<p class="text-zinc-500 font-mono text-xs col-span-full py-6 text-center">Bu arşivde henüz kayıt yok.</p>';
    }
    openBackdropModal('collection-view-modal');
  });
}

function closeCollectionView() { closeBackdropModal('collection-view-modal'); }
function deleteCollection(colId) { if (confirm('Tüm arşivi silmek istediğine emin misin?')) { database.ref(`koleksiyonlar/${colId}`).remove(); showToast('Arşiv silindi.'); closeCollectionView(); } }
function leaveCollection(colId) { const me = getCurrentUser(); if (!me) return; if (confirm('Bu arşiv ortaklığından ayrılmak istiyor musun?')) { database.ref(`koleksiyonlar/${colId}/ortaklar/${toSafeNick(me)}`).remove(); showToast('Ortaklıktan ayrıldın.'); closeCollectionView(); } }
function removeMovieFromCollection(colId, movieId) { if (confirm('Bu kaydı arşivden çıkar?')) { database.ref(`koleksiyonlar/${colId}/filmler/${movieId}`).remove().then(() => { showToast('Kayıt çıkarıldı.'); viewCollection(colId); }); } }

/* ==========================================================================
   EXPANDED PROFILE SETTINGS & RANKS GUIDE
   ========================================================================== */

function openProfileSettings() {
  if (!targetUserData) return;
  document.getElementById('ps-pp').value = targetUserData.pp || '';
  document.getElementById('ps-bg').value = targetUserData.bg || '';
  document.getElementById('ps-status').value = targetUserData.statusText || '';
  document.getElementById('ps-bio').value = targetUserData.bio || '';
  document.getElementById('ps-favs').value = targetUserData.favMovies || '';
  document.getElementById('ps-loc').value = targetUserData.loc || '';
  document.getElementById('ps-music-url').value = targetUserData.musicUrl || '';
  document.getElementById('ps-music-title').value = targetUserData.musicTitle || '';
  document.getElementById('ps-accent').value = targetUserData.accentColor || '#e50914';
  document.getElementById('ps-shape').value = targetUserData.avatarShape || 'rounded';
  document.getElementById('ps-rank-pref').value = targetUserData['rütbeTercihi'] || 'auto';
  openBackdropModal('profile-settings-modal');
}

function closeProfileSettings() { closeBackdropModal('profile-settings-modal'); }

function saveProfileSettings() {
  const me = getCurrentUser();
  if (!me || toSafeNick(me) !== targetSafeNick) return;
  database.ref(`kullanicilar/${targetSafeNick}`).update({
    pp: document.getElementById('ps-pp').value.trim(),
    bg: document.getElementById('ps-bg').value.trim(),
    statusText: document.getElementById('ps-status').value.trim(),
    bio: document.getElementById('ps-bio').value.trim(),
    favMovies: document.getElementById('ps-favs').value.trim(),
    loc: document.getElementById('ps-loc').value.trim() || 'Yeraltı',
    musicUrl: document.getElementById('ps-music-url').value.trim(),
    musicTitle: document.getElementById('ps-music-title').value.trim(),
    accentColor: document.getElementById('ps-accent').value || '#e50914',
    avatarShape: document.getElementById('ps-shape').value || 'rounded',
    'rütbeTercihi': document.getElementById('ps-rank-pref').value
  }).then(() => {
    showToast('Profilin güncellendi!');
    closeProfileSettings();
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
        </div>`;
    }).join('');
  }
  openBackdropModal('ranks-modal');
}

function closeRanksModal() { closeBackdropModal('ranks-modal'); }

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeFollowList();
    closeCollectionView();
    closeProfileSettings();
    closeRanksModal();
  }
});

document.addEventListener('DOMContentLoaded', bootProfilePage);
