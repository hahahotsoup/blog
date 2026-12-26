/* ==========================================================================
   热汤茶馆 · Teahouse Hexo Theme Interactions
   ========================================================================== */

window.addEventListener("pageshow", () => {
  document.body.classList.remove("page-leaving");
});

function smoothNavigate(url) {
  if (!url) return;
  document.body.classList.add("page-leaving");
  setTimeout(() => {
    window.location.href = url;
  }, 185);
}

// Smooth transition on internal links
document.addEventListener("click", (e) => {
  const link = e.target.closest("a[data-smooth-link]");
  if (!link) return;
  const href = link.getAttribute("href");
  if (!href || href.startsWith("#") || href.startsWith("mailto:") || link.target === "_blank") return;
  e.preventDefault();
  smoothNavigate(href);
});

// Mobile nav drawer toggle
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileNavDrawer = document.getElementById("mobileNavDrawer");
mobileMenuBtn?.addEventListener("click", () => {
  const isOpen = mobileNavDrawer?.classList.toggle("open");
  mobileMenuBtn.setAttribute("aria-expanded", String(Boolean(isOpen)));
});

// 1. Topmost Dismissible Rotating Announcement Bar (with original Claudia announcements)
const topNoticeBanner = document.getElementById("topNoticeBanner");
const closeNoticeBtn = document.getElementById("closeNoticeBtn");
const noticeTextEl = topNoticeBanner?.querySelector(".top-notice-text");
const noticeLinkEl = topNoticeBanner?.querySelector(".top-notice-link");

const ORIGINAL_ANNOUNCEMENTS = [
  { text: "热汤茶馆 2026 年度总结上线啦（第 150 次提交纪念），点击查看", url: "/2026%E5%B9%B4%E5%BA%A6%E6%80%BB%E7%BB%93/" },
  { text: "里程碑！热汤茶馆在 2026-12-26 达成第 150 次提交，点击围观提交记录 ↗", url: "https://github.com/hahahotsoup/blog/commit/5648d63e056961f1da598e949f38f0065e9ead9d", external: true },
  { text: "你知道吗？热汤茶馆在 lighthouse 的无障碍评分高达 97/100", url: "/announcements/" },
  { text: "欢迎来到热汤茶馆！", url: "/announcements/" },
  { text: "请相信，在这个世界上你并不孤单，点击前往能量加油站获取更多信息", url: "https://space.bilibili.com/1987411833", external: true },
  { text: "热汤茶馆支持 RSS，点击前往获取订阅链接 →", url: "/atom.xml" },
  { text: "点击进入网站的留言板，留下你最想说的话", url: "/%E7%95%99%E8%A8%80%E6%9D%BF/" },
  { text: "你说得对，但是茶馆文章的总字数在 2025-9-13 突破 1w 啦", url: "/announcements/" },
  { text: "你知道吗 2025.8.21 这一天网站拥有了公告板", url: "/announcements/" }
];

try {
  if (sessionStorage.getItem("teahouse_notice_closed") === "1") {
    topNoticeBanner?.classList.add("dismissed");
  }
} catch {}

if (noticeTextEl && noticeLinkEl && !topNoticeBanner?.classList.contains("dismissed")) {
  let noticeIdx = 0;
  setInterval(() => {
    noticeIdx = (noticeIdx + 1) % ORIGINAL_ANNOUNCEMENTS.length;
    const item = ORIGINAL_ANNOUNCEMENTS[noticeIdx];
    noticeTextEl.style.opacity = "0";
    setTimeout(() => {
      noticeTextEl.textContent = item.text;
      noticeLinkEl.setAttribute("href", item.url);
      if (item.external) {
        noticeLinkEl.setAttribute("target", "_blank");
        noticeLinkEl.setAttribute("rel", "noopener");
      } else {
        noticeLinkEl.removeAttribute("target");
        noticeLinkEl.removeAttribute("rel");
      }
      noticeTextEl.style.opacity = "1";
    }, 180);
  }, 5000);
}

closeNoticeBtn?.addEventListener("click", () => {
  topNoticeBanner?.classList.add("dismissed");
  try {
    sessionStorage.setItem("teahouse_notice_closed", "1");
  } catch {}
});

// 2. Sticky Header: Auto-hide on scroll down, reveal on scroll up + Reading progress + TOC Scroll-Spy
const siteHeader = document.getElementById("siteHeader");
const progressBar = document.getElementById("readingProgressBar");
const tocLinks = Array.from(document.querySelectorAll(".hexo-toc-wrap a.toc-link"));
const tocHeadings = tocLinks
  .map((a) => {
    const href = a.getAttribute("href") || "";
    const id = decodeURIComponent(href.replace(/^#/, ""));
    return id ? document.getElementById(id) : null;
  })
  .filter(Boolean);

let lastScrollY = window.scrollY;
function onScroll() {
  const currentY = window.scrollY;
  siteHeader?.classList.toggle("scrolled", currentY > 180);

  if (currentY <= 80) {
    siteHeader?.classList.remove("nav-hidden");
  } else if (currentY > lastScrollY + 4) {
    siteHeader?.classList.add("nav-hidden");
  } else if (currentY < lastScrollY - 4) {
    siteHeader?.classList.remove("nav-hidden");
  }
  lastScrollY = currentY;

  if (progressBar) {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? Math.min(100, Math.max(0, (currentY / docH) * 100)) : 0;
    progressBar.style.width = `${pct}%`;
  }

  if (tocHeadings.length > 0) {
    let activeId = tocHeadings[0].id;
    for (const h of tocHeadings) {
      if (h.getBoundingClientRect().top <= 140) activeId = h.id;
    }
    tocLinks.forEach((a) => {
      const id = decodeURIComponent((a.getAttribute("href") || "").replace(/^#/, ""));
      a.classList.toggle("active", id === activeId);
    });
  }
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// 3. View Switcher (目录书目 <-> 藏书阁画廊) — persisted across category clicks!
const journalPanel = document.getElementById("journalViewPanel");
const libraryPanel = document.getElementById("libraryViewPanel");
function switchView(mode, savePref = true) {
  const normalized = mode === "library" ? "library" : "list";
  const isLib = normalized === "library";
  journalPanel?.classList.toggle("hidden", isLib);
  libraryPanel?.classList.toggle("hidden", !isLib);
  document.querySelectorAll(".view-tab").forEach((tab) => {
    const active = tab.dataset.switchView === normalized;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  if (savePref) {
    try {
      localStorage.setItem("teahouse_view_mode", normalized);
    } catch {}
  }
}

document.querySelectorAll("[data-switch-view]").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.switchView, true));
});

try {
  const savedView = localStorage.getItem("teahouse_view_mode");
  if (savedView === "library" && journalPanel && libraryPanel) {
    switchView("library", false);
  }
} catch {}

// 4. Hide-Tech Toggle + Live Search Filter on Index/Category/Archive
const hideTechToggle = document.getElementById("hideTechToggle");
const hideTechLabel = document.getElementById("hideTechLabel");
const searchInput = document.getElementById("searchInput");

let hideTech = false;
try {
  hideTech = localStorage.getItem("teahouse_hide_tech") === "true";
} catch {}

function applyFeedFilters() {
  const q = (searchInput?.value || "").trim().toLowerCase();
  const items = document.querySelectorAll("[data-tech]");

  items.forEach((el) => {
    const isTech = el.getAttribute("data-tech") === "true";
    const text = el.getAttribute("data-search-text") || "";
    const hideByTech = hideTech && isTech;
    const hideBySearch = q && !text.includes(q);
    el.style.display = hideByTech || hideBySearch ? "none" : "";
  });

  hideTechToggle?.classList.toggle("active", hideTech);
  hideTechToggle?.setAttribute("aria-pressed", String(hideTech));
  if (hideTechLabel) {
    hideTechLabel.textContent = hideTech ? "已隐藏技术" : "隐藏技术文章";
  }
}

hideTechToggle?.addEventListener("click", () => {
  hideTech = !hideTech;
  try {
    localStorage.setItem("teahouse_hide_tech", String(hideTech));
  } catch {}
  applyFeedFilters();
});
searchInput?.addEventListener("input", applyFeedFilters);
applyFeedFilters();

// 5. Ambiance Toggle (Index/Announcements: 深林绿 <-> 山雾绿)
let isMist = false;
document.getElementById("ambianceToggle")?.addEventListener("click", () => {
  isMist = !isMist;
  const label = document.getElementById("ambianceLabel");
  if (isMist) {
    document.documentElement.setAttribute("data-ambiance", "mist");
    if (label) label.textContent = "山雾绿";
  } else {
    document.documentElement.removeAttribute("data-ambiance");
    if (label) label.textContent = "深林绿";
  }
});

// 6. Post Theme Palette Cycle (深林绿 -> 山雾绿 -> 科技深蓝)
const themePaletteToggle = document.getElementById("themePaletteToggle");
const themePaletteLabel = document.getElementById("themePaletteLabel");
const POST_THEMES = [
  { id: "forest", label: "深林绿", theme: null, ambiance: null },
  { id: "mist", label: "山雾绿", theme: null, ambiance: "mist" },
  { id: "tech", label: "科技深蓝", theme: "tech", ambiance: null }
];

function applyPostTheme(mode) {
  const html = document.documentElement;
  if (mode.theme) html.setAttribute("data-theme", mode.theme);
  else html.removeAttribute("data-theme");

  if (mode.ambiance) html.setAttribute("data-ambiance", mode.ambiance);
  else html.removeAttribute("data-ambiance");

  if (themePaletteLabel) themePaletteLabel.textContent = mode.label;
}

if (themePaletteToggle) {
  let themeIdx = document.documentElement.getAttribute("data-theme") === "tech" ? 2 : 0;
  themePaletteToggle.addEventListener("click", () => {
    themeIdx = (themeIdx + 1) % POST_THEMES.length;
    applyPostTheme(POST_THEMES[themeIdx]);
  });
}

// 7. Post Reading Page: Right-Foldable TOC, Font Size, Smooth rAF Stepless Width Slider
const postShell = document.querySelector(".post-shell");
const tocCollapseBtn = document.getElementById("tocCollapseBtn");
const tocExpandTab = document.getElementById("tocExpandTab");
function setTocFolded(folded) {
  postShell?.classList.toggle("toc-folded", folded);
  tocExpandTab?.classList.toggle("visible", folded);
  tocCollapseBtn?.setAttribute("aria-expanded", String(!folded));
}
tocCollapseBtn?.addEventListener("click", () => setTocFolded(true));
tocExpandTab?.addEventListener("click", () => setTocFolded(false));

const articleProse = document.getElementById("articleProse");
function applyProseSize(size, save = true) {
  const normalized = ["sm", "md", "lg"].includes(size) ? size : "md";
  articleProse?.setAttribute("data-size", normalized);
  document.querySelectorAll("[data-prose-size]").forEach((b) => {
    b.classList.toggle("active", b.dataset.proseSize === normalized);
  });
  if (save) {
    try {
      localStorage.setItem("teahouse_prose_size", normalized);
    } catch {}
  }
}

document.querySelectorAll("[data-prose-size]").forEach((btn) => {
  btn.addEventListener("click", () => applyProseSize(btn.dataset.proseSize, true));
});

try {
  const savedSize = localStorage.getItem("teahouse_prose_size");
  if (savedSize && articleProse) applyProseSize(savedSize, false);
} catch {}

const widthRange = document.getElementById("widthRange");
const widthValueBtn = document.getElementById("widthValueBtn");
let widthRafId = null;

function paintArticleWidth(px) {
  const clamped = Math.min(1000, Math.max(560, Number(px) || 720));
  postShell?.style.setProperty("--article-width", `${clamped}px`);
  if (widthRange && widthRange.value !== String(clamped)) widthRange.value = String(clamped);
  if (widthValueBtn) widthValueBtn.textContent = `${clamped}px`;
  return clamped;
}

function saveArticleWidth(px) {
  try {
    localStorage.setItem("teahouse_article_width", String(px));
  } catch {}
}

try {
  const saved = localStorage.getItem("teahouse_article_width");
  if (saved && postShell) paintArticleWidth(saved);
} catch {}

widthRange?.addEventListener("pointerdown", () => postShell?.classList.add("resizing"));
window.addEventListener("pointerup", () => postShell?.classList.remove("resizing"));
widthRange?.addEventListener("input", (e) => {
  const val = e.target.value;
  if (widthRafId) cancelAnimationFrame(widthRafId);
  widthRafId = requestAnimationFrame(() => {
    paintArticleWidth(val);
    widthRafId = null;
  });
});
widthRange?.addEventListener("change", (e) => {
  saveArticleWidth(paintArticleWidth(e.target.value));
});
widthValueBtn?.addEventListener("click", () => {
  saveArticleWidth(paintArticleWidth(720));
});

// 8. Hitokoto (一言) in Footer (with 3s timeout, falling back to Schopenhauer)
const hitokotoTextEl = document.getElementById("hitokoto-text");
const hitokotoFromEl = document.getElementById("hitokoto-from");
if (hitokotoTextEl && hitokotoFromEl && typeof AbortController !== "undefined") {
  const hController = new AbortController();
  setTimeout(() => hController.abort(), 3000);
  fetch("https://v1.hitokoto.cn", { signal: hController.signal })
    .then((res) => res.json())
    .then((data) => {
      if (data && data.hitokoto) {
        hitokotoTextEl.textContent = data.hitokoto;
        hitokotoFromEl.textContent = "—— " + (data.from || "一言");
      }
    })
    .catch(() => {
      // Keep default Schopenhauer quote
    });
}
