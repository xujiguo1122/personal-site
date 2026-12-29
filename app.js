// 打气工坊 —— 互动逻辑。文案全在 content.js，这里不写死任何个人内容。
(function () {
  "use strict";
  var C = window.SITE_CONTENT || {};
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- 内容渲染 ---------- */
  document.title = C.siteName || document.title;
  $("site-name").textContent = C.siteName || "";
  $("tagline").textContent = C.tagline || "";
  $("about-text").textContent = C.about || "";
  $("contact").textContent = C.contact || "";

  var cards = $("cards");
  (C.projects || []).forEach(function (p) {
    var el = document.createElement("article");
    el.className = "card";
    var tag = document.createElement("span"); tag.className = "tag"; tag.textContent = p.tag || "";
    var h = document.createElement("h3"); h.textContent = p.title || "";
    var d = document.createElement("p"); d.textContent = p.desc || "";
    el.append(tag, h, d);
    cards.appendChild(el);
  });

  [["tools", "tools"], ["books", "books"], ["roasts", "roasts"]].forEach(function (pair) {
    var ul = $(pair[0]);
    ((C.corner || {})[pair[1]] || []).forEach(function (item) {
      var li = document.createElement("li");
      li.textContent = item;
      ul.appendChild(li);
    });
  });

  /* ---------- 加载动画：指针扫完就走，不拖沓 ---------- */
  window.addEventListener("load", function () {
    setTimeout(function () { $("loader").classList.add("done"); }, reduced ? 0 : 420);
  });

  /* ---------- 打气核心 ---------- */
  var MAX = 140, TARGET = 100;
  var psi = 0, strokes = 0, burstDone = false, celebrated = false;
  var handle = $("handle"), rod = $("rod"), needle = $("needle"), tire = $("tire");
  var psiEl = $("psi"), strokesEl = $("strokes"), statusEl = $("status");
  var hint = $("scroll-hint"), burst = $("burst");

  function statusFor(v) {
    if (v <= 0) return "轮胎瘪着呢，动手吧。";
    if (v < 35) return "有点气了，再来几下。";
    if (v < 70) return "轮胎开始支棱了。";
    if (v < TARGET) return "快满了，手别停。";
    if (v < 125) return "100 PSI，满格！可以上路了。";
    return "喂喂，再打要爆了……";
  }

  function render() {
    psiEl.textContent = Math.round(psi);
    strokesEl.textContent = strokes;
    statusEl.textContent = statusFor(psi);
    needle.style.transform = "rotate(" + (-120 + (psi / MAX) * 240) + "deg)";
    var s = 0.8 + (Math.min(psi, TARGET) / TARGET) * 0.24; // 瘪 0.80 → 满 1.04
    tire.style.transform = "scale(" + s + ")";
    handle.setAttribute("aria-valuenow", Math.round(psi));
    if (psi >= TARGET) hint.classList.add("show");
  }

  function confetti() {
    if (reduced) return;
    var colors = ["#e4572e", "#1b998b", "#ffb703", "#1d3557"];
    var rect = tire.getBoundingClientRect();
    for (var i = 0; i < 36; i++) {
      var p = document.createElement("div");
      p.className = "confetti";
      p.style.background = colors[i % colors.length];
      p.style.left = rect.left + rect.width / 2 + "px";
      p.style.top = rect.top + rect.height / 2 + "px";
      document.body.appendChild(p);
      var ang = Math.random() * Math.PI * 2, dist = 90 + Math.random() * 160;
      p.animate([
        { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
        { transform: "translate(" + Math.cos(ang) * dist + "px," +
            (Math.sin(ang) * dist + 130) + "px) rotate(" + (Math.random() * 540 - 270) + "deg)",
          opacity: 0 }
      ], { duration: 950 + Math.random() * 450, easing: "cubic-bezier(.2,.8,.3,1)" })
       .onfinish = (function (el) { return function () { el.remove(); }; })(p);
    }
  }

  function doBurst() { // 彩蛋 1：打过头，爆胎
    burstDone = true;
    burst.setAttribute("opacity", "1");
    tire.style.transform = "scale(.62)";
    statusEl.textContent = "砰！爆了。气放光，重新来。";
    if (navigator.vibrate) navigator.vibrate(120);
    setTimeout(function () {
      burst.setAttribute("opacity", "0");
      psi = 0; celebrated = false;
      hint.classList.remove("show");
      render();
    }, 1100);
  }

  function pump(amount) {
    psi = Math.min(MAX, psi + amount);
    strokes += 1;
    if (navigator.vibrate) navigator.vibrate(12);
    render();
    if (psi >= TARGET && !celebrated) { celebrated = true; confetti(); }
    if (psi >= MAX - 4 && !burstDone) doBurst();
    if (psi < MAX - 20) burstDone = false;
  }

  /* 把手拖动：按下拖到底再松开/上提 = 一下；轻点也算一下（方便手机） */
  var drag = null;
  function setHandleY(y) {
    handle.style.transform = "translateY(" + y + "px)";
    rod.style.transform = "translateY(" + y + "px)";
  }
  handle.addEventListener("pointerdown", function (e) {
    drag = { startY: e.clientY, y: 0, maxY: 0, moved: false };
    handle.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  handle.addEventListener("pointermove", function (e) {
    if (!drag) return;
    var y = Math.max(0, Math.min(64, e.clientY - drag.startY));
    drag.y = y; drag.maxY = Math.max(drag.maxY, y);
    if (Math.abs(e.clientY - drag.startY) > 6) drag.moved = true;
    setHandleY(y);
  });
  function endDrag() {
    if (!drag) return;
    var wasDrag = drag.moved, depth = drag.maxY;
    drag = null;
    setHandleY(0);
    handle.style.transition = rod.style.transition = "transform .16s ease";
    setTimeout(function () { handle.style.transition = rod.style.transition = ""; }, 180);
    if (!wasDrag) pump(9);                       // 轻点一下
    else if (depth > 34) pump(6 + depth / 8);    // 拖得越深，打得越多
  }
  handle.addEventListener("pointerup", endDrag);
  handle.addEventListener("pointercancel", endDrag);
  handle.addEventListener("keydown", function (e) {
    if (e.code === "Space" || e.code === "Enter" || e.code === "ArrowDown") {
      e.preventDefault();
      setHandleY(56);
      setTimeout(function () { setHandleY(0); }, 130);
      pump(9);
    }
  });

  /* 彩蛋 2：连点 logo 5 次 → 蓝图模式 */
  var logoClicks = 0, logoTimer = null;
  $("logo").addEventListener("click", function () {
    logoClicks += 1;
    clearTimeout(logoTimer);
    logoTimer = setTimeout(function () { logoClicks = 0; }, 1600);
    if (logoClicks >= 5) {
      logoClicks = 0;
      document.body.classList.toggle("blueprint");
      statusEl.textContent = document.body.classList.contains("blueprint")
        ? "蓝图模式：这才是工程师的底色。" : "回到工坊模式。";
    }
  });

  /* 彩蛋 3：键盘敲 pump（或 ↑↑↓↓）→ 自动打气 */
  var typed = "";
  document.addEventListener("keydown", function (e) {
    typed = (typed + e.key.toLowerCase()).slice(-8);
    if (typed.endsWith("pump") || typed.endsWith("arrowuparrowuparrowdownarrowdown")) {
      typed = "";
      var n = 0;
      var timer = setInterval(function () {
        setHandleY(56);
        setTimeout(function () { setHandleY(0); }, 120);
        pump(9);
        if (++n >= 8) clearInterval(timer);
      }, 240);
    }
  });

  /* ---------- 滚动入场 ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

  /* 项目卡片轻微倾斜（仅鼠标，transform 不掉帧） */
  if (!reduced && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".card").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(700px) rotateX(" + (-y * 5) + "deg) rotateY(" + (x * 5) + "deg)";
      });
      card.addEventListener("pointerleave", function () { card.style.transform = ""; });
    });
  }

  render();
})();
