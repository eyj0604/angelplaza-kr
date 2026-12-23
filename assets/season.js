var AP_SEASONS = [{"id": "christmas", "name": "\ud06c\ub9ac\uc2a4\ub9c8\uc2a4", "start": "12-01", "end": "12-31", "theme_color": "#16291f", "decor": {"ribbon": {"show": true, "icon": "tree", "greeting": "\ub530\ub73b\ud55c \uc5f0\ub9d0 \ubcf4\ub0b4\uc138\uc694", "sub": "\uc62c\ud574\ub3c4 \uc5d4\uc824\ud504\ub77c\uc790\ub97c \ucc3e\uc544 \uc8fc\uc154\uc11c \uace0\ub9c8\uc6cc\uc694.", "i18n": {"en": {"greeting": "Warm wishes for the season", "sub": "Thank you for visiting Angel Plaza this year."}, "zh": {"greeting": "\u795d\u60a8\u5c81\u672b\u6e29\u99a8", "sub": "\u611f\u8c22\u60a8\u4eca\u5e74\u5149\u4e34 Angel Plaza\u3002"}, "ja": {"greeting": "\u3042\u305f\u305f\u304b\u3044\u5e74\u672b\u3092\u304a\u904e\u3054\u3057\u304f\u3060\u3055\u3044", "sub": "\u4eca\u5e74\u3082Angel Plaza\u306b\u304a\u8d8a\u3057\u3044\u305f\u3060\u304d\u3001\u3042\u308a\u304c\u3068\u3046\u3054\u3056\u3044\u307e\u3057\u305f\u3002"}}}, "particles": {"type": "snow", "density": "rich"}}}, {"id": "newyear", "name": "\uc0c8\ud574", "start": "01-01", "end": "01-15", "theme_color": "#1b2232", "decor": {"ribbon": {"show": true, "icon": "sun", "greeting": "\uc0c8\ud574 \ubcf5 \ub9ce\uc774 \ubc1b\uc73c\uc138\uc694", "sub": "\uc62c\ud574\ub3c4 \uc5d4\uc824\ud504\ub77c\uc790\uc5d0\uc11c \ud3b8\ud558\uac8c \uc26c\uc5b4 \uac00\uc138\uc694.", "i18n": {"en": {"greeting": "Happy New Year", "sub": "We look forward to seeing you at Angel Plaza this year."}, "zh": {"greeting": "\u65b0\u5e74\u5feb\u4e50", "sub": "\u4eca\u5e74\u4e5f\u6b22\u8fce\u60a8\u6765 Angel Plaza\u3002"}, "ja": {"greeting": "\u660e\u3051\u307e\u3057\u3066\u304a\u3081\u3067\u3068\u3046\u3054\u3056\u3044\u307e\u3059", "sub": "\u4eca\u5e74\u3082Angel Plaza\u3067\u304a\u5f85\u3061\u3057\u3066\u3044\u307e\u3059\u3002"}}}, "particles": {"type": "none"}}}, {"id": "seollal-2027", "name": "2027 \uc124\ub0a0", "start": "2027-02-01", "end": "2027-02-09", "theme_color": "#1b2232", "decor": {"ribbon": {"show": true, "icon": "moon", "greeting": "\uc124\ub0a0 \uc5f0\ud734\uc5d0 \uc5ec\ub294 \uacf3 \ubcf4\uae30", "sub": "\uc0c8\ud574 \ubcf5 \ub9ce\uc774 \ubc1b\uc73c\uc138\uc694.", "i18n": {"en": {"greeting": "Happy Seollal (Lunar New Year)", "sub": "Please check holiday hours before you visit."}, "zh": {"greeting": "\u6625\u8282\u5feb\u4e50", "sub": "\u6765\u4e4b\u524d\u8bf7\u5148\u67e5\u770b\u516c\u4f11\u65e5\u8425\u4e1a\u65f6\u95f4\u3002"}, "ja": {"greeting": "\u3088\u3044\u30bd\u30eb\u30e9\u30eb\uff08\u65e7\u6b63\u6708\uff09\u3092", "sub": "\u304a\u8d8a\u3057\u306e\u524d\u306b\u795d\u65e5\u306e\u6642\u9593\u3092\u3054\u78ba\u8a8d\u304f\u3060\u3055\u3044\u3002"}}, "href": "/seollal/"}, "particles": {"type": "none"}}}];

(function () {
  "use strict";

  var KST_OFFSET = 9 * 3600 * 1000;
  var seasons = AP_SEASONS || [];
  var root = document.documentElement;
  // 외국어 페이지에서는 ribbon.i18n 의 인사말과 아래 버튼 글을 써요. 없으면 한국어 그대로
  var lang = (root.lang || "ko").slice(0, 2);
  var words = {
    en: ["Turn snow off", "Turn snow on", "Seasonal greeting"],
    zh: ["关闭飘雪", "开启飘雪", "节日问候"],
    ja: ["雪を止める", "雪を降らせる", "季節のごあいさつ"]
  }[lang] || ["눈 끄기", "눈 켜기", "시즌 인사"];

  function pickSeason(seasons, ms) {
    var date = new Date(ms + KST_OFFSET).toISOString().slice(0, 10);
    var i, season, day;
    for (i = 0; i < seasons.length; i += 1) {
      season = seasons[i];
      day = season.start.length === 5 ? date.slice(5) : date;
      if (season.start.length === 5 && season.start > season.end) {
        if (day >= season.start || day <= season.end) return season.id;
      } else if (day >= season.start && day <= season.end) {
        return season.id;
      }
    }
    return null;
  }

  function queryParam(name) {
    var parts = (window.location.search || "").slice(1).split("&");
    var i, part;
    for (i = 0; i < parts.length; i += 1) {
      part = parts[i].split("=");
      if (part[0] === name) {
        try {
          return decodeURIComponent(part.slice(1).join("="));
        } catch (error) {
          return null;
        }
      }
    }
    return null;
  }

  function previewTime(value) {
    if (!/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(value)) return Date.now();
    var local = value.length === 10 ? value + "T00:00" : value;
    var ms = Date.parse(local + ":00Z");
    if (!isFinite(ms) || new Date(ms).toISOString().slice(0, 16) !== local) return Date.now();
    return ms - KST_OFFSET;
  }

  function findSeason(id) {
    var i;
    for (i = 0; i < seasons.length; i += 1) {
      if (seasons[i].id === id) return seasons[i];
    }
    return null;
  }

  var forced = queryParam("season");
  var active = forced === "default" ? null : (
    findSeason(forced) || findSeason(pickSeason(seasons, previewTime(queryParam("season-date"))))
  );

  if (active) {
    root.setAttribute("data-season", active.id);
    var theme = document.querySelector('meta[name="theme-color"]');
    if (theme) theme.setAttribute("content", active.theme_color);
  } else {
    root.removeAttribute("data-season");
  }

  var hasSnow = !!(active && active.decor.particles.type === "snow");
  var snowEnabled = hasSnow && snowPreference();
  var canvas, context, frame, button, flakes, width, height, sprites, lastTime, wind, windPhase, quiet;

  window.APSeason = {
    active: active ? active.id : null,
    pick: function (ms) { return pickSeason(seasons, ms); },
    snowOn: function () { return snowEnabled; }
  };

  function snowPreference() {
    var saved;
    try {
      saved = window.localStorage.getItem("ap-season-snow");
    } catch (error) {
      // 저장소를 쓸 수 없으면 이 페이지에서만 설정을 유지한다.
    }
    if (saved === "on" || saved === "off") return saved === "on";
    return !window.matchMedia || !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  // ---- 눈: 세 겹(뒤 작은 눈 / 가운데 / 앞 큰 보케 눈) + 결정 모양 ----
  // 스프라이트를 한 번만 그려 두고 drawImage로 찍는다(캔버스 2D, 가속 가능). 글씨 위에는 얇고 투명하게.
  function parseColor(text, fallback) {
    var value = (text || "").trim();
    var m = /^#([0-9a-f]{6})$/i.exec(value);
    if (m) return [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16), 1];
    m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/i.exec(value);
    if (m) return [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]];
    return fallback;
  }

  function rgba(color, alpha) {
    return "rgba(" + color[0] + "," + color[1] + "," + color[2] + "," + Math.max(0, Math.min(1, color[3] * alpha)).toFixed(3) + ")";
  }

  function makeSprite(size, paint) {
    var layer = document.createElement("canvas");
    layer.width = size;
    layer.height = size;
    var ctx = layer.getContext("2d");
    if (ctx) paint(ctx, size);
    return layer;
  }

  // v2: 순백 눈 + 차가운 청회색 빛무리·그림자 테두리. 빛무리까지 스프라이트에 한 번만 구워 두고 drawImage로 찍는다.
  // 글자 위 가독성: 가운데·앞 눈은 글자 영역에서 옅어지고(textFade), 큰 앞눈은 제목 쪽을 피해 배치한다(placeFlake).
  function buildSprites() {
    var body = [255, 255, 255, 1];
    var halo = [92, 122, 168, 1];

    function glow(ctx, x, y, r, strength) {
      var g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, rgba(halo, 0.5 * strength));
      g.addColorStop(0.5, rgba(halo, 0.26 * strength));
      g.addColorStop(1, rgba(halo, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * Math.PI);
      ctx.fill();
    }

    // 작은 눈: 순백 점 + 청회색 테두리
    var dot = makeSprite(40, function (ctx, size) {
      var m = size / 2;
      glow(ctx, m, m, m, 0.9);
      ctx.fillStyle = rgba(halo, 0.62);
      ctx.beginPath(); ctx.arc(m, m, m * 0.52, 0, 2 * Math.PI); ctx.fill();
      ctx.fillStyle = rgba(body, 1);
      ctx.beginPath(); ctx.arc(m, m, m * 0.38, 0, 2 * Math.PI); ctx.fill();
    });

    // 보케 원판: 속이 꽉 찬 순백 원 + 바깥 청회색 빛무리 + 살짝 아래 그림자
    var bokeh = makeSprite(128, function (ctx, size) {
      var m = size / 2;
      glow(ctx, m, m, m, 1);
      ctx.save();
      ctx.shadowColor = rgba(halo, 0.5);
      ctx.shadowBlur = size * 0.05;
      ctx.shadowOffsetY = size * 0.02;
      var d = ctx.createRadialGradient(m, m, 0, m, m, m * 0.62);
      d.addColorStop(0, rgba(body, 1));
      d.addColorStop(0.82, rgba(body, 1));
      d.addColorStop(0.94, rgba(body, 0.95));
      d.addColorStop(1, rgba(body, 0));
      ctx.fillStyle = d;
      ctx.beginPath(); ctx.arc(m, m, m * 0.62, 0, 2 * Math.PI); ctx.fill();
      ctx.restore();
    });

    // 결정 눈: 여섯 갈래 + 곁가지. 아래쪽 그림자 → 청회색 테두리 → 굵은 순백 심
    // 결정: 가늘고 긴 여섯 갈래 + 곁가지 두 쌍. 흰 심 + 청회색 테두리 + 아래쪽 그림자
    function crystalPath(ctx, len, branch) {
      var i;
      for (i = 0; i < 6; i += 1) {
        ctx.save();
        ctx.rotate(i * Math.PI / 3);
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -len);
        if (branch) {
          ctx.moveTo(0, -len * 0.56);
          ctx.lineTo(-len * 0.3, -len * 0.84);
          ctx.moveTo(0, -len * 0.56);
          ctx.lineTo(len * 0.3, -len * 0.84);
          ctx.moveTo(0, -len * 0.32);
          ctx.lineTo(-len * 0.2, -len * 0.5);
          ctx.moveTo(0, -len * 0.32);
          ctx.lineTo(len * 0.2, -len * 0.5);
        }
        ctx.restore();
      }
    }
    function crystalPaint(branch) {
      var size = 192;
      var m = size / 2;
      var len = m * 0.84;
      return makeSprite(size, function (ctx) {
        glow(ctx, m, m, m, 0.9);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        var passes = [
          [rgba(halo, 0.42), size * 0.105, size * 0.02],  // 부드러운 그림자(아래)
          [rgba(halo, 0.95), size * 0.072, 0],            // 청회색 테두리
          [rgba(body, 1), size * 0.044, 0]                // 순백 심
        ];
        passes.forEach(function (pass) {
          ctx.save();
          ctx.translate(m, m + pass[2]);
          ctx.strokeStyle = pass[0];
          ctx.lineWidth = pass[1];
          ctx.beginPath(); crystalPath(ctx, len, branch); ctx.stroke();
          ctx.restore();
        });
      });
    }
    return { dot: dot, bokeh: bokeh, star: crystalPaint(true), plain: crystalPaint(false) };
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function makeFlake(layer, initial) {
    var f = { layer: layer };
    if (layer === 0) { // 뒤: 작은 점
      f.size = rand(6, 11); f.speed = rand(24, 40); f.alpha = rand(0.7, 0.95); f.kind = "dot"; f.sway = rand(4, 10);
    } else if (layer === 1) { // 가운데: 중간 크기, 일부는 결정
      f.size = rand(18, 32); f.speed = rand(42, 66); f.alpha = rand(0.85, 1);
      f.kind = Math.random() < 0.5 ? "plain" : "bokeh"; f.sway = rand(10, 20);
    } else { // 앞: 22~40px 큰 결정·별·보케
      f.size = rand(36, 64); f.speed = rand(70, 110); f.alpha = rand(0.85, 1);
      f.kind = Math.random() < 0.62 ? "star" : "bokeh"; f.sway = rand(18, 34);
    }
    if (f.kind === "bokeh" && layer === 2) f.alpha = rand(0.8, 0.92);
    if (quiet && f.kind !== "dot") f.kind = f.kind === "star" ? "plain" : f.kind;
    f.phase = rand(0, 6.283);
    f.freq = rand(0.35, 0.9);
    f.rot = rand(0, 6.283);
    f.spin = quiet ? 0 : rand(-0.6, 0.6) * (f.kind === "bokeh" || f.kind === "dot" ? 0 : 1);
    placeFlake(f, initial);
    return f;
  }

  // 큰 앞눈은 첫 화면 제목 글자 위에 덜 떨어지게 한다(오른쪽·가장자리 쪽으로 조금 치우침).
  function placeFlake(f, initial) {
    var tries = 0;
    do {
      f.x = rand(0, width);
      tries += 1;
    } while (tries < 3 && f.layer === 2 && width >= 700 && f.x > width * 0.16 && f.x < width * 0.52 && Math.random() < 0.6);
    f.y = initial ? rand(-20, height) : -f.size - rand(0, 80);
  }

  function snowCounts() {
    var rich = !(active && active.decor && active.decor.particles && active.decor.particles.density === "light");
    var small = width < 700;
    var base = rich ? (small ? [22, 14, 6] : [44, 34, 14]) : (small ? [12, 4, 0] : [24, 8, 2]);
    var scale = Math.min(1, Math.max(0.5, width / 1280)) * (small ? 1 : 1);
    if (!small) base = base.map(function (n) { return Math.round(n * (0.6 + 0.4 * scale)); });
    if (quiet) base = base.map(function (n) { return Math.round(n * 0.35); });
    return base;
  }

  function resizeSnow() {
    var previousWidth = width;
    width = window.innerWidth;
    height = window.innerHeight;
    var ratio = Math.min(window.devicePixelRatio || 1, width < 700 ? 1.5 : 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (!sprites) sprites = buildSprites();
    if (flakes && previousWidth === width) return; // 주소창이 접히는 높이 변화에는 눈을 새로 만들지 않는다
    var counts = snowCounts();
    flakes = [];
    counts.forEach(function (n, layer) {
      var i;
      for (i = 0; i < n; i += 1) flakes.push(makeFlake(layer, true));
    });
  }

  function drawSnow(time) {
    frame = null;
    if (document.hidden || !canvas) return;
    var dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0.016;
    lastTime = time;
    windPhase += dt * 0.12;
    wind = Math.sin(windPhase) * 9 + 5; // 살짝 오른쪽으로 흐르는 바람, 천천히 바뀐다
    var speedScale = quiet ? 0.5 : 1;

    context.clearRect(0, 0, width, height);
    var i, f, x, half, image;
    if (textTick++ % 6 === 0) readTextZones();
    for (i = 0; i < flakes.length; i += 1) {
      f = flakes[i];
      f.y += f.speed * speedScale * dt;
      f.phase += f.freq * dt;
      f.x += (wind * (0.4 + f.layer * 0.4) * speedScale + Math.cos(f.phase) * f.sway * 0.5) * dt;
      f.rot += f.spin * dt;
      half = f.size / 2;
      if (f.y - half > height) {
        placeFlake(f, false);
      }
      if (f.x > width + f.size) f.x = -f.size;
      else if (f.x < -f.size) f.x = width + f.size;
      x = f.x;
      image = sprites[f.kind];
      context.globalAlpha = f.alpha * (f.layer === 0 ? 1 : textFade(x, f.y, half));
      if (f.spin) {
        context.save();
        context.translate(x, f.y);
        context.rotate(f.rot);
        context.drawImage(image, -half, -half, f.size, f.size);
        context.restore();
      } else {
        context.drawImage(image, x - half, f.y - half, f.size, f.size);
      }
    }
    context.globalAlpha = 1;
    frame = window.requestAnimationFrame(drawSnow);
  }


  // 제목(h1) 글자 영역: 그 위를 지나는 가운데·앞 눈은 옅게(최저 35%) 해서 글자를 가리지 않는다.
  var textZones = [];
  var textTick = 0;
  function readTextZones() {
    textZones = [];
    var heads = document.querySelectorAll("h1");
    var i, r;
    for (i = 0; i < heads.length; i += 1) {
      r = heads[i].getBoundingClientRect();
      if (r.width > 0 && r.bottom > 0 && r.top < height) {
        textZones.push({ l: r.left - 16, t: r.top - 16, r: r.right + 16, b: r.bottom + 16 });
      }
    }
  }
  function textFade(x, y, half) {
    var i, z, dx, dy, d;
    var fade = 1;
    for (i = 0; i < textZones.length; i += 1) {
      z = textZones[i];
      dx = Math.max(z.l - x, 0, x - z.r);
      dy = Math.max(z.t - y, 0, y - z.b);
      d = Math.sqrt(dx * dx + dy * dy);
      if (d < half + 40) {
        fade = Math.min(fade, 0.35 + 0.65 * Math.max(0, d - half) / 40);
      }
    }
    return fade;
  }

  function pauseSnow() {
    if (frame != null) window.cancelAnimationFrame(frame);
    frame = null;
  }

  function syncVisibility() {
    if (document.hidden) {
      pauseSnow();
    } else if (canvas && frame == null) {
      frame = window.requestAnimationFrame(drawSnow);
    }
  }

  function syncSnow() {
    if (button) {
      button.setAttribute("aria-pressed", String(snowEnabled));
      button.textContent = snowEnabled ? words[0] : words[1];
    }
    if (snowEnabled && !canvas) {
      var layer = document.createElement("canvas");
      context = layer.getContext("2d");
      if (!context) return;
      canvas = layer;
      canvas.className = "season-snow";
      canvas.setAttribute("aria-hidden", "true");
      sprites = null;
      flakes = null;
      windPhase = Math.random() * 6;
      wind = 0;
      quiet = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      document.body.appendChild(canvas);
      resizeSnow();
      window.addEventListener("resize", resizeSnow);
      document.addEventListener("visibilitychange", syncVisibility);
      lastTime = 0;
      syncVisibility();
    } else if (!snowEnabled && canvas) {
      pauseSnow();
      canvas.parentNode.removeChild(canvas);
      canvas = null;
      flakes = null;
      window.removeEventListener("resize", resizeSnow);
      document.removeEventListener("visibilitychange", syncVisibility);
    }
  }

  function toggleSnow() {
    snowEnabled = !snowEnabled;
    try {
      window.localStorage.setItem("ap-season-snow", snowEnabled ? "on" : "off");
    } catch (error) {
      // 저장소 없이도 버튼은 현재 페이지에서 작동한다.
    }
    syncSnow();
  }

  function ribbonIcon(name) {
    var paths = {
      tree: "M12 2 6 10h3l-5 6h16l-5-6h3z M12 16v5",
      star: "m12 2 2.9 6.3 6.9.8-5.1 4.7 1.4 6.8-6.1-3.5-6.1 3.5 1.4-6.8-5.1-4.7 6.9-.8z",
      snowflake: "M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-.3L7 6M20 14l-4 .3 1 3.7M4 14l4 .3-1 3.7M20 10l-4-.3L17 6",
      blossom: "M12 10C4 1 20 1 12 10 24 5 23 20 13 14 20 24 4 24 11 14 1 20 0 5 12 10Z",
      moon: "M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z",
      leaf: "M4 20 17 7M6 17C1 5 15 4 21 3c-1 7-3 20-15 14Z",
      sun: "M16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2",
      gift: "M4 10h16v10H4zM3 6h18v4H3zM12 6v14m0-14C2 6 8-2 12 6c4-8 10 0 0 0"
    };
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    var path = document.createElementNS(ns, "path");
    svg.setAttribute("class", "season-ic");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("viewBox", "0 0 24 24");
    path.setAttribute("d", paths[name]);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "1.5");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    svg.appendChild(path);
    return svg;
  }

  function addRibbon(header, config) {
    var ribbon = document.createElement("div");
    ribbon.className = "season-ribbon";
    ribbon.setAttribute("role", "note");
    ribbon.setAttribute("aria-label", words[2]);
    var text = (config.i18n && config.i18n[lang]) || config;

    var inner = document.createElement("div");
    inner.className = "wrap season-ribbon-in";
    inner.appendChild(ribbonIcon(config.icon));

    var greeting = document.createElement("p");
    greeting.className = "season-greet";
    var strong = document.createElement("strong");
    if (text.href) { // href 가 있으면 인사말을 누를 수 있게
      var link = document.createElement("a");
      link.href = text.href;
      link.textContent = text.greeting;
      strong.appendChild(link);
    } else {
      strong.textContent = text.greeting;
    }
    var sub = document.createElement("span");
    sub.textContent = text.sub;
    greeting.appendChild(strong);
    greeting.appendChild(document.createTextNode(" "));
    greeting.appendChild(sub);
    inner.appendChild(greeting);

    if (hasSnow) {
      button = document.createElement("button");
      button.type = "button";
      button.className = "season-snow-btn";
      button.addEventListener("click", toggleSnow);
      inner.appendChild(button);
    }
    ribbon.appendChild(inner);
    header.parentNode.insertBefore(ribbon, header.nextSibling);
  }

  if (active) {
    document.addEventListener("DOMContentLoaded", function () {
      var header = document.querySelector("header.top");
      if (header && active.decor.ribbon.show) addRibbon(header, active.decor.ribbon);
      syncSnow();
    });
  }
}());
