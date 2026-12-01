(function () {
  "use strict";

  var ICONS = {
    x: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2Z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M10 9.5v5l4.5-2.5L10 9.5Z" fill="currentColor"/></svg>',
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
    a.target = "_blank";
    a.rel = "noopener";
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

  /* ---------- Marquee ---------- */
  var marquee = document.getElementById("marquee");
  var words = ["On Air", "Radio", "Video", "Voice", "Kanagawa University", "KBAS"];
  words.concat(words, words, words).forEach(function (w) {
    marquee.appendChild(el("span", null, w));
  });

  /* ---------- Works ---------- */
  var works = (window.WORKS || []).slice().sort(function (a, b) {
    return String(b.date).localeCompare(String(a.date));
  });
  var categories = [];
  works.forEach(function (w) {
    if (w.category && categories.indexOf(w.category) === -1) categories.push(w.category);
  });

  var worksList = document.getElementById("works-list");
  var filters = document.getElementById("works-filters");

  if (works.length === 0) {
    worksList.appendChild(el("li", "empty", "準備中です。"));
  }
  works.forEach(function (w) {
    var li = el("li", "work reveal");
    li.dataset.category = w.category || "";
    var row = el(w.url ? "a" : "div", "work-row");
    if (w.url) external(row, w.url);

    row.appendChild(el("time", "work-date", String(w.date).replace(/-/g, ".")));
    var main = el("div", "work-main");
    main.appendChild(el("h3", "work-title", w.title));
    if (w.description) main.appendChild(el("p", "work-desc", w.description));
    row.appendChild(main);

    var side = el("div", "work-side");
    if (w.category) side.appendChild(el("span", "work-tag", w.category));
    if (w.url) side.appendChild(el("span", "work-arrow", "↗"));
    row.appendChild(side);

    if (w.image) {
      var img = el("img", "work-thumb");
      img.src = w.image;
      img.alt = "";
      img.loading = "lazy";
      row.appendChild(img);
    }
    li.appendChild(row);
    worksList.appendChild(li);
  });

  if (categories.length > 1) {
    ["All"].concat(categories).forEach(function (c, i) {
      var b = el("button", "filter", c);
      b.type = "button";
      b.dataset.category = i === 0 ? "" : c;
      b.setAttribute("aria-pressed", String(i === 0));
      filters.appendChild(b);
    });
    filters.addEventListener("click", function (e) {
      var btn = e.target.closest(".filter");
      if (!btn) return;
      var selected = btn.dataset.category;
      filters.querySelectorAll(".filter").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === btn));
      });
      worksList.querySelectorAll(".work").forEach(function (card) {
        card.hidden = selected !== "" && card.dataset.category !== selected;
      });
    });
  }

  /* ---------- Connection ---------- */
  var sns = window.CONNECTION || [];
  var connectionList = document.getElementById("connection-list");
  if (sns.length === 0) {
    connectionList.appendChild(el("li", "empty", "準備中です。"));
  }
  sns.forEach(function (c) {
    var li = el("li", "reveal");
    var row = el(c.url ? "a" : "div", "sns" + (c.url ? "" : " is-disabled"));
    if (c.url) external(row, c.url);

    var icon = el("span", "sns-icon");
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = iconFor(c.name);
    row.appendChild(icon);

    var text = el("span");
    text.appendChild(el("span", "sns-name", c.name));
    text.appendChild(el("span", "sns-id", c.url ? c.id : "準備中"));
    row.appendChild(text);
    if (c.url) row.appendChild(el("span", "sns-arrow", "↗"));
    li.appendChild(row);
    connectionList.appendChild(li);
  });

  /* ---------- Join: DM buttons ---------- */
  var actions = document.getElementById("join-actions");
  sns.filter(function (c) { return c.dm; }).forEach(function (c, i) {
    var a = el("a", "button" + (i === 0 ? " button-primary" : ""));
    external(a, c.dm);
    a.innerHTML = iconFor(c.name);
    a.firstChild.setAttribute("aria-hidden", "true");
    a.appendChild(document.createTextNode(c.name + " で DM する"));
    actions.appendChild(a);
  });

  /* ---------- Reveal on scroll ---------- */
  var targets = document.querySelectorAll(".section-head, .section-body, .reveal, .join-body");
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
