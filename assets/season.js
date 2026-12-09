var AP_SEASONS = [{"id": "christmas", "name": "\ud06c\ub9ac\uc2a4\ub9c8\uc2a4", "start": "12-01", "end": "12-31", "theme_color": "#16291f", "decor": {"ribbon": {"show": true, "icon": "tree", "greeting": "\ub530\ub73b\ud55c \uc5f0\ub9d0 \ubcf4\ub0b4\uc138\uc694", "sub": "\uc62c\ud574\ub3c4 \uc5d4\uc824\ud504\ub77c\uc790\ub97c \ucc3e\uc544 \uc8fc\uc154\uc11c \uace0\ub9c8\uc6cc\uc694."}, "particles": {"type": "snow", "density": "rich"}}}];

(function () {
  "use strict";

  var KST_OFFSET = 9 * 3600 * 1000;
  var seasons = AP_SEASONS || [];
  var root = document.documentElement;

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

  function buildSprites() {
    var style = window.getComputedStyle(root);
    var body = parseColor(style.getPropertyValue("--season-snow"), [255, 255, 255, 0.95]);
    var edge = parseColor(style.getPropertyValue("--season-snow-edge"), [120, 150, 195, 0.55]);
    var S = 96;
    var c = S / 2;
    // 작은 눈: 또렷한 점
    var dot = makeSprite(32, function (ctx, size) {
      var g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      g.addColorStop(0, rgba(body, 1));
      g.addColorStop(0.45, rgba(body, 1));
      g.addColorStop(0.72, rgba(edge, 0.7));
      g.addColorStop(1, rgba(edge, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
    });
    // 보케 눈: 안은 투명하게 비치고 테두리에 빛이 모인 둥근 눈
    var bokeh = makeSprite(S, function (ctx) {
      var g = ctx.createRadialGradient(c, c, 0, c, c, c);
      g.addColorStop(0, rgba(edge, 0.16));
      g.addColorStop(0.55, rgba(body, 0.55));
      g.addColorStop(0.8, rgba(body, 0.95));
      g.addColorStop(0.9, rgba(edge, 0.85));
      g.addColorStop(1, rgba(edge, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, S, S);
    });
    // 결정 눈: 여섯 갈래에 곁가지, 얇은 푸른 바깥선으로 밝은 배경에서도 보이게
    function crystalPaint(withBranch) {
      return makeSprite(S, function (ctx) {
        ctx.translate(c, c);
        ctx.lineCap = "round";
        [[edge, 0.34, 1.0], [body, 0.2, 1.0]].forEach(function (pass) {
          ctx.strokeStyle = rgba(pass[0], pass[2]);
          ctx.lineWidth = S * pass[1] * 0.42;
          var i;
          for (i = 0; i < 6; i += 1) {
            ctx.save();
            ctx.rotate(i * Math.PI / 3);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -c * 0.86);
            if (withBranch) {
              ctx.moveTo(0, -c * 0.5);
              ctx.lineTo(-c * 0.22, -c * 0.7);
              ctx.moveTo(0, -c * 0.5);
              ctx.lineTo(c * 0.22, -c * 0.7);
            }
            ctx.stroke();
            ctx.restore();
          }
        });
        var core = ctx.createRadialGradient(0, 0, 0, 0, 0, c * 0.2);
        core.addColorStop(0, rgba(body, 1));
        core.addColorStop(1, rgba(body, 0));
        ctx.fillStyle = core;
        ctx.fillRect(-c, -c, S, S);
      });
    }
    return { dot: dot, bokeh: bokeh, star: crystalPaint(true), plain: crystalPaint(false) };
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function makeFlake(layer, initial) {
    var f = { layer: layer };
    if (layer === 0) { // 뒤: 작고 느리고 또렷
      f.size = rand(3, 6); f.speed = rand(24, 40); f.alpha = rand(0.7, 1); f.kind = "dot"; f.sway = rand(4, 10);
    } else if (layer === 1) { // 가운데: 중간 크기, 일부는 결정
      f.size = rand(7, 13); f.speed = rand(42, 66); f.alpha = rand(0.75, 1);
      f.kind = Math.random() < 0.3 ? "plain" : "bokeh"; f.sway = rand(10, 20);
    } else { // 앞: 8~20px 큰 눈. 흐릿하고 투명해서 글씨를 덜 가린다
      f.size = rand(14, 28); f.speed = rand(70, 110); f.alpha = rand(0.4, 0.62);
      f.kind = Math.random() < 0.4 ? "star" : "bokeh"; f.sway = rand(18, 34);
    }
    if (quiet && f.kind !== "dot") f.kind = f.kind === "star" ? "plain" : f.kind;
    f.phase = rand(0, 6.283);
    f.freq = rand(0.35, 0.9);
    f.rot = rand(0, 6.283);
    f.spin = quiet ? 0 : rand(-0.7, 0.7) * (f.kind === "bokeh" || f.kind === "dot" ? 0 : 1);
    f.x = rand(0, width);
    f.y = initial ? rand(-20, height) : -f.size - rand(0, 80);
    return f;
  }

  function snowCounts() {
    var rich = !(active && active.decor && active.decor.particles && active.decor.particles.density === "light");
    var small = width < 700;
    var base = rich ? (small ? [34, 16, 7] : [90, 42, 18]) : (small ? [12, 4, 0] : [24, 8, 2]);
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
    for (i = 0; i < flakes.length; i += 1) {
      f = flakes[i];
      f.y += f.speed * speedScale * dt;
      f.phase += f.freq * dt;
      f.x += (wind * (0.4 + f.layer * 0.4) * speedScale + Math.cos(f.phase) * f.sway * 0.5) * dt;
      f.rot += f.spin * dt;
      half = f.size / 2;
      if (f.y - half > height) {
        f.y = -f.size;
        f.x = rand(0, width);
      }
      if (f.x > width + f.size) f.x = -f.size;
      else if (f.x < -f.size) f.x = width + f.size;
      x = f.x;
      image = sprites[f.kind];
      context.globalAlpha = f.alpha;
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
      button.textContent = snowEnabled ? "눈 끄기" : "눈 켜기";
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
    ribbon.setAttribute("aria-label", "시즌 인사");

    var inner = document.createElement("div");
    inner.className = "wrap season-ribbon-in";
    inner.appendChild(ribbonIcon(config.icon));

    var greeting = document.createElement("p");
    greeting.className = "season-greet";
    var strong = document.createElement("strong");
    strong.textContent = config.greeting;
    var sub = document.createElement("span");
    sub.textContent = config.sub;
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
