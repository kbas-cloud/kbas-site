(function () {
  "use strict";

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function renderWorks() {
    var list = document.getElementById("works-list");
    var works = (window.WORKS || []).slice().sort(function (a, b) {
      return String(b.date).localeCompare(String(a.date));
    });
    if (works.length === 0) {
      list.appendChild(el("li", "empty", "準備中です。"));
      return;
    }
    works.forEach(function (w) {
      var item = el("li", "work");
      if (w.image) {
        var img = el("img", "work-image");
        img.src = w.image;
        img.alt = w.title || "";
        img.loading = "lazy";
        item.appendChild(img);
      }
      var body = el("div", "work-body");
      body.appendChild(el("time", "work-date", w.date));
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
      list.appendChild(item);
    });
  }

  function renderConnection() {
    var list = document.getElementById("connection-list");
    var links = (window.CONNECTION || []).filter(function (c) { return c.url; });
    if (links.length === 0) {
      list.appendChild(el("li", "empty", "準備中です。"));
      return;
    }
    links.forEach(function (c) {
      var item = el("li");
      var a = el("a", "connection-card");
      a.href = c.url;
      a.target = "_blank";
      a.rel = "noopener";
      a.appendChild(el("span", "connection-name", c.name));
      if (c.id) a.appendChild(el("span", "connection-id", c.id));
      item.appendChild(a);
      list.appendChild(item);
    });
  }

  document.getElementById("year").textContent = new Date().getFullYear();
  renderWorks();
  renderConnection();
})();
