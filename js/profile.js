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
let _vipBannerShown = false;
let _musicIsVip = false;
let _profileAchCat = 'all';
let _viewerAchievementsMap = {};
let _viewerAchRef = null;

function _isViewingOwnProfile() {
  const me = getCurrentUser();
  if (!me || !targetNick) return false;
  return toSafeNick(me) === toSafeNick(targetNick);
}

function _isSecretAch(ach) {
  return !!(ach && (ach.secret === true || ach.cat === 'gizli'));
}

function _canRevealSecretTrophy(ach, isMeProfile) {
  if (!_isSecretAch(ach)) return true;
  if (isMeProfile === true) return true;
  return !!(_viewerAchievementsMap && _viewerAchievementsMap[ach.id]);
}

const PROFILE_RARITY_ORDER = { mythic: 5, legendary: 4, epic: 3, rare: 2, common: 1 };
const PROFILE_TIER_META = {
  mythic: ['MİTİK', 'text-[#e2caa0]', 'bg-white/[0.08] border-[#c8a96e]/45'],
  legendary: ['EFSANEVİ', 'text-amber-300', 'bg-amber-500/20 border-amber-400/50'],
  epic: ['EPİK', 'text-[#e2caa0]', 'bg-white/[0.08] border-[#c8a96e]/45'],
  rare: ['NADİR', 'text-sky-300', 'bg-sky-500/20 border-sky-400/50'],
  common: ['SIRADAN', 'text-zinc-300', 'bg-white/10 border-white/20']
};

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

function _syncBodyModalLock() {
  const anyOpen = !!document.querySelector('.kf-modal-backdrop.open');
  document.body.classList.toggle('kf-modal-open', anyOpen);
}

function openBackdropModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('hidden');
  document.body.classList.add('kf-modal-open');
  requestAnimationFrame(() => {
    el.classList.add('open');
    const panel = el.querySelector('.kf-modal-panel');
    if (window.gsap && panel) {
      const isMob = window.innerWidth <= 767;
      gsap.fromTo(
        panel,
        isMob ? { y: 44, opacity: 0.4 } : { y: 24, scale: 0.94, opacity: 0 },
        isMob
          ? { y: 0, opacity: 1, duration: 0.28, ease: 'power3.out', clearProps: 'transform,opacity' }
          : { y: 0, scale: 1, opacity: 1, duration: 0.34, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
    }
  });
}

function closeBackdropModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('open');
  _syncBodyModalLock();
  setTimeout(() => {
    if (!el.classList.contains('open')) el.classList.add('hidden');
    _syncBodyModalLock();
  }, 240);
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
  const allowDual = getVipStatus(targetUserData, targetNick).isVip && !!(targetUserData && targetUserData.vipDualLayer);

  if (profileThemeHidden) {
    applyBodyTheme(null, true);
    applyCustomAccentAndShape(targetUserData, false);
    applyAvatarFrame(aktifCerceve, ppEl, overlayEl, null, false);
    if (btn) btn.textContent = 'TEMAYI GÖSTER';
    showToast('Profil teması geçici olarak gizlendi.');
  } else {
    applyBodyTheme(profileThemeId, true);
    applyCustomAccentAndShape(targetUserData, !!profileThemeId);
    applyAvatarFrame(aktifCerceve, ppEl, overlayEl, profileThemeId, allowDual);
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

function _renderVipSpectrumHtml(isVip) {
  if (!isVip) return '';
  const bars = Array.from({ length: 16 }, (_, i) => {
    const dur = (0.48 + ((i * 19) % 7) * 0.08).toFixed(2);
    const del = (i * 0.05).toFixed(2);
    return `<span class="vip-spec-bar" style="animation-duration:${dur}s;animation-delay:${del}s;animation-play-state:paused;"></span>`;
  }).join('');
  return `<div id="pm-vip-spec" class="mt-2.5 pt-2 border-t border-white/15 flex items-end justify-between gap-1 h-6">${bars}</div>`;
}

function setupProfileMusic(musicUrl, musicTitle, isVip = false) {
  const dock = document.getElementById('profile-music-dock');
  if (!dock) return;

  const cleanUrl = String(musicUrl || '').trim();
  if (cleanUrl === _musicCurrentUrl && isVip === _musicIsVip) {
    const titleEl = document.getElementById('pm-track-title');
    if (titleEl && musicTitle) titleEl.textContent = musicTitle;
    return;
  }

  _stopProfileMusicAll();
  _musicCurrentUrl = cleanUrl;
  _musicIsVip = !!isVip;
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
        ${_renderVipSpectrumHtml(isVip)}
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
        ${_renderVipSpectrumHtml(isVip)}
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
      ${_renderVipSpectrumHtml(isVip)}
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
  document.querySelectorAll('#pm-vip-spec .vip-spec-bar').forEach(b => {
    b.style.animationPlayState = _musicPlaying ? 'running' : 'paused';
  });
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

async function bootProfilePage() {
  try { sessionStorage.setItem('kadavra_session_entered', '1'); } catch (e) {}
  const params = new URLSearchParams(window.location.search);
  const requested = (params.get('u') || '').trim();
  const me = getCurrentUser();

  targetNick = requested || me;
  if (!targetNick) {
    document.getElementById('profile-state-msg').textContent = 'KULLANICI BELİRTİLMEDİ. ANA MERKEZE DÖNÜP GİRİŞ YAPIN.';
    return;
  }

  targetSafeNick = toSafeNick(targetNick);
  if (typeof resolveAccountKeyByNick === 'function') {
    try {
      const resolved = await resolveAccountKeyByNick(targetNick);
      if (resolved && resolved.key) targetSafeNick = resolved.key;
    } catch (e) {}
  }
  document.title = `${getDisplayNick(targetSafeNick) || targetNick} | Kadavraflix Profil`;

  // Load viewer's own unlocked achievements live so secret trophies on other profiles NEVER spoil!
  _viewerAchievementsMap = {};
  if (_viewerAchRef) { try { _viewerAchRef.off('value'); } catch (e) {} _viewerAchRef = null; }
  if (me && toSafeNick(me) !== targetSafeNick) {
    _viewerAchRef = database.ref(`kullanicilar/${toSafeNick(me)}/achievements`);
    _viewerAchRef.on('value', vSnap => {
      _viewerAchievementsMap = vSnap.exists() ? (vSnap.val() || {}) : {};
      if (targetUserData) {
        renderProfileUI(targetUserData, _isViewingOwnProfile());
        if (!document.getElementById('profile-trophies-modal')?.classList.contains('hidden')) {
          renderProfileTrophiesModal();
        }
      }
    });
  }

  if (_profileRef) _profileRef.off('value');
  _profileRef = database.ref('kullanicilar/' + targetSafeNick);

  _profileRef.on('value', snap => {
    const isMe = _isViewingOwnProfile();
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
    if (typeof renderProfileQuizShowcase === 'function') renderProfileQuizShowcase(targetNick, targetUserData, isMe);
    if (typeof renderProfileWatchDiary === 'function') renderProfileWatchDiary(targetSafeNick, targetUserData, targetNick);
  });

  attachWallListener(targetSafeNick);
  attachCollectionsListener(targetSafeNick);
  if (typeof renderProfileCuratedLists === 'function') renderProfileCuratedLists(targetSafeNick);
  if (typeof renderProfileRatingHistogram === 'function') renderProfileRatingHistogram(targetSafeNick);
}

function renderProfileUI(data, isMe) {
  const myUser = getCurrentUser();
  const mySafeNick = toSafeNick(myUser);

  // If this profile belongs to a banned account:
  const memBox = document.getElementById('up-banned-memorial');
  if (data && data.banned && data.banned.active) {
    if (isMe && !FOUNDER_ADMINS.includes(targetSafeNick)) {
      if (typeof enforceShadowShutdown === 'function') enforceShadowShutdown(data.banned, targetSafeNick);
      return;
    }
    if (memBox) {
      const dt = data.banned.bannedAt ? new Date(data.banned.bannedAt).toLocaleDateString('tr-TR') : '—';
      memBox.innerHTML = `
        <div class="rounded-xl p-4 bg-gradient-to-r from-red-950/55 via-zinc-950/90 to-zinc-950/90 border border-red-700/50 flex flex-wrap items-center justify-between gap-3 shadow-lg">
          <div class="flex items-center gap-3 min-w-0">
            <span class="text-3xl shrink-0">🪦</span>
            <div class="min-w-0">
              <p class="font-mono text-[10px] tracking-[0.28em] text-red-400 uppercase font-bold">BU ÜYENİN FİŞİ ÇEKİLDİ · ${dt}</p>
              <p class="text-xs text-zinc-200 mt-0.5">Sebep: <strong>${escapeHtml(data.banned.reason || 'Racon ihlali')}</strong>${data.banned.epitaph ? ` — <em class="text-zinc-400">“${escapeHtml(data.banned.epitaph)}”</em>` : ''}</p>
            </div>
          </div>
          ${data.banned.inGraveyard !== false ? `
          <div class="flex items-center gap-2 shrink-0">
            <button type="button" onclick="if(typeof payRespectsToGrave==='function'){ payRespectsToGrave('${escapeAttr(targetSafeNick)}'); showToast('🫡 [F] SAYGI DURUŞU GÖNDERİLDİ!'); }" class="kf-btn kf-btn-ghost px-3 py-1.5 text-xs"><kbd class="px-1 rounded bg-white text-black font-black mr-1">F</kbd> SAYGI</button>
            <button type="button" onclick="if(typeof openGraveyardModal==='function') openGraveyardModal()" class="kf-btn kf-btn-ghost px-3 py-1.5 text-xs text-zinc-200">🪦 MEZARLIK →</button>
          </div>` : ''}
        </div>`;
      memBox.classList.remove('hidden');
    }
  } else if (memBox) {
    memBox.classList.add('hidden');
    memBox.innerHTML = '';
  }

  const shownNick = (data && data.displayNick) || (typeof getDisplayNick === 'function' ? getDisplayNick(targetSafeNick) : '') || targetNick;
  document.title = `${shownNick} | Kadavraflix Profil`;
  document.getElementById('up-name').textContent = shownNick;
  const nameEl = document.getElementById('up-name');
  if (nameEl) {
    nameEl.className = 'font-display text-5xl md:text-7xl text-white tracking-wider uppercase leading-none break-words';
    const auraCls = getNameAuraClass((data.marketAktif || {}).nameEffects);
    if (auraCls) nameEl.classList.add(auraCls);
  }
  const vip = getVipStatus(data, targetNick);
  const badgeSlot = document.getElementById('up-badge-slot');
  if (badgeSlot) {
    const bHtml = renderUserBadgeHtml((data.marketAktif || {}).badges, vip.isVip ? (data.vipCustomTag || '') : '');
    if (bHtml) {
      badgeSlot.innerHTML = bHtml;
      badgeSlot.classList.remove('hidden');
    } else {
      badgeSlot.innerHTML = '';
      badgeSlot.classList.add('hidden');
    }
  }

  // VIP Welcome Ribbon (once per profile load)
  if (vip.isVip && !_vipBannerShown) {
    _vipBannerShown = true;
    const banner = document.getElementById('vip-welcome-banner');
    if (banner) {
      banner.textContent = `💎 KADAVRA VIP PROFİLİ · ${targetNick.toUpperCase()}`;
      banner.classList.remove('hidden');
      if (window.gsap) {
        gsap.fromTo(banner, { y: -22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out' });
      }
      setTimeout(() => {
        if (window.gsap) {
          gsap.to(banner, { y: -16, opacity: 0, duration: 0.4, onComplete: () => banner.classList.add('hidden') });
        } else {
          banner.classList.add('hidden');
        }
      }, 3200);
    }
  }

  // Permanent 62-Trophy Showcase Card on Profile: Top 3 RAREST Trophies Big Pedestal + "DEVAMINI GÖR"
  const trophiesGrid = document.getElementById('up-trophies-grid');
  const trophiesCount = document.getElementById('up-trophies-count');
  const moreBtn = document.getElementById('up-trophies-more-btn');
  if (trophiesGrid && typeof ACHIEVEMENTS_CATALOG !== 'undefined') {
    const unlockedMap = data.achievements || {};
    const unlockedList = ACHIEVEMENTS_CATALOG
      .filter(a => !!unlockedMap[a.id])
      .sort((a, b) => {
        const diff = (PROFILE_RARITY_ORDER[b.tier] || 0) - (PROFILE_RARITY_ORDER[a.tier] || 0);
        if (diff !== 0) return diff;
        return (Number(unlockedMap[b.id]?.unlockedAt) || 0) - (Number(unlockedMap[a.id]?.unlockedAt) || 0);
      });

    if (trophiesCount) trophiesCount.textContent = `${unlockedList.length} / ${ACHIEVEMENTS_CATALOG.length}`;
    if (moreBtn) {
      moreBtn.textContent = unlockedList.length > 3
        ? `🏆 DEVAMINI GÖR (+${unlockedList.length - 3} KUPA DAHA · ${unlockedList.length}/${ACHIEVEMENTS_CATALOG.length}) →`
        : `🏆 TÜM BAŞARIMLARI GÖR (${unlockedList.length} / ${ACHIEVEMENTS_CATALOG.length}) →`;
    }

    if (unlockedList.length) {
      const top3 = unlockedList.slice(0, 3);
      trophiesGrid.className = top3.length === 1 ? 'grid grid-cols-1 gap-2.5' : top3.length === 2 ? 'grid grid-cols-2 gap-2.5' : 'grid grid-cols-3 gap-2.5';
      trophiesGrid.innerHTML = top3.map(a => {
        const [tLbl, tCol, tBg] = PROFILE_TIER_META[a.tier] || PROFILE_TIER_META.common;
        const canReveal = _canRevealSecretTrophy(a, isMe);
        const showIcon = canReveal ? a.icon : '🕵️';
        const showName = canReveal ? a.name : 'GİZLİ KUPA';
        const showTip = canReveal
          ? `${a.name} — ${a.desc}`
          : 'Gizli Başarım — Spoiler koruması aktif! Nasıl açıldığını görmek için önce kendin keşfet.';
        return `
          <button type="button" onclick="openProfileTrophiesModal()" title="${escapeAttr(showTip)}" class="trophy-showcase-card trophy-${a.tier} cursor-pointer">
            <span class="font-mono text-[8px] font-extrabold tracking-widest px-1.5 py-0.5 rounded border mb-2 ${tBg} ${tCol}">${tLbl}</span>
            <div class="text-4xl leading-none mb-2 drop-shadow-[0_4px_14px_rgba(0,0,0,0.9)]">${showIcon}</div>
            <p class="font-display text-base sm:text-lg text-white tracking-wider leading-tight line-clamp-2">${escapeHtml(showName)}</p>
          </button>`;
      }).join('');
    } else {
      trophiesGrid.className = 'block';
      trophiesGrid.innerHTML = '<p class="text-xs text-zinc-500 font-mono text-center py-4 bg-black/35 rounded-lg border border-dashed border-white/10">Henüz açılmış başarım yok.</p>';
    }
  }
  document.getElementById('up-rank').textContent = calculateFinalRank(data, targetNick);
  document.getElementById('up-location').textContent = data.loc || 'Yeraltı';
  document.getElementById('up-bio').textContent = data.bio || 'Henüz bir biyografi yazılmamış.';
  document.getElementById('up-stat-karma').textContent = formatKarma(data.karma, data.infiniteKarma);

  // Algorithmic Next Rank Progress Bar
  const rProg = getNextRankProgress(data.karma, data.yol, data.infiniteKarma);
  const nextLbl = document.getElementById('up-rank-next-label');
  const pctEl = document.getElementById('up-rank-pct');
  const barEl = document.getElementById('up-rank-bar');
  if (nextLbl && pctEl && barEl) {
    if (rProg.isMax) {
      nextLbl.textContent = `👑 ZİRVE RÜTBE TAMAMLANDI · ${rProg.currentRank.toUpperCase()} (1M+ KARMA)`;
      pctEl.textContent = '100%';
      barEl.style.width = '100%';
    } else {
      nextLbl.textContent = `SONRAKİ RÜTBE: ${rProg.nextRank.toUpperCase()} (${rProg.remaining.toLocaleString('tr-TR')} KARMA KALDI)`;
      pctEl.textContent = `${rProg.pct}%`;
      barEl.style.width = `${rProg.pct}%`;
    }
  }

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
  ppEl.onerror = () => { ppEl.onerror = null; ppEl.src = getAvatar(shownNick); };
  ppEl.src = data.pp || getAvatar(shownNick);
  ppEl.alt = shownNick;

  // Isolated Domain Expansion Theme Engine + Matching Themed Avatar Frame
  const aktifTema = (data.marketAktif && data.marketAktif.themes) ? data.marketAktif.themes : null;
  const aktifCerceve = (data.marketAktif && data.marketAktif.frames) ? data.marketAktif.frames : null;

  // Auto Profile Cover Fallback: custom cover -> active theme backdrop -> highest-rated movie backdrop -> 35mm booth
  const bgEl = document.getElementById('up-bg');
  const _pickAutoCover = () => {
    const themeCover = aktifTema && typeof window.getThemeArtUrl === 'function' ? window.getThemeArtUrl(aktifTema) : '';
    if (themeCover) return themeCover;
    const ratingsList = Object.values(data.ratings || {}).filter(r => r && r.backdrop_path).sort((a, b) => (b.score || 0) - (a.score || 0) || (b.ratedAt || 0) - (a.ratedAt || 0));
    if (ratingsList.length) return `https://image.tmdb.org/t/p/w1280${ratingsList[0].backdrop_path}`;
    const histList = Object.values(data.history || {}).filter(h => h && h.backdrop_path).sort((a, b) => (b.watchedAt || 0) - (a.watchedAt || 0));
    if (histList.length) return `https://image.tmdb.org/t/p/w1280${histList[0].backdrop_path}`;
    return 'assets/art/banner-arsiv.jpg';
  };
  const fallbackCoverUrl = _pickAutoCover();
  if (bgEl) {
    bgEl.onerror = () => {
      if (bgEl.dataset.fallbackApplied === '1') {
        bgEl.classList.add('hidden');
        return;
      }
      bgEl.dataset.fallbackApplied = '1';
      bgEl.src = fallbackCoverUrl;
    };
    bgEl.dataset.fallbackApplied = data.bg ? '0' : '1';
    bgEl.src = data.bg || fallbackCoverUrl;
    bgEl.classList.remove('hidden');
  }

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
  applyAvatarFrame(aktifCerceve, ppEl, overlayEl, effectiveTheme, vip.isVip && !!data.vipDualLayer);

  // Profile Background Music Dock (with VIP live spectrum)
  setupProfileMusic(data.musicUrl, data.musicTitle, vip.isVip);

  // Algorithmic Cinephile Compatibility Score when visiting another member
  computeCinephileCompatibility(data, isMe);

  // Action Buttons
  const actionsDiv = document.getElementById('up-actions');
  const newListBtn = document.getElementById('up-new-list-btn');
  if (newListBtn) newListBtn.classList.toggle('hidden', !isMe);

  if (isMe) {
    actionsDiv.innerHTML = `
      <button onclick="openWrapped2026Modal('${escapeAttr(targetSafeNick)}')" class="kf-btn px-4 py-2.5 text-base bg-[#c8a96e]/20 hover:bg-[#c8a96e]/30 border border-[#c8a96e]/55 text-[#f0ddb4]"><i data-lucide="sparkles" class="w-4 h-4"></i><span>2026 WRAPPED</span></button>
      <button onclick="openNickChangeModal()" class="kf-btn kf-btn-ghost px-4 py-2.5 text-sm !border-white/20 hover:!border-[#c8a96e]/60 text-zinc-200" title="75.000 Karma ile kod adını değiştir"><i data-lucide="badge-check" class="w-4 h-4 text-[#d4b06a]"></i><span>KOD ADI</span></button>
      <button onclick="openProfileSettings()" class="kf-btn kf-btn-white px-5 py-2.5 text-lg">PROFİLİ DÜZENLE</button>
    `;
  } else if (myUser) {
    const isFollowing = !!(data.followers && data.followers[mySafeNick]);
    actionsDiv.innerHTML = `
      <button onclick="toggleFollow()" class="kf-btn ${isFollowing ? 'kf-btn-ghost' : 'kf-btn-primary'} px-4 py-2.5 text-base">
        ${isFollowing ? '✓ TAKİP EDİLİYOR' : '+ TAKİP ET'}
      </button>
      <button onclick="giveProfileSuku()" class="kf-btn kf-btn-outline-accent px-4 py-2.5 text-base">ŞUKULA</button>
      <button onclick="openTipModal('${escapeAttr(targetNick)}')" class="kf-btn px-3.5 py-2.5 text-sm bg-amber-500/20 hover:bg-amber-500 text-amber-200 hover:text-black border border-amber-400/50">⚡ BAHŞİŞ</button>
      <button onclick="openGiftCosmeticModal('${escapeAttr(targetNick)}')" class="kf-btn px-3.5 py-2.5 text-sm bg-white/[0.08] hover:bg-white/15 text-zinc-200 border border-[#c8a96e]/45">🎁 HEDİYE</button>
      <button onclick="openWrapped2026Modal('${escapeAttr(targetNick)}')" class="kf-btn kf-btn-ghost px-3.5 py-2.5 text-sm !border-[#c8a96e]/45 text-zinc-200">✨ 2026</button>
    `;
  } else {
    actionsDiv.innerHTML = `<a href="index.html" class="kf-btn kf-btn-primary px-5 py-2.5 text-lg">GİRİŞ YAP</a>`;
  }

  // Recent History
  const histDiv = document.getElementById('up-history-feed');
  histDiv.innerHTML = '';
  let histCount = 0;
  if (data.history) {
    const hist = Object.values(data.history).filter(x => x && x.poster_path && !(typeof x.durationWatchedSec === 'number' && x.durationWatchedSec > 0 && x.durationWatchedSec < 120));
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

function filterFollowList() {
  const q = (document.getElementById('follow-list-search')?.value || '').trim().toLowerCase();
  document.querySelectorAll('#follow-list-content > a').forEach(a => {
    a.style.display = (!q || a.textContent.toLowerCase().includes(q)) ? '' : 'none';
  });
}

function filterCollectionMovies() {
  const q = (document.getElementById('cv-movies-search')?.value || '').trim().toLowerCase();
  document.querySelectorAll('#cv-movies > div[data-movie-title]').forEach(card => {
    const t = (card.dataset.movieTitle || '').toLowerCase();
    card.style.display = (!q || t.includes(q)) ? '' : 'none';
  });
}

function openFollowList(type) {
  const title = document.getElementById('follow-list-title');
  const content = document.getElementById('follow-list-content');
  const sInp = document.getElementById('follow-list-search');
  if (sInp) sInp.value = '';
  title.textContent = type === 'followers' ? 'Takipçiler' : 'Takip Edilenler';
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
          <p class="text-sm text-zinc-200 whitespace-pre-wrap break-words leading-relaxed">${formatSpoilerText(msg.mesaj || '')}</p>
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
    incrementUserStat('wallPosts', 1);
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

    const sInp = document.getElementById('cv-movies-search');
    if (sInp) sInp.value = '';
    const moviesDiv = document.getElementById('cv-movies');
    moviesDiv.innerHTML = '';
    if (col.filmler) {
      const movies = Object.values(col.filmler).sort((a, b) => (b.eklenmeTarihi || 0) - (a.eklenmeTarihi || 0));
      movies.forEach(m => {
        moviesDiv.innerHTML += `
          <div data-movie-title="${escapeAttr(m.title || '')}" class="relative group rounded-lg overflow-hidden border border-white/10 hover:border-red-500/60 bg-black">
            <img src="${IMG_BASE}w342${m.poster_path}" title="${escapeAttr(m.title || '')}" onclick="openMovieInHub('${m.id}', '${escapeAttr(m.media_type || 'movie')}')" class="w-full aspect-[2/3] object-cover cursor-pointer group-hover:scale-105 transition-transform" />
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

function switchProfileSettingsTab(tab) {
  ['kimlik', 'gorunum', 'muzik'].forEach(k => {
    const pane = document.getElementById('ps-pane-' + k);
    const btn = document.getElementById('ps-tab-' + k);
    if (pane) pane.classList.toggle('hidden', k !== tab);
    if (btn) btn.classList.toggle('active', k === tab);
  });
}

function openProfileSettings() {
  if (!targetUserData) return;
  switchProfileSettingsTab('kimlik');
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
  const psVipBox = document.getElementById('ps-vip-box');
  if (psVipBox) {
    const isVip = getVipStatus(targetUserData, targetNick).isVip;
    psVipBox.classList.toggle('hidden', !isVip);
    if (isVip) {
      const tagInp = document.getElementById('ps-vip-tag');
      if (tagInp) tagInp.value = targetUserData.vipCustomTag || '';
      const dualInp = document.getElementById('ps-vip-dual');
      if (dualInp) dualInp.checked = !!targetUserData.vipDualLayer;
    }
  }
  openBackdropModal('profile-settings-modal');
}

function closeProfileSettings() { closeBackdropModal('profile-settings-modal'); }

function saveProfileSettings() {
  const me = getCurrentUser();
  if (!me || toSafeNick(me) !== targetSafeNick) return;
  const updates = {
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
  };
  const psVipBox = document.getElementById('ps-vip-box');
  if (psVipBox && !psVipBox.classList.contains('hidden')) {
    const rawTag = (document.getElementById('ps-vip-tag')?.value || '').trim().split(/\s+/)[0] || '';
    updates.vipCustomTag = rawTag.slice(0, 16).toUpperCase();
    updates.vipDualLayer = !!document.getElementById('ps-vip-dual')?.checked;
  }
  database.ref(`kullanicilar/${targetSafeNick}`).update(updates).then(() => {
    showToast('Profilin güncellendi!');
    if (updates.musicUrl) evaluateAndUnlockAchievements({ ...targetUserData, ...updates }, me, false);
    closeProfileSettings();
  });
}

function openRanksModal() {
  const sInp = document.getElementById('ranks-search-input');
  if (sInp) sInp.value = '';
  if (typeof setRanksGuideFilter === 'function') {
    _ranksGuideUserCtx = { data: targetUserData || {}, nick: targetNick || getCurrentUser() || '' };
    setRanksGuideFilter('all');
  } else if (typeof renderModernRanksGuide === 'function') {
    renderModernRanksGuide(targetUserData || {}, targetNick || getCurrentUser() || '');
  }
  openBackdropModal('ranks-modal');
}

function closeRanksModal() { closeBackdropModal('ranks-modal'); }

/* Algorithmic Cinephile Compatibility Engine (Compares History, Watchlist, Favs & Faction) */
function computeCinephileCompatibility(otherData, isMe) {
  const card = document.getElementById('up-compat-card');
  const scoreEl = document.getElementById('up-compat-score');
  const barEl = document.getElementById('up-compat-bar');
  const verdictEl = document.getElementById('up-compat-verdict');
  const sharedEl = document.getElementById('up-compat-shared');
  const myUser = getCurrentUser();
  if (!card || isMe || !myUser) {
    card?.classList.add('hidden');
    return;
  }

  database.ref(`kullanicilar/${toSafeNick(myUser)}`).once('value').then(snap => {
    if (!snap.exists()) { card.classList.add('hidden'); return; }
    const myData = snap.val() || {};
    setActiveClickVfx((myData.marketAktif || {}).clickFx || null);

    const myMovies = new Map();
    Object.values(myData.history || {}).forEach(m => { if (m && m.id && !(typeof m.durationWatchedSec === 'number' && m.durationWatchedSec > 0 && m.durationWatchedSec < 120)) myMovies.set(String(m.id), m); });
    Object.values(myData.watchlist || {}).forEach(m => { if (m && m.id) myMovies.set(String(m.id), m); });

    const sharedMovies = [];
    const seen = new Set();
    const otherRealHist = Object.values(otherData.history || {}).filter(m => m && m.id && !(typeof m.durationWatchedSec === 'number' && m.durationWatchedSec > 0 && m.durationWatchedSec < 120));
    [...otherRealHist, ...Object.values(otherData.watchlist || {})].forEach(m => {
      if (m && m.id && myMovies.has(String(m.id)) && !seen.has(String(m.id))) {
        seen.add(String(m.id));
        sharedMovies.push(m);
      }
    });

    const myFavs = new Set(String(myData.favMovies || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean));
    const otherFavs = String(otherData.favMovies || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
    const sharedFavs = otherFavs.filter(f => myFavs.has(f)).length;

    const sameFaction = !!(myData.yol && otherData.yol && myData.yol === otherData.yol);
    let score = 18 + Math.min(48, sharedMovies.length * 14) + Math.min(20, sharedFavs * 10) + (sameFaction ? 13 : 0);
    if (!sharedMovies.length && !sharedFavs && !sameFaction) score = Math.min(34, 15 + ((myMovies.size + Object.keys(otherData.history || {}).length) % 16));
    score = Math.min(99, Math.max(12, score));

    const verdict = score >= 80
      ? '🔥 AYNI SİNEMA KANI — YERALTI RUH İKİZİ!'
      : score >= 58
        ? '⚡ GÜÇLÜ SİNEFİL UYUMU — ORTAK KÜLT ZEVK'
        : score >= 36
          ? '🎬 İLGİNÇ KESİŞİMLER — BİRBİRİNİZE DOSYA ÖNERİN'
          : '🕶️ FARKLI DÜNYALAR — KEŞFEDİLECEK YENİ ARŞİVLER';

    card.classList.remove('hidden');
    if (scoreEl) scoreEl.textContent = `${score}%`;
    if (barEl) barEl.style.width = `${score}%`;
    if (verdictEl) verdictEl.textContent = verdict + (sameFaction ? ' · AYNI YOLDAŞ' : '');
    if (sharedEl) {
      if (sharedMovies.length) {
        sharedEl.innerHTML = sharedMovies.slice(0, 6).map(m =>
          `<button onclick="openMovieInHub('${m.id}', '${escapeAttr(m.media_type || 'movie')}')" class="font-mono text-[10px] px-2.5 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 transition-colors">✓ ${escapeHtml(m.title || m.name || 'Dosya')}</button>`
        ).join('');
      } else {
        sharedEl.innerHTML = '<span class="font-mono text-[10px] text-zinc-500">Henüz ortak izlenen dosya kaydı yok.</span>';
      }
    }
  });
}

function openProfileTrophiesModal() {
  if (!targetUserData || typeof ACHIEVEMENTS_CATALOG === 'undefined') return;
  _profileAchCat = 'all';
  const ptmInp = document.getElementById('ptm-search-input');
  if (ptmInp) ptmInp.value = '';
  const titleEl = document.getElementById('ptm-title');
  if (titleEl) titleEl.innerHTML = `🏆 ${escapeHtml(targetNick.toUpperCase())} <span class="text-[#e2caa0]">KUPALARI</span>`;
  renderProfileTrophiesModal();
  openBackdropModal('profile-trophies-modal');
}

function closeProfileTrophiesModal() {
  closeBackdropModal('profile-trophies-modal');
}

function setProfileTrophyCat(catId) {
  _profileAchCat = catId || 'all';
  renderProfileTrophiesModal();
}

function renderProfileTrophiesModal() {
  const bar = document.getElementById('ptm-filter-bar');
  const grid = document.getElementById('ptm-grid');
  const countEl = document.getElementById('ptm-count');
  if (!bar || !grid) return;

  const unlockedMap = (targetUserData && targetUserData.achievements) ? targetUserData.achievements : {};
  const unlockedTotal = ACHIEVEMENTS_CATALOG.filter(a => !!unlockedMap[a.id]).length;
  if (countEl) countEl.textContent = `${unlockedTotal} / ${ACHIEVEMENTS_CATALOG.length}`;

  bar.innerHTML = ACHIEVEMENT_CATEGORIES.map(c => {
    const active = _profileAchCat === c.id;
    const catList = c.id === 'all' ? ACHIEVEMENTS_CATALOG : ACHIEVEMENTS_CATALOG.filter(a => a.cat === c.id);
    const catUnlocked = catList.filter(a => !!unlockedMap[a.id]).length;
    return `
      <button type="button" onclick="setProfileTrophyCat('${c.id}')" class="px-3 py-1.5 rounded-lg font-mono text-[10px] sm:text-[11px] border transition-colors ${
        active
          ? 'bg-white/[0.08] border-[#c8a96e]/45 text-white font-bold shadow-[0_0_16px_rgba(200,169,110,0.17)]'
          : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white'
      }">${c.label} <span class="opacity-75">(${catUnlocked}/${catList.length})</span></button>
    `;
  }).join('');

  const isMeProfile = _isViewingOwnProfile();
  const ptmQ = (document.getElementById('ptm-search-input')?.value || '').trim().toLowerCase();
  let list = (_profileAchCat === 'all' ? [...ACHIEVEMENTS_CATALOG] : ACHIEVEMENTS_CATALOG.filter(a => a.cat === _profileAchCat));
  if (ptmQ) {
    list = list.filter(a => {
      const isSec = _isSecretAch(a);
      const canReveal = _canRevealSecretTrophy(a, isMeProfile);
      if (isSec && !canReveal) {
        return ('gizli başarım').includes(ptmQ);
      }
      return (a.name || '').toLowerCase().includes(ptmQ) || (a.desc || '').toLowerCase().includes(ptmQ);
    });
  }
  list.sort((a, b) => {
    const uDiff = (unlockedMap[b.id] ? 1 : 0) - (unlockedMap[a.id] ? 1 : 0);
    if (uDiff !== 0) return uDiff;
    return (PROFILE_RARITY_ORDER[b.tier] || 0) - (PROFILE_RARITY_ORDER[a.tier] || 0);
  });
  if (!list.length) {
    grid.innerHTML = `<p class="col-span-full text-center font-mono text-xs text-zinc-500 py-10">“${escapeHtml(ptmQ)}” ile eşleşen kupa bulunamadı.</p>`;
    return;
  }
  grid.innerHTML = list.map(a => {
    const info = unlockedMap[a.id];
    const isUnlocked = !!info;
    const isSec = _isSecretAch(a);
    const canReveal = _canRevealSecretTrophy(a, isMeProfile);
    const isSecretSpoilerShield = !!(isSec && isUnlocked && !canReveal);
    const isSecretLocked = !!(isSec && !isUnlocked && !canReveal);
    const [tLbl, tCol] = PROFILE_TIER_META[a.tier] || PROFILE_TIER_META.common;
    const dt = (isUnlocked && info.unlockedAt)
      ? new Date(info.unlockedAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' })
      : 'KİLİTLİ';
    const shownIcon = isUnlocked ? (canReveal ? a.icon : '🕵️') : (isSecretLocked ? '❓' : '🔒');
    const shownName = (isSecretSpoilerShield || isSecretLocked) ? 'GİZLİ BAŞARIM' : a.name;
    // Başkasının profilinde hem açılmış hem kilitli gizli kupalarda ipucu bile gösterilmez (eleme yoluyla spoiler önlenir!)
    const shownDesc = isSecretSpoilerShield
      ? '🔒 Spoiler koruması: Bu üye gizli bir başarım açtı. Ne olduğunu görmek için önce kendin keşfet!'
      : isSecretLocked
        ? (isMeProfile ? `🕵️ İpucu: ${a.hint || 'Keşfedilmeyi bekliyor...'}` : '🔒 Gizli başarım — yalnızca kilidini açanlar içeriğini görebilir.')
        : a.desc;
    return `
      <div class="rounded-xl p-3.5 border transition-all flex gap-3 items-start ${
        isUnlocked
          ? `bg-[#120b1f] trophy-${a.tier}`
          : (isSecretLocked ? 'bg-black/55 border-white/15 opacity-75' : 'bg-black/40 border-white/10 opacity-50 grayscale-[0.5]')
      }">
        <div class="w-11 h-11 rounded-lg bg-black/60 border border-white/15 flex items-center justify-center text-2xl shrink-0">${shownIcon}</div>
        <div class="min-w-0 flex-1">
          <div class="flex items-center justify-between gap-2">
            <h4 class="font-display text-xl text-white tracking-wider truncate leading-none">${escapeHtml(shownName)}${isSecretSpoilerShield ? ' <span class="font-mono text-[8px] px-1.5 py-0.5 rounded bg-white/[0.08] text-[#e2caa0] align-middle">GİZLİ</span>' : ''}</h4>
            <span class="font-mono text-[9px] font-bold ${tCol} shrink-0">${tLbl}</span>
          </div>
          <p class="text-[11px] ${(isSecretSpoilerShield || isSecretLocked) ? 'text-zinc-200/75 italic' : 'text-zinc-400'} leading-snug mt-1">${escapeHtml(shownDesc)}</p>
          <p class="font-mono text-[9px] mt-2 ${isUnlocked ? 'text-emerald-400' : 'text-zinc-500'}">${isUnlocked ? `✓ AÇILDI · ${dt}` : (isSecretLocked ? '🕵️ GİZLİ KEŞİF' : 'HENÜZ AÇILMADI')}</p>
        </div>
      </div>
    `;
  }).join('');
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const openBackdrops = Array.from(document.querySelectorAll('.kf-modal-backdrop.open'));
    if (openBackdrops.length) {
      openBackdrops.sort((a, b) => (parseInt(getComputedStyle(b).zIndex, 10) || 0) - (parseInt(getComputedStyle(a).zIndex, 10) || 0));
      closeBackdropModal(openBackdrops[0].id);
      return;
    }
    closeFollowList();
    closeCollectionView();
    closeProfileSettings();
    closeRanksModal();
    closeProfileTrophiesModal();
    closeBackdropModal('watch-diary-modal');
  }
});

document.addEventListener('DOMContentLoaded', bootProfilePage);
