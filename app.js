(function () {
  // age gate: colour bars + loading meter, then the question. The page stays inert until "네".
  var gate = document.getElementById("gate");
  var mainEl = document.querySelector("main");
  var loadBox = document.getElementById("gate-load");
  var askBox = document.getElementById("gate-ask");
  var gateReduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // the pass only carries over when moving between this site's own pages; opening or reloading asks again
  var passed = false;
  try {
    var navAt = +sessionStorage.getItem("xeno-nav") || 0;
    sessionStorage.removeItem("xeno-nav");
    passed = sessionStorage.getItem("xeno-adult") === "1" && Date.now() - navAt < 8000;
  } catch (e) {}
  document.addEventListener("click", function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
    if (a && a.origin === location.origin) { try { sessionStorage.setItem("xeno-nav", String(Date.now())); } catch (x) {} }
  }, true);
  function onYes() {
    try { sessionStorage.setItem("xeno-adult", "1"); } catch (e) {}
    openPage();
    gate.classList.add("out");
    setTimeout(function () { gate.remove(); }, 480);
  }
  function onNo() {
    try { window.close(); } catch (e) {}
    var junk = document.querySelectorAll("main, .hud, .vig");
    for (var q = 0; q < junk.length; q++) junk[q].remove();
    askBox.innerHTML =
      '<p class="gate-title"><span>접근이 차단되었습니다.</span></p>' +
      '<p class="gate-note">창을 닫아 주세요.</p>';
  }
  function reveal() {
    loadBox.hidden = true;
    askBox.hidden = false;
    var yes = document.getElementById("gate-yes");
    yes.addEventListener("click", onYes);
    document.getElementById("gate-no").addEventListener("click", onNo);
    yes.focus();
  }
  if (passed) {
    gate.remove();
  } else if (gateReduce) {
    reveal();
  } else {
    var pct = 0;
    var barEl = document.getElementById("gate-bar");
    var pctEl = document.getElementById("gate-pct");
    var loader = setInterval(function () {
      pct = Math.min(100, pct + Math.random() * 9 + 3);
      barEl.style.width = pct + "%";
      pctEl.textContent = "LOADING " + Math.floor(pct) + "%";
      if (pct >= 100) { clearInterval(loader); setTimeout(reveal, 400); }
    }, 160);
  }

  var views = document.querySelectorAll(".view");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // gallery: tapping a small photo swaps places with the big one (FLIP animation)
  var gal = document.getElementById("gallery");
  if (gal) {
  var stage = gal.querySelector(".stage");
  var thumbs = gal.querySelector(".thumbs");
  var galBusy = false, settleTimer;
  function settle() { gal.classList.add("settled"); }
  function refresh() {
    var list = thumbs.querySelectorAll(".slot");
    for (var i = 0; i < list.length; i++) {
      list[i].setAttribute("role", "button");
      list[i].setAttribute("tabindex", "0");
      list[i].setAttribute("aria-label", "이 사진을 큰 화면으로 보기");
    }
    var big = stage.querySelector(".slot");
    big.removeAttribute("role"); big.removeAttribute("tabindex"); big.removeAttribute("aria-label");
  }
  function fly(el, from, to, z, opts) {
    el.style.zIndex = z;
    el.style.transformOrigin = "0 0";
    return el.animate([
      { transform: "translate(" + (from.left - to.left) + "px," + (from.top - to.top) + "px) scale(" + (from.width / to.width) + "," + (from.height / to.height) + ")" },
      { transform: "none" }
    ], opts);
  }
  function swap(t) {
    if (galBusy) return;
    settle();
    var top = stage.getBoundingClientRect().top;
    if (top < 56) window.scrollBy(0, top - 64);
    var big = stage.querySelector(".slot");
    var r1 = big.getBoundingClientRect(), r2 = t.getBoundingClientRect();
    var ref = t.nextSibling;
    thumbs.insertBefore(big, ref);
    stage.appendChild(t);
    refresh();
    if (reduce || !big.animate) return;
    var n1 = big.getBoundingClientRect(), n2 = t.getBoundingClientRect();
    galBusy = true;
    var opts = { duration: 750, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" };
    var a1 = fly(big, r1, n1, 5, opts);
    var a2 = fly(t, r2, n2, 6, opts);
    var left = 2;
    function done() {
      left--;
      if (left > 0) return;
      big.style.zIndex = ""; t.style.zIndex = "";
      big.style.transformOrigin = ""; t.style.transformOrigin = "";
      galBusy = false;
    }
    a1.onfinish = done; a2.onfinish = done;
    a1.oncancel = done; a2.oncancel = done;
  }
  thumbs.addEventListener("click", function (ev) {
    var t = ev.target.closest(".slot");
    if (t && thumbs.contains(t)) swap(t);
  });
  thumbs.addEventListener("keydown", function (ev) {
    if (ev.key !== "Enter" && ev.key !== " ") return;
    var t = ev.target.closest(".slot");
    if (t && thumbs.contains(t)) { ev.preventDefault(); swap(t); }
  });
  refresh();

  // portrait photos in the gallery: blurred backdrop built from the photo itself
  var pSlots = gal.querySelectorAll(".slot.p");
  for (var pi = 0; pi < pSlots.length; pi++) {
    var pImg = pSlots[pi].querySelector("img");
    pSlots[pi].querySelector(".blurbg").style.backgroundImage = 'url("' + pImg.src + '")';
  }

  }

  // main reel: photos play in sequence like a video; tap to pause
  var reelEl = document.getElementById("reel");
  if (reelEl) {
  var reelSlides = reelEl.querySelectorAll("img");
  var reelSegs = reelEl.querySelectorAll(".reel-segs button");
  var reelCount = document.getElementById("reel-count");
  var reelBg = reelEl.querySelector(".blurbg");
  var reelPlay = document.getElementById("reel-play");
  var reelIdx = 0, reelCutTimer;
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function reelGo(n) {
    reelIdx = (n + reelSlides.length) % reelSlides.length;
    for (var i = 0; i < reelSlides.length; i++) reelSlides[i].classList.toggle("on", i === reelIdx);
    for (var j = 0; j < reelSegs.length; j++) {
      reelSegs[j].classList.remove("on");
      reelSegs[j].classList.toggle("done", j < reelIdx);
    }
    void reelEl.offsetWidth;
    reelSegs[reelIdx].classList.add("on");
    reelCount.textContent = two(reelIdx + 1) + "/" + two(reelSlides.length);
    reelEl.classList.toggle("pt", reelSlides[reelIdx].classList.contains("p"));
    reelBg.style.backgroundImage = 'url("' + reelSlides[reelIdx].src + '")';
    reelEl.classList.remove("cut");
    void reelEl.offsetWidth;
    reelEl.classList.add("cut");
    clearTimeout(reelCutTimer);
    reelCutTimer = setTimeout(function () { reelEl.classList.remove("cut"); }, 420);
  }
  function reelToggle() {
    var p = reelEl.classList.toggle("paused");
    reelPlay.innerHTML = p ? "&#9654;" : "&#10074;&#10074;";
    reelPlay.setAttribute("aria-label", p ? "재생" : "일시정지");
  }
  reelEl.addEventListener("animationend", function (ev) {
    if (ev.animationName === "segfill") reelGo(reelIdx + 1);
  });
  reelEl.addEventListener("click", function (ev) {
    if (ev.target.closest(".reel-ui")) return;
    reelToggle();
  });
  reelPlay.addEventListener("click", reelToggle);
  for (var rs = 0; rs < reelSegs.length; rs++) {
    (function (k) { reelSegs[k].addEventListener("click", function () { reelGo(k); }); })(rs);
  }

  }

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function openPage() {
    mainEl.removeAttribute("inert");
    if (typeof reelGo === "function" && reelEl) reelGo(0);
    for (var i = 0; i < views.length; i++) {
      views[i].classList.remove("enter");
      void views[i].offsetWidth;
      views[i].classList.add("enter");
    }
    if (gal) { gal.classList.remove("settled"); clearTimeout(settleTimer); settleTimer = setTimeout(settle, 1700); }
    window.scrollTo(0, 0);
  }

  // timecode
  var t0 = Date.now();
  try { var t0s = Number(sessionStorage.getItem("xeno-t0")); if (t0s > 0) t0 = t0s; else sessionStorage.setItem("xeno-t0", String(t0)); } catch (e) {}
  function tick() {
    if (!document.getElementById("elapsed")) return;
    var s = Math.floor((Date.now() - t0) / 1000);
    document.getElementById("elapsed").textContent = pad(Math.floor(s / 3600)) + ":" + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60);
    var d = new Date();
    document.getElementById("clock").textContent =
      d.getFullYear() + "." + pad(d.getMonth() + 1) + "." + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
  }
  tick();
  setInterval(tick, 1000);

  // static noise + scanlines, photo slots only
  var slots = document.querySelectorAll(".slot");
  var snows = [];
  for (var k = 0; k < slots.length; k++) {
    var c = document.createElement("canvas");
    c.className = "snow"; c.width = 96; c.height = 64;
    var ln = document.createElement("div");
    ln.className = "lines";
    slots[k].appendChild(c);
    slots[k].appendChild(ln);
    var cx = c.getContext("2d");
    snows.push({ el: c, ctx: cx, img: cx.createImageData(c.width, c.height) });
  }
  function snow() {
    for (var n = 0; n < snows.length; n++) {
      var s = snows[n];
      if (s.el.offsetParent === null) continue;
      var d = s.img.data;
      for (var i = 0; i < d.length; i += 4) {
        var v = Math.random() * 255;
        d[i] = v; d[i + 1] = v * 0.7; d[i + 2] = v * 0.75; d[i + 3] = 255;
      }
      s.ctx.putImageData(s.img, 0, 0);
    }
  }
  snow();
  if (!reduce) setInterval(snow, 90);
  if (passed) openPage();
})();
(function () {
  // Deterrents only: nothing here can truly stop someone who wants the source.
  var locked = false;
  function lock() {
    if (locked) return;
    locked = true;
    try {
      var n = document.querySelectorAll("main, .hud, .vig, .gate");
      for (var i = 0; i < n.length; i++) n[i].remove();
      var imgs = document.querySelectorAll("img");
      for (var j = 0; j < imgs.length; j++) imgs[j].remove();
    } catch (e) {}
    var d = document.createElement("div");
    d.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:#0d0205;color:#f0dde0;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;font:16px/1.7 system-ui,sans-serif";
    d.textContent = "개발자 도구가 감지되어 페이지를 닫았어요. 개발자 도구를 끄고 새로고침해 주세요.";
    document.body.appendChild(d);
  }
  function stop(e) { e.preventDefault(); }
  document.addEventListener("contextmenu", stop);
  document.addEventListener("dragstart", stop);
  document.addEventListener("selectstart", stop);
  document.addEventListener("copy", stop);
  document.addEventListener("cut", stop);
  document.addEventListener("keydown", function (e) {
    var k = (e.key || "").toLowerCase();
    var mod = e.ctrlKey || e.metaKey;
    var bad = e.key === "F12" ||
      (mod && e.shiftKey && (k === "i" || k === "j" || k === "c" || k === "k")) ||
      (mod && e.altKey && (k === "i" || k === "j" || k === "c" || k === "u")) ||
      (mod && (k === "u" || k === "s" || k === "p"));
    if (bad) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  // an open debugger pauses on "debugger"; the pause shows up as elapsed time
  setInterval(function () {
    var t = performance.now();
    (function () { debugger; })();
    if (performance.now() - t > 120) lock();
  }, 1000);

  // docked devtools shrink the page inside the window (desktop, top-level page only)
  var desktop = window.top === window.self && window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  if (desktop) {
    setInterval(function () {
      if (window.outerWidth - window.innerWidth > 200 || window.outerHeight - window.innerHeight > 300) lock();
    }, 1000);
  }
})();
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
(function () {
  var groups = document.querySelectorAll(".cgroup");
  Array.prototype.forEach.call(groups, function (g) {
    var list = g.querySelector(".cards");
    if (!list) return;
    var nav = document.createElement("div");
    nav.className = "carr";
    var prev = document.createElement("button"), next = document.createElement("button");
    prev.type = next.type = "button";
    prev.textContent = "\u2039"; next.textContent = "\u203A";
    prev.setAttribute("aria-label", "이전"); next.setAttribute("aria-label", "다음");
    nav.appendChild(prev); nav.appendChild(next); g.appendChild(nav);
    function step() { var c = list.querySelector(".char"); return c ? c.getBoundingClientRect().width + 12 : 200; }
    function upd() {
      var max = list.scrollWidth - list.clientWidth;
      nav.classList.toggle("on", max > 2);
      prev.disabled = list.scrollLeft <= 2;
      next.disabled = list.scrollLeft >= max - 2;
    }
    prev.addEventListener("click", function () { list.scrollBy({ left: -step(), behavior: "smooth" }); });
    next.addEventListener("click", function () { list.scrollBy({ left: step(), behavior: "smooth" }); });
    list.addEventListener("scroll", upd, { passive: true });
    window.addEventListener("resize", upd);
    // mouse drag (touch already swipes natively)
    var down = false, sx = 0, sl = 0;
    list.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; sx = e.clientX; sl = list.scrollLeft; list.classList.add("drag");
    });
    window.addEventListener("pointermove", function (e) { if (down) list.scrollLeft = sl - (e.clientX - sx); });
    window.addEventListener("pointerup", function () { if (down) { down = false; list.classList.remove("drag"); upd(); } });
    upd();
  });
})();
/* page transition: iris wipe (screen closes to a circle, then opens on the next page) */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var iris = document.createElement("div"); iris.className = "iris"; iris.setAttribute("aria-hidden", "true");
  var ring = document.createElement("div"); ring.className = "iris-ring"; ring.setAttribute("aria-hidden", "true");
  function maxR() { return Math.hypot(window.innerWidth, window.innerHeight) / 2 + 28; }
  function setR(r) {
    iris.style.setProperty("--r", r + "px");
    ring.style.width = ring.style.height = (r * 2) + "px";
    ring.style.opacity = (r <= 1 || r >= maxR() - 2) ? 0 : 1;
  }
  function inOut(p) { return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }
  function outCubic(p) { return 1 - Math.pow(1 - p, 3); }
  function run(from, to, ms, ease, done) {
    var t0 = performance.now();
    (function f(now) {
      var p = Math.min(1, (now - t0) / ms);
      setR(from + (to - from) * ease(p));
      if (p < 1) requestAnimationFrame(f); else if (done) done();
    })(t0);
  }
  function mount() { if (!iris.parentNode) { document.body.appendChild(iris); document.body.appendChild(ring); } }
  function unmount() { if (iris.parentNode) iris.parentNode.removeChild(iris); if (ring.parentNode) ring.parentNode.removeChild(ring); }
  var opening = false;
  try { opening = sessionStorage.getItem("xeno-iris") === "1"; sessionStorage.removeItem("xeno-iris"); } catch (e) {}
  if (opening && !reduce) {
    mount(); setR(0); root.classList.remove("iris-in");
    run(0, maxR(), 640, outCubic, unmount);
  } else { root.classList.remove("iris-in"); }
  window.addEventListener("pageshow", function (ev) { if (ev.persisted) { unmount(); root.classList.remove("iris-in"); } });
  function norm(p) { return p.replace(/index\.html$/, ""); }
  document.addEventListener("click", function (ev) {
    if (ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || reduce) return;
    var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
    if (!a || a.origin !== location.origin || a.target === "_blank" || a.hasAttribute("download")) return;
    if (norm(a.pathname) === norm(location.pathname)) return;
    ev.preventDefault();
    var href = a.href;
    try { sessionStorage.setItem("xeno-iris", "1"); sessionStorage.setItem("xeno-nav", String(Date.now())); } catch (e) {}
    mount(); setR(maxR());
    run(maxR(), 0, 520, inOut, function () { location.href = href; });
  });
})();
