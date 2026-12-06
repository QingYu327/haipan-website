(function () {
  "use strict";

  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- 站内页面切换：先离场，再跳转 ---------- */

  var motionOff = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 入场标记在 head 里已写入，动画结束后清除，避免影响后续主题切换 */
  if (root.classList.contains("page-enter")) {
    setTimeout(function () { root.classList.remove("page-enter"); }, 780);
  }
  /* 浏览器后退/前进从缓存恢复时，确保离场状态被清掉 */
  addEventListener("pageshow", function (e) {
    if (e.persisted) root.classList.remove("page-leaving");
  });

  function isInternalPageLink(a) {
    if (a.target && a.target !== "_self") return false;
    if (a.hasAttribute("download") || a.hasAttribute("data-dl") || a.hasAttribute("data-repo")) return false;
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#") return false;
    if (/^(mailto:|tel:|javascript:|data:)/i.test(href)) return false;
    var url;
    try { url = new URL(href, location.href); } catch (e) { return false; }
    if (url.origin !== location.origin) return false;
    if (!/\.html?$/i.test(url.pathname)) return false;
    if (url.pathname === location.pathname && url.search === location.search) return false;
    return true;
  }

  if (!motionOff) {
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || !isInternalPageLink(a)) return;
      e.preventDefault();
      var url = new URL(a.getAttribute("href"), location.href);
      root.classList.remove("page-enter");
      root.classList.add("page-leaving");
      setTimeout(function () { location.assign(url.href); }, 170);
    });
  }

  /* ---------- 明暗切换 ----------
     与 App 的 ThemeReveal 一致：整页交叉淡入 260ms，不做圆形开洞。 */

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", theme === "dark" ? "#141417" : "#efeff2");
    try { localStorage.setItem("hp-theme", theme); } catch (e) {}
  }

  var themeBtn = $(".theme-btn");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      if (!document.startViewTransition) { applyTheme(next); return; }
      document.startViewTransition(function () { applyTheme(next); });
    });
  }

  /* ---------- 顶栏滚动态 ---------- */

  var nav = $(".nav");
  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || root.scrollTop;
      var max = root.scrollHeight - innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      root.style.setProperty("--scroll-progress", p.toFixed(4));
      if (nav) nav.classList.toggle("scrolled", y > 6);
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 移动菜单 ---------- */

  var menuBtn = $(".menu-btn");
  var menu = $(".m-menu");

  function setMenu(open) {
    if (!menu || !menuBtn) return;
    menu.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      setMenu(!menu.classList.contains("open"));
    });
    $$("a", menu).forEach(function (a) {
      a.addEventListener("click", function () { setMenu(false); });
    });
    addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMenu(false);
    });
    addEventListener("resize", function () {
      if (innerWidth > 760) setMenu(false);
    });
  }

  /* ---------- 进场：淡入 + 轻微上浮 ---------- */

  var revealEls = $$("[data-reveal]");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduce || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 目录高亮（文档 / 须知） ---------- */

  var tocLinks = $$(".toc a[href^='#']");
  if (tocLinks.length && "IntersectionObserver" in window) {
    var map = {};
    tocLinks.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        tocLinks.forEach(function (a) { a.classList.remove("active"); });
        var link = map[en.target.id];
        if (link) link.classList.add("active");
      });
    }, { rootMargin: "-12% 0px -74% 0px" });
    Object.keys(map).forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) spy.observe(sec);
    });

    /* 回到页首时，第一个章节不在观察带内，手动把目录拨回第一项 */
    var resetToc = function () {
      if ((window.scrollY || root.scrollTop || 0) > 60) return;
      tocLinks.forEach(function (a) { a.classList.remove("active"); });
      tocLinks[0].classList.add("active");
    };
    addEventListener("scroll", resetToc, { passive: true });
    resetToc();
  }

  /* ---------- 堆叠轮播（首页界面展示） ---------- */

  var deck = $(".deck");
  if (deck) {
    var cards = $$(".deck-card", deck);
    var dots = $$(".deck-dot");
    var prevBtn = $('[data-deck="prev"]');
    var nextBtn = $('[data-deck="next"]');
    var cap = $("#deckCap");
    var capIdx = cap ? $(".deck-cap-idx b", cap) : null;
    var capTitle = cap ? $("h3", cap) : null;
    var capText = cap ? $("p", cap) : null;

    var total = cards.length;
    var cur = 0;
    var capTimer = 0;
    var wheelAt = 0;

    function pad(i) { return (i < 9 ? "0" : "") + (i + 1); }

    function paint(animate) {
      cards.forEach(function (c, i) {
        var d = i - cur, t, o, z;
        if (d === 0) {
          t = "translate(0,0) scale(1)"; o = 1; z = 40;
        } else if (d > 0) {
          var k = Math.min(d, 2); // 第 4 张起不再外扩，避免撑出横向滚动
          t = "translate(" + k * 40 + "px," + -k * 8 + "px) scale(" + (1 - k * 0.035).toFixed(3) + ") rotateY(-3deg)";
          o = d > 2 ? 0 : 1;
          z = 40 - d;
        } else {
          t = "translate(0," + -d * 10 + "px) scale(.9)";
          o = 0; z = 10;
        }
        c.style.transform = t;
        c.style.opacity = o;
        c.style.zIndex = z;
        c.style.pointerEvents = o > 0 ? "auto" : "none";
        c.setAttribute("data-d", d);
        c.classList.toggle("is-active", d === 0);
        c.setAttribute("aria-hidden", d === 0 ? "false" : "true");
        c.tabIndex = d === 0 ? 0 : -1;
      });

      if (cap) {
        var data = cards[cur].dataset;
        var apply = function () {
          if (capIdx) capIdx.textContent = pad(cur);
          if (capTitle) capTitle.textContent = data.title || "";
          if (capText) capText.textContent = data.cap || "";
        };
        clearTimeout(capTimer);
        if (animate === false) {
          apply();
        } else {
          cap.classList.add("is-out");
          capTimer = setTimeout(function () {
            apply();
            cap.classList.remove("is-out");
          }, 140);
        }
      }

      dots.forEach(function (b, i) {
        b.setAttribute("aria-selected", i === cur ? "true" : "false");
      });
      if (prevBtn) prevBtn.disabled = cur === 0;
      if (nextBtn) nextBtn.disabled = cur === total - 1;
    }

    function go(i) {
      var next = Math.max(0, Math.min(total - 1, i));
      if (next === cur) return;
      cur = next;
      paint(true);
    }

    /* 滚轮：只有在图片上滚动、且还有下一张时才接管，
       到第一张或最后一张就放行，让页面继续滚 */
    deck.addEventListener("wheel", function (e) {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      var box = deck.getBoundingClientRect();
      if (box.top > innerHeight * 0.5 || box.bottom < innerHeight * 0.5) return;
      var next = cur + (e.deltaY > 0 ? 1 : -1);
      if (next < 0 || next > total - 1) return;
      e.preventDefault();
      var now = Date.now();
      if (now < wheelAt) return;
      wheelAt = now + 470;
      go(next);
    }, { passive: false });

    /* 触屏：横向滑动切图，纵向交给页面滚动（touch-action: pan-y） */
    var tx = 0, ty = 0, tracked = false;
    deck.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) { tracked = false; return; }
      tx = e.touches[0].clientX;
      ty = e.touches[0].clientY;
      tracked = true;
    }, { passive: true });
    deck.addEventListener("touchend", function (e) {
      if (!tracked) return;
      tracked = false;
      var dx = e.changedTouches[0].clientX - tx;
      var dy = e.changedTouches[0].clientY - ty;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        go(cur + (dx < 0 ? 1 : -1));
      }
    }, { passive: true });

    deck.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
    });

    cards.forEach(function (c) {
      c.addEventListener("click", function () {
        go(Number(c.dataset.i));
      });
    });
    dots.forEach(function (b, i) {
      b.addEventListener("click", function () { go(i); });
    });
    if (prevBtn) prevBtn.addEventListener("click", function () { go(cur - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { go(cur + 1); });

    paint(false);
  }

  /* ---------- 版本记录：锚点自动展开对应版本 ---------- */

  function openHashRel() {
    var id = location.hash.slice(1);
    if (!id) return;
    var rel = document.getElementById(id);
    if (!rel) return;
    var d = rel.querySelector("details");
    if (d) d.open = true;
    rel.scrollIntoView({ block: "start" });
  }
  addEventListener("hashchange", openHashRel);
  if (location.hash) requestAnimationFrame(openHashRel);

  /* ---------- 复制邮箱 ---------- */

  $$("[data-copy]").forEach(function (el) {
    el.addEventListener("click", function () {
      var text = el.getAttribute("data-copy");
      var done = function () {
        var old = el.textContent;
        el.textContent = "已复制";
        setTimeout(function () { el.textContent = old; }, 1400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        done();
      }
    });
  });

  /* ---------- 下载链接 ---------- */

  var REPO = "QingYu327/HaiPan";
  var ASSET = "haipan-app-release.apk";
  var origin = "https://github.com/" + REPO + "/releases/latest/download/" + ASSET;
  var mirrored = "https://v6.gh-proxy.org/" + origin;

  $$("[data-dl]").forEach(function (a) { a.href = mirrored; });
  $$("[data-repo]").forEach(function (a) { a.href = "https://github.com/" + REPO; });
  $$("[data-releases]").forEach(function (a) { a.href = "https://github.com/" + REPO + "/releases"; });
})();
