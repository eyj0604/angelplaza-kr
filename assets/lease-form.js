(function () {
  "use strict";

  var form = document.getElementById("lease-form");
  if (!form) return;

  // 디스코드 웹후크 주소. 비어 있으면 폼 대신 카톡 문의를 안내한다.
  var ENDPOINT = form.getAttribute("data-endpoint") || "";
  // 접수 주소가 준비되기 전엔 폼 상자를 숨기고 카톡 안내만 보인다.
  if (!ENDPOINT) { var box = form.closest(".lease-form-box"); if (box) box.hidden = true; return; }
  var MIN_FILL_MS = 3000;
  var RESEND_MS = 60000;
  var STORE_KEY = "ap-lease-sent";
  var LIMITS = { name: 30, phone: 20, space: 60, biz: 60, message: 1000 };

  var openedAt = Date.now();
  var status = document.getElementById("lease-status");
  var fail = document.getElementById("lease-fail");
  var submit = form.querySelector('button[type="submit"]');
  var sending = false;

  function field(name) {
    return form.elements[name];
  }

  function value(name) {
    var el = field(name);
    return el ? String(el.value || "").replace(/\s+$/, "").replace(/^\s+/, "").slice(0, LIMITS[name] || 200) : "";
  }

  function say(text, ok) {
    status.textContent = text;
    status.className = "lease-status" + (ok ? " is-ok" : " is-err");
    status.hidden = !text;
  }

  function showFail(show) {
    fail.hidden = !show;
  }

  function lastSent() {
    try {
      return Number(window.localStorage.getItem(STORE_KEY)) || 0;
    } catch (error) {
      return lastSentMemory;
    }
  }
  var lastSentMemory = 0;
  function markSent() {
    lastSentMemory = Date.now();
    try {
      window.localStorage.setItem(STORE_KEY, String(lastSentMemory));
    } catch (error) {
      // 저장소를 못 쓰면 이 페이지에서만 막는다.
    }
  }

  function kstNow() {
    var d = new Date(Date.now() + 9 * 3600 * 1000).toISOString();
    return d.slice(0, 10) + " " + d.slice(11, 16) + " (KST)";
  }

  // 디스코드 마크다운·멘션이 섞여도 그대로 글자로 보이게 한다.
  function plain(text) {
    return (text || "-").replace(/([\\`*_~|>#\[\]()])/g, "\\$1").replace(/@/g, "@\u200b");
  }

  function validPhone(text) {
    return /^[0-9+\-\s().]{8,20}$/.test(text) && text.replace(/\D/g, "").length >= 9;
  }

  form.addEventListener("input", function (event) {
    var el = event.target;
    if (el.name === "phone") el.setCustomValidity("");
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (sending) return;
    say("", false);
    showFail(false);

    // 허니팟: 사람은 못 보는 칸. 채워졌으면 조용히 끝낸 척한다.
    if (value("website")) {
      say("접수됐어요. 영업일 기준 1일 안에 연락드릴게요.", true);
      form.reset();
      return;
    }

    var phone = value("phone");
    var phoneEl = field("phone");
    if (!validPhone(phone)) {
      phoneEl.setCustomValidity("연락처를 숫자로 적어 주세요. 예: 010-1234-5678");
    }
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    if (Date.now() - openedAt < MIN_FILL_MS) {
      say("조금만 천천히 적어 주세요. 잠시 뒤 다시 눌러 주세요.", false);
      return;
    }
    var wait = RESEND_MS - (Date.now() - lastSent());
    if (wait > 0) {
      say("방금 보내 주셨어요. " + Math.ceil(wait / 1000) + "초 뒤에 다시 보낼 수 있어요.", false);
      return;
    }
    if (!ENDPOINT) {
      say("지금은 폼 접수를 준비하고 있어요.", false);
      showFail(true);
      return;
    }

    var payload = {
      username: "엔젤프라자 임대 문의",
      allowed_mentions: { parse: [] },
      embeds: [{
        title: "새 임대 문의",
        color: 0xb08a4f,
        fields: [
          { name: "이름", value: plain(value("name")), inline: true },
          { name: "연락처", value: plain(phone), inline: true },
          { name: "관심 층·면적", value: plain(value("space")) },
          { name: "업종", value: plain(value("biz")) },
          { name: "문의 내용", value: plain(value("message")).slice(0, 1024) },
          { name: "접수시각", value: kstNow() }
        ],
        timestamp: new Date().toISOString()
      }]
    };

    sending = true;
    submit.disabled = true;
    submit.textContent = "보내는 중이에요";

    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      markSent();
      form.reset();
      openedAt = Date.now();
      say("접수됐어요. 영업일 기준 1일 안에 연락드릴게요.", true);
    }).catch(function () {
      say("보내지 못했어요. 카카오톡으로 문의해 주세요.", false);
      showFail(true);
    }).then(function () {
      sending = false;
      submit.disabled = false;
      submit.textContent = "문의 보내기";
    });
  });
}());
