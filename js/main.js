(function () {
  "use strict";

  var ICONS = {
    x: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2Z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M10 9.5v5l4.5-2.5L10 9.5Z" fill="currentColor"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14"/><path d="m3 6 9 7 9-7"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/></svg>'
  };

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function iconFor(name) {
    return ICONS[String(name).toLowerCase()] || ICONS.link;
  }
  function external(a, url) {
    a.href = url;
    if (/^mailto:/.test(url)) return;
    a.target = "_blank";
    a.rel = "noopener";
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = el("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      ok ? resolve() : reject();
    });
  }

  /* ---------- Header / Menu ---------- */
  var header = document.getElementById("header");
  var nav = document.getElementById("nav");
  var menuButton = document.getElementById("menu-button");

  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
  }
  menuButton.addEventListener("click", function () {
    setMenu(menuButton.getAttribute("aria-expanded") !== "true");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenu(false);
  });

  /* ---------- Wave ---------- */
  var wave = document.getElementById("wave");
  [30, 55, 40, 75, 100, 60, 85, 45, 70, 95, 50, 35, 65, 90, 55, 40, 80, 60, 35, 25].forEach(function (h, i) {
    var bar = document.createElement("i");
    bar.style.setProperty("--h", h);
    bar.style.setProperty("--i", i);
    wave.appendChild(bar);
  });

  /* ---------- Club facts (data/club.js) ---------- */
  var club = window.CLUB || {};
  var factsEl = document.getElementById("facts");
  (club.facts || []).forEach(function (f) {
    var row = el("div");
    row.appendChild(el("dt", null, f.label));
    var dd = el("dd");
    // 配列なら各部分を途中で折り返さない（例：["22-324、", "22-326（スタジオ）"]）
    (Array.isArray(f.value) ? f.value : [f.value]).forEach(function (part) {
      dd.appendChild(el("span", "nowrap", part));
    });
    if (f.note) dd.appendChild(el("span", "fact-note", f.note));
    row.appendChild(dd);
    factsEl.appendChild(row);
  });
  if (!factsEl.children.length) factsEl.hidden = true;
  if (club.room) {
    document.getElementById("hero-room-value").textContent = club.room;
    document.getElementById("hero-room").hidden = false;
  }

  /* ---------- Activities (data/activities.js) ---------- */
  var acts = window.ACTIVITIES || [];
  var actList = document.getElementById("activities-list");
  var dialog = document.getElementById("act-dialog");
  var actIndex = 0, actWire = null, lastTrigger = null;
  var pad2 = function (n) { return (n < 10 ? "0" : "") + n; };

  acts.forEach(function (a, i) {
    var li = el("li");
    var b = el("button", "act-item");
    b.type = "button";
    b.setAttribute("aria-haspopup", "dialog");
    b.appendChild(el("span", "act-item-no", pad2(i + 1)));
    var text = el("span", "act-item-text");
    text.appendChild(el("span", "act-item-title", a.title));
    text.appendChild(el("span", "act-item-en", a.en));
    if (a.summary) text.appendChild(el("span", "act-item-summary", a.summary));
    b.appendChild(text);
    var thumb = el("canvas", "act-item-thumb");
    thumb.setAttribute("aria-hidden", "true");
    b.appendChild(thumb);
    var plus = el("span", "act-item-open");
    plus.setAttribute("aria-hidden", "true");
    b.appendChild(plus);
    b.addEventListener("click", function () { openAct(i, b); });
    li.appendChild(b);
    actList.appendChild(li);
    if (window.Wire) window.Wire.mount(thumb, a.model, { speed: 0.0012, start: 0.5 + i });
  });

  function fillAct(i) {
    var a = acts[i];
    actIndex = i;
    document.getElementById("act-no").textContent = pad2(i + 1) + " / " + pad2(acts.length);
    document.getElementById("act-en").textContent = a.en;
    document.getElementById("act-title").textContent = a.title;
    var lead = document.getElementById("act-lead");
    lead.textContent = "";
    String(a.lead || "").split(/<br\s*\/?>/i).forEach(function (part, k) {
      if (k) lead.appendChild(el("br"));
      lead.appendChild(document.createTextNode(part));
    });
    var groups = document.getElementById("act-groups");
    groups.textContent = "";
    (a.groups || []).forEach(function (g) {
      var box = el("section", "act-group");
      box.appendChild(el("h4", "act-group-label", g.label));
      var ul = el("ul", "act-tags");
      (g.items || []).forEach(function (t) { ul.appendChild(el("li", null, t)); });
      box.appendChild(ul);
      groups.appendChild(box);
    });
    if (a.note) groups.appendChild(el("p", "act-note", a.note));

    var prev = acts[(i - 1 + acts.length) % acts.length];
    var next = acts[(i + 1) % acts.length];
    document.querySelector("#act-prev .act-step-name").textContent = prev.title;
    document.querySelector("#act-next .act-step-name").textContent = next.title;
    document.querySelector(".act-nav").hidden = acts.length < 2;

    var canvas = document.getElementById("act-canvas");
    if (!actWire && window.Wire) actWire = window.Wire.mount(canvas, a.model, { interactive: true, speed: 0.0018 });
    else if (actWire) actWire.set(a.model);
    dialog.querySelector(".act-text").scrollTop = 0;
    dialog.querySelector(".act-body").scrollTop = 0;
  }

  function openAct(i, trigger) {
    lastTrigger = trigger;
    if (typeof dialog.showModal !== "function") return;
    fillAct(i);
    dialog.showModal();
    document.documentElement.classList.add("is-locked");
    if (actWire) actWire.refresh();
  }
  if (dialog) {
    document.getElementById("act-close").addEventListener("click", function () { dialog.close(); });
    document.getElementById("act-prev").addEventListener("click", function () {
      fillAct((actIndex - 1 + acts.length) % acts.length);
    });
    document.getElementById("act-next").addEventListener("click", function () {
      fillAct((actIndex + 1) % acts.length);
    });
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) dialog.close();   // 背景クリックで閉じる
    });
    dialog.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") fillAct((actIndex + 1) % acts.length);
      if (e.key === "ArrowLeft") fillAct((actIndex - 1 + acts.length) % acts.length);
    });
    dialog.addEventListener("close", function () {
      document.documentElement.classList.remove("is-locked");
      if (lastTrigger) lastTrigger.focus();
    });
  }

  /* ---------- Works ---------- */
  // カテゴリ定義：文字列でも { name, label } でも書ける
  var catDefs = (window.WORK_CATEGORIES || []).map(function (c) {
    return typeof c === "string" ? { name: c, label: c } : { name: c.name, label: c.label || c.name };
  });
  var works = (window.WORKS || []).filter(function (w, i) {
    // data/works.js の書き間違いをコンソールで知らせる（表示は止めない）
    var where = "data/works.js の " + (i + 1) + " 件目";
    if (!w || !w.title) { console.warn(where + "：title がありません"); return false; }
    if (!/^\d{4}-\d{2}(-\d{2})?$/.test(w.date || "")) console.warn(where + "（" + w.title + "）：date は \"2026-12\" か \"2026-12-01\" の形で書いてください");
    if (catDefs.length && !catDefs.some(function (c) { return c.name === w.category; })) {
      console.warn(where + "（" + w.title + "）：category \"" + w.category + "\" は WORK_CATEGORIES にありません");
    }
    return true;
  });
  var worksList = document.getElementById("works-list");
  var controls = document.getElementById("works-filters");
  var state = { order: "desc", category: "", expanded: false };
  var WORKS_LIMIT = typeof window.WORKS_LIMIT === "number" ? window.WORKS_LIMIT : 6;

  var categories = catDefs.slice();
  works.forEach(function (w) {
    if (w.category && !categories.some(function (c) { return c.name === w.category; })) {
      categories.push({ name: w.category, label: w.category });
    }
  });

  function formatDate(d) {
    return String(d || "").replace(/-/g, ".");
  }

  function linkLabel(url) {
    if (/\/\/(www\.)?(x|twitter)\.com\//.test(url)) return "X の投稿を見る ↗";
    if (/\/\/(www\.)?instagram\.com\//.test(url)) return "Instagram の投稿を見る ↗";
    if (/\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(url)) return "YouTube で見る ↗";
    return "詳しく見る ↗";
  }

  function card(w) {
    var li = el("li", "work-card");
    var box = el(w.url ? "a" : "div", "work-card-inner");
    if (w.url) external(box, w.url);

    if (w.image) {
      var media = el("div", "work-media");
      var img = el("img");
      img.src = w.image;
      img.alt = "";
      img.loading = "lazy";
      media.appendChild(img);
      box.appendChild(media);
    }

    var body = el("div", "work-body");
    var meta = el("div", "work-meta");
    meta.appendChild(el("time", "work-date", formatDate(w.date)));
    if (w.category) meta.appendChild(el("span", "work-tag", w.category));
    body.appendChild(meta);
    body.appendChild(el("h3", "work-title", w.title));
    if (w.description) body.appendChild(el("p", "work-desc", w.description));
    if (w.url) body.appendChild(el("span", "work-more", linkLabel(w.url)));
    box.appendChild(body);

    li.appendChild(box);
    return li;
  }

  function renderWorks() {
    worksList.textContent = "";
    var list = works.filter(function (w) {
      return !state.category || w.category === state.category;
    }).sort(function (a, b) {
      var c = String(a.date).localeCompare(String(b.date));
      return state.order === "desc" ? -c : c;
    });

    if (list.length === 0) {
      worksList.appendChild(el("p", "empty", state.category ? "この分類の実績はまだありません。" : "準備中です。"));
      return;
    }

    var total = list.length;
    if (!state.expanded && total > WORKS_LIMIT) list = list.slice(0, WORKS_LIMIT);

    var currentYear = null, grid = null;
    list.forEach(function (w) {
      var year = String(w.date).slice(0, 4) || "—";
      if (year !== currentYear) {
        currentYear = year;
        var group = el("section", "work-year");
        group.appendChild(el("h3", "work-year-label", year));
        grid = el("ul", "work-grid");
        group.appendChild(grid);
        worksList.appendChild(group);
      }
      grid.appendChild(card(w));
    });

    if (total > WORKS_LIMIT) {
      var more = el("button", "button works-more",
        state.expanded ? "閉じる" : "もっと見る（残り " + (total - WORKS_LIMIT) + " 件）");
      more.type = "button";
      more.setAttribute("aria-expanded", String(state.expanded));
      more.addEventListener("click", function () {
        var collapsing = state.expanded;
        state.expanded = !state.expanded;
        renderWorks();
        if (collapsing) document.getElementById("works").scrollIntoView({ behavior: "smooth" });
      });
      worksList.appendChild(more);
    }
  }

  function segmented(label, options, key) {
    var wrap = el("div", "seg");
    wrap.setAttribute("role", "group");
    wrap.setAttribute("aria-label", label);
    options.forEach(function (o) {
      var b = el("button", "filter", o.label);
      b.type = "button";
      if (o.count != null) {
        var n = el("span", "filter-count", String(o.count));
        n.setAttribute("aria-hidden", "true");
        b.appendChild(n);
        if (!o.count) b.classList.add("is-zero");
      }
      if (o.aria) b.setAttribute("aria-label", o.aria);
      if (o.title) b.title = o.title;
      b.setAttribute("aria-pressed", String(state[key] === o.value));
      b.addEventListener("click", function () {
        state[key] = o.value;
        state.expanded = false;
        wrap.querySelectorAll(".filter").forEach(function (x) {
          x.setAttribute("aria-pressed", String(x === b));
        });
        renderWorks();
      });
      wrap.appendChild(b);
    });
    controls.appendChild(wrap);
  }

  if (works.length > 0) {
    if (categories.length > 0) {
      var countOf = function (name) {
        return works.filter(function (w) { return w.category === name; }).length;
      };
      segmented("分類で絞り込み", [{ label: "All", value: "", count: works.length, aria: "すべて（" + works.length + " 件）" }].concat(categories.map(function (c) {
        var n = countOf(c.name);
        return { label: c.label, value: c.name, count: n, title: c.name, aria: c.name + "（" + n + " 件）" };
      })), "category");
    }
    segmented("並び順", [
      { label: "Newest", value: "desc", aria: "新しい順" },
      { label: "Oldest", value: "asc", aria: "古い順" }
    ], "order");
  }
  renderWorks();

  /* ---------- Connection ---------- */
  var sns = window.CONNECTION || [];
  var connectionList = document.getElementById("connection-list");
  if (sns.length === 0) {
    connectionList.appendChild(el("li", "empty", "準備中です。"));
  }
  sns.forEach(function (c) {
    var li = el("li", "reveal");
    var row;
    if (c.copy) {
      row = el("button", "sns is-copy");
      row.type = "button";
      row.setAttribute("aria-label", c.name + " " + c.copy + " をコピー");
    } else {
      row = el(c.url ? "a" : "div", "sns" + (c.url ? "" : " is-disabled"));
      if (c.url) external(row, c.url);
    }

    var icon = el("span", "sns-icon");
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = iconFor(c.name);
    row.appendChild(icon);

    var text = el("span");
    text.appendChild(el("span", "sns-name", c.name));
    text.appendChild(el("span", "sns-id", c.url || c.copy ? c.id : "準備中"));
    if (c.note) text.appendChild(el("span", "sns-note", c.note));
    row.appendChild(text);
    if (c.copy) {
      var label = el("span", "sns-copy", "Copy");
      label.setAttribute("aria-live", "polite");
      row.appendChild(label);
      row.addEventListener("click", function () {
        copyText(c.copy).then(function () {
          label.textContent = "Copied";
          row.classList.add("is-copied");
        }, function () {
          label.textContent = "コピーできませんでした";
        });
        clearTimeout(row._t);
        row._t = setTimeout(function () {
          label.textContent = "Copy";
          row.classList.remove("is-copied");
        }, 2000);
      });
    } else if (c.url) {
      row.appendChild(el("span", "sns-arrow", "↗"));
    }
    li.appendChild(row);
    connectionList.appendChild(li);
  });

  /* ---------- DM buttons (部員募集・依頼) ---------- */
  document.querySelectorAll("[data-dm-buttons]").forEach(function (box) {
    sns.filter(function (c) { return c.dm; }).forEach(function (c) {
      var a = el("a", "button");
      external(a, c.dm);
      a.innerHTML = iconFor(c.name);
      a.firstChild.setAttribute("aria-hidden", "true");
      a.appendChild(document.createTextNode(c.name + " で DM する"));
      box.appendChild(a);
    });
  });

  /* ---------- Copy buttons（data-copy） ---------- */
  document.querySelectorAll("[data-copy]").forEach(function (b) {
    var label = b.querySelector("[data-copy-label]") || b;
    var original = label.textContent;
    b.addEventListener("click", function () {
      copyText(b.getAttribute("data-copy")).then(function () {
        label.textContent = "Copied";
        b.classList.add("is-copied");
      }, function () {
        label.textContent = "コピーできませんでした";
      });
      clearTimeout(b._t);
      b._t = setTimeout(function () {
        label.textContent = original;
        b.classList.remove("is-copied");
      }, 2000);
    });
  });

  /* ---------- Sound effects ---------- */
  var sounds = window.SOUNDS || {};
  var soundKeys = ["click", "hover", "on"].filter(function (k) { return sounds[k]; });
  var toggle = document.getElementById("sound-toggle");

  if (soundKeys.length > 0) {
    var enabled = false;
    var lastHover = 0;
    var volume = typeof sounds.volume === "number" ? sounds.volume : 0.5;
    var pool = {};
    soundKeys.forEach(function (k) {
      var a = new Audio(sounds[k]);
      a.preload = "auto";
      a.volume = volume;
      pool[k] = a;
    });

    var play = function (key) {
      if (!enabled || !pool[key]) return;
      var a = pool[key].cloneNode();
      a.volume = volume;
      var p = a.play();
      if (p && p.catch) p.catch(function () {});
    };

    var setEnabled = function (on) {
      enabled = on;
      toggle.setAttribute("aria-pressed", String(on));
      toggle.setAttribute("aria-label", on ? "効果音：オン" : "効果音：オフ");
      try { localStorage.setItem("kbas-sound", on ? "1" : "0"); } catch (e) {}
    };

    toggle.hidden = false;
    try { if (localStorage.getItem("kbas-sound") === "1") setEnabled(true); } catch (e) {}

    toggle.addEventListener("click", function () {
      setEnabled(!enabled);
      if (enabled) play(pool.on ? "on" : "click");
    });

    document.addEventListener("click", function (e) {
      if (e.target.closest("#sound-toggle")) return;
      if (e.target.closest("a, button")) play("click");
    });

    var hoverTargets = ".nav a, .work-card-inner, .sns, .button, .filter, .act-item, .act-step, .act-close";
    document.addEventListener("pointerover", function (e) {
      if (e.pointerType !== "mouse") return;
      var t = e.target.closest(hoverTargets);
      if (!t || (e.relatedTarget && t.contains(e.relatedTarget))) return;
      var now = Date.now();
      if (now - lastHover < 80) return;
      lastHover = now;
      play("hover");
    });
  }

  /* ---------- Current section in nav ---------- */
  // スクロール位置から「今いる欄」を 1 つだけ決め、黒い枠をそこへ滑らせる
  var navLinks = [].slice.call(nav.querySelectorAll('a[href^="#"]:not(.nav-cta)'));
  var sections = navLinks.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  var indicator = el("span", "nav-indicator");
  indicator.setAttribute("aria-hidden", "true");
  nav.insertBefore(indicator, nav.firstChild);
  var progress = el("span", "scroll-progress");
  progress.setAttribute("aria-hidden", "true");
  document.body.appendChild(progress);
  var currentIndex = -1, lockUntil = 0, spyQueued = false;

  function moveIndicator() {
    var a = navLinks[currentIndex];
    if (!a || getComputedStyle(indicator).display === "none") { indicator.classList.remove("is-on"); return; }
    indicator.style.width = a.offsetWidth + "px";
    indicator.style.transform = "translateX(" + a.offsetLeft + "px)";
    indicator.classList.add("is-on");
  }
  function setCurrent(i) {
    if (i === currentIndex) return;
    currentIndex = i;
    navLinks.forEach(function (a, k) {
      a.classList.toggle("is-current", k === i);
      if (k === i) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    moveIndicator();
  }
  function spy() {
    spyQueued = false;
    var doc = document.documentElement;
    var ratio = doc.scrollHeight > innerHeight ? scrollY / (doc.scrollHeight - innerHeight) : 0;
    progress.style.transform = "scaleX(" + Math.min(1, Math.max(0, ratio)) + ")";
    if (Date.now() < lockUntil) return;
    var line = innerHeight * 0.35, idx = -1;
    sections.forEach(function (sec, k) { if (sec && sec.getBoundingClientRect().top <= line) idx = k; });
    if (scrollY + innerHeight >= doc.scrollHeight - 4) idx = sections.length - 1;   // 一番下まで来たら最後の欄
    setCurrent(idx);
  }
  function queueSpy() { if (!spyQueued) { spyQueued = true; requestAnimationFrame(spy); } }
  window.addEventListener("scroll", queueSpy, { passive: true });
  window.addEventListener("resize", function () { moveIndicator(); queueSpy(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveIndicator);

  // クリックしたらすぐその欄を選択し、スクロールが終わるまで途中の欄で光らせない
  navLinks.forEach(function (a, k) {
    a.addEventListener("click", function () {
      setCurrent(k);
      lockUntil = Date.now() + 1200;
    });
  });
  window.addEventListener("scrollend", function () { lockUntil = 0; queueSpy(); });
  ["wheel", "touchstart", "keydown"].forEach(function (t) {
    window.addEventListener(t, function () { lockUntil = 0; }, { passive: true });
  });
  spy();

  /* ---------- Reveal on scroll ---------- */
  document.querySelectorAll(".section-body").forEach(function (body) {
    [].slice.call(body.children).slice(0, 6).forEach(function (c, i) { c.style.setProperty("--d", (i * 0.08) + "s"); });
  });
  var targets = document.querySelectorAll(".section-head, .section-body, .reveal");
  targets.forEach(function (t) { t.classList.add("reveal"); });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add("is-visible"); });
  }

  document.getElementById("year").textContent = new Date().getFullYear();
})();
