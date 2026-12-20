/* بنك أسئلة التنظيم — منطق الموقع */
(function () {
  var Q = window.TQ || [];
  var TRICKS = window.TRICKS || [];
  var UNITS = {
    1: { name: "الوحدة الأولى: النظريات والنماذج المهنية", short: "و١" },
    2: { name: "الوحدة الثانية: نظريات التبادل والتفاعل والقوة", short: "و٢" },
    3: { name: "الوحدة الثالثة: نماذج الممارسة (شيرارد وروثمان)", short: "و٣" },
    4: { name: "الوحدة الرابعة: الدفاعة الإلكترونية والتمكين", short: "و٤" }
  };

  // معرّف ثابت لكل سؤال
  Q.forEach(function (q, i) { q.id = i; });

  var root = document.getElementById("root");
  var KEY = "tz_progress_v1";
  var TKEY = "tz_theme_v1";

  function loadProgress() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; }
  }
  function saveProgress(p) {
    try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {}
  }
  var progress = loadProgress();

  function theme() {
    try { return localStorage.getItem(TKEY) || (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"); } catch (e) { return "dark"; }
  }
  function setTheme(t) {
    try { localStorage.setItem(TKEY, t); } catch (e) {}
    document.querySelector(".qb").setAttribute("data-theme", t);
    var b = document.getElementById("tz-theme");
    if (b) b.textContent = t === "dark" ? "☀️ وضع نهاري" : "🌙 وضع ليلي";
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function byUnit(u) { return Q.filter(function (q) { return q.u === u; }); }
  function sectionsOf(u) {
    var seen = {}, out = [];
    byUnit(u).forEach(function (q) {
      var k = q.s;
      if (!seen[k]) { seen[k] = { s: k, st: q.st, list: [] }; out.push(seen[k]); }
      seen[k].list.push(q);
    });
    out.sort(function (a, b) {
      var pa = a.s.split(".").map(Number), pb = b.s.split(".").map(Number);
      return pa[1] - pb[1];
    });
    return out;
  }
  function doneCount(list) {
    var n = 0;
    list.forEach(function (q) { if (progress[q.id] !== undefined) n++; });
    return n;
  }
  function correctCount(list) {
    var n = 0;
    list.forEach(function (q) { if (progress[q.id] === true) n++; });
    return n;
  }
  function pct(a, b) { return b ? Math.round((a / b) * 100) : 0; }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // ── الواجهة ────────────────────────────────────────────────────────
  function shell(inner) {
    root.innerHTML =
      '<div class="qb" data-theme="' + theme() + '">' +
        '<div class="qb-card">' +
          '<div class="qb-toolbar">' +
            '<button class="qb-toggle" id="tz-theme" type="button"></button>' +
            '<button class="qb-toggle" id="tz-home" type="button">🏠 الرئيسية</button>' +
          '</div>' +
          inner +
          '<p class="qb-credit">Made by: Ahmed Wageh</p>' +
          '<p class="qb-credit" style="margin-top:2px;font-size:12px;opacity:.6">To (J)</p>' +
        '</div>' +
      '</div>';
    setTheme(theme());
    document.getElementById("tz-theme").onclick = function () {
      setTheme(document.querySelector(".qb").getAttribute("data-theme") === "dark" ? "light" : "dark");
    };
    document.getElementById("tz-home").onclick = function () { location.hash = ""; };
  }

  function homeView() {
    var total = Q.length;
    var done = doneCount(Q);
    var right = correctCount(Q);
    var unitCards = [1, 2, 3, 4].map(function (u) {
      var list = byUnit(u);
      var d = doneCount(list);
      return '<a class="qb-subject" href="#/u' + u + '">' +
        '<span class="qb-subject-glow"></span>' +
        '<span class="qb-subject-pct">' + pct(d, list.length) + '%</span>' +
        '<span class="qb-subject-name">' + esc(UNITS[u].name) + '</span>' +
        '<span class="qb-subject-meta">' + sectionsOf(u).length + ' فصل · ' + list.length + ' سؤال · خلّصت ' + d + ' من ' + list.length + '</span>' +
      '</a>';
    }).join("");

    shell(
      '<header class="qb-hdr">' +
        '<span class="qb-fact">التنظيم · امتحان الاثنين 21 ديسمبر</span>' +
        '<h1 class="qb-title">أسئلة التنظيم — كل الفصول</h1>' +
        '<p class="qb-intro">أسئلة على كل فصل من فصول المقرر (47 صفحة)، اختيارات وصح/غلط، وكل إجابة غلط بيظهرلك ليه غلط وليه الصح صح. وفي الآخر قسم <b>أهم التركات</b>: الأنماط اللي بتتكرر في أسئلة التنظيم والصيغ اللي بيلعبوا فيها.</p>' +
        '<div class="tz-home-stats">' +
          '<div class="tz-stat"><b>' + total + '</b><span>سؤال</span></div>' +
          '<div class="tz-stat"><b>' + done + '</b><span>حلّيتها</span></div>' +
          '<div class="tz-stat"><b>' + right + '</b><span>صح</span></div>' +
          '<div class="tz-stat"><b>' + TRICKS.length + '</b><span>تركة</span></div>' +
        '</div>' +
      '</header>' +
      '<div class="qb-meter"><span style="width:' + pct(done, total) + '%"></span></div>' +
      '<p class="qb-glabel">الوحدات</p>' +
      '<div class="qb-subjects">' + unitCards + '</div>' +
      '<div class="qb-group"><p class="qb-glabel">مذاكرة سريعة</p>' +
        '<div class="qb-examcard is-ready">' +
          '<p class="qb-examtitle">أهم التركات — ' + TRICKS.length + ' نمط بيتكرر</p>' +
          '<p class="qb-examintro">الأنماط اللي بتتكرر في أسئلة التنظيم: النظرية ولا النموذج، أضعف حلقة، مين قال إيه، جدول روثمان، الطبقات، المراحل، والأرقام.</p>' +
          '<a class="qb-cta" href="#/tricks">افتح التركات</a>' +
        '</div>' +
        '<div class="qb-examcard is-ready" style="margin-top:12px">' +
          '<p class="qb-examtitle">امتحان عشوائي — 25 سؤال من كل الفصول</p>' +
          '<p class="qb-examintro">زي الامتحان: أسئلة مختلطة من الوحدات الأربعة، ونتيجتك في الآخر مع مراجعة الغلط.</p>' +
          '<a class="qb-cta" href="#/exam">ابدأ الامتحان</a>' +
        '</div>' +
      '</div>'
    );
  }

  function unitView(u) {
    var secs = sectionsOf(u);
    var list = byUnit(u);
    var d = doneCount(list);
    var rows = secs.map(function (sec) {
      var sd = doneCount(sec.list);
      var cls = sd === sec.list.length && sec.list.length ? "tz-sec-cnt is-done" : "tz-sec-cnt";
      return '<button class="tz-sec-row" data-sec="' + sec.s + '" type="button">' +
        '<span class="tz-sec-no">' + esc(sec.s) + '</span>' +
        '<span class="tz-sec-name">' + esc(sec.st) + '</span>' +
        '<span class="' + cls + '">' + sd + '/' + sec.list.length + '</span>' +
      '</button>';
    }).join("");

    shell(
      '<p class="qb-back"><a href="#">← كل الوحدات</a></p>' +
      '<header class="qb-hdr">' +
        '<span class="qb-fact">' + esc(UNITS[u].short) + '</span>' +
        '<h1 class="qb-title">' + esc(UNITS[u].name) + '</h1>' +
        '<p class="qb-intro">' + secs.length + ' فصل · ' + list.length + ' سؤال · خلّصت ' + d + ' من ' + list.length + '</p>' +
      '</header>' +
      '<div class="qb-meter"><span style="width:' + pct(d, list.length) + '%"></span></div>' +
      '<div class="qb-examcard is-ready" style="margin-bottom:14px">' +
        '<p class="qb-examtitle">امتحان الوحدة كاملة</p>' +
        '<p class="qb-examintro">' + list.length + ' سؤال مختلطين على كل فصول الوحدة.</p>' +
        '<a class="qb-cta" href="#/quiz/u' + u + '">ابدأ</a>' +
      '</div>' +
      '<p class="qb-glabel">الفصول</p>' +
      '<div class="tz-sec">' + rows + '</div>'
    );

    Array.prototype.forEach.call(document.querySelectorAll(".tz-sec-row"), function (b) {
      b.onclick = function () { location.hash = "#/quiz/u" + u + "/" + b.getAttribute("data-sec"); };
    });
  }

  // ── محرك الأسئلة ──────────────────────────────────────────────────
  var quiz = null;

  function startQuiz(unit, sec, exam) {
    var list;
    if (exam === "all") list = shuffle(Q).slice(0, 25);
    else {
      list = Q.filter(function (q) { return q.u === unit && (!sec || q.s === sec); });
      if (!sec) list = shuffle(list);
    }
    quiz = { list: list, i: 0, answers: {}, wrong: [] };
    renderQuestion();
  }

  function renderQuestion() {
    var q = quiz.list[quiz.i];
    if (!q) return renderResult();
    var answered = quiz.answers[q.id] !== undefined;
    var choices = (q.o || []).map(function (opt, k) {
      var cls = "qb-choice";
      if (answered) {
        if (k === q.a) cls += " is-right";
        else if (quiz.answers[q.id] === k) cls += " is-wrong";
      }
      return '<button class="' + cls + '" data-k="' + k + '" type="button"' + (answered ? " disabled" : "") + '>' +
        '<span class="qb-choice-key">' + ["أ", "ب", "ج", "د", "هـ"][k] + '</span>' +
        '<span class="qb-choice-text">' + esc(opt) + '</span>' +
      '</button>';
    }).join("");

    var feedback = "";
    if (answered) {
      var ok = q.t === "tf" ? ((quiz.answers[q.id] === 0) === (q.a === true)) : quiz.answers[q.id] === q.a;
      var lines = q.t === "tf"
        ? '<p class="qb-fbline">' + esc(q.e || "") + '</p>'
        : (q.why || []).map(function (w, k) {
            var mark = k === q.a ? "✓" : "✗";
            return '<p class="qb-fbline"><b>' + ["أ", "ب", "ج", "د", "هـ"][k] + ' ' + mark + '</b> — ' + esc(w) + '</p>';
          }).join("");
      feedback = '<div class="qb-feedback ' + (ok ? "is-right" : "is-wrong") + '">' +
        '<p class="qb-verdict">' + (ok ? "صح ✓" : "غلط ✗ — الصح: " + (q.t === "tf" ? (q.a ? "صح" : "غلط") : ["أ", "ب", "ج", "د", "هـ"][q.a])) + '</p>' +
        lines +
        '<p class="qb-ref">الفصل: <strong>' + esc(q.s) + " — " + esc(q.st) + '</strong></p>' +
      '</div>';
    }

    shell(
      '<p class="qb-back"><a href="#' + (quiz.list[0].u ? "/u" + quiz.list[0].u : "") + '">← رجوع</a></p>' +
      '<div class="qb-qtop">' +
        '<span class="qb-chip">' + esc(q.s) + ' · ' + esc(q.st) + '</span>' +
        '<span class="qb-chip is-soft">' + (q.t === "tf" ? "صح / غلط" : "اختيار من متعدد") + '</span>' +
        '<span class="qb-chip is-soft">' + (quiz.i + 1) + ' / ' + quiz.list.length + '</span>' +
      '</div>' +
      '<div class="qb-qbar"><span style="width:' + pct(quiz.i, quiz.list.length) + '%"></span></div>' +
      '<div class="qb-qcard">' +
        '<p class="qb-qtext">' + esc(q.q) + '</p>' +
        (q.t === "tf"
          ? '<div class="qb-choices">' +
              tfBtn(q, true, "صح") + tfBtn(q, false, "غلط") +
            '</div>'
          : '<div class="qb-choices">' + choices + '</div>') +
        feedback +
        (answered ? '<div class="qb-actions"><button class="qb-btn is-primary" id="tz-next" type="button">' + (quiz.i + 1 < quiz.list.length ? "السؤال اللي بعده ←" : "شوف النتيجة") + '</button></div>' : '') +
      '</div>'
    );

    if (!answered) {
      if (q.t === "tf") {
        Array.prototype.forEach.call(document.querySelectorAll("[data-tf]"), function (b) {
          b.onclick = function () { answer(q, b.getAttribute("data-tf") === "1" ? 0 : 1); };
        });
      } else {
        Array.prototype.forEach.call(document.querySelectorAll(".qb-choice"), function (b) {
          b.onclick = function () { answer(q, Number(b.getAttribute("data-k"))); };
        });
      }
    } else {
      document.getElementById("tz-next").onclick = function () { quiz.i++; renderQuestion(); };
    }
  }

  function tfBtn(q, val, label) {
    var answered = quiz.answers[q.id] !== undefined;
    var cls = "qb-choice";
    var isRight = (val === true) === (q.a === true);
    if (answered) {
      if (isRight) cls += " is-right";
      else if (quiz.answers[q.id] === (val ? 0 : 1)) cls += " is-wrong";
    }
    return '<button class="' + cls + '" data-tf="' + (val ? 1 : 0) + '" type="button"' + (answered ? " disabled" : "") + '>' +
      '<span class="qb-choice-key">' + (val ? "✓" : "✗") + '</span>' +
      '<span class="qb-choice-text">' + label + '</span>' +
    '</button>';
  }

  function answer(q, k) {
    if (quiz.answers[q.id] !== undefined) return;
    quiz.answers[q.id] = k;
    var correct = q.t === "tf" ? ((k === 0) === (q.a === true)) : k === q.a;
    progress[q.id] = correct;
    saveProgress(progress);
    if (!correct) quiz.wrong.push(q);
    renderQuestion();
  }

  function renderResult() {
    var total = quiz.list.length;
    var right = quiz.list.filter(function (q) { return progress[q.id] === true; }).length;
    var p = pct(right, total);
    var wrongList = quiz.list.filter(function (q) { return progress[q.id] !== true; });
    var review = wrongList.slice(0, 40).map(function (q) {
      return '<div class="qb-review-item">' +
        '<p class="qb-review-q">' + esc(q.q) + '</p>' +
        '<p class="qb-ref">الصح: <strong>' + esc(q.t === "tf" ? (q.a ? "صح" : "غلط") : q.o[q.a]) + '</strong> · ' + esc(q.s) + ' ' + esc(q.st) + '</p>' +
      '</div>';
    }).join("");

    shell(
      '<div class="qb-result">' +
        '<p class="qb-result-pct" data-pass="' + (p >= 60 ? 1 : 0) + '">' + p + '%</p>' +
        '<p class="qb-result-line">' + right + ' صح من ' + total + '</p>' +
        '<p class="qb-result-verdict ' + (p >= 60 ? "is-pass" : "is-fail") + '">' + (p >= 80 ? "تمام، مستواك كويس" : p >= 60 ? "مقبول، محتاج مراجعة" : "محتاج ترجع للفصول دي تاني") + '</p>' +
        '<div class="qb-actions"><a class="qb-cta" href="#/u' + quiz.list[0].u + '">رجوع للوحدة</a><a class="qb-cta is-ghost" href="#/exam">امتحان تاني</a></div>' +
      '</div>' +
      (review ? '<p class="qb-h3">اللي غلطت فيه (' + wrongList.length + ')</p><div class="qb-review">' + review + '</div>' : '')
    );
  }

  function tricksView() {
    var cards = TRICKS.map(function (t) {
      return '<div class="tz-trick">' +
        '<p class="tz-trick-t">' + esc(t.t) + '</p>' +
        '<p class="tz-trick-l"><b>بييجي إزاي:</b> ' + esc(t.w) + '</p>' +
        '<p class="tz-trick-h"><b>قاعدة الحل:</b> ' + esc(t.h) + '</p>' +
        '<p class="tz-trick-ex"><b>مثال:</b> ' + esc(t.ex) + '</p>' +
      '</div>';
    }).join("");

    shell(
      '<p class="qb-back"><a href="#">← الرئيسية</a></p>' +
      '<header class="qb-hdr">' +
        '<span class="qb-fact">' + TRICKS.length + ' نمط</span>' +
        '<h1 class="qb-title">أهم التركات في أسئلة التنظيم</h1>' +
        '<p class="qb-intro">كل تركة: إزاي السؤال بييجي، القاعدة اللي بتحل بيها، ومثال من المقرر. اقرأهم قبل الامتحان — أغلبهم بيتكرر كل سنة.</p>' +
      '</header>' +
      cards
    );
  }

  // ── التوجيه ───────────────────────────────────────────────────────
  function route() {
    var h = (location.hash || "").replace(/^#\/?/, "");
    window.scrollTo(0, 0);
    if (!h) return homeView();
    var p = h.split("/");
    if (p[0] === "tricks") return tricksView();
    if (p[0] === "exam") return startQuiz(null, null, "all");
    if (p[0] === "quiz") {
      var u = Number(String(p[1] || "").replace("u", ""));
      return startQuiz(u, p[2] || null);
    }
    if (/^u[1-4]$/.test(p[0])) return unitView(Number(p[0].slice(1)));
    homeView();
  }

  window.addEventListener("hashchange", route);
  route();
})();
