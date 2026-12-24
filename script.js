(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var $ = function (id) { return document.getElementById(id); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Footer year ---------- */
  $('year').textContent = new Date().getFullYear();

  /* ---------- Twinkling stars ---------- */
  var starBox = $('stars');
  for (var i = 0; i < 70; i++) {
    var s = document.createElement('i');
    s.style.left = Math.random() * 100 + '%';
    s.style.top = Math.random() * 100 + '%';
    s.style.animationDelay = (Math.random() * 3) + 's';
    s.style.animationDuration = (2 + Math.random() * 3) + 's';
    starBox.appendChild(s);
  }

  /* ---------- Tree lights and baubles ---------- */
  var colors = ['#ff4d5e', '#ffd35a', '#4dc3ff', '#7dff9a', '#ff8ad8', '#ffffff'];
  var lightsG = $('lights'), baublesG = $('baubles');
  var rows = [[150, 60, 8], [150, 110, 14], [150, 170, 20], [150, 250, 30], [150, 320, 36]];
  var n = 0;
  rows.forEach(function (r) {
    var count = 6 + Math.round(r[2] / 6);
    for (var k = 0; k < count; k++) {
      var c = document.createElementNS(NS, 'circle');
      var spread = (k / (count - 1) - 0.5) * 2;
      c.setAttribute('cx', 150 + spread * (r[2] * 2.9 + 14));
      c.setAttribute('cy', r[1] + Math.abs(spread) * 22 + (k % 2) * 6);
      c.setAttribute('r', 4.5);
      c.setAttribute('fill', colors[n % colors.length]);
      c.setAttribute('class', 'bulb');
      c.style.animationDelay = (n * 0.23 % 1.6) + 's';
      c.style.filter = 'drop-shadow(0 0 5px ' + colors[n % colors.length] + ')';
      lightsG.appendChild(c);
      n++;
    }
  });
  [[120, 120], [180, 110], [95, 200], [205, 195], [150, 160], [70, 285], [230, 285], [150, 300], [110, 245], [190, 250]].forEach(function (p, idx) {
    var b = document.createElementNS(NS, 'circle');
    b.setAttribute('cx', p[0]); b.setAttribute('cy', p[1]); b.setAttribute('r', 8);
    b.setAttribute('fill', idx % 2 ? '#c8102e' : '#f5c451');
    b.setAttribute('stroke', '#fff'); b.setAttribute('stroke-opacity', '.5');
    b.setAttribute('class', 'bauble');
    b.style.animationDelay = (idx * 0.3) + 's';
    baublesG.appendChild(b);
  });

  /* ---------- Snowfall (canvas) ---------- */
  var canvas = $('snow'), ctx = canvas.getContext('2d'), flakes = [], W = 0, H = 0, wind = 0;
  function resize() {
    var dpr = window.devicePixelRatio || 1;
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var target = Math.min(180, Math.floor(W / 7));
    while (flakes.length < target) flakes.push(makeFlake(true));
    flakes.length = target;
  }
  function makeFlake(randomY) {
    return { x: Math.random() * W, y: randomY ? Math.random() * H : -10, r: 1 + Math.random() * 3.2,
             v: 0.6 + Math.random() * 1.6, p: Math.random() * Math.PI * 2, o: 0.4 + Math.random() * 0.6 };
  }
  function tick() {
    ctx.clearRect(0, 0, W, H);
    wind = Math.sin(Date.now() / 4000) * 0.6;
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.p += 0.02;
      f.y += f.v; f.x += Math.sin(f.p) * 0.6 + wind;
      if (f.y > H + 10 || f.x < -20 || f.x > W + 20) flakes[i] = makeFlake(false);
      ctx.beginPath();
      ctx.fillStyle = 'rgba(255,255,255,' + f.o + ')';
      ctx.shadowBlur = f.r * 2; ctx.shadowColor = '#fff';
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  window.addEventListener('resize', resize);
  resize();
  if (!reduceMotion) tick();

  /* ---------- Greetings ---------- */
  var letters = [
    'Merry Christmas! 🎄\n\nMay your home be filled with love, your heart with joy, and your days with happiness. Wishing you a magical season and a bright new year!',
    'May the glow of this season light up your life with warmth, laughter and peace. You deserve every bit of joy Christmas brings. ✨',
    'Sending you cozy wishes, sweet moments, and all the happiness of the holidays. Thank you for making the world a little brighter. 🎁',
    'May your Christmas sparkle with kindness, glow with love, and end with everything you hoped for. ❄️',
    'Joy to the world, and joy to you! May every day of the year ahead feel a little like Christmas morning. 🔔'
  ];
  var tIdx = 0, current = '';
  var greetText = $('greetText'), statusEl = $('status');
  function show(i, animate) {
    var text = letters[i % letters.length];
    current = text + '\n\nWith love, Hohoih R';
    greetText.textContent = text;
    statusEl.textContent = '';
    if (animate) {
      greetText.classList.remove('swap'); void greetText.offsetWidth; greetText.classList.add('swap');
      burst();
    }
  }
  show(0, false);
  $('newBtn').addEventListener('click', function () { show(++tIdx, true); });
  var box = $('surpriseBtn'), boxT;
  box.addEventListener('click', function () {
    clearTimeout(boxT);
    box.classList.add('open');
    setTimeout(function () { show(++tIdx, true); }, 650);
    boxT = setTimeout(function () { box.classList.remove('open'); }, 4500);
  });

  function note(msg) { statusEl.textContent = msg; }
  function fallbackCopy(text) {
    var t = document.createElement('textarea');
    t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(t);
    return ok;
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }
  $('copyBtn').addEventListener('click', function () {
    copyText(current).then(function (ok) { note(ok ? 'Greeting copied! 🎄' : 'Could not copy. Please select the text and copy it manually.'); });
  });
  $('shareBtn').addEventListener('click', function () {
    if (navigator.share) {
      navigator.share({ title: 'Merry Christmas!', text: current, url: location.href.indexOf('http') === 0 ? location.href : undefined })
        .catch(function (err) { if (err && err.name !== 'AbortError') note('Sharing failed. Try Copy instead.'); });
    } else {
      copyText(current).then(function (ok) { note(ok ? 'Sharing isn\u2019t supported here, so the greeting was copied instead.' : 'Sharing isn\u2019t supported. Please copy the text manually.'); });
    }
  });

  /* Confetti-like sparkle burst */
  function burst() {
    if (reduceMotion) return;
    var emojis = ['✨', '⭐', '🎄', '❄️', '🎁'];
    for (var i = 0; i < 18; i++) {
      var el = document.createElement('span');
      el.textContent = emojis[i % emojis.length];
      el.style.cssText = 'position:fixed;z-index:30;pointer-events:none;left:50%;top:50%;font-size:' + (16 + Math.random() * 18) + 'px;transition:transform 1.4s cubic-bezier(.1,.8,.3,1),opacity 1.4s;';
      document.body.appendChild(el);
      (function (e) {
        var a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 220;
        requestAnimationFrame(function () {
          e.style.transform = 'translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d + 80) + 'px) rotate(' + (Math.random() * 360) + 'deg)';
          e.style.opacity = '0';
        });
        setTimeout(function () { e.remove(); }, 1500);
      })(el);
    }
  }

  /* ---------- Countdown ---------- */
  var cdNote = $('cdNote');
  function pad(v) { return String(v).padStart(2, '0'); }
  function updateCountdown() {
    var now = new Date(), y = now.getFullYear();
    var isDay = now.getMonth() === 11 && now.getDate() === 25;
    var target = new Date(y, 11, 25, 0, 0, 0);
    if (now > target) target = new Date(y + 1, 11, 25, 0, 0, 0);
    var diff = isDay ? 0 : target - now;
    var d = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24,
        m = Math.floor(diff / 6e4) % 60, s = Math.floor(diff / 1e3) % 60;
    $('cd-d').textContent = pad(d); $('cd-h').textContent = pad(h);
    $('cd-m').textContent = pad(m); $('cd-s').textContent = pad(s);
    cdNote.textContent = isDay ? '🎉 It\u2019s Christmas Day! Merry Christmas!' : 'Until Christmas morning on December 25, ' + target.getFullYear() + '.';
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ---------- Music (Web Audio, starts only after a click) ---------- */
  // "Jingle Bells" is public domain; it is synthesized, so no audio file is needed.
  var AC = window.AudioContext || window.webkitAudioContext;
  var actx = null, master = null, playing = false, timer = null, step = 0;
  var N = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, C5: 523.25, B4: 493.88 };
  // [note, beats]
  var tune = [['E4',1],['E4',1],['E4',2],['E4',1],['E4',1],['E4',2],['E4',1],['G4',1],['C4',1.5],['D4',.5],['E4',4],
              ['F4',1],['F4',1],['F4',1.5],['F4',.5],['F4',1],['E4',1],['E4',1],['E4',.5],['E4',.5],['E4',1],['D4',1],['D4',1],['E4',1],['D4',2],['G4',2]];
  var beat = 0.32;
  function playNote(freq, dur, when) {
    var o = actx.createOscillator(), g = actx.createGain();
    o.type = 'triangle'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.5, when + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g); g.connect(master);
    o.start(when); o.stop(when + dur + 0.05);
  }
  function schedule() {
    var t = actx.currentTime + 0.1;
    tune.forEach(function (n) {
      playNote(N[n[0]], n[1] * beat * 0.95, t);
      t += n[1] * beat;
    });
    timer = setTimeout(function () { if (playing) schedule(); }, (t - actx.currentTime - 0.3) * 1000);
  }
  var musicBtn = $('musicBtn');
  musicBtn.addEventListener('click', function () {
    if (!AC) { musicBtn.textContent = 'Audio not supported'; return; }
    if (!actx) { actx = new AC(); master = actx.createGain(); master.gain.value = 0.18; master.connect(actx.destination); }
    if (!playing) {
      playing = true; schedule();
      musicBtn.textContent = '🔔 Pause music';
    } else {
      playing = false; clearTimeout(timer);
      actx.close(); actx = null; // discard queued notes so resume starts cleanly
      musicBtn.textContent = '🔇 Play music';
    }
    musicBtn.setAttribute('aria-pressed', String(playing));
    musicBtn.setAttribute('aria-label', playing ? 'Pause Christmas music' : 'Play Christmas music');
  });
})();

/* ---------- Fancy layer: string lights, pines, sleigh, sparkles, tilt, reveals ---------- */
(function () {
  'use strict';
  var root = document.documentElement;
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer: fine)').matches;
  var cols = ['#ff4d5e', '#ffd35a', '#4dc3ff', '#7dff9a', '#ff8ad8'];

  var wire = document.getElementById('wire'), lastW = 0;
  function buildWire() {
    if (window.innerWidth === lastW) return;
    lastW = window.innerWidth; wire.textContent = '';
    for (var i = 0, n = Math.ceil(lastW / 90) + 1; i < n; i++) {
      var s = document.createElement('div'), b = document.createElement('i');
      s.className = 'seg'; b.style.color = cols[i % 5]; b.style.animationDelay = (i * 0.27 % 1.8) + 's';
      s.appendChild(b); wire.appendChild(s);
    }
  }
  buildWire(); window.addEventListener('resize', buildWire);

  var pines = document.getElementById('pines'), NS = 'http://www.w3.org/2000/svg', x = 0;
  while (x < 1480) {
    var h = 50 + Math.random() * 90, p = document.createElementNS(NS, 'polygon');
    p.setAttribute('points', x + ',200 ' + (x + 22) + ',' + (200 - h) + ' ' + (x + 44) + ',200');
    pines.appendChild(p); x += 18 + Math.random() * 26;
  }

  var sleigh = document.getElementById('sleigh');
  function fly() {
    if (rm || document.hidden) return;
    sleigh.classList.remove('fly'); void sleigh.offsetWidth; sleigh.classList.add('fly');
  }
  setTimeout(fly, 3500); setInterval(fly, 28000);

  if (fine && !rm) {
    var last = 0;
    window.addEventListener('pointermove', function (e) {
      root.style.setProperty('--mx', (e.clientX / window.innerWidth - 0.5).toFixed(3));
      root.style.setProperty('--my', (e.clientY / window.innerHeight - 0.5).toFixed(3));
      var now = performance.now(); if (now - last < 45) return; last = now;
      var s = document.createElement('i');
      s.className = 'spark'; s.textContent = '\u2726';
      s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; s.style.color = cols[Math.random() * 5 | 0];
      document.body.appendChild(s); setTimeout(function () { s.remove(); }, 900);
    });
    document.querySelectorAll('.wish, .gallery figure').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--ry', ((px - 0.5) * 14) + 'deg'); el.style.setProperty('--rx', ((0.5 - py) * 14) + 'deg');
        el.style.setProperty('--gx', (px * 100) + '%'); el.style.setProperty('--gy', (py * 100) + '%');
      });
      el.addEventListener('pointerleave', function () { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
  }

  var card = document.getElementById('card'), cover = document.getElementById('cover');
  function setOpen(v) { card.classList.toggle('open', v); }
  cover.addEventListener('click', function () { setOpen(true); });
  document.getElementById('closeBtn').addEventListener('click', function () { setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });

  var wishes = [
    'May the warmth of this season fill your home with laughter and your heart with peace.',
    'Wishing you a Christmas as bright as the star above the stable and a year of sweet beginnings.',
    'May every light on your tree remind you of someone who loves you.',
    'Hot cocoa, soft snow, and the people you love most: may your holidays hold all three.',
    'Let the bells ring out for joy, for hope, and for new chances in the year ahead.'
  ];
  var rot = document.getElementById('rot'), wi = 0;
  rot.textContent = wishes[0];
  setInterval(function () {
    rot.style.opacity = 0;
    setTimeout(function () { wi = (wi + 1) % wishes.length; rot.textContent = wishes[wi]; rot.style.opacity = 1; }, 600);
  }, 5500);
})();