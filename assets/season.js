var AP_SEASONS = [{"id": "christmas", "name": "\ud06c\ub9ac\uc2a4\ub9c8\uc2a4", "start": "12-01", "end": "12-31", "theme_color": "#16291f", "decor": {"ribbon": {"show": true, "icon": "tree", "greeting": "\ub530\ub73b\ud55c \uc5f0\ub9d0 \ubcf4\ub0b4\uc138\uc694", "sub": "\uc62c\ud574\ub3c4 \uc5d4\uc824\ud504\ub77c\uc790\ub97c \ucc3e\uc544 \uc8fc\uc154\uc11c \uace0\ub9c8\uc6cc\uc694."}, "particles": {"type": "snow", "density": "light"}}}];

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
  var canvas, context, frame, button, flakes, width, height, snowColor;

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

  function resizeSnow() {
    width = window.innerWidth;
    height = window.innerHeight;
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.fillStyle = snowColor;

    var count = Math.min(28, Math.round(width / 40));
    flakes = [];
    while (flakes.length < count) {
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 1 + Math.random() * 1.6,
        speed: 0.3 + Math.random() * 0.6,
        phase: Math.random() * 2 * Math.PI
      });
    }
  }

  function drawSnow() {
    frame = null;
    if (document.hidden || !canvas) return;

    context.clearRect(0, 0, width, height);
    flakes.forEach(function (flake) {
      flake.y += flake.speed;
      flake.phase += 0.015;
      if (flake.y > height + flake.radius) {
        flake.y = -flake.radius;
        flake.x = Math.random() * width;
      }
      context.beginPath();
      context.arc(flake.x + 3 * Math.sin(flake.phase), flake.y, flake.radius, 0, 2 * Math.PI);
      context.fill();
    });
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
      snowColor = window.getComputedStyle(root).getPropertyValue("--season-snow").trim() ||
        "rgba(150,170,190,.55)";
      document.body.appendChild(canvas);
      resizeSnow();
      window.addEventListener("resize", resizeSnow);
      document.addEventListener("visibilitychange", syncVisibility);
      syncVisibility();
    } else if (!snowEnabled && canvas) {
      pauseSnow();
      canvas.parentNode.removeChild(canvas);
      canvas = null;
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
