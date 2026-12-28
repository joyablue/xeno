/* rain */
(function () {
  var c = document.getElementById("rain");
  if (!c || !c.getContext) return;
  var ctx = c.getContext("2d");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, drops = [], slant = 0.2;
  function mk(anywhere) {
    return { x: Math.random() * (W + 160) - 20, y: anywhere ? Math.random() * H : -40, l: 10 + Math.random() * 20, v: 6 + Math.random() * 6, a: 0.2 + Math.random() * 0.3, w: Math.random() < 0.3 ? 1.4 : 1, c: Math.random() < 0.4 ? "255,255,255" : "110,100,190" };
  }
  function size() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round";
    var n = Math.max(40, Math.min(80, Math.round(W * H / 15000)));
    drops = [];
    for (var i = 0; i < n; i++) drops.push(mk(true));
    if (reduce) draw();
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < drops.length; i++) {
      var d = drops[i];
      ctx.strokeStyle = "rgba(" + d.c + "," + (d.c === "255,255,255" ? d.a * 0.9 : d.a * 0.4) + ")";
      ctx.lineWidth = d.w;
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.l * slant, d.y + d.l); ctx.stroke();
    }
  }
  function step() {
    draw();
    for (var i = 0; i < drops.length; i++) {
      var d = drops[i];
      d.y += d.v; d.x -= d.v * slant;
      if (d.y > H + 40 || d.x < -40) drops[i] = mk(false);
    }
    requestAnimationFrame(step);
  }
  size();
  window.addEventListener("resize", size);
  if (!reduce) requestAnimationFrame(step);
})();

/* deterrents only: nothing here can truly stop someone who wants the source */
(function () {
  var locked = false;
  function lock() {
    if (locked) return;
    locked = true;
    try {
      var n = document.querySelectorAll(".app, .splash, .sky, #rain");
      for (var i = 0; i < n.length; i++) n[i].remove();
      var imgs = document.querySelectorAll("img");
      for (var j = 0; j < imgs.length; j++) imgs[j].remove();
    } catch (e) {}
    var d = document.createElement("div");
    d.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:#d9cdea;color:#373162;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;font:16px/1.7 system-ui,sans-serif";
    d.textContent = "몰래 보는 건 안 돼요! 개발자 도구를 끄고 새로고침해 주세요.";
    document.body.appendChild(d);
  }
  function stop(e) { e.preventDefault(); }
  document.addEventListener("contextmenu", stop);
  document.addEventListener("dragstart", stop);
  document.addEventListener("selectstart", stop);
  document.addEventListener("copy", stop);
  document.addEventListener("cut", stop);
  function onKey(e) {
    var k = (e.key || "").toLowerCase();
    var mod = e.ctrlKey || e.metaKey;
    var bad = e.key === "F12" || e.keyCode === 123 || e.code === "F12" ||
      (mod && e.shiftKey && (k === "i" || k === "j" || k === "c" || k === "k")) ||
      (mod && e.altKey && (k === "i" || k === "j" || k === "c" || k === "u")) ||
      (mod && (k === "u" || k === "s" || k === "p"));
    if (bad) { e.preventDefault(); e.stopPropagation(); return false; }
  }
  document.addEventListener("keydown", onKey, true);
  window.addEventListener("keydown", onKey, true);
  document.addEventListener("keyup", onKey, true);
  setInterval(function () {
    var t = performance.now();
    (function () { debugger; })();
    if (performance.now() - t > 120) lock();
  }, 1000);
  var desktop = window.top === window.self && window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  if (desktop) {
    setInterval(function () {
      if (window.outerWidth - window.innerWidth > 200 || window.outerHeight - window.innerHeight > 300) lock();
    }, 1000);
  }
})();

/* screenshot shield (best effort) */
(function () {
  var sh = document.getElementById("shield");
  if (!sh) return;
  var timer = 0;
  function cover(ms) {
    sh.classList.add("on");
    clearTimeout(timer);
    if (ms) timer = setTimeout(function () { if (!document.hidden && document.hasFocus()) sh.classList.remove("on"); }, ms);
  }
  function uncover() { clearTimeout(timer); sh.classList.remove("on"); }
  window.addEventListener("blur", function () { cover(0); });
  window.addEventListener("focus", uncover);
  document.addEventListener("visibilitychange", function () { if (document.hidden) cover(0); else uncover(); });
  window.addEventListener("pagehide", function () { cover(0); });
  window.addEventListener("beforeprint", function () { cover(0); });
  window.addEventListener("afterprint", uncover);
  function shot(e) {
    var k = (e.key || "").toLowerCase();
    var hit = k === "printscreen" || k === "snapshot" || e.keyCode === 44 ||
      ((e.metaKey || e.ctrlKey) && e.shiftKey && (k === "s" || k === "3" || k === "4" || k === "5" || k === "#" || k === "$" || k === "%"));
    if (!hit) return;
    cover(2500);
    try { navigator.clipboard && navigator.clipboard.writeText(" "); } catch (x) {}
    try { e.preventDefault(); } catch (x2) {}
  }
  window.addEventListener("keydown", shot, true);
  window.addEventListener("keyup", shot, true);
})();

/* decadent glitch over the photo */
(function () {
  var c = document.getElementById("glitch");
  if (!c || !c.getContext) return;
  var img = c.parentNode.querySelector("img");
  var ctx = c.getContext("2d");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, D = 1, base, red, cyan, grain, lines, vig;
  var nm = document.getElementById("nm"), seen = -1, petals = [], drop = 0, then = 0;
  var next = 0, end = 0, tick = 0, last = 0, cuts = [], power = 0;
  function sheet(w, h) { var k = document.createElement("canvas"); k.width = w; k.height = h; return k; }
  function tint(src, col) {
    var k = sheet(src.width, src.height), g = k.getContext("2d");
    g.drawImage(src, 0, 0); g.globalCompositeOperation = "multiply"; g.fillStyle = col; g.fillRect(0, 0, k.width, k.height);
    return k;
  }
  function build() {
    if (!img.naturalWidth || !c.clientWidth || !c.clientHeight) return false;
    D = Math.min(2, window.devicePixelRatio || 1);
    W = c.width = Math.round(c.clientWidth * D); H = c.height = Math.round(c.clientHeight * D);
    var iw = img.naturalWidth, ih = img.naturalHeight, s = Math.max(W / iw, H / ih);
    var bw = Math.round(iw * s), bh = Math.round(ih * s);
    base = sheet(bw, bh);
    var g = base.getContext("2d");
    g.drawImage(img, 0, 0, bw, bh);
    /* wine-dark grade */
    var raw = sheet(bw, bh); raw.getContext("2d").drawImage(base, 0, 0);
    g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.75; g.drawImage(raw, 0, 0); g.globalAlpha = 1;
    g.fillStyle = "#f1e6ee"; g.fillRect(0, 0, bw, bh);
    g.globalCompositeOperation = "lighten"; g.fillStyle = "#2b0a20"; g.fillRect(0, 0, bw, bh);
    red = tint(base, "#ff0000"); cyan = tint(base, "#00ffff");
    grain = sheet(180, 180);
    var gg = grain.getContext("2d"), d = gg.createImageData(180, 180);
    for (var i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 34; }
    gg.putImageData(d, 0, 0);
    var l = sheet(4, Math.round(3 * D)), lg = l.getContext("2d");
    lg.fillStyle = "rgba(16,2,14,.15)"; lg.fillRect(0, 0, 4, Math.round(D)); lines = ctx.createPattern(l, "repeat");
    vig = ctx.createRadialGradient(W * 0.5, H * 0.4, W * 0.42, W * 0.5, H * 0.45, H * 0.8);
    vig.addColorStop(0, "rgba(20,0,16,0)"); vig.addColorStop(1, "rgba(20,0,16,.62)");
    return true;
  }
  /* camera shots: [seconds, from x, y, zoom, to x, y, zoom] in picture fractions */
  var shots = [
    [7.0, 0.52, 0.50, 1.06, 0.54, 0.45, 1.34],
    [4.6, 0.50, 0.50, 1.95, 0.60, 0.42, 1.72],
    [4.4, 0.33, 0.76, 1.55, 0.42, 0.66, 1.75],
    [6.4, 0.56, 0.47, 1.60, 0.53, 0.50, 1.06]
  ];
  var calm = [[14, 0.53, 0.50, 1.05, 0.54, 0.47, 1.16], [14, 0.54, 0.47, 1.16, 0.53, 0.50, 1.05]];
  var shot = 0, born = 0, cam = { x: 0, y: 0, z: 1, r: 0 };
  function aim(now) {
    var list = reduce ? calm : shots, cut = false;
    if (!born) born = now;
    if (now - born > list[shot][0] * 1000) { shot = (shot + 1) % list.length; born = now; cut = !reduce; }
    var q = list[shot], t = Math.min(1, (now - born) / (q[0] * 1000));
    t = t * t * (3 - 2 * t) * 0.6 + t * 0.4;
    var hand = reduce ? 0 : D, z = q[3] + (q[6] - q[3]) * t;
    cam.z = z;
    cam.r = reduce ? 0 : Math.sin(now / 1900) * 0.006 + Math.sin(now / 830) * 0.002;
    cam.x = (q[1] + (q[4] - q[1]) * t) * base.width + (Math.sin(now / 1150) * 4 + Math.sin(now / 470) * 1.4) * hand;
    cam.y = (q[2] + (q[5] - q[2]) * t) * base.height + (Math.cos(now / 1370) * 4 + Math.sin(now / 590) * 1.4) * hand;
    /* keep the frame inside the picture */
    var m = Math.abs(cam.r) * Math.max(W, H) / 2 + 2, hx = Math.min((W / 2 + m) / z, base.width / 2), hy = Math.min((H / 2 + m) / z, base.height / 2);
    cam.x = Math.max(hx, Math.min(base.width - hx, cam.x));
    cam.y = Math.max(hy, Math.min(base.height - hy, cam.y));
    return cut;
  }
  function plate(sheetIn, dx) {
    ctx.save(); ctx.translate(W / 2 + dx, H / 2); ctx.rotate(cam.r); ctx.scale(cam.z, cam.z);
    ctx.drawImage(sheetIn, -cam.x, -cam.y); ctx.restore();
  }
  function photo(split, x) {
    ctx.globalCompositeOperation = "source-over"; plate(red, x - split);
    ctx.globalCompositeOperation = "lighter"; plate(cyan, x + split);
    ctx.globalCompositeOperation = "source-over";
  }
  function band(b) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, b.y, W, b.h); ctx.clip();
    ctx.fillStyle = "#1a0614"; ctx.fillRect(0, b.y, W, b.h);
    photo(b.s, b.x);
    if (b.c) { ctx.globalCompositeOperation = "screen"; ctx.fillStyle = b.c; ctx.fillRect(0, b.y, W, b.h); }
    ctx.restore();
  }
  function shuffle() {
    cuts = [];
    var n = 4 + Math.floor(Math.random() * 6);
    for (var i = 0; i < n; i++) {
      var thin = Math.random() < 0.55;
      cuts.push({ y: Math.round(Math.random() * H), h: Math.round((thin ? 2 + Math.random() * 7 : 14 + Math.random() * 46) * D),
        x: (Math.random() - 0.5) * 56 * D * power, s: (3 + Math.random() * 9) * D * power,
        c: Math.random() < 0.28 ? (Math.random() < 0.5 ? "rgba(190,10,70,.34)" : "rgba(70,30,150,.36)") : "" });
    }
  }
  /* wilted petals: one or two at a time */
  function fall(now) {
    var dt = Math.min(0.06, (now - then) / 1000 || 0); then = now;
    if (!drop) drop = now + 1500;
    if (now > drop && petals.length < 3) {
      petals.push({ x: W * (0.15 + Math.random() * 0.85), y: -20 * D, r: (11 + Math.random() * 7) * D, v: (34 + Math.random() * 22) * D, p: Math.random() * 6.3, a: Math.random() * 6.3, s: 0.5 + Math.random() * 0.7, c: Math.random() < 0.5 ? "#7d1734" : "#5a1029" });
      drop = now + 1800 + Math.random() * 3200;
    }
    petals = petals.filter(function (q) { return q.y < H + 30 * D; });
    petals.forEach(function (q) {
      q.p += dt * q.s * 1.7; q.a += dt * q.s * 0.9; q.y += q.v * dt * (0.75 + 0.35 * Math.cos(q.p * 2)); q.x += (Math.sin(q.p) * 26 - 7) * D * dt;
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(q.p * 0.9)));
      ctx.beginPath(); ctx.moveTo(-q.r, 0); ctx.bezierCurveTo(-q.r * 0.7, -q.r, q.r * 0.6, -q.r * 1.05, q.r, -q.r * 0.25);
      ctx.quadraticCurveTo(q.r * 0.72, 0, q.r, q.r * 0.3); ctx.bezierCurveTo(q.r * 0.5, q.r * 0.95, -q.r * 0.7, q.r * 0.8, -q.r, 0); ctx.closePath();
      ctx.shadowColor = "rgba(20,0,12,.55)"; ctx.shadowBlur = 7 * D; ctx.shadowOffsetY = 4 * D;
      ctx.fillStyle = q.c; ctx.fill(); ctx.shadowColor = "transparent";
      ctx.strokeStyle = "rgba(235,140,165,.5)"; ctx.lineWidth = D; ctx.beginPath(); ctx.moveTo(-q.r * 0.8, 0); ctx.quadraticCurveTo(0, -q.r * 0.3, q.r * 0.65, -q.r * 0.1); ctx.stroke();
      ctx.restore();
    });
  }
  function draw(now, on) {
    ctx.fillStyle = "#1a0614"; ctx.fillRect(0, 0, W, H);
    photo((on ? 4.5 * power : 1.3) * D, 0);
    if (on) cuts.forEach(band);
    if (!reduce) { /* slow tracking band, like worn tape */
      var ty = ((now / 7000) % 1.3 - 0.15) * H;
      band({ y: Math.round(ty), h: Math.round(9 * D), x: 5 * D, s: 3.5 * D, c: "rgba(150,110,140,.16)" });
    }
    fall(now);
    ctx.fillStyle = lines; ctx.fillRect(0, 0, W, H);
    var ox = reduce ? 0 : Math.floor(Math.random() * 180), oy = reduce ? 0 : Math.floor(Math.random() * 180);
    ctx.globalCompositeOperation = "overlay";
    for (var y = -oy; y < H; y += 180) for (var x = -ox; x < W; x += 180) ctx.drawImage(grain, x, y);
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
  }
  function step(now) {
    requestAnimationFrame(step);
    if (c.offsetParent === null || now - last < 30) return;
    last = now;
    if (!base && !build()) return;
    if (!next) next = now + 1200;
    var cut = aim(now);
    if (cut || now > next) { /* reduced motion: one held, softer slip instead of jitter */
      power = reduce ? 0.35 : 0.6 + Math.random() * 0.5;
      end = now + (reduce ? 900 : 280 + Math.random() * 380);
      next = end + (reduce ? 5000 : 1500 + Math.random() * 2600);
      tick = 0;
    }
    var on = now < end;
    if (on && now > tick) { shuffle(); tick = reduce ? end : now + 75; }
    if (nm) {
      nm.classList.toggle("gl", on);
      if (on && tick !== seen) { seen = tick; ["--a", "--b", "--c"].forEach(function (k) { nm.style.setProperty(k, Math.round(Math.random() * 70) + "%"); }); nm.style.setProperty("--x", ((Math.random() < 0.5 ? -1 : 1) * (reduce ? 2 : 5 + Math.random() * 9)).toFixed(1) + "px"); }
    }
    draw(now, on);
  }
  window.addEventListener("resize", function () { if (Math.round(c.clientWidth * D) !== W || Math.round(c.clientHeight * D) !== H) base = null; });
  requestAnimationFrame(step);
})();

/* app shell: tabs, splash, deck dots */
(function () {
  var screens = document.querySelectorAll(".screen");
  var tabs = document.querySelectorAll(".tab");
  var holder = document.getElementById("screens");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var zapper = null, zt = 0;
  function zap() {
    if (!holder) return;
    if (!zapper) { zapper = document.createElement("div"); zapper.className = "zap"; zapper.setAttribute("aria-hidden", "true"); holder.parentNode.appendChild(zapper); }
    var n = 0, cols = ["#e5003c", "#00c8d8", "#1a0614", "#8e1f3d", "#cfb0ff", "#fff"];
    clearInterval(zt);
    function bars() {
      if (n++ > 3) { clearInterval(zt); zapper.innerHTML = ""; holder.style.transform = ""; holder.style.filter = ""; return; }
      var o = "";
      for (var i = 0; i < (reduce ? 4 : 9); i++) {
        var w = 25 + Math.random() * 75;
        o += '<i style="top:' + (Math.random() * 96).toFixed(1) + '%;left:' + (Math.random() * (100 - w)).toFixed(1) + '%;width:' + w.toFixed(1) + '%;height:' + (Math.random() < 0.6 ? 2 + Math.random() * 5 : 12 + Math.random() * 26).toFixed(0) + 'px;background:' + cols[Math.floor(Math.random() * cols.length)] + ';opacity:' + (0.35 + Math.random() * 0.45).toFixed(2) + '"></i>';
      }
      if (!reduce || n === 1) zapper.innerHTML = o;
      if (!reduce) { var x = (Math.random() - 0.5) * 22; holder.style.transform = "translateX(" + x.toFixed(1) + "px) skewX(" + (x / 9).toFixed(1) + "deg)"; holder.style.filter = "drop-shadow(5px 0 0 rgba(229,0,60,.6)) drop-shadow(-5px 0 0 rgba(0,200,216,.6))"; }
    }
    bars(); zt = setInterval(bars, 65);
  }
  var now = "";
  function show(id) {
    if (!/^(home|field|dislike)$/.test(id) || !document.getElementById(id)) id = "home";
    if (now && now !== id) zap();
    now = id;
    for (var i = 0; i < screens.length; i++) screens[i].classList.toggle("on", screens[i].id === id);
    for (var j = 0; j < tabs.length; j++) {
      var on = tabs[j].getAttribute("data-go") === id;
      tabs[j].classList.toggle("on", on);
      if (on) tabs[j].setAttribute("aria-current", "page"); else tabs[j].removeAttribute("aria-current");
    }
    if (holder) holder.scrollTop = 0;
  }
  function fromHash() { show((location.hash || "#home").slice(1)); }
  window.addEventListener("hashchange", fromHash);
  fromHash();
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-go]") : null;
    if (b) { e.preventDefault(); location.hash = b.getAttribute("data-go"); }
  });

  var deck = document.getElementById("deck");
  var dots = document.querySelectorAll(".dots button");
  var arrows = document.querySelectorAll(".arr");
  if (deck && dots.length) {
    var cards = deck.children, cur = 0;
    var nearest = function () {
      var mid = deck.scrollLeft + deck.clientWidth / 2, best = 0, bd = 1e9;
      for (var i = 0; i < cards.length; i++) {
        var d = Math.abs(cards[i].offsetLeft + cards[i].offsetWidth / 2 - mid);
        if (d < bd) { bd = d; best = i; }
      }
      return best;
    };
    var paint = function () {
      cur = nearest();
      for (var k = 0; k < dots.length; k++) dots[k].classList.toggle("on", k === cur);
      for (var m = 0; m < arrows.length; m++) {
        var dir = +arrows[m].getAttribute("data-dir");
        arrows[m].disabled = (dir < 0 && cur === 0) || (dir > 0 && cur === cards.length - 1);
      }
    };
    var go = function (i) {
      i = Math.max(0, Math.min(cards.length - 1, i));
      var c = cards[i];
      deck.scrollTo({ left: c.offsetLeft - (deck.clientWidth - c.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
    };
    deck.addEventListener("scroll", function () { window.requestAnimationFrame(paint); }, { passive: true });
    window.addEventListener("resize", paint);
    for (var a1 = 0; a1 < arrows.length; a1++) {
      arrows[a1].addEventListener("click", function (e) { go(nearest() + (+e.currentTarget.getAttribute("data-dir"))); });
    }
    for (var d1 = 0; d1 < dots.length; d1++) {
      (function (k) { dots[k].addEventListener("click", function () { go(k); }); })(d1);
    }
    // mouse drag (touch already swipes natively)
    var down = false, sx = 0, sl = 0;
    deck.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; sx = e.clientX; sl = deck.scrollLeft; deck.classList.add("drag");
    });
    window.addEventListener("pointermove", function (e) { if (down) deck.scrollLeft = sl - (e.clientX - sx); });
    window.addEventListener("pointerup", function () {
      if (!down) return;
      down = false; deck.classList.remove("drag");
      go(nearest());
    });
    paint();
  }

  var sp = document.getElementById("splash");
  if (sp) {
    var done = function () { sp.classList.add("out"); setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 950); };
    if (reduce) done(); else setTimeout(done, 800);
  }
})();

/* background music toggle (top right) */
(function () {
  var btn = document.getElementById("bgm"); if (!btn) return;
  var st = btn.querySelector(".bgm-s"), a = null, on = false, resume = false, KEY = "bgm-off";
  function paint() { btn.classList.toggle("on", on); btn.setAttribute("aria-pressed", on ? "true" : "false"); btn.setAttribute("aria-label", on ? "배경음 끄기" : "배경음 켜기"); st.textContent = on ? "ON" : "OFF"; }
  function save(off) { try { localStorage.setItem(KEY, off ? "1" : "0"); } catch (e) {} }
  function saved() { return null; } /* always start ON */
  function ensure(src) { if (!a) { a = new Audio(src || "songs/rain.mp3"); a.loop = true; a.volume = 0.6; a.preload = "auto"; } return a; }
  function start(quiet) {
    var p; try { p = ensure().play(); } catch (e) { p = null; }
    if (p && p.then) p.then(function () { on = true; paint(); }, function () { on = false; paint(); });
    else { on = true; paint(); }
  }
  function stop() { if (a) a.pause(); on = false; paint(); }
  btn.addEventListener("click", function () { if (on) { stop(); save(true); } else { save(false); start(); } });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { resume = on; if (a && on) a.pause(); }
    else if (resume && a) { resume = false; a.play().catch(function () {}); }
  });
  paint();
  fetch("media.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }).then(function (m) {
    var it = m && Array.isArray(m.plist) && m.plist[0]; ensure(it && it.src);
    if (saved() !== "1") setTimeout(function () { start(true); }, 900);
  });
  /* autoplay is blocked until a first touch/click: start on the first gesture instead */
  function firstGesture(e) {
    if (btn.contains(e.target)) { unbind(); return; }
    if (on) { unbind(); return; }
    if (saved() === "1") { unbind(); return; }
    start(true);
    var chk = setInterval(function () { if (on) { clearInterval(chk); unbind(); } }, 300); setTimeout(function () { clearInterval(chk); }, 3000);
  }
  var evs = ["pointerdown", "touchend", "click", "keydown", "scroll"];
  function unbind() { evs.forEach(function (n) { document.removeEventListener(n, firstGesture, true); }); }
  evs.forEach(function (n) { document.addEventListener(n, firstGesture, true); });
})();

/* avatar lightbox + view buttons */
(function () {
  var btn = document.getElementById("ava-btn"), lb = document.getElementById("lb"), img = document.getElementById("lb-img"), x = document.getElementById("lb-x"), kEl = document.getElementById("lb-k"), chatEl = document.getElementById("lb-chat"), tEl = document.getElementById("lb-t");
  if (!lb) return;
  var last = null;
  var cache = {};
  function warm(src) { if (cache[src]) return cache[src]; var im = new Image(); im.decoding = "async"; im.src = src; cache[src] = im.decode ? im.decode().catch(function () {}) : Promise.resolve(); return cache[src]; }
  function open(src, from, k, t) {
    last = from || null; kEl.textContent = k || ""; tEl.textContent = t || "";
    if (img.getAttribute("src") !== src) img.src = src;
    var raw = from && from.getAttribute ? from.getAttribute("data-chat") : "";
    chatEl.textContent = "";
    chatEl.className = "lb-chat" + (from && from.getAttribute && from.getAttribute("data-chat-pos") ? " " + from.getAttribute("data-chat-pos") : "");
    (raw ? raw.split("||") : []).forEach(function (m, n) {
      var p = m.split("::"), who = p[0], li = document.createElement("li");
      li.className = "lb-m " + (who === "백현" ? "me" : "you"); li.style.setProperty("--d", (0.6 + n * 0.8) + "s");
      var nm = document.createElement("span"); nm.className = "n"; nm.textContent = who;
      var tx = document.createElement("p"); tx.textContent = p.slice(1).join("::");
      li.appendChild(nm); li.appendChild(tx); chatEl.appendChild(li);
    });
    var shown = false;
    function show() { if (shown) return; shown = true; lb.classList.add("open"); lb.setAttribute("aria-hidden", "false"); setTimeout(function () { x.focus({ preventScroll: true }); }, 60); }
    warm(src).then(function () { return img.decode ? img.decode() : 0; }).then(show, show);
    setTimeout(show, 700);
  }
  var srcs = ["images/10.webp"];
  Array.prototype.forEach.call(document.querySelectorAll("[data-view]"), function (b) { srcs.push(b.getAttribute("data-view")); });
  function preload() { srcs.forEach(warm); }
  if (window.requestIdleCallback) window.addEventListener("load", function () { requestIdleCallback(preload, { timeout: 2500 }); }); else window.addEventListener("load", function () { setTimeout(preload, 1200); });
  function close() { if (!lb.classList.contains("open")) return; lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); try { if (last) last.focus({ preventScroll: true }); } catch (e) {} }
  if (btn) btn.addEventListener("click", function () { open("images/10.webp", btn, "PROFILE", "제노(帝努)"); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-view]"), function (b) { b.addEventListener("click", function () { open(b.getAttribute("data-view"), b, b.getAttribute("data-k"), b.getAttribute("data-t")); }); });
  x.addEventListener("click", close);
  lb.addEventListener("click", function (e) { if (!e.target.closest(".lb-card") || e.target.closest(".lb-x")) close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  window.addEventListener("hashchange", close);
})();

/* tap to copy prompt */
(function () {
  var boxes = document.querySelectorAll("[data-pr]");
  function fallback(s) {
    try {
      var ta = document.createElement("textarea");
      ta.value = s; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;user-select:text;-webkit-user-select:text";
      document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, s.length);
      var ok = document.execCommand("copy"); document.body.removeChild(ta); return ok;
    } catch (e) { return false; }
  }
  Array.prototype.forEach.call(boxes, function (btn) {
    var txt = btn.querySelector(".pr-text"), msg = btn.querySelector(".pr-msg"), timer = 0;
    function flash(ok) {
      msg.textContent = ok ? "복사됐어요" : "복사 실패";
      btn.classList.toggle("done", ok); btn.classList.toggle("fail", !ok);
      clearTimeout(timer);
      timer = setTimeout(function () { msg.textContent = ""; btn.classList.remove("done", "fail"); }, 1800);
    }
    btn.addEventListener("click", function () {
      var s = txt.textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(s).then(function () { flash(true); }, function () { flash(fallback(s)); });
      } else flash(fallback(s));
    });
  });
})();
