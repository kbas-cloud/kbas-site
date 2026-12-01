/* ワイヤーフレームの 3D 図（外部ライブラリなし）
   window.Wire.mount(canvas, "laptop" | "mic" | "network", { interactive, speed }) */
(function () {
  "use strict";

  var TAU = Math.PI * 2;

  /* ---------- Geometry helpers ---------- */
  function ring(segs, c, r, axis, n) {
    // axis: "y" = 水平の輪, "z" = 正面向きの輪
    n = n || 48;
    var prev = null;
    for (var i = 0; i <= n; i++) {
      var a = (i / n) * TAU, p;
      if (axis === "z") p = [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2]];
      else p = [c[0] + Math.cos(a) * r, c[1], c[2] + Math.sin(a) * r];
      if (prev) segs.push([prev, p]);
      prev = p;
    }
  }
  function box(segs, c, w, h, d) {
    var x = w / 2, y = h / 2, z = d / 2, v = [];
    for (var i = 0; i < 8; i++) {
      v.push([c[0] + (i & 1 ? x : -x), c[1] + (i & 2 ? y : -y), c[2] + (i & 4 ? z : -z)]);
    }
    [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]
      .forEach(function (e) { segs.push([v[e[0]], v[e[1]]]); });
  }

  /* ---------- Models ---------- */
  var MODELS = {
    // 技術：ノートパソコン（画面に編集ソフトのタイムライン）
    laptop: function () {
      var s = [], dots = [];
      var W = 1.0, D = 0.7, y0 = -0.6, T = 0.07, top = y0 + T / 2;
      box(s, [0, y0, 0], W * 2, T, D * 2);                       // 本体
      function deck(x, z) { return [x, top, z]; }
      for (var r = 0; r <= 4; r++) {                             // キーボード
        var z = -0.6 + r * 0.14;
        s.push([deck(-0.86, z), deck(0.86, z)]);
      }
      for (var c = 0; c <= 12; c++) {
        var x = -0.86 + c * (1.72 / 12);
        s.push([deck(x, -0.6), deck(x, -0.04)]);
      }
      [[-0.3, 0.1], [0.3, 0.1], [0.3, 0.58], [-0.3, 0.58]].forEach(function (p, i, arr) {  // トラックパッド
        var q = arr[(i + 1) % arr.length];
        s.push([deck(p[0], p[1]), deck(q[0], q[1])]);
      });

      var tilt = 0.2, H = 1.28, th = 0.05;                     // 画面
      var up = [0, Math.cos(tilt), -Math.sin(tilt)], back = [0, -Math.sin(tilt) * th, -Math.cos(tilt) * th];
      function sp(u, v, b) {
        return [u, top + up[1] * v + (b ? back[1] : 0), -D + up[2] * v + (b ? back[2] : 0)];
      }
      [false, true].forEach(function (b) {
        s.push([sp(-W, 0, b), sp(W, 0, b)], [sp(W, 0, b), sp(W, H, b)], [sp(W, H, b), sp(-W, H, b)], [sp(-W, H, b), sp(-W, 0, b)]);
      });
      [[-W, 0], [W, 0], [W, H], [-W, H]].forEach(function (p) { s.push([sp(p[0], p[1]), sp(p[0], p[1], true)]); });
      var iw = 0.9, ib = 0.08, it = H - 0.08;                    // 表示領域
      s.push([sp(-iw, ib), sp(iw, ib)], [sp(iw, ib), sp(iw, it)], [sp(iw, it), sp(-iw, it)], [sp(-iw, it), sp(-iw, ib)]);
      s.push([sp(-iw, 0.62), sp(iw, 0.62)]);                     // プレビューとタイムラインの境目
      s.push([sp(-0.42, 0.7), sp(0.42, 0.7)], [sp(0.42, 0.7), sp(0.42, 1.12)], [sp(0.42, 1.12), sp(-0.42, 1.12)], [sp(-0.42, 1.12), sp(-0.42, 0.7)]);
      [[0.46, [[-0.84, -0.3], [-0.24, 0.38], [0.44, 0.84]]], [0.32, [[-0.7, 0.1], [0.16, 0.7]]]].forEach(function (tr) {
        tr[1].forEach(function (clip) {                          // クリップ
          var v0 = tr[0] - 0.05, v1 = tr[0] + 0.05;
          s.push([sp(clip[0], v0), sp(clip[1], v0)], [sp(clip[1], v0), sp(clip[1], v1)], [sp(clip[1], v1), sp(clip[0], v1)], [sp(clip[0], v1), sp(clip[0], v0)]);
        });
      });
      var prev = null;                                           // 音声波形
      for (var i = 0; i <= 60; i++) {
        var u = -0.84 + i * (1.68 / 60);
        var p = sp(u, 0.17 + Math.sin(i * 0.9) * Math.sin(i * 0.23) * 0.05);
        if (prev) s.push([prev, p]);
        prev = p;
      }
      s.push([sp(0.05, 0.1), sp(0.05, 0.6)]);                    // 再生位置
      dots.push(sp(0.05, 0.6));
      return { segs: s, dots: dots, scale: 0.8, tilt: 0.38 };
    },

    // アナウンス・台詞：マイク
    mic: function () {
      var s = [], dots = [];
      var cy = 0.75, r = 0.52;
      for (var m = 0; m < 10; m++) {          // 経線
        var a = (m / 10) * TAU, prev = null;
        for (var k = 0; k <= 24; k++) {
          var t = (k / 24) * Math.PI;
          var p = [Math.sin(t) * Math.cos(a) * r, cy + Math.cos(t) * r, Math.sin(t) * Math.sin(a) * r];
          if (prev) s.push([prev, p]);
          prev = p;
        }
      }
      [-0.6, -0.3, 0, 0.3, 0.6].forEach(function (h) {  // 緯線
        ring(s, [0, cy + h * r, 0], Math.sqrt(1 - h * h) * r, "y", 36);
      });
      ring(s, [0, cy - 0.5, 0], 0.3, "y", 32);
      ring(s, [0, cy - 0.62, 0], 0.26, "y", 32);
      var top = 0.1, bottom = -1.35;
      for (var j = 0; j <= 4; j++) {
        var y = top + (bottom - top) * (j / 4);
        ring(s, [0, y, 0], 0.24 - 0.09 * (j / 4), "y", 32);
      }
      for (var q = 0; q < 8; q++) {
        var b = (q / 8) * TAU;
        s.push([[Math.cos(b) * 0.24, top, Math.sin(b) * 0.24], [Math.cos(b) * 0.15, bottom, Math.sin(b) * 0.15]]);
      }
      box(s, [0, -0.35, 0.21], 0.1, 0.22, 0.06);
      dots.push([0, cy + r, 0]);
      return { segs: s, dots: dots, scale: 1 };
    },

    // 渉外：つながり（ジオデシック球と軌道）
    network: function () {
      var s = [], dots = [];
      var t = (1 + Math.sqrt(5)) / 2;
      var v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
               [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]];
      var f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6],
               [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
      var R = 0.8;
      function norm(p) { var l = Math.hypot(p[0], p[1], p[2]); return [p[0] / l * R, p[1] / l * R, p[2] / l * R]; }
      function mid(a, b) { return norm([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]); }
      var seen = {};
      function edge(a, b) {
        var k = a.join() < b.join() ? a.join() + "|" + b.join() : b.join() + "|" + a.join();
        if (seen[k]) return;
        seen[k] = 1;
        s.push([a, b]);
      }
      v = v.map(norm);
      f.forEach(function (tri) {
        var a = v[tri[0]], b = v[tri[1]], c = v[tri[2]];
        var ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
        [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]].forEach(function (x) {
          edge(x[0], x[1]); edge(x[1], x[2]); edge(x[2], x[0]);
        });
      });
      v.forEach(function (p) { dots.push(p); });

      // 傾いた軌道と衛星
      [[1.25, 0.35], [1.45, -0.55]].forEach(function (o, idx) {
        var rr = o[0], tilt = o[1], prev = null;
        for (var i = 0; i <= 64; i++) {
          var a = (i / 64) * TAU;
          var x = Math.cos(a) * rr, z = Math.sin(a) * rr;
          var p = [x, z * Math.sin(tilt), z * Math.cos(tilt)];
          if (prev) s.push([prev, p]);
          prev = p;
        }
        var sa = idx ? 2.2 : 0.6;
        var sat = [Math.cos(sa) * rr, Math.sin(sa) * rr * Math.sin(tilt), Math.sin(sa) * rr * Math.cos(tilt)];
        box(s, sat, 0.14, 0.14, 0.14);
        s.push([sat, norm(sat)]);
      });
      return { segs: s, dots: dots, scale: 0.78 };
    }
  };

  /* ---------- Renderer ---------- */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function mount(canvas, name, opts) {
    opts = opts || {};
    var build = MODELS[name] || MODELS.network;
    var model = build();
    var ctx = canvas.getContext("2d");
    var rotY = opts.start || 0.6, rotX = model.tilt != null ? model.tilt : -0.32;
    var speed = opts.speed == null ? 0.0015 : opts.speed;
    var visible = false, raf = 0, dragging = false, lx = 0, ly = 0, w = 0, h = 0, dpr = 1;

    function resize() {
      var r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    function project(p) {
      var cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx = Math.sin(rotX);
      var x = p[0] * cy + p[2] * sy;
      var z = -p[0] * sy + p[2] * cy;
      var y = p[1] * cx - z * sx;
      z = p[1] * sx + z * cx;
      var size = Math.min(w, h) * 0.31 * model.scale;
      var persp = 4 / (4 - z);
      return [w / 2 + x * size * persp, h / 2 - y * size * persp, z];
    }

    function draw() {
      if (!w) resize();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "#0a0a0a";
      model.segs.forEach(function (sg) {
        var a = project(sg[0]), b = project(sg[1]);
        var depth = (a[2] + b[2]) / 2;              // 奥ほど薄く
        ctx.globalAlpha = Math.max(0.12, Math.min(1, 0.55 + depth * 0.45));
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      });
      ctx.fillStyle = "#0a0a0a";
      model.dots.forEach(function (d) {
        var p = project(d);
        ctx.globalAlpha = Math.max(0.2, Math.min(1, 0.6 + p[2] * 0.4));
        ctx.fillRect(p[0] - 2, p[1] - 2, 4, 4);
      });
      ctx.globalAlpha = 1;
    }

    function loop() {
      raf = 0;
      if (!visible) return;
      if (!dragging) rotY += speed;
      draw();
      if (!reduce || dragging) raf = requestAnimationFrame(loop);
    }
    function start() {
      if (!raf) raf = requestAnimationFrame(loop);
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start();
      }).observe(canvas);
    } else {
      visible = true;
      start();
    }
    window.addEventListener("resize", function () { resize(); draw(); });

    if (opts.interactive) {
      canvas.style.touchAction = "pan-y";
      canvas.addEventListener("pointerdown", function (e) {
        dragging = true; lx = e.clientX; ly = e.clientY;
        canvas.setPointerCapture(e.pointerId);
        start();
      });
      canvas.addEventListener("pointermove", function (e) {
        if (!dragging) return;
        rotY += (e.clientX - lx) * 0.01;
        rotX = Math.max(-1.2, Math.min(1.2, rotX + (e.clientY - ly) * 0.01));
        lx = e.clientX; ly = e.clientY;
      });
      var stop = function () { dragging = false; start(); };
      canvas.addEventListener("pointerup", stop);
      canvas.addEventListener("pointercancel", stop);
    }

    return {
      set: function (next) {
        model = (MODELS[next] || MODELS.network)();
        rotX = model.tilt != null ? model.tilt : -0.32;
        resize();
        draw();
        start();
      },
      refresh: function () { resize(); draw(); start(); }
    };
  }

  window.Wire = { mount: mount };
})();
