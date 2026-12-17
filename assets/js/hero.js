/* ============================================================
   Hero typing effect, letter reveal, reading progress,
   News scroll fade mask, spotlight cursor & magnetic avatar
   ============================================================ */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Typing effect ---------- */
  function setupTyping() {
    var el = document.getElementById("hero-typing");
    if (!el) return;

    var phrases;
    try {
      phrases = JSON.parse(el.getAttribute("data-phrases") || "[]");
    } catch (e) {
      phrases = [];
    }
    if (!phrases.length) return;

    if (reduced) {
      el.textContent = phrases[0];
      return;
    }

    var pi = 0, ci = 0, deleting = false;

    function tick() {
      var phrase = phrases[pi];
      if (!deleting) {
        ci++;
        el.textContent = phrase.slice(0, ci);
        if (ci === phrase.length) {
          deleting = true;
          setTimeout(tick, 2200);
          return;
        }
        setTimeout(tick, 55 + Math.random() * 45);
      } else {
        ci--;
        el.textContent = phrase.slice(0, ci);
        if (ci === 0) {
          deleting = false;
          pi = (pi + 1) % phrases.length;
          setTimeout(tick, 400);
          return;
        }
        setTimeout(tick, 28);
      }
    }
    tick();
  }

  /* ---------- Letter-by-letter reveal of hero name ---------- */
  function setupLetterReveal() {
    var nameEl = document.querySelector(".hero-name");
    if (!nameEl || reduced) return;
    var text = nameEl.textContent;
    nameEl.textContent = "";
    var i = 0;
    Array.from(text).forEach(function (ch) {
      var span = document.createElement("span");
      span.className = "ltr";
      span.textContent = ch === " " ? "\u00A0" : ch;
      span.style.setProperty("--d", (0.12 + i * 0.05).toFixed(2) + "s");
      nameEl.appendChild(span);
      i++;
    });
  }

  /* ---------- Spotlight cursor ---------- */
  function setupSpotlight() {
    if (reduced || !window.matchMedia("(pointer: fine)").matches) return;
    var el = document.createElement("div");
    el.id = "spotlight";
    document.body.appendChild(el);
    var raf = null;
    window.addEventListener("mousemove", function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        el.style.setProperty("--mx", e.clientX + "px");
        el.style.setProperty("--my", e.clientY + "px");
        raf = null;
      });
    });
    document.documentElement.addEventListener("mouseleave", function () {
      el.style.setProperty("--mx", "-500px");
      el.style.setProperty("--my", "-500px");
    });
  }

  /* ---------- Reading progress bar ---------- */
  function setupReadingProgress() {
    if (reduced) return;
    var bar = document.createElement("div");
    bar.id = "reading-progress";
    document.body.appendChild(bar);
    var raf = null;
    function update() {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
      bar.style.width = pct.toFixed(2) + "%";
      raf = null;
    }
    window.addEventListener("scroll", function () {
      if (!raf) raf = requestAnimationFrame(update);
    }, { passive: true });
    update();
  }

  /* ---------- News fade mask: hide hint when scrolled to bottom ---------- */
  function setupNewsFade() {
    var list = document.getElementById("news-list");
    if (!list) return;
    var wrap = list.parentNode;
    if (!wrap || !wrap.classList.contains("news-scroll-wrap")) {
      wrap = document.createElement("div");
      wrap.className = "news-scroll-wrap";
      list.parentNode.insertBefore(wrap, list);
      wrap.appendChild(list);
    }
    function check() {
      var atBottom = list.scrollTop + list.clientHeight >= list.scrollHeight - 4;
      wrap.classList.toggle("at-bottom", atBottom);
    }
    list.addEventListener("scroll", check, { passive: true });
    check();
  }

  /* ---------- Magnetic avatar ---------- */
  function setupMagneticAvatar() {
    if (reduced || !window.matchMedia("(pointer: fine)").matches) return;
    var avatar = document.querySelector(".author__avatar");
    if (!avatar) return;
    var STRENGTH = 12;
    document.addEventListener("mousemove", function (e) {
      var rect = avatar.getBoundingClientRect();
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height / 2;
      var dx = e.clientX - cx;
      var dy = e.clientY - cy;
      var dist = Math.sqrt(dx * dx + dy * dy);
      var RADIUS = 220;
      if (dist < RADIUS && dist > 1) {
        var pull = (1 - dist / RADIUS) * STRENGTH;
        avatar.style.transform =
          "translate(" + (dx / dist * pull).toFixed(1) + "px, " + (dy / dist * pull).toFixed(1) + "px)";
      } else {
        avatar.style.transform = "";
      }
    });
  }

  /* ---------- Interactive neural-network particle canvas in hero ---------- */
  function setupHeroCanvas() {
    var banner = document.querySelector(".hero-banner");
    if (!banner) return;

    var canvas = document.createElement("canvas");
    canvas.className = "hero-canvas";
    banner.insertBefore(canvas, banner.firstChild);

    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var width = 0, height = 0;
    var nodes = [];
    var mouse = { x: -9999, y: -9999, active: false };

    function resize() {
      var rect = banner.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var count = Math.max(24, Math.min(46, Math.floor((width * height) / 4200)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          r: 1.3 + Math.random() * 1.5,
          accent: i % 4 === 0
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      var maxDist = 118;
      var mouseDist = 145;

      for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i];
        if (!reduced) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < 0 || a.x > width) a.vx *= -1;
          if (a.y < 0 || a.y > height) a.vy *= -1;
        }

        for (var j = i + 1; j < nodes.length; j++) {
          var b = nodes[j];
          var dx = a.x - b.x;
          var dy = a.y - b.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < maxDist) {
            var alpha = (1 - dist / maxDist) * 0.34;
            ctx.strokeStyle = "rgba(56, 189, 248, " + alpha.toFixed(3) + ")";
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        if (mouse.active) {
          var mdx = a.x - mouse.x;
          var mdy = a.y - mouse.y;
          var mdist = Math.sqrt(mdx * mdx + mdy * mdy);
          if (mdist < mouseDist) {
            var mAlpha = (1 - mdist / mouseDist) * 0.6;
            ctx.strokeStyle = "rgba(34, 211, 238, " + mAlpha.toFixed(3) + ")";
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }

      for (var k = 0; k < nodes.length; k++) {
        var n = nodes[k];
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = n.accent ? "rgba(129, 140, 248, 0.85)" : "rgba(56, 189, 248, 0.85)";
        ctx.fill();
      }

      if (!reduced) {
        requestAnimationFrame(draw);
      }
    }

    banner.addEventListener("mousemove", function (e) {
      var rect = banner.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    });
    banner.addEventListener("mouseleave", function () {
      mouse.active = false;
    });
    window.addEventListener("resize", resize);

    resize();
    draw();
  }

  /* ---------- Count-up animation for stats strip ---------- */
  function animateCount(el, target, suffix, duration) {
    var start = null;
    function frame(ts) {
      if (!start) start = ts;
      var t = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      var val = Math.round(target * eased);
      el.textContent = val.toLocaleString("en-US") + suffix;
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function setupCounters() {
    var nums = document.querySelectorAll(".stat-number[data-count]");
    if (!nums.length) return;

    if (reduced || !("IntersectionObserver" in window)) {
      nums.forEach(function (el) {
        var target = parseInt(el.getAttribute("data-count"), 10) || 0;
        el.textContent = target.toLocaleString("en-US") + (el.getAttribute("data-suffix") || "");
      });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var target = parseInt(el.getAttribute("data-count"), 10) || 0;
        var suffix = el.getAttribute("data-suffix") || "";
        animateCount(el, target, suffix, 1100);
        observer.unobserve(el);
      });
    }, { threshold: 0.3 });

    nums.forEach(function (el) { observer.observe(el); });
  }

  function init() {
    setupHeroCanvas();
    setupTyping();
    setupCounters();
    setupLetterReveal();
    setupSpotlight();
    setupReadingProgress();
    setupNewsFade();
    setupMagneticAvatar();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
