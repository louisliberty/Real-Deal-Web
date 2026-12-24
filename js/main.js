/* Real Deal — site behaviour (no dependencies) */
(() => {
  "use strict";

  /* ---------- CONFIG: edit these when accounts/links are ready ---------- */
  const CONFIG = {
    // Newsletter endpoint (e.g. a MailerLite / Mailchimp form action). Leave empty for a local thank-you.
    signupUrl: "",
    socials: { instagram: "", x: "", facebook: "", tiktok: "" },
    shareText: "Charlie's story. 2 years is not enough. #JusticeForCharlie",
  };

  /* ---------- STRIPE PAYMENT LINKS ----------
     Paste each product's Stripe Payment Link (https://buy.stripe.com/...) here.
     Apparel uses one link per size: "id:SIZE". Anything left empty shows
     "checkout opening soon" instead of sending fans to a dead link. */
  const STRIPE_LINKS = {
    "book": "",
    "tee:S": "", "tee:M": "", "tee:L": "", "tee:XL": "", "tee:2XL": "",
    "beanie:OSFA": "",
    "hoodie:S": "", "hoodie:M": "", "hoodie:L": "", "hoodie:XL": "", "hoodie:2XL": "",
    "cd-statute-vol2": "",
    "cd-charlie": "",
    "cd-mount-oliver": "",
    "cd-wme": "",
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const toastEl = $(".toast");
  let toastTimer;
  const toast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  };

  /* ---------- keep scroll position on refresh / hard refresh ----------
     The browser's own restore can animate from the top or land early before
     images load, so remember the position per page and put it back instantly. */
  const SCROLL_KEY = "rd-scroll:" + location.pathname;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const saveScroll = () => { try { sessionStorage.setItem(SCROLL_KEY, String(window.scrollY)); } catch (_) {} };
  addEventListener("pagehide", saveScroll);
  addEventListener("beforeunload", saveScroll);
  const nav0 = performance.getEntriesByType?.("navigation")[0];
  const isReload = nav0 ? nav0.type === "reload" : performance.navigation?.type === 1;
  if (isReload && !location.hash) {
    const y = parseInt(sessionStorage.getItem(SCROLL_KEY) || "0", 10);
    if (y > 0) {
      const go = () => window.scrollTo({ top: y, left: 0, behavior: "instant" });
      // Show the revealed state above the fold immediately so nothing animates in on refresh.
      document.documentElement.classList.add("restoring");
      go();
      addEventListener("load", go, { once: true });
      requestAnimationFrame(() => document.documentElement.classList.remove("restoring"));
    }
  }

  /* smooth scrolling for in-page links only */
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute("href").length < 2) return;
    const el = document.querySelector(a.getAttribute("href"));
    if (!el) return;
    e.preventDefault();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    history.pushState(null, "", a.getAttribute("href"));
  });

  /* year */
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* socials: hide until a URL is configured */
  $$("[data-social]").forEach((a) => {
    const url = CONFIG.socials[a.dataset.social];
    if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
    else a.remove();
  });

  /* mobile menu */
  const menuBtn = $(".menu-btn"), nav = $("#main-nav");
  menuBtn?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
  });

  /* reveal on scroll */
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" })
    : null;
  $$(".reveal").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));

  /* ---------- YouTube: thumbnails + lightbox ---------- */
  const thumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  $$(".yt[data-yt]:not(.card)").forEach((b) => {
    b.style.backgroundImage = `url(${thumb(b.dataset.yt)})`;
  });
  $$("[data-yt-thumb]").forEach((s) => (s.style.backgroundImage = `url(${thumb(s.dataset.ytThumb)})`));

  const modal = $("#video-modal"), frame = $("[data-modal-frame]");
  let lastFocus;
  const openVideo = (id) => {
    lastFocus = document.activeElement;
    frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="YouTube video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
    $("[data-modal-close]", modal).focus();
  };
  const closeVideo = () => {
    modal.classList.remove("open");
    frame.innerHTML = "";
    document.body.style.overflow = "";
    lastFocus?.focus();
  };
  $$("[data-yt]").forEach((b) => b.addEventListener("click", () => openVideo(b.dataset.yt)));
  $("[data-modal-close]")?.addEventListener("click", closeVideo);
  modal?.addEventListener("click", (e) => { if (e.target === modal) closeVideo(); });

  /* ---------- sharing ---------- */
  const pageUrl = location.href.split("#")[0];
  $$("[data-share-x]").forEach((a) => (a.href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(CONFIG.shareText)}&url=${encodeURIComponent(pageUrl)}`));
  $$("[data-share]").forEach((b) => b.addEventListener("click", async () => {
    const data = { title: "#JusticeForCharlie", text: CONFIG.shareText, url: pageUrl };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(`${CONFIG.shareText} ${pageUrl}`); toast("Link copied. Paste it anywhere."); }
    } catch (_) { /* user cancelled */ }
  }));

  /* ---------- newsletter ---------- */
  $$("[data-signup]").forEach((f) => f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = f.parentElement.querySelector(".form-msg");
    if (CONFIG.signupUrl) {
      try { await fetch(CONFIG.signupUrl, { method: "POST", body: new FormData(f), mode: "no-cors" }); } catch (_) {}
    }
    if (msg) msg.textContent = "You're on the list. Welcome to the crew.";
    f.reset();
  }));

  /* ---------- shop filters ---------- */
  const applyFilter = (key) => {
    $$("[data-filter]").forEach((c) => c.classList.toggle("on", c.dataset.filter === key));
    $$(".prod").forEach((p) => (p.hidden = key !== "all" && !p.dataset.cats.split(" ").includes(key)));
  };
  $$("[data-filter]").forEach((c) => c.addEventListener("click", () => applyFilter(c.dataset.filter)));
  const qf = new URLSearchParams(location.search).get("filter");
  if (qf && $(`[data-filter="${qf}"]`)) applyFilter(qf);

  /* battle filters */
  $$("[data-bfilter]").forEach((c) => c.addEventListener("click", () => {
    const key = c.dataset.bfilter;
    $$("[data-bfilter]").forEach((x) => x.classList.toggle("on", x === c));
    $$(".bout[data-cats]").forEach((b) => (b.hidden = key !== "all" && !b.dataset.cats.split(" ").includes(key)));
  }));

  /* size pickers */
  $$(".sizes").forEach((g) => g.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    $$("button", g).forEach((x) => x.setAttribute("aria-pressed", x === b));
  }));

  /* ---------- Stripe "Buy now" ---------- */
  $$("[data-buy]").forEach((b) => b.addEventListener("click", () => {
    const p = b.closest(".prod");
    const size = $(".sizes [aria-pressed='true']", p)?.textContent.trim();
    const url = STRIPE_LINKS[size ? `${p.dataset.id}:${size}` : p.dataset.id];
    if (url) location.href = url;
    else toast("Online checkout is opening soon");
  }));

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (modal?.classList.contains("open")) closeVideo();
  });

})();
