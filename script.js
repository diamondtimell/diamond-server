"use strict";
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Theme toggle, persisted */
const root = document.documentElement;
const thumb = document.querySelector(".toggle-thumb");
function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  if (thumb) thumb.textContent = theme === "dark" ? "🌙" : "☀";
  try { localStorage.setItem("diamond-server-theme", theme); } catch (e) {}
}
try {
  const saved = localStorage.getItem("diamond-server-theme");
  if (saved === "dark" || saved === "light") applyTheme(saved);
} catch (e) {}
document.getElementById("themeToggle").addEventListener("click", () => {
  applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
});

/* Grass cube spin on click */
const cube = document.getElementById("cube");
let spinDeg = 38;
document.getElementById("cubeScene").addEventListener("click", () => {
  spinDeg += 360;
  cube.classList.add("spin");
  cube.style.transform = "rotateX(-22deg) rotateY(" + spinDeg + "deg)";
  setTimeout(() => { cube.classList.remove("spin"); cube.style.transform = ""; spinDeg = 38; }, 950);
});

/* Copy buttons with success animation + toast */
const toast = document.getElementById("toast");
let toastTimer = null;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (err) {}
    ta.remove();
    return ok;
  }
}
document.querySelectorAll("[data-copy]").forEach((btn) => {
  const label = btn.querySelector(".copy-label");
  const original = label ? label.textContent : "";
  btn.addEventListener("click", async () => {
    const ok = await copyText(btn.getAttribute("data-copy"));
    if (ok) {
      btn.classList.add("copied");
      if (label) label.textContent = "✅ 已复制！";
      showToast("✅ 已复制：" + btn.getAttribute("data-copy"));
      setTimeout(() => {
        btn.classList.remove("copied");
        if (label) label.textContent = original;
      }, 2000);
    } else {
      showToast("复制失败，请长按地址手动复制");
    }
  });
});

/* Feature cards expand */
document.querySelectorAll(".feature-card").forEach((card) => {
  const toggle = () => card.classList.toggle("open");
  card.addEventListener("click", toggle);
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
  });
});

/* Join guide tabs with sliding indicator */
const tabs = Array.from(document.querySelectorAll(".tab"));
const indicator = document.getElementById("tabIndicator");
tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => {
    tabs.forEach((t) => { t.classList.remove("active"); t.setAttribute("aria-selected", "false"); });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    indicator.style.transform = "translateX(" + i * 100 + "%)";
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    const panel = document.getElementById("panel-" + tab.getAttribute("data-tab"));
    if (panel) panel.classList.add("active");
  });
});

/* FAQ accordion */
document.querySelectorAll(".faq").forEach((faq) => {
  const btn = faq.querySelector(".faq-q");
  const body = faq.querySelector(".faq-a");
  btn.addEventListener("click", () => {
    const open = faq.classList.toggle("open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    body.style.maxHeight = open ? body.scrollHeight + "px" : "0px";
  });
});

/* Scroll reveals */
const revealEls = document.querySelectorAll(".reveal");
if (reducedMotion || !("IntersectionObserver" in window)) {
  revealEls.forEach((el) => el.classList.add("visible"));
} else {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach((el) => io.observe(el));
}

/* Pixel particles */
(function particles() {
  if (reducedMotion) return;
  const canvas = document.getElementById("particles");
  const ctx = canvas.getContext("2d");
  const colors = ["#3fae4a", "#7ee2a8", "#2f9df4", "#b45cf0", "#ffb35c", "#8a5a33"];
  let w, h, parts = [];
  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  function make() {
    return {
      x: Math.random() * w,
      y: h + 12,
      s: 4 + Math.random() * 7,
      vy: -(0.25 + Math.random() * 0.65),
      vx: (Math.random() - 0.5) * 0.35,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.02,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 0.25 + Math.random() * 0.45
    };
  }
  resize();
  window.addEventListener("resize", resize);
  const count = Math.min(42, Math.floor(window.innerWidth / 32));
  for (let i = 0; i < count; i++) {
    const p = make();
    p.y = Math.random() * h;
    parts.push(p);
  }
  function tick() {
    ctx.clearRect(0, 0, w, h);
    parts.forEach((p, i) => {
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      if (p.y < -16) parts[i] = make();
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s);
      ctx.restore();
    });
    requestAnimationFrame(tick);
  }
  tick();
})();

/* ===== 语言切换（Google Translate 整页翻译 + 自制下拉） ===== */
(function () {
  var LANGS = [
    ["zh-CN", "简体中文"], ["zh-TW", "繁體中文"], ["en", "English"],
    ["ja", "日本語"], ["ko", "한국어"], ["es", "Español"],
    ["fr", "Français"], ["de", "Deutsch"], ["ru", "Русский"],
    ["pt", "Português"], ["it", "Italiano"], ["ar", "العربية"],
    ["hi", "हिन्दी"], ["th", "ไทย"], ["vi", "Tiếng Việt"],
    ["id", "Bahasa Indonesia"]
  ];
  var btn = document.getElementById("langBtn");
  var menu = document.getElementById("langMenu");
  var currentEl = document.getElementById("langCurrent");
  if (!btn || !menu) return;

  /* IP / 代码 / 品牌不翻译，避免地址被改写 */
  document.querySelectorAll("code, .ip-addr, .brand").forEach(function (el) {
    el.classList.add("notranslate"); el.setAttribute("translate", "no");
  });

  function savedLangRaw() {
    try { return localStorage.getItem("diamond-mc-lang"); } catch (e) { return null; }
  }
  function savedLang() { return savedLangRaw() || "zh-CN"; }
  function setCookie(lang) {
    var v = lang === "zh-CN" ? "" : "/zh-CN/" + lang;
    var exp = lang === "zh-CN" ? "; expires=Thu, 01 Jan 1970 00:00:00 GMT" : "; max-age=31536000";
    document.cookie = "googtrans=" + v + exp + "; path=/";
    if (location.hostname.indexOf(".") > -1) {
      document.cookie = "googtrans=" + v + exp + "; path=/; domain=." + location.hostname;
    }
  }
  function nameOf(code) {
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i][0] === code) return LANGS[i][1];
    return code;
  }
  function render(code) {
    if (currentEl) currentEl.textContent = nameOf(code);
    menu.querySelectorAll(".lang-item").forEach(function (it) {
      var on = it.dataset.lang === code;
      it.classList.toggle("is-active", on);
      it.setAttribute("aria-selected", on ? "true" : "false");
    });
  }
  LANGS.forEach(function (pair) {
    var item = document.createElement("button");
    item.type = "button"; item.className = "lang-item"; item.dataset.lang = pair[0];
    item.setAttribute("role", "option");
    item.innerHTML = '<span class="lang-name"></span><span class="lang-check" aria-hidden="true">✓</span>';
    item.querySelector(".lang-name").textContent = pair[1];
    item.addEventListener("click", function () { applyLang(pair[0]); });
    menu.appendChild(item);
  });

  var open = false;
  function setOpen(v) {
    open = v;
    menu.classList.toggle("is-open", v);
    btn.setAttribute("aria-expanded", v ? "true" : "false");
    var bar = btn.closest("header");
    if (bar) bar.classList.toggle("lang-open", v);
  }
  btn.addEventListener("click", function (e) { e.stopPropagation(); setOpen(!open); });
  document.addEventListener("click", function (e) {
    if (open && !menu.contains(e.target)) setOpen(false);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });

  function combo() { return document.querySelector("select.goog-te-combo"); }
  function driveCombo(lang, tries) {
    var c = combo();
    if (c) {
      c.value = lang === "zh-CN" ? "" : lang;
      c.dispatchEvent(new Event("change", { bubbles: true }));
      return;
    }
    if (tries > 0) setTimeout(function () { driveCombo(lang, tries - 1); }, 300);
  }
  function applyLang(lang) {
    var prev = savedLang();
    try { localStorage.setItem("diamond-mc-lang", lang); } catch (e) {}
    render(lang); setOpen(false);
    document.documentElement.lang = lang;
    if (!/^https?:$/.test(location.protocol)) return; /* 本地 file:// 只记选择，不报错 */
    setCookie(lang);
    if (combo()) { driveCombo(lang, 0); return; }
    if (lang === "zh-CN") { if (prev !== "zh-CN") location.reload(); return; }
    loadWidget(function () { driveCombo(lang, 20); });
  }

  var widgetLoaded = false, pendingCb = null;
  function loadWidget(cb) {
    if (widgetLoaded) { if (cb) cb(); return; }
    pendingCb = cb;
    window.diamondTranslateInit = function () {
      try {
        new google.translate.TranslateElement({
          pageLanguage: "zh-CN",
          includedLanguages: LANGS.map(function (p) { return p[0]; }).join(","),
          autoDisplay: false
        }, "google_translate_element");
      } catch (e) {}
      widgetLoaded = true;
      if (pendingCb) { var f = pendingCb; pendingCb = null; f(); }
    };
    var s = document.createElement("script");
    s.src = "https://translate.google.com/translate_a/element.js?cb=diamondTranslateInit";
    s.onerror = function () { widgetLoaded = false; };
    document.head.appendChild(s);
  }

  /* ===== 首次访问自动识别国家/语言（手动选过后永不覆盖） ===== */
  var COUNTRY_LANG = {
    JP: "ja", KR: "ko", TW: "zh-TW", HK: "zh-TW", MO: "zh-TW",
    CN: "zh-CN", SG: "zh-CN", MY: "zh-CN",
    US: "en", GB: "en", AU: "en", CA: "en", NZ: "en", IE: "en", PH: "en",
    ES: "es", MX: "es", AR: "es", CO: "es", CL: "es", PE: "es",
    FR: "fr", BE: "fr", DE: "de", AT: "de", CH: "de",
    RU: "ru", BY: "ru", KZ: "ru", BR: "pt", PT: "pt", IT: "it",
    SA: "ar", AE: "ar", EG: "ar", QA: "ar", KW: "ar",
    IN: "hi", TH: "th", VN: "vi", ID: "id"
  };
  var hintEl = document.createElement("div");
  hintEl.className = "lang-hint notranslate";
  hintEl.setAttribute("translate", "no");
  hintEl.style.display = "none";
  menu.insertBefore(hintEl, menu.firstChild);
  function showHint(place) {
    if (!place) return;
    hintEl.textContent = "\uD83D\uDCCD 已识别：" + place;
    hintEl.style.display = "";
    try { localStorage.setItem("diamond-mc-country", place); } catch (e) {}
  }
  try { var savedPlace = localStorage.getItem("diamond-mc-country"); if (savedPlace) showHint(savedPlace); } catch (e) {}

  function matchLangTag(tag) {
    if (!tag) return null;
    var t = String(tag).toLowerCase().replace(/_/g, "-");
    if (/^zh-(tw|hk|mo|hant)/.test(t)) return "zh-TW";
    if (t.indexOf("zh") === 0) return "zh-CN";
    var primary = t.split("-")[0];
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i][0] === primary) return primary;
    return null;
  }
  function regionName(tag) {
    try {
      var parts = String(tag).split("-");
      var region = parts.length > 1 ? parts[parts.length - 1].toUpperCase() : "";
      if (!/^[A-Z]{2}$/.test(region)) return "";
      return new Intl.DisplayNames(["zh-CN"], { type: "region" }).of(region) || "";
    } catch (e) { return ""; }
  }
  function detectBrowserLang() {
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language];
    for (var i = 0; i < list.length; i++) {
      var m = matchLangTag(list[i]);
      if (m) return { lang: m, place: regionName(list[i]) };
    }
    return null;
  }
  function autoApply(lang, place) {
    if (savedLangRaw()) return; /* 用户已手动选过，不覆盖 */
    if (place) showHint(place);
    applyLang(lang); /* 存 localStorage，只识别这一次 */
  }
  function detectByIP() {
    if (!/^https?:$/.test(location.protocol) || !window.fetch) { autoApply("zh-CN", ""); return; }
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 3500) : null;
    fetch("https://ipapi.co/json/", ctrl ? { signal: ctrl.signal } : {})
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (timer) clearTimeout(timer);
        if (!d) { autoApply("zh-CN", ""); return; }
        var lang = COUNTRY_LANG[String(d.country_code || "").toUpperCase()] || null;
        if (!lang && d.languages) {
          var tags = String(d.languages).split(",");
          for (var i = 0; i < tags.length && !lang; i++) lang = matchLangTag(tags[i].trim());
        }
        autoApply(lang || "zh-CN", d.country_name || d.country_code || "");
      })
      .catch(function () { if (timer) clearTimeout(timer); autoApply("zh-CN", ""); });
  }

  var stored = savedLangRaw();
  if (stored) {
    render(stored);
    document.documentElement.lang = stored;
    if (stored !== "zh-CN" && /^https?:$/.test(location.protocol)) {
      setCookie(stored);        /* 先写 cookie，widget 加载时自动整页翻译 */
      loadWidget(null);
    }
  } else {
    render("zh-CN");
    var detected = detectBrowserLang();
    if (detected) autoApply(detected.lang, detected.place);
    else detectByIP();          /* 浏览器语言匹配不到才查 IP 国家，异步不阻塞 */
  }
})();
