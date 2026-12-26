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

  /* ---------- shop: colors, sizes, formats, Stripe / Bandcamp checkout ---------- */
  const LINKS = window.STRIPE_LINKS || {};
  const fmt = (n) => "$" + (Number.isInteger(n) ? n : n.toFixed(2));
  const sizeOrder = ["S", "M", "L", "XL", "2XL", "3XL", "4XL"];

  $$(".prod[data-product]").forEach((card) => {
    const p = JSON.parse(card.dataset.product);
    const multi = p.colors.length > 1 || p.colors[0].key;
    const img = $("[data-img]", card), sizesEl = $("[data-sizes]", card);
    const priceEl = $("[data-price]", card), varEl = $("[data-variant]", card);
    const nameEl = $("[data-colorname]", card), buy = $("[data-buy]", card);
    let color = p.colors[0], size = null;

    const key = () => [p.id, multi && color.key ? color.key : null, size].filter(Boolean).join(":");
    const update = () => {
      const price = color.sizes ? (size ? color.sizes[size] : null) : color.price;
      const priced = color.sizes ? Object.keys(color.sizes).length > 0 : color.price != null;
      priceEl.textContent = priced ? (price != null ? fmt(price) : "Pick a size") : "Coming soon";
      varEl.textContent = color.sizes ? (size ? "Size " + size : "") : (priced ? "One size" : "");
      buy.disabled = !priced;
      buy.textContent = priced ? "Buy now" : "Coming soon";
    };
    const renderSizes = () => {
      const list = color.sizes ? sizeOrder.filter((s) => s in color.sizes) : [];
      size = list.length === 1 ? list[0] : (list.includes(size) ? size : (list.includes("L") ? "L" : list[0] || null));
      sizesEl.innerHTML = list.map((s) => `<button type="button" aria-pressed="${s === size}">${s}</button>`).join("");
      sizesEl.hidden = !list.length;
    };
    const pickColor = (k) => {
      color = p.colors.find((c) => c.key === k) || p.colors[0];
      img.src = color.img;
      img.alt = `${p.name}${color.key ? " in " + color.label : ""}`;
      if (nameEl) nameEl.textContent = color.label + (p.colors.length > 1 ? ` · ${p.colors.length} colors` : "");
      $$(".sw", card).forEach((b) => b.setAttribute("aria-pressed", b.dataset.color === color.key));
      renderSizes(); update();
    };
    card.addEventListener("click", (e) => {
      const sw = e.target.closest(".sw");
      if (sw) return pickColor(sw.dataset.color);
      const sb = e.target.closest("[data-sizes] button");
      if (sb) { size = sb.textContent; $$("button", sizesEl).forEach((x) => x.setAttribute("aria-pressed", x === sb)); return update(); }
      if (e.target.closest("[data-buy]")) {
        const url = LINKS[key()];
        if (url) location.href = url; else toast("Online checkout is opening soon");
      }
    });
    pickColor(color.key);
  });

  $$(".prod[data-album]").forEach((card) => {
    const a = JSON.parse(card.dataset.album);
    const priceEl = $("[data-price]", card), varEl = $("[data-variant]", card), buy = $("[data-buy]", card);
    let f = a.formats[0];
    const update = () => {
      varEl.textContent = f.label;
      priceEl.textContent = f.price != null ? fmt(f.price) : "Coming soon";
      buy.textContent = f.key === "digital" ? "Buy on Bandcamp" : (f.price != null ? "Buy now" : "Coming soon");
      buy.disabled = f.key !== "digital" && f.price == null;
      $$("[data-format]", card).forEach((b) => b.setAttribute("aria-pressed", b.dataset.format === f.key));
    };
    card.addEventListener("click", (e) => {
      const fb = e.target.closest("[data-format]");
      if (fb) { f = a.formats.find((x) => x.key === fb.dataset.format); return update(); }
      if (e.target.closest("[data-buy]")) {
        if (f.key === "digital") return window.open(f.url, "_blank", "noopener");
        const url = LINKS[`${a.id}:cd`];
        if (url) location.href = url; else toast("Online checkout is opening soon");
      }
    });
    update();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (modal?.classList.contains("open")) closeVideo();
  });

})();
