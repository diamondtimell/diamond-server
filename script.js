"use strict";
const T = window.DiamondI18N ? window.DiamondI18N.t : (k, v) => {
  if (v) for (const x in v) k = k.split("{" + x + "}").join(v[x]); return k;
};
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
  const originalZh = label ? (label.dataset.zh || label.textContent) : "";
  btn.addEventListener("click", async () => {
    const ok = await copyText(btn.getAttribute("data-copy"));
    if (ok) {
      btn.classList.add("copied");
      if (label) label.textContent = T("✅ 已复制！");
      showToast(T("✅ 已复制：{v}", { v: btn.getAttribute("data-copy") }));
      setTimeout(() => {
        btn.classList.remove("copied");
        if (label) label.textContent = T(originalZh);
      }, 2000);
    } else {
      showToast(T("复制失败，请长按地址手动复制"));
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
