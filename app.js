'use strict';
/* Countdown target: 2027-01-01 00:00 Africa/Lagos (WAT = UTC+1, no DST). */
var TARGET = Date.UTC(2026, 11, 31, 23, 0, 0);
var HEAVY_START = TARGET - 2 * 60 * 60 * 1000; /* 22:00 WAT Dec 31 */
var HEAVY_END = TARGET + 60 * 60 * 1000;       /* 01:00 WAT Jan 1 */
var PEAK_END = TARGET + 60 * 1000;             /* first minute of 2027 */

function phaseAt(now) {
  if (now < HEAVY_START) return { state: 'counting', fireworks: 'light' };
  if (now < TARGET) return { state: 'counting', fireworks: 'heavy' };
  if (now < PEAK_END) return { state: 'celebration', fireworks: 'peak' };
  if (now < HEAVY_END) return { state: 'celebration', fireworks: 'heavy' };
  return { state: 'celebration', fireworks: 'calm' };
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { phaseAt: phaseAt, TARGET: TARGET, HEAVY_START: HEAVY_START, HEAVY_END: HEAVY_END };
}
if (typeof document === 'undefined') { /* node test harness */ }
else { init(); }

function init() {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PHRASES = ['the new year', 'the new month', 'your best year yet', 'new beginnings',
    'answered prayers', 'good health', 'peace of mind', 'favour everywhere you go',
    'a year of open doors', 'joy that stays'];

  /* ---------- rotating headline ---------- */
  var phraseIdx = 0, celebrated = false;
  function rotate() {
    if (document.hidden) return;
    var el = document.getElementById(celebrated ? 'rotator-sub' : 'rotator');
    if (!el) return;
    el.classList.add('out');
    setTimeout(function () {
      phraseIdx = (phraseIdx + 1) % PHRASES.length;
      el.textContent = PHRASES[phraseIdx];
      el.classList.remove('out');
    }, reduced ? 0 : 360);
  }
  setInterval(rotate, 3000);

  /* ---------- countdown / celebration flip ---------- */
  var els = {
    eyebrow: document.getElementById('eyebrow'), headline: document.getElementById('headline'),
    sub: document.getElementById('rotating-sub'), wish: document.getElementById('wish'),
    countdown: document.getElementById('countdown'), tz: document.getElementById('tz'),
    daysWrap: document.getElementById('unit-days'),
    d: document.getElementById('cd-days'), h: document.getElementById('cd-hours'),
    m: document.getElementById('cd-minutes'), s: document.getElementById('cd-seconds')
  };
  function pad(n) { return String(n).padStart(2, '0'); }
  function celebrate() {
    if (celebrated) return;
    celebrated = true;
    els.eyebrow.textContent = 'Joel wishes everyone a Happy New Year';
    els.headline.innerHTML = 'Happy New Year <span class="gold">2027</span>';
    els.sub.hidden = false;
    document.getElementById('rotator-sub').textContent = PHRASES[phraseIdx];
    els.wish.hidden = false;
    els.countdown.hidden = true;
    els.tz.textContent = 'Midnight in Lagos — welcome to 2027 🎆';
    document.title = 'Happy New Year 2027 — with love, Joel';
    burstSalvo(14);
  }
  function tick() {
    var now = Date.now();
    var diff = TARGET - now;
    if (diff <= 0) { celebrate(); return; }
    var totalSec = Math.floor(diff / 1000);
    var days = Math.floor(totalSec / 86400);
    els.daysWrap.hidden = days === 0;
    els.d.textContent = days;
    els.h.textContent = pad(Math.floor(totalSec % 86400 / 3600));
    els.m.textContent = pad(Math.floor(totalSec % 3600 / 60));
    els.s.textContent = pad(totalSec % 60);
  }
  tick();
  setInterval(tick, 250);

  /* ---------- photo slideshow (photos.json manifest) ---------- */
  var slides = [document.getElementById('slide-a'), document.getElementById('slide-b')];
  var photos = [{ src: 'photos/photo-01.jpg', alt: slides[0].alt }];
  var photoIdx = 0, front = 0;
  function preload(src) { var i = new Image(); i.src = src; }
  function showNext() {
    if (document.hidden || photos.length < 2) return;
    photoIdx = (photoIdx + 1) % photos.length;
    var next = slides[1 - front], cur = slides[front];
    var p = photos[photoIdx];
    next.onload = function () {
      next.alt = p.alt || '';
      next.removeAttribute('aria-hidden');
      next.classList.remove('kenburns'); void next.offsetWidth;
      if (!reduced) next.classList.add('kenburns');
      next.classList.add('is-active');
      cur.classList.remove('is-active');
      cur.setAttribute('aria-hidden', 'true');
      front = 1 - front;
      preload(photos[(photoIdx + 1) % photos.length].src);
    };
    next.src = p.src;
  }
  fetch('photos.json').then(function (r) { return r.json(); }).then(function (list) {
    if (Array.isArray(list) && list.length) {
      photos = list;
      /* Keep the strong first photo, shuffle the rest per visit for variety.
         Only current + next are ever preloaded, never the whole set. */
      for (var i = photos.length - 1; i > 1; i--) {
        var j = 1 + Math.floor(Math.random() * i);
        var tmp = photos[i]; photos[i] = photos[j]; photos[j] = tmp;
      }
      if (photos[1]) preload(photos[1].src);
    }
  }).catch(function () { /* keep the single built-in photo */ });
  if (!reduced) {
    slides[0].classList.add('kenburns');
    setInterval(showNext, 4200);
  }

  /* ---------- share ---------- */
  var shareText = 'Joel wishes you a Happy New Year 🎆 Count down to 2027 with me: ';
  var wa = document.getElementById('share-whatsapp');
  wa.href = 'https://wa.me/?text=' + encodeURIComponent(shareText + window.location.href);
  var copyBtn = document.getElementById('copy-link');
  copyBtn.addEventListener('click', function () {
    function done() {
      copyBtn.textContent = 'Link copied ✓';
      setTimeout(function () { copyBtn.textContent = 'Copy link'; }, 2200);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(window.location.href).then(done, function () { fallback(); });
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = window.location.href; document.body.appendChild(ta);
      ta.select(); try { document.execCommand('copy'); } catch (e) {}
      ta.remove(); done();
    }
  });

  /* ---------- fireworks ---------- */
  var canvas = document.getElementById('fireworks');
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, rockets = [], particles = [];
  var smallScreen = Math.min(window.innerWidth, window.innerHeight) < 640;
  var MAX_PARTICLES = smallScreen ? 320 : 850;
  var COLORS = ['#f5c451', '#ffd97a', '#ff8a5c', '#ff5c7a', '#7ae0ff', '#b18cff', '#8dffb0', '#ffffff'];
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, smallScreen ? 1.5 : 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  function launch(x) {
    if (reduced) return;
    rockets.push({
      x: x != null ? x : W * (0.12 + Math.random() * 0.76),
      y: H + 6, vy: -(H * 0.011 + Math.random() * H * 0.004),
      targetY: H * (0.14 + Math.random() * 0.34),
      color: COLORS[Math.floor(Math.random() * COLORS.length)]
    });
  }
  function explode(r) {
    var count = smallScreen ? 42 : 74;
    for (var i = 0; i < count; i++) {
      if (particles.length >= MAX_PARTICLES) break;
      var a = Math.random() * Math.PI * 2;
      var sp = 1 + Math.random() * (smallScreen ? 3.4 : 4.6);
      particles.push({
        x: r.x, y: r.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 1, decay: 0.008 + Math.random() * 0.012,
        color: Math.random() < 0.25 ? '#ffffff' : r.color,
        size: 1.4 + Math.random() * 1.8
      });
    }
  }
  function burstSalvo(n) {
    if (reduced) return;
    for (var i = 0; i < n; i++) setTimeout(launch, i * 160);
  }
  var lastLaunch = 0;
  function spawnLogic() {
    var now = Date.now();
    var mode = phaseAt(now).fireworks;
    var gap = mode === 'peak' ? 200 : mode === 'heavy' ? 480 : mode === 'light' ? 3000 : 4500;
    if (now - lastLaunch >= gap) {
      lastLaunch = now;
      launch();
      if (mode === 'peak' && Math.random() < 0.6) launch();
    }
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden || reduced) return;
    spawnLogic();
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    rockets = rockets.filter(function (r) {
      r.y += r.vy; r.vy += 0.045;
      ctx.fillStyle = r.color;
      ctx.beginPath(); ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2); ctx.fill();
      if (r.y <= r.targetY || r.vy >= -1) { explode(r); return false; }
      return true;
    });
    particles = particles.filter(function (p) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.035; p.vx *= 0.985; p.life -= p.decay;
      if (p.life <= 0) return false;
      ctx.globalAlpha = Math.max(p.life, 0);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      return true;
    });
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  if (!reduced) {
    requestAnimationFrame(frame);
    setTimeout(launch, 600);
    document.querySelector('.hero').addEventListener('pointerdown', function (e) {
      if (e.target.closest('a,button')) return;
      launch(e.clientX);
    });
  }
}
