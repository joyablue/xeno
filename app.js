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
  var nm = document.getElementById("nm"), seen = -1;
  var next = 0, end = 0, tick = 0, last = 0, cuts = [], power = 0;
  function sheet(w, h) { var k = document.createElement("canvas"); k.width = w; k.height = h; return k; }
  function tint(src, col) {
    var k = sheet(src.width, src.height), g = k.getContext("2d");
    g.drawImage(src, 0, 0); g.globalCompositeOperation = "multiply"; g.fillStyle = col; g.fillRect(0, 0, k.width, k.height);
    return k;
  }
  function side(src, light, dark) {
    var k = tint(src, light), g = k.getContext("2d");
    g.globalCompositeOperation = "lighten"; g.fillStyle = dark; g.fillRect(0, 0, k.width, k.height);
    return k;
  }
  /* several photos; one is used only once it has fully arrived */
  var pics = [{ el: img, ink: 0.3 }], pic = 0;
  (img.getAttribute("data-next") || "").split(" ").forEach(function (u) { if (u) { var n = new Image(); n.src = u; pics.push({ el: n, ink: 0.35 }); } });
  function ready(p) { return p.el.complete && p.el.naturalWidth > 0; }
  function develop(p) {
    var iw = p.el.naturalWidth, ih = p.el.naturalHeight, s = Math.max(W / iw, H / ih);
    var bw = Math.round(iw * s), bh = Math.round(ih * s), k = sheet(bw, bh), g = k.getContext("2d");
    g.drawImage(p.el, 0, 0, bw, bh);
    g.globalCompositeOperation = "saturation"; g.fillStyle = "#000"; g.globalAlpha = 0.96; g.fillRect(0, 0, bw, bh); g.globalAlpha = 1;
    var raw = sheet(bw, bh); raw.getContext("2d").drawImage(k, 0, 0);
    g.globalCompositeOperation = "multiply"; g.globalAlpha = p.ink + 0.15; g.drawImage(raw, 0, 0); g.globalAlpha = 1;
    p.red = side(k, "#ff5f70", "#12030a"); p.cyan = side(k, "#efe6e2", "#0b0809"); p.width = bw; p.height = bh; p.done = true;
  }
  function pick(n) {
    if (!ready(pics[n])) return false;
    if (!pics[n].done) develop(pics[n]);
    pic = n; base = pics[n]; red = base.red; cyan = base.cyan;
    return true;
  }
  function reset() { base = null; pics.forEach(function (p) { p.done = false; }); }
  function build() {
    if (!ready(pics[0]) || !c.clientWidth || !c.clientHeight) return false;
    D = Math.min(2, window.devicePixelRatio || 1);
    W = c.width = Math.round(c.clientWidth * D); H = c.height = Math.round(c.clientHeight * D);
    if (!pick(pic)) pick(0);
    grain = sheet(180, 180);
    var gg = grain.getContext("2d"), d = gg.createImageData(180, 180);
    for (var i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 20; }
    gg.putImageData(d, 0, 0);
    var l = sheet(4, Math.round(3 * D)), lg = l.getContext("2d");
    lg.fillStyle = "rgba(16,2,14,.15)"; lg.fillRect(0, 0, 4, Math.round(D)); lines = ctx.createPattern(l, "repeat");
    vig = ctx.createRadialGradient(W * 0.5, H * 0.4, W * 0.42, W * 0.5, H * 0.45, H * 0.8);
    vig.addColorStop(0, "rgba(7,8,12,0)"); vig.addColorStop(1, "rgba(7,8,12,.8)");
    return true;
  }
  /* camera shots: [seconds, from x, y, zoom, to x, y, zoom, photo] in picture fractions */
  var shots = [
    [2.8, 0.40, 0.50, 1.06, 0.40, 0.48, 1.22, 0], [2.0, 0.38, 0.49, 1.90, 0.40, 0.47, 1.74, 0],
    [2.8, 0.53, 0.46, 1.05, 0.54, 0.36, 1.20, 1], [2.0, 0.56, 0.22, 2.00, 0.55, 0.21, 1.84, 1],
    [2.8, 0.70, 0.46, 1.05, 0.70, 0.34, 1.20, 2], [2.0, 0.70, 0.28, 2.00, 0.70, 0.26, 1.84, 2],
    [2.8, 0.71, 0.46, 1.05, 0.72, 0.34, 1.20, 3], [2.0, 0.75, 0.25, 2.00, 0.75, 0.24, 1.84, 3],
    [2.0, 0.18, 0.59, 1.58, 0.21, 0.53, 1.48, 0], [2.0, 0.79, 0.70, 1.70, 0.76, 0.68, 1.54, 0],
    [2.0, 0.47, 0.40, 1.64, 0.48, 0.35, 1.54, 1], [2.4, 0.54, 0.36, 1.26, 0.53, 0.48, 1.06, 1],
    [2.0, 0.82, 0.16, 2.30, 0.79, 0.20, 2.10, 2], [2.4, 0.71, 0.26, 1.50, 0.70, 0.30, 1.28, 2],
    [2.0, 0.10, 0.82, 2.20, 0.12, 0.78, 2.00, 3], [2.4, 0.74, 0.28, 1.45, 0.72, 0.40, 1.08, 3]
  ];
  var calm = [[6, 0.40, 0.50, 1.05, 0.40, 0.48, 1.12, 0], [6, 0.53, 0.44, 1.04, 0.54, 0.40, 1.11, 1], [6, 0.70, 0.44, 1.04, 0.70, 0.38, 1.11, 2], [6, 0.71, 0.44, 1.04, 0.72, 0.38, 1.11, 3]];
  var shot = 0, born = 0, cam = { x: 0, y: 0, z: 1, r: 0 };
  function aim(now) {
    var list = reduce ? calm : shots, cut = false;
    if (!born) born = now;
    if (now - born > list[shot][0] * 1000) { shot = (shot + 1) % list.length; born = now; cut = true; }
    if (cut) cut = list[shot][7] !== pic;
    if (list[shot][7] !== pic && !pick(list[shot][7])) { shot = 0; pick(0); }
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
    ctx.globalCompositeOperation = "source-over"; plate(loose ? red : cyan, x);
    if (split > 3) { ctx.globalCompositeOperation = "lighten"; ctx.globalAlpha = 0.55; plate(loose ? cyan : red, x + split); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; }
  }
  /* glass: cracks run out from one point while the glitch lasts */
  var glass = [], loose = false;
  function crack() {
    glass = []; var ox = W * (0.25 + Math.random() * 0.5), oy = H * (0.18 + Math.random() * 0.4), n = 9 + Math.floor(Math.random() * 4), rays = [], i, k;
    for (i = 0; i < n; i++) { var t = i / n * 6.283 + Math.random() * 0.45, line = [[ox, oy]], d = 0; for (k = 0; k < 5; k++) { d += (26 + Math.random() * 70 + k * 26) * D; t += (Math.random() - 0.5) * 0.28; line.push([ox + Math.cos(t) * d, oy + Math.sin(t) * d]); } rays.push(line); glass.push(line); }
    for (i = 0; i < n; i++) for (k = 1; k < 4; k++) if (Math.random() < 0.62) glass.push([rays[i][k], rays[(i + 1) % n][k + (Math.random() < 0.3 ? 1 : 0)]]);
  }
  function shards(k) {
    ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(255,255,255," + (0.78 * k) + ")"; ctx.lineWidth = 1.1 * D; ctx.beginPath();
    glass.forEach(function (l) { l.forEach(function (q, i) { if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); }); ctx.stroke();
  }
  function band(b) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, b.y, W, b.h); ctx.clip();
    ctx.fillStyle = "#07080c"; ctx.fillRect(0, b.y, W, b.h);
    loose = !loose; photo(0, b.x); loose = !loose; /* the other self shows through */
    if (b.c) { ctx.globalCompositeOperation = "screen"; ctx.fillStyle = b.c; ctx.fillRect(0, b.y, W, b.h); }
    ctx.restore();
  }
  function shuffle() {
    cuts = [];
    var n = 3 + Math.floor(Math.random() * 3);
    for (var i = 0; i < n; i++) {
      var thin = Math.random() < 0.55;
      cuts.push({ y: Math.round(Math.random() * H), h: Math.round((thin ? 2 + Math.random() * 7 : 14 + Math.random() * 46) * D),
        x: (Math.random() - 0.5) * 56 * D * power, s: (3 + Math.random() * 9) * D * power,
        c: Math.random() < 0.28 ? (Math.random() < 0.5 ? "rgba(225,26,60,.3)" : "rgba(120,6,24,.35)") : "" });
    }
  }
  function draw(now, on) {
    ctx.fillStyle = "#07080c"; ctx.fillRect(0, 0, W, H);
    photo((on ? 4.5 * power : 1.3) * D, 0);
    if (on) { cuts.forEach(band); shards(0.55 * (end - now) / 260); }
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
    if (cut) { /* reduced motion: one held, softer slip instead of jitter */
      crack(); power = reduce ? 0.35 : 0.6 + Math.random() * 0.5;
      end = now + (reduce ? 500 : 260);
      next = end + (reduce ? 5000 : 1500 + Math.random() * 2600);
      tick = 0;
    }
    var on = now < end;
    if (on && now > tick) { shuffle(); tick = reduce ? end : now + 75; }
    if (nm) {
      nm.classList.toggle("gl", on);
      if (on && tick !== seen) { seen = tick; ["--a", "--b", "--c"].forEach(function (k) { nm.style.setProperty(k, Math.round(Math.random() * 70) + "%"); }); nm.style.setProperty("--x", ((Math.random() < 0.5 ? -1 : 1) * (reduce ? 2 : 5 + Math.random() * 9)).toFixed(1) + "px"); }
    }
    loose = true;
    draw(now, on);
  }
  window.addEventListener("resize", function () { if (Math.round(c.clientWidth * D) !== W || Math.round(c.clientHeight * D) !== H) reset(); });
  /* phones may drop hidden drawings while the page is in the background */
  document.addEventListener("visibilitychange", function () { if (!document.hidden) reset(); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) reset(); });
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
    var n = 0, cols = ["#e11a3c", "#8d0f26", "#f4f1ea"];
    clearInterval(zt);
    function bars() {
      if (n++ > 1) { clearInterval(zt); zapper.innerHTML = ""; holder.style.transform = ""; holder.style.filter = ""; return; }
      var o = "";
      for (var i = 0; i < 4; i++) {
        var w = 25 + Math.random() * 75;
        o += '<i style="top:' + (Math.random() * 96).toFixed(1) + '%;left:' + (Math.random() * (100 - w)).toFixed(1) + '%;width:' + w.toFixed(1) + '%;height:' + (1 + Math.random() * 3).toFixed(0) + 'px;background:' + cols[Math.floor(Math.random() * cols.length)] + ';opacity:' + (0.35 + Math.random() * 0.45).toFixed(2) + '"></i>';
      }
      if (!reduce || n === 1) zapper.innerHTML = o;
      if (!reduce) { var x = (Math.random() - 0.5) * 10; holder.style.transform = "translateX(" + x.toFixed(1) + "px) skewX(" + (x / 9).toFixed(1) + "deg)"; holder.style.filter = "none"; }
    }
    bars(); zt = setInterval(bars, 65);
  }
  var now = "";
  function show(id) {
    id = id.replace(/^prompt-\d+$/, "prompt");
    if (!/^(home|chars|field|dislike|prompt)$/.test(id) || !document.getElementById(id)) id = "home";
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

/* music (top right): the sound of a YouTube video. Sound on = the page turns red */
(function () {
  var ID = "_gNQAgN6F5Q";
  var btn = document.getElementById("bgm"); if (!btn) return;
  var st = btn.querySelector(".bgm-s"), pl = null, ready = false, want = false, on = false, off = false, broke = false, resume = false, wait = 0;
  function paint() {
    btn.classList.toggle("on", on); btn.setAttribute("aria-pressed", on ? "true" : "false"); btn.setAttribute("aria-label", on ? "배경음 끄기" : "배경음 켜기"); st.textContent = on ? "ON" : "OFF";
    document.documentElement.classList.toggle("run", on);
  }
  function say(t) { var n = document.getElementById("bgm-note") || document.body.appendChild(Object.assign(document.createElement("div"), { id: "bgm-note", className: "bgm-note" })); n.setAttribute("role", "status"); n.textContent = t; n.classList.add("on"); clearTimeout(say.t); say.t = setTimeout(function () { n.classList.remove("on"); }, 3200); }
  function lost() { broke = true; on = false; paint(); }
  function start(asked) {
    want = true;
    if (broke) { if (asked) say(/claude/i.test(location.hostname) ? "이 미리보기에서는 음악이 안 나와요." : "음악을 불러오지 못했어요."); return; }
    if (ready) { pl.setVolume(70); pl.playVideo(); }
    clearTimeout(wait); if (asked) wait = setTimeout(function () { if (!on) say("한 번 더 눌러 주세요."); }, 3500);
  }
  function stop() { want = false; clearTimeout(wait); if (ready) pl.pauseVideo(); on = false; paint(); }
  btn.addEventListener("click", function () { if (on) { off = true; stop(); } else { off = false; start(true); } });
  window.onYouTubeIframeAPIReady = function () {
    var box = document.createElement("div"), hold = document.createElement("div"); box.className = "yt-sound"; box.setAttribute("aria-hidden", "true"); box.appendChild(hold); document.body.appendChild(box);
    pl = new YT.Player(hold, { width: 200, height: 200, videoId: ID, playerVars: { playsinline: 1, controls: 0, disablekb: 1, loop: 1, playlist: ID, origin: location.origin }, events: {
      onReady: function () { ready = true; var f = pl.getIframe(); if (f) f.tabIndex = -1; if (!off) start(false); },
      onStateChange: function (e) {
        if (e.data === 1) { clearTimeout(wait); if (off) { pl.pauseVideo(); return; } on = true; unbind(); paint(); }
        else if (e.data === 0) { pl.seekTo(0); pl.playVideo(); }
        else if (e.data === 2 && !document.hidden) { on = false; paint(); }
      },
      onError: lost } });
  };
  var s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.async = true; s.onerror = lost; document.head.appendChild(s);
  document.addEventListener("visibilitychange", function () { if (!ready) return; if (document.hidden) { resume = on; if (on) pl.pauseVideo(); } else if (resume) { resume = false; pl.playVideo(); } });
  /* browsers hold sound until the first touch */
  var evs = ["pointerdown", "touchend", "click", "keydown"];
  function first(e) { if (btn.contains(e.target)) { unbind(); return; } if (!on && !off) start(false); }
  function unbind() { evs.forEach(function (n) { document.removeEventListener(n, first, true); }); }
  evs.forEach(function (n) { document.addEventListener(n, first, true); });
  paint();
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

/* character pages: swipe sideways, names stay in step */
(function () {
  var box = document.getElementById("cpw"), bs = document.querySelectorAll("[data-cp]"), cur = 0, aimed = -1, wait = 0;
  if (!box || !bs.length) return;
  var ps = box.children, calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function mark(n) {
    cur = n;
    for (var i = 0; i < bs.length; i++) {
      var on = i === n;
      bs[i].setAttribute("aria-selected", on ? "true" : "false"); bs[i].tabIndex = on ? 0 : -1;
      ps[i].setAttribute("aria-hidden", on ? "false" : "true"); ps[i].querySelector(".yp").tabIndex = on ? 0 : -1;
    }
  }
  function spot(n) { return ps[n].offsetLeft - ps[0].offsetLeft; }
  function near() { var b = 0; for (var i = 1; i < ps.length; i++) if (Math.abs(spot(i) - box.scrollLeft) < Math.abs(spot(b) - box.scrollLeft)) b = i; return b; }
  function go(n, how) { aimed = n; mark(n); box.scrollTo({ left: spot(n), behavior: how || (calm ? "auto" : "smooth") }); clearTimeout(wait); wait = setTimeout(function () { aimed = -1; }, 700); }
  box.addEventListener("scroll", function () { if (!box.clientWidth) return; var n = near(); if (aimed < 0) { if (n !== cur) mark(n); } else if (n === aimed && Math.abs(spot(n) - box.scrollLeft) < 2) aimed = -1; }, { passive: true });
  box.addEventListener("touchstart", function () { aimed = -1; }, { passive: true });
  for (var i = 0; i < bs.length; i++) (function (k) {
    bs[k].addEventListener("click", function () { go(k); });
    bs[k].addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) { var n = (k + d + bs.length) % bs.length; go(n); bs[n].focus(); }
    });
  })(i);
  /* mouse drag on a computer */
  var from = null, left = 0, moved = false;
  box.addEventListener("mousedown", function (e) { if (e.button) return; from = e.clientX; left = box.scrollLeft; moved = false; aimed = -1; });
  window.addEventListener("mousemove", function (e) {
    if (from === null) return;
    if (!moved && Math.abs(e.clientX - from) > 6) { moved = true; box.classList.add("drag"); }
    if (moved) box.scrollLeft = left - (e.clientX - from);
  });
  window.addEventListener("mouseup", function (e) {
    if (from === null) return;
    var d = e.clientX - from; from = null;
    if (!moved) return;
    var start = 0; for (var i = 1; i < ps.length; i++) if (Math.abs(spot(i) - left) < Math.abs(spot(start) - left)) start = i;
    go(Math.max(0, Math.min(ps.length - 1, start + (d < -50 ? 1 : d > 50 ? -1 : 0))));
    setTimeout(function () { box.classList.remove("drag"); moved = false; }, calm ? 0 : 420);
  });
  box.addEventListener("click", function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  /* hidden pages lose their scroll position: put it back */
  function back() { if (box.clientWidth) go(cur, "auto"); }
  window.addEventListener("hashchange", function () { requestAnimationFrame(back); });
  window.addEventListener("resize", back);
  mark(0);
})();

/* prompt board: everyone reads, the owner writes (Supabase) */
(function () {
  var URL_ = "https://qhoefqwdvrzszogtttdy.supabase.co/rest/v1/", KEY = "sb_publishable_z0jLIUCttdAmDpyT6Ux-_w_exS5w1hU";
  var sec = document.getElementById("prompt"), box = document.getElementById("pmb");
  if (!sec || !box) return;
  /* the page blocks selecting and copying elsewhere; allow it here */
  ["selectstart", "copy", "cut", "contextmenu"].forEach(function (n) { sec.addEventListener(n, function (e) { e.stopPropagation(); }); });
  var token = null, posts = null, view = "list", editing = null, note = "", loading = false;
  try { token = localStorage.getItem("xeno-prompt"); } catch (e) {}
  function keep(t) { token = t; try { if (t) localStorage.setItem("xeno-prompt", t); else localStorage.removeItem("xeno-prompt"); } catch (e) {} }
  var words = { locked: "여러 번 틀려서 잠겼어요. 10분 뒤에 다시 해 주세요.", pass: "비밀번호가 맞지 않아요.", code: "설정 코드가 맞지 않거나 이미 쓴 코드예요.", short: "비밀번호는 8자 이상으로 정해 주세요.", length: "제목은 120자, 내용은 20,000자까지 쓸 수 있어요.", session: "로그인이 풀렸어요. 다시 로그인해 주세요.", gone: "이미 지워진 글이에요.", image: "사진을 저장하지 못했어요. 다른 사진으로 해 주세요.", many: "사진은 한 글에 6장까지 올릴 수 있어요.", net: "연결이 안 돼요. 인터넷을 확인하고 다시 해 주세요." };
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function btn(cls, text, fn) { var b = el("button", cls, text); b.type = "button"; b.addEventListener("click", fn); return b; }
  function call(name, body) {
    return fetch(URL_ + "rpc/" + name, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () { return { ok: false, error: "net" }; });
  }
  /* photos: redrawn small on this device, so nothing but the picture is ever sent */
  var SIDE = 1200, GOAL = 300 * 1024, MOST = 6;
  function bare(u) { /* keep picture data only */
    var out = [], i, n, tag;
    if (u[0] === 0x52 && u[1] === 0x49) { /* WebP */
      for (i = 12; i + 8 <= u.length; i += 8 + n + (n & 1)) {
        tag = String.fromCharCode(u[i], u[i + 1], u[i + 2], u[i + 3]); n = (u[i + 4] | u[i + 5] << 8 | u[i + 6] << 16 | u[i + 7] << 24) >>> 0;
        if (tag === "VP8 " || tag === "VP8L") {
          var c = u.subarray(i, i + 8 + n + (n & 1)), w = new Uint8Array(12 + c.length), s = 4 + c.length;
          w.set([82, 73, 70, 70, s & 255, s >> 8 & 255, s >> 16 & 255, s >>> 24, 87, 69, 66, 80]); w.set(c, 12); return w;
        }
      }
      return null;
    }
    if (u[0] !== 0xFF || u[1] !== 0xD8) return null;
    out.push(u.subarray(0, 2)); i = 2; /* JPEG */
    while (i + 4 <= u.length && u[i] === 0xFF) {
      if (u[i + 1] === 0xDA) { out.push(u.subarray(i)); break; }
      n = 2 + (u[i + 2] << 8 | u[i + 3]);
      if (!(u[i + 1] >= 0xE1 && u[i + 1] <= 0xEF && u[i + 1] !== 0xEE) && u[i + 1] !== 0xFE) out.push(u.subarray(i, i + n));
      i += n;
    }
    var len = 0, at = 0; out.forEach(function (x) { len += x.length; }); var j = new Uint8Array(len);
    out.forEach(function (x) { j.set(x, at); at += x.length; }); return j;
  }
  function blobOf(cv, type, q) { return new Promise(function (ok) { cv.toBlob(ok, type, q); }); }
  function shrink(file) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () { ok([im, u]); }; im.onerror = function () { URL.revokeObjectURL(u); no(); }; im.src = u;
    }).then(function (x) {
      var im = x[0], k = Math.min(1, SIDE / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement("canvas");
      cv.width = Math.max(1, Math.round(im.naturalWidth * k)); cv.height = Math.max(1, Math.round(im.naturalHeight * k));
      var g = cv.getContext("2d", { alpha: false }); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.imageSmoothingQuality = "high"; g.drawImage(im, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(x[1]);
      function go_(q) {
        return blobOf(cv, "image/webp", q).then(function (b) { return b && b.type === "image/webp" ? b : blobOf(cv, "image/jpeg", q); })
          .then(function (b) { if (!b) throw 0; return b.size > GOAL && q > 0.42 ? go_(q - 0.1) : b; });
      }
      return go_(0.8).then(function (b) { return b.arrayBuffer(); }).then(function (buf) {
        var u8 = bare(new Uint8Array(buf)); if (!u8 || u8.length > 740000) throw 0;
        var s = ""; for (var i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
        return { mime: u8[0] === 0xFF ? "image/jpeg" : "image/webp", data: btoa(s), w: cv.width, h: cv.height, size: u8.length };
      });
    });
  }
  function src(d) { return /^image\/(webp|jpeg)$/.test(d.mime) ? "data:" + d.mime + ";base64," + d.data : ""; }
  var got = {};
  function fetchPic(id) {
    return got[id] || (got[id] = fetch(URL_ + "prompt_images?select=mime,data&id=eq." + id, { headers: { apikey: KEY } })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { if (!d[0]) throw 0; return src(d[0]); }).catch(function () { delete got[id]; return ""; }));
  }
  var eye = window.IntersectionObserver ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { eye.unobserve(e.target); fill(e.target); } }); }, { rootMargin: "400px" }) : null;
  function fill(im) { fetchPic(im.getAttribute("data-id")).then(function (u) { if (u) im.src = u; else im.alt = "사진을 불러오지 못했어요"; }); }
  function pic(m, alt) { var im = el("img"); im.alt = alt; im.width = m.w; im.height = m.h; im.draggable = false; im.setAttribute("data-id", m.id); if (eye) eye.observe(im); else fill(im); return im; }
  function sorted(p) { return (p.prompt_images || []).slice().sort(function (x, y) { return x.pos - y.pos; }); }
  function load() {
    if (loading) return; loading = true;
    fetch(URL_ + "prompts?select=id,title,body,category,created_at,prompt_images(id,pos,w,h)&order=created_at.desc&limit=200", { headers: { apikey: KEY } })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) { posts = d; loading = false; if (view === "list") draw(); }, function () { loading = false; if (!posts) posts = false; if (view === "list") draw(); });
  }
  function copy(s, b) {
    function done(ok) { b.textContent = ok ? "복사됐어요" : "복사 실패"; setTimeout(function () { b.textContent = "프롬프트 복사"; }, 1600); }
    function old() { var t = el("textarea"); t.value = s; t.style.cssText = "position:fixed;top:0;left:0;opacity:0"; sec.appendChild(t); t.select(); var ok = false; try { ok = document.execCommand("copy"); } catch (e) {} t.remove(); done(ok); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(function () { done(true); }, old); else old();
  }
  var NONE = "-"; /* stored when a post has no title */
  function day(t) { var d = new Date(t); return d.getFullYear() + "." + ("0" + (d.getMonth() + 1)).slice(-2) + "." + ("0" + d.getDate()).slice(-2); }
  function which() { var m = /^#prompt-(\d+)$/.exec(location.hash); return m ? +m[1] : 0; }
  var spotY = 0, CATS = [["outfit", "옷"], ["pose", "포즈"]], cat = "all";
  function cats() {
    var row = el("div", "cs pmb-cats"); row.setAttribute("role", "group"); row.setAttribute("aria-label", "카테고리");
    [["all", "전체"]].concat(CATS).forEach(function (k) {
      var b = el("button", "", k[1]); b.type = "button"; b.setAttribute("aria-selected", cat === k[0] ? "true" : "false"); b.setAttribute("aria-pressed", cat === k[0] ? "true" : "false");
      b.addEventListener("click", function () { cat = k[0]; draw(); var on = box.querySelector(".pmb-cats [aria-pressed=true]"); if (on) on.focus({ preventScroll: true }); }); row.appendChild(b);
    });
    return row;
  }
  function tile(p) {
    var ms = sorted(p), named = p.title !== NONE, t = el("a", "pmb-tile"); t.href = "#prompt-" + p.id;
    var f = el("span", "pmb-thumb");
    if (ms.length) { f.appendChild(pic(ms[0], "")); if (ms.length > 1) f.appendChild(el("i", "", "+" + (ms.length - 1))); } else f.appendChild(el("em", "", "글만 있어요"));
    t.appendChild(f); if (named) t.appendChild(el("b", "", p.title));
    t.setAttribute("aria-label", (named ? p.title : day(p.created_at) + " 프롬프트") + (ms.length ? ", 사진 " + ms.length + "장" : ""));
    t.addEventListener("click", function () { spotY = sec.parentNode.scrollTop; });
    return t;
  }
  function detail(p) {
    var c = el("article", "pmb-card"), top = el("div", "pmb-top");
    var named = p.title !== NONE; if (named) top.appendChild(el("h3", "", p.title)); top.appendChild(el("time", "", day(p.created_at)));
    var acts = el("div", "pmb-acts");
    c.appendChild(top);
    var ms = sorted(p);
    if (ms.length) { var gal = el("div", "pmb-pics"); ms.forEach(function (m, i) { gal.appendChild(pic(m, (named ? p.title + " " : "") + "사진 " + (i + 1))); }); c.appendChild(gal); }
    var cb = btn("pmb-main", "프롬프트 복사", function () { copy(p.body, cb); }); if (p.body) acts.appendChild(cb);
    if (token) {
      acts.appendChild(btn("pmb-right", "수정", function () { editing = p; go("edit"); }));
      var sure = 0, del = btn("pmb-del", "삭제", function () {
        if (!sure) { sure = setTimeout(function () { sure = 0; del.textContent = "삭제"; }, 3000); del.textContent = "정말 삭제할까요?"; return; }
        clearTimeout(sure); del.disabled = true;
        call("prompt_delete", { token: token, post_id: p.id }).then(function (r) { if (r.ok) { posts = posts.filter(function (q) { return q.id !== p.id; }); note = "지웠어요."; location.replace("#prompt"); } else fail(r.error); });
      });
      acts.appendChild(del);
    }
    if (acts.children.length) c.appendChild(acts);
    return c;
  }
  function fail(code) { if (code === "session") { keep(null); note = words.session; go("login"); } else { note = words[code] || words.net; go(view); } }
  function go(v) { view = v; draw(); if (sec.classList.contains("on")) sec.parentNode.scrollTop = 0; }
  function field(label, type, name, val, hint) {
    var l = el("label", "pmb-field"); l.appendChild(el("span", "", label));
    var i = el(type === "area" ? "textarea" : "input"); if (type !== "area") i.type = type; else i.rows = 11;
    i.name = name; if (val) i.value = val; if (hint) i.autocomplete = hint; l.appendChild(i); l.input = i; return l;
  }
  function form(title, fields, send, act) {
    var f = el("form", "pmb-form"); f.appendChild(el("h3", "", title));
    fields.forEach(function (x) { f.appendChild(x); });
    var m = el("p", "pmb-err", note); m.setAttribute("role", "alert"); note = ""; f.appendChild(m);
    var row = el("div", "pmb-acts"), ok = el("button", "pmb-main", send); ok.type = "submit"; row.appendChild(ok);
    row.appendChild(btn("", "취소", function () { go("list"); })); f.appendChild(row);
    f.addEventListener("submit", function (e) { e.preventDefault(); if (ok.disabled) return; ok.disabled = true; m.textContent = ""; act(function (t) { m.textContent = t; ok.disabled = false; }); });
    return f;
  }
  function draw() {
    box.textContent = "";
    if (view === "login") {
      var pw = field("비밀번호", "password", "password", "", "current-password");
      box.appendChild(form("로그인", [pw], "로그인", function (bad) {
        call("prompt_login", { pass: pw.input.value }).then(function (r) { if (r.ok) { keep(r.token); go("list"); } else bad(words[r.error] || words.net); });
      }));
      if (/[?&]setup\b/.test(location.search)) box.appendChild(btn("pmb-link", "설정 코드로 비밀번호 만들기", function () { go("setup"); })); return;
    }
    if (view === "setup") {
      var c = field("설정 코드", "text", "code", "", "off"), a = field("새 비밀번호 (8자 이상)", "password", "new", "", "new-password"), b = field("새 비밀번호 한 번 더", "password", "again", "", "new-password");
      box.appendChild(form("비밀번호 만들기", [c, a, b], "만들기", function (bad) {
        if (a.input.value !== b.input.value) return bad("두 비밀번호가 서로 달라요.");
        call("prompt_setup", { code: c.input.value.trim().toUpperCase(), new_pass: a.input.value }).then(function (r) { if (r.ok) { keep(r.token); note = "비밀번호를 만들었어요. 이제 글을 쓸 수 있어요."; go("list"); } else bad(words[r.error] || words.net); });
      })); return;
    }
    if (view === "edit") {
      var p = editing, t = field("제목 (안 써도 돼요)", "text", "title", p && p.title !== NONE ? p.title : "", "off"), x = field("프롬프트", "area", "body", p ? p.body : "", "off");
      t.input.maxLength = 120; x.input.maxLength = 20000;
      var kind = p ? p.category : cat === "all" ? "outfit" : cat, ck = el("fieldset", "pmb-field pmb-kind"); ck.appendChild(el("legend", "", "카테고리"));
      CATS.forEach(function (k) { var l = el("label"), i = el("input"); i.type = "radio"; i.name = "category"; i.value = k[0]; i.checked = kind === k[0]; i.addEventListener("change", function () { kind = k[0]; }); l.appendChild(i); l.appendChild(el("span", "", k[1])); ck.appendChild(l); });
      var shots = p ? sorted(p).map(function (m) { return { id: m.id, w: m.w, h: m.h }; }) : [], busy = 0;
      var ph = el("div", "pmb-field"), strip = el("div", "pmb-strip"), info = el("p", "pmb-info"), inp = el("input"), pickB = btn("", "사진 고르기", function () { inp.click(); });
      inp.type = "file"; inp.accept = "image/*"; inp.multiple = true; inp.hidden = true; info.setAttribute("role", "status");
      ph.appendChild(el("span", "", "사진 (6장까지)")); ph.appendChild(strip); ph.appendChild(pickB); ph.appendChild(inp); ph.appendChild(info);
      var tell = function (extra) {
        var add = shots.filter(function (s) { return s.data; }), kb = Math.round(add.reduce(function (n, s) { return n + s.size; }, 0) / 1024);
        info.textContent = (busy ? "사진을 줄이는 중이에요. " : "") + (extra ? extra + " " : "") + (add.length ? "새 사진 " + add.length + "장, 메타값을 지우고 " + kb + "KB로 줄였어요." : "메타값은 자동으로 지워지고 용량도 줄어요.");
        pickB.disabled = busy > 0 || shots.length >= MOST;
      };
      var show = function () {
        strip.textContent = "";
        shots.forEach(function (s, n) {
          var f = el("figure"), im = s.data ? el("img") : pic(s, "사진 " + (n + 1)); if (s.data) { im.alt = "새 사진 " + (n + 1); im.src = src(s); }
          var x_ = btn("", "×", function () { shots.splice(shots.indexOf(s), 1); show(); }); x_.setAttribute("aria-label", "사진 " + (n + 1) + " 빼기");
          f.appendChild(im); f.appendChild(x_); strip.appendChild(f);
        });
        tell();
      };
      inp.addEventListener("change", function () {
        var fs = Array.prototype.slice.call(inp.files), room = MOST - shots.length, over = fs.length > room, bad = 0; inp.value = "";
        fs = fs.slice(0, room); busy = fs.length; tell();
        fs.reduce(function (q, f) { return q.then(function () { return shrink(f); }).then(function (s) { shots.push(s); }, function () { bad++; }).then(function () { busy--; }); }, Promise.resolve())
          .then(function () { show(); if (over || bad) tell((over ? "6장까지만 넣었어요. " : "") + (bad ? bad + "장은 열 수 없는 사진이라 뺐어요." : "")); });
      });
      show();
      box.appendChild(form(p ? "글 수정" : "새 글", [ck, t, x, ph], p ? "저장" : "올리기", function (bad) {
        if (busy) return bad("사진을 줄이고 있어요. 잠깐만 기다려 주세요.");
        if (!x.input.value.trim() && !shots.length) return bad("프롬프트나 사진을 넣어 주세요.");
        call("prompt_post", { token: token, post_id: p ? p.id : null, post_title: t.input.value.trim() || NONE, post_body: x.input.value, post_category: kind,
          keep_images: shots.filter(function (s) { return s.id; }).map(function (s) { return s.id; }),
          new_images: shots.filter(function (s) { return s.data; }).map(function (s) { return { mime: s.mime, data: s.data, w: s.w, h: s.h }; }) }).then(function (r) {
          if (!r.ok) return bad(r.error === "session" ? "로그인이 풀렸어요. 내용을 복사해 두고 다시 로그인해 주세요." : words[r.error] || words.net);
          note = p ? "저장했어요." : "올렸어요."; view = "list"; if (cat !== "all") cat = kind; posts = null; go("list"); load();
        });
      })); return;
    }
    var id = which();
    if (id) {
      var back = el("a", "pmb-back", "목록"); back.href = "#prompt"; box.appendChild(back);
      if (posts) {
        var one = posts.filter(function (q) { return q.id === id; })[0];
        if (note) { var nn = el("p", "pmb-note", note); nn.setAttribute("role", "status"); box.appendChild(nn); note = ""; }
        box.appendChild(one ? detail(one) : el("p", "pmb-note", "지워졌거나 없는 글이에요.")); return;
      }
    }
    if (token && !id) { var bar = el("div", "pmb-bar"); bar.appendChild(btn("pmb-main", "글쓰기", function () { editing = null; go("edit"); })); bar.appendChild(btn("", "로그아웃", function () { call("prompt_logout", { token: token }); keep(null); draw(); })); box.appendChild(bar); }
    if (note) { var n = el("p", "pmb-note", note); n.setAttribute("role", "status"); box.appendChild(n); if (posts) note = ""; }
    if (posts === null) box.appendChild(el("p", "pmb-note", "불러오는 중이에요."));
    else if (posts === false) {
      var here = /claude/i.test(location.hostname);
      box.appendChild(el("p", "pmb-note", here ? "이 미리보기에서는 글을 불러올 수 없어요. GitHub에 올린 사이트에서 열면 보여요." : "글을 불러오지 못했어요."));
      if (!here) box.appendChild(btn("pmb-again", "다시 불러오기", function () { posts = null; draw(); load(); }));
    } else if (!posts.length) box.appendChild(el("p", "pmb-note", "아직 올린 프롬프트가 없어요."));
    else {
      box.appendChild(cats());
      var seen = posts.filter(function (q) { return cat === "all" || q.category === cat; }), grid = el("div", "pmb-grid");
      seen.forEach(function (q) { grid.appendChild(tile(q)); });
      box.appendChild(seen.length ? grid : el("p", "pmb-note", "이 카테고리에는 아직 글이 없어요."));
    }
  }
  /* the page title is the way in */
  document.getElementById("pmt").addEventListener("click", function () { if (!token) go(view === "list" ? "login" : "list"); });
  var was = "";
  function open() {
    var now = location.hash, mine = /^#prompt(-\d+)?$/;
    if (mine.test(now)) {
      if (mine.test(was)) view = "list";
      if (view === "list") { draw(); if (now === "#prompt" && /^#prompt-/.test(was)) sec.parentNode.scrollTop = spotY; }
      if (!mine.test(was) || !posts) load();
    }
    was = now;
  }
  window.addEventListener("hashchange", open); open();
})();

/* nosave: pictures can't be saved, and say so */
(function () {
  var PIC = "img, canvas, .cover, .yp, .lb-card, .pmb-pics, .cc-ph", pop = null, hide = 0, hold = 0, sx = 0, sy = 0, quiet = 0;
  function say() {
    if (!pop) { pop = document.createElement("div"); pop.className = "nosave"; pop.setAttribute("role", "alert"); document.body.appendChild(pop); pop.addEventListener("click", close); }
    pop.textContent = ""; var t = document.createElement("p"); t.textContent = "저장은 안 돼요, 공주님."; pop.appendChild(t);
    pop.classList.add("on"); clearTimeout(hide); hide = setTimeout(close, 2200);
  }
  function close() { if (pop) pop.classList.remove("on"); }
  function onPic(e) { var t = e.target; return t && t.closest && t.closest(PIC) && !t.closest("input, textarea, .pmb-strip button, .lb-x, .who a"); }
  window.addEventListener("contextmenu", function (e) { if (onPic(e)) { e.preventDefault(); clearTimeout(hold); quiet = Date.now() + 700; say(); } }, true);
  window.addEventListener("dragstart", function (e) { if (onPic(e)) { e.preventDefault(); say(); } }, true);
  window.addEventListener("keydown", function (e) { if ((e.ctrlKey || e.metaKey) && (e.key || "").toLowerCase() === "s") { e.preventDefault(); say(); } }, true);
  /* iPhone gives no menu event: notice the long press itself */
  window.addEventListener("touchstart", function (e) {
    clearTimeout(hold); if (e.touches.length !== 1 || !onPic(e)) return;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    hold = setTimeout(function () { quiet = Date.now() + 4000; say(); }, 520);
  }, { passive: true, capture: true });
  window.addEventListener("touchmove", function (e) { var t = e.touches[0]; if (t && Math.abs(t.clientX - sx) + Math.abs(t.clientY - sy) > 12) clearTimeout(hold); }, { passive: true, capture: true });
  ["touchend", "touchcancel"].forEach(function (n) { window.addEventListener(n, function () { clearTimeout(hold); if (quiet > Date.now()) quiet = Date.now() + 500; }, { passive: true, capture: true }); });
  /* the finger lifting after a long press must not also open the picture */
  window.addEventListener("click", function (e) { if (quiet > Date.now() && onPic(e)) { e.preventDefault(); e.stopPropagation(); } quiet = 0; }, true);
})();
