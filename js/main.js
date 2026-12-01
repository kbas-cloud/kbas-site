(function () {
  "use strict";

  var TINTS = ["var(--sky)", "var(--blush)", "var(--mint)", "var(--lilac)", "var(--butter)"];

  var ICONS = {
    x: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2Z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M10 9.5v5l4.5-2.5L10 9.5Z" fill="currentColor"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.4 2.6 2.2 4.4 5 4.6"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/></svg>'
  };

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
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
  var heights = [20, 35, 55, 40, 70, 90, 60, 45, 80, 100, 75, 50, 65, 85, 55, 30, 45, 70, 95, 60, 40, 55, 75, 50, 35, 25, 45, 65, 40, 20];
  heights.forEach(function (h, i) {
    var bar = document.createElement("i");
    bar.style.setProperty("--h", h);
    bar.style.setProperty("--i", i);
    wave.appendChild(bar);
  });

  /* ---------- Works ---------- */
  var works = (window.WORKS || []).slice().sort(function (a, b) {
    return String(b.date).localeCompare(String(a.date));
  });
  var categories = [];
  works.forEach(function (w) {
    if (w.category && categories.indexOf(w.category) === -1) categories.push(w.category);
  });
  function tintFor(category) {
    var i = categories.indexOf(category);
    return i === -1 ? "var(--gray)" : TINTS[i % TINTS.length];
  }

  var worksList = document.getElementById("works-list");
  var filters = document.getElementById("works-filters");

  if (works.length === 0) {
    worksList.appendChild(el("li", "empty", "準備中です。"));
  } else {
    works.forEach(function (w) {
      var item = el("li", "work reveal");
      item.dataset.category = w.category || "";
      item.style.setProperty("--tint", tintFor(w.category));

      var visual = el("div", "work-visual");
      if (w.image) {
        var img = el("img");
        img.src = w.image;
        img.alt = "";
        img.loading = "lazy";
        visual.appendChild(img);
      } else {
        visual.appendChild(el("span", "work-visual-text", w.category || "KBAS"));
      }
      item.appendChild(visual);

      var body = el("div", "work-body");
      var meta = el("div", "work-meta");
      meta.appendChild(el("time", null, w.date));
      if (w.category) meta.appendChild(el("span", "work-tag", w.category));
      body.appendChild(meta);

      var title = el("h3", "work-title");
      if (w.url) {
        var a = el("a", null, w.title);
        a.href = w.url;
        a.target = "_blank";
        a.rel = "noopener";
        title.appendChild(a);
      } else {
        title.textContent = w.title;
      }
      body.appendChild(title);
      if (w.description) body.appendChild(el("p", "work-desc", w.description));
      item.appendChild(body);
      worksList.appendChild(item);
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
  }

  /* ---------- Connection ---------- */
  var connectionList = document.getElementById("connection-list");
  var links = window.CONNECTION || [];
  if (links.length === 0) {
    connectionList.appendChild(el("li", "empty", "準備中です。"));
  }
  links.forEach(function (c, i) {
    var li = el("li", "reveal");
    var card = el(c.url ? "a" : "div", "sns" + (c.url ? "" : " is-disabled"));
    if (c.url) {
      card.href = c.url;
      card.target = "_blank";
      card.rel = "noopener";
    }
    var icon = el("span", "sns-icon");
    icon.style.setProperty("--tint", TINTS[i % TINTS.length]);
    icon.innerHTML = ICONS[String(c.name).toLowerCase()] || ICONS.link;
    icon.setAttribute("aria-hidden", "true");
    card.appendChild(icon);

    var text = el("span", "sns-text");
    text.appendChild(el("span", "sns-name", c.name));
    text.appendChild(el("span", "sns-id", c.url ? c.id : "準備中"));
    card.appendChild(text);
    if (c.url) card.appendChild(el("span", "sns-arrow", "↗"));
    li.appendChild(card);
    connectionList.appendChild(li);
  });

  /* ---------- Reveal on scroll ---------- */
  var targets = document.querySelectorAll(".reveal");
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
