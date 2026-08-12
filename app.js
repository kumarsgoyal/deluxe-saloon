const tracks = [
  { youtubeId: 'N0jnLZxYwYc', title: 'Mujhse Mohabbat Ka Izhaar Karta', artist: 'Satrang Music Official'        },
  { youtubeId: '3NWMK2MRqIk', title: 'Tumsa Koi Pyaara',                  artist: 'Kumar Sanu & Alka Yagnik'    },
  { youtubeId: 'bga_0ziOOfQ', title: 'Woh Meri Neend Mera Chain',          artist: 'Sadhana Sargam'              },
  { youtubeId: 'oFxbBeYhLqM', title: 'Saaton Janam Main Tere',             artist: 'Kumar Sanu & Alka Yagnik'    },
  { youtubeId: 'nNhv8A_rJTg', title: 'Oye Raju Pyar Na Kariyo',            artist: 'Melody Vibe'                 },
  { youtubeId: 'd3lZvNexPL0', title: 'Bahut Pyar Karte Hain',              artist: 'Saajan'                      },
  { youtubeId: 'CTuvMubzXpU', title: 'Jeeta Tha Jiske Liye',               artist: 'Kumar Sanu & Alka Yagnik'    },
  { youtubeId: 'i1IsLVz6T9Q', title: 'Dard Karaara',                       artist: 'Kumar Sanu & Sadhana Sargam' },
  { youtubeId: '5y_TCKNzAMI', title: 'Tumse Milne Ko Dil',                 artist: 'Alka Yagnik & Kumar Sanu'    },
  { youtubeId: 'XWKazQwFFdY', title: 'Tere Dard Se Dil Aabad Raha',        artist: 'Deewana'                     },
  { youtubeId: '9f6GhUb-WdM', title: 'Dil Cheer Ke Dekh',                  artist: 'Divya Bharti'                },
  { youtubeId: 'rMbQufI9xQw', title: 'Premi Aashiq Aawaara',               artist: 'Kumar Sanu'                  },
  { youtubeId: 'Mfeg92XPXik', title: 'Dil Diwana',                         artist: 'Dilwale Dulhania Le Jayenge' },
];

let idx       = 0;
let ytPlayer  = null;
let isPlaying = false;
let seekDrag  = false;

const titleEl   = document.getElementById('track-title');
const artistEl  = document.getElementById('track-artist');
const coverArea = document.getElementById('cover-area');
const spinner   = document.getElementById('album-spinner');
const playBtn   = document.getElementById('play-btn');
const playIcon  = document.getElementById('play-icon');
const pauseIcon = document.getElementById('pause-icon');
const seekFill  = document.getElementById('seek-fill');
const seekThumb = document.getElementById('seek-thumb');
const seekWrap  = document.getElementById('seek-wrap');
const curTimeEl = document.getElementById('cur-time');
const totTimeEl = document.getElementById('tot-time');

function fmt(s) {
  if (!isFinite(s) || s < 0) return '0:00';
  return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
}

function setPlayingUI(val) {
  isPlaying = val;
  playBtn.setAttribute('aria-pressed', String(val));
  playIcon.style.display  = val ? 'none' : '';
  pauseIcon.style.display = val ? ''     : 'none';
  spinner.classList.toggle('playing', val);
}

function renderCover(track) {
  const vid      = track.youtubeId;
  const imgStyle = 'width:100%;height:100%;object-fit:cover;display:block';
  coverArea.innerHTML = `<img
    src="https://saloon.wtf/covers/${vid}.jpg"
    style="${imgStyle}"
    alt="${track.title}"
    onerror="this.src='https://img.youtube.com/vi/${vid}/hqdefault.jpg';this.onerror=null"
  />`;
}

function loadTrack(autoplay) {
  const t = tracks[idx];
  titleEl.textContent  = t.title;
  artistEl.textContent = t.artist;
  renderCover(t);
  seekFill.style.width  = '0%';
  seekThumb.style.left  = '0%';
  curTimeEl.textContent = '0:00';
  totTimeEl.textContent = '0:00';
  if (!ytPlayer) return;
  if (autoplay) ytPlayer.loadVideoById(t.youtubeId);
  else          ytPlayer.cueVideoById(t.youtubeId);
}

function go(n) {
  idx = ((n % tracks.length) + tracks.length) % tracks.length;
  loadTrack(isPlaying);
}

// ── YouTube IFrame API ──
window.onYouTubeIframeAPIReady = function () {
  ytPlayer = new YT.Player('yt-player', {
    height: '180', width: '320',
    videoId: tracks[0].youtubeId,
    playerVars: { controls: 0, disablekb: 1, playsinline: 1, rel: 0, modestbranding: 1 },
    events: {
      onReady() {
        playBtn.disabled = false;
        loadTrack(false);
      },
      onStateChange(e) {
        const S = YT.PlayerState;
        if (e.data === S.PLAYING) setPlayingUI(true);
        if (e.data === S.PAUSED)  setPlayingUI(false);
        if (e.data === S.ENDED)   go(idx + 1);
      },
      onError() { go(idx + 1); },
    },
  });
};

const s = document.createElement('script');
s.src = 'https://www.youtube.com/iframe_api';
document.head.appendChild(s);

// ── Progress bar ──
setInterval(() => {
  if (!ytPlayer || !ytPlayer.getCurrentTime || seekDrag) return;
  const cur = ytPlayer.getCurrentTime() || 0;
  const dur = ytPlayer.getDuration()    || 0;
  const pct = dur > 0 ? (cur / dur) * 100 : 0;
  seekFill.style.width  = pct + '%';
  seekThumb.style.left  = pct + '%';
  curTimeEl.textContent = fmt(cur);
  totTimeEl.textContent = fmt(dur);
}, 400);

// ── Controls ──
playBtn.addEventListener('click', () => {
  if (!ytPlayer) return;
  if (isPlaying) { ytPlayer.pauseVideo(); setPlayingUI(false); }
  else           { ytPlayer.playVideo();  setPlayingUI(true);  }
});
document.getElementById('next-btn').addEventListener('click', () => go(idx + 1));
document.getElementById('prev-btn').addEventListener('click', () => {
  if ((ytPlayer?.getCurrentTime() || 0) > 3) ytPlayer.seekTo(0, true);
  else go(idx - 1);
});

// ── Seek ──
function applySeek(e) {
  const rect = seekWrap.getBoundingClientRect();
  const pct  = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  if (ytPlayer?.getDuration) ytPlayer.seekTo(pct * ytPlayer.getDuration(), true);
  seekFill.style.width = (pct * 100) + '%';
  seekThumb.style.left = (pct * 100) + '%';
}
seekWrap.addEventListener('mousedown',  e => { seekDrag = true; applySeek(e); });
seekWrap.addEventListener('touchstart', e => { seekDrag = true; applySeek(e.touches[0]); e.preventDefault(); }, { passive: false });

// ── Keyboard shortcuts ──
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  if (e.key === ' ' || e.key === 'k') { e.preventDefault(); playBtn.click(); }
  if (e.key === 'ArrowRight') ytPlayer?.seekTo((ytPlayer.getCurrentTime() || 0) + 10, true);
  if (e.key === 'ArrowLeft')  ytPlayer?.seekTo(Math.max(0, (ytPlayer.getCurrentTime() || 0) - 10), true);
  if (e.key === 'n') go(idx + 1);
  if (e.key === 'p') go(idx - 1);
});

// ── IST clock ──
const istFmt = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true,
});
const clockEl = document.getElementById('ist-clock');
function tickClock() {
  const parts  = istFmt.formatToParts(new Date());
  const hour   = parts.find(p => p.type === 'hour')?.value      ?? '';
  const minute = parts.find(p => p.type === 'minute')?.value    ?? '';
  const period = parts.find(p => p.type === 'dayPeriod')?.value ?? '';
  clockEl.innerHTML = `${hour}<span class="blink">:</span>${minute} <span style="color:rgba(255,255,255,0.7)">${period}</span>`;
}
tickClock();
setInterval(tickClock, 1000);


// ── Rain ──
const rainCanvas = document.getElementById('rain-canvas');
const rCtx       = rainCanvas.getContext('2d');
let   rainOn     = false;
let   rainRaf    = null;
let   drops      = [];

function initRain() {
  rainCanvas.width  = window.innerWidth;
  rainCanvas.height = window.innerHeight;
  drops = Array.from({ length: 200 }, () => ({
    x:     Math.random() * rainCanvas.width,
    y:     Math.random() * rainCanvas.height,
    len:   12 + Math.random() * 18,
    speed: 9  + Math.random() * 11,
    op:    0.18 + Math.random() * 0.45,
  }));
}

function drawRain() {
  rCtx.clearRect(0, 0, rainCanvas.width, rainCanvas.height);
  for (const d of drops) {
    rCtx.beginPath();
    rCtx.strokeStyle = `rgba(180,220,255,${d.op})`;
    rCtx.lineWidth   = 1;
    rCtx.moveTo(d.x, d.y);
    rCtx.lineTo(d.x - d.len * 0.18, d.y + d.len);
    rCtx.stroke();
    d.y += d.speed;
    d.x -= d.speed * 0.18;
    if (d.y > rainCanvas.height) {
      d.y = -d.len;
      d.x = Math.random() * rainCanvas.width;
    }
  }
  if (rainOn) rainRaf = requestAnimationFrame(drawRain);
}

document.getElementById('rain-btn').addEventListener('click', () => {
  rainOn = !rainOn;
  if (rainOn) {
    initRain();
    rainCanvas.style.display = 'block';
    drawRain();
  } else {
    cancelAnimationFrame(rainRaf);
    rainCanvas.style.display = 'none';
    rCtx.clearRect(0, 0, rainCanvas.width, rainCanvas.height);
  }
});
window.addEventListener('resize', () => { if (rainOn) initRain(); });

// ── Day / Night toggle ──
const nightBg     = document.getElementById('hero-bg-night');
const themeToggle = document.getElementById('theme-toggle');
const iconMoon    = document.getElementById('icon-moon');
const iconSun     = document.getElementById('icon-sun');
const themeLabel  = document.getElementById('theme-label');
let   isNight     = false;

themeToggle.addEventListener('click', () => {
  isNight = !isNight;
  nightBg.classList.toggle('is-night', isNight);
  iconMoon.style.display  = isNight ? 'none' : '';
  iconSun.style.display   = isNight ? ''     : 'none';
  themeLabel.textContent  = isNight ? 'Day'  : 'Night';
  themeToggle.setAttribute('aria-label', isNight ? 'Switch to day' : 'Switch to night');
});


// ── Volume control ──
const volBtn    = document.getElementById('vol-btn');
const volIcon   = document.getElementById('vol-icon');
const volumeRow = document.getElementById('volume-row');
const volWrap   = document.getElementById('vol-wrap');
const volFill   = document.getElementById('vol-fill');
const volThumb  = document.getElementById('vol-thumb');
let volDrag = false;
let currentVol  = 100;

function updateVolIcon(vol) {
  if (vol === 0) {
    volIcon.innerHTML = '<path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>';
  } else if (vol < 50) {
    volIcon.innerHTML = '<path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>';
  } else {
    volIcon.innerHTML = '<path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>';
  }
}

function applyVolSeek(e) {
  const rect = volWrap.getBoundingClientRect();
  const pct  = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  currentVol  = Math.round(pct * 100);
  volFill.style.width  = (pct * 100) + '%';
  volThumb.style.left  = (pct * 100) + '%';
  updateVolIcon(currentVol);
  if (!ytPlayer) return;
  if (currentVol === 0) ytPlayer.mute();
  else { ytPlayer.unMute(); ytPlayer.setVolume(currentVol); }
}

volWrap.addEventListener('mousedown',  e => { volDrag = true; applyVolSeek(e); });
volWrap.addEventListener('touchstart', e => { volDrag = true; applyVolSeek(e.touches[0]); e.preventDefault(); }, { passive: false });

document.addEventListener('mousemove', e  => { if (seekDrag) applySeek(e);            if (volDrag) applyVolSeek(e); });
document.addEventListener('mouseup',   () => { seekDrag = false; volDrag = false; });
document.addEventListener('touchmove', e  => {
  if (seekDrag) { applySeek(e.touches[0]);    e.preventDefault(); }
  if (volDrag)  { applyVolSeek(e.touches[0]); e.preventDefault(); }
}, { passive: false });
document.addEventListener('touchend',  () => { seekDrag = false; volDrag = false; });

volBtn.addEventListener('click', () => volumeRow.classList.toggle('open'));

// ── Online counter ──
let onlineCount = 30;
const countEl   = document.getElementById('online-count');
(function tick() {
  const bias  = onlineCount < 36 ? 0.58 : 0.42;
  const dir   = Math.random() < bias ? 1 : -1;
  onlineCount = Math.max(14, Math.min(58, onlineCount + dir * (1 + Math.floor(3 * Math.random()))));
  countEl.textContent = onlineCount;
  setTimeout(tick, 2500 + 3500 * Math.random());
})();
