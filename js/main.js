/* Real Deal — site behaviour (no dependencies) */
(() => {
  "use strict";

  /* ---------- CONFIG: edit these when accounts/links are ready ---------- */
  const CONFIG = {
    // Where the Checkout button sends people (Shopify, Big Cartel, Square, etc.).
    // Leave empty to show a "checkout coming soon" message.
    checkoutUrl: "",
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
  $$(".yt[data-yt]").forEach((b) => {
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

  /* size pickers */
  $$(".sizes").forEach((g) => g.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    $$("button", g).forEach((x) => x.setAttribute("aria-pressed", x === b));
  }));

  /* ---------- cart (localStorage) ---------- */
  const KEY = "rd-cart";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (_) { return []; } };
  const save = (c) => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (_) {} };
  let cart = load();
  const money = (n) => `$${n.toFixed(2)}`;
  const drawer = $("#cart"), scrim = $(".scrim");

  const render = () => {
    const count = cart.reduce((n, i) => n + i.qty, 0);
    $$("[data-cart-count]").forEach((el) => (el.textContent = count));
    const lines = $("[data-cart-lines]");
    if (!lines) return;
    lines.innerHTML = cart.length
      ? cart.map((i, idx) => `<div class="line"><img src="${i.img}" alt=""><div><h3>${i.name}</h3><p>${i.size ? i.size + " · " : ""}Qty ${i.qty} · ${money(i.price * i.qty)}</p></div><button type="button" data-remove="${idx}">Remove</button></div>`).join("")
      : `<p style="color:var(--muted);padding:24px 0">Your cart is empty.</p>`;
    $("[data-cart-total]").textContent = money(cart.reduce((n, i) => n + i.price * i.qty, 0));
  };
  const openCart = () => { drawer.classList.add("open"); scrim.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); };
  const closeCart = () => { drawer.classList.remove("open"); scrim.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); };

  $$("[data-cart-open]").forEach((b) => b.addEventListener("click", openCart));
  $$("[data-cart-close]").forEach((b) => b.addEventListener("click", closeCart));
  $("[data-cart-lines]")?.addEventListener("click", (e) => {
    const r = e.target.closest("[data-remove]"); if (!r) return;
    cart.splice(+r.dataset.remove, 1); save(cart); render();
  });
  $$("[data-add]").forEach((b) => b.addEventListener("click", () => {
    const p = b.closest(".prod");
    const size = $(".sizes [aria-pressed='true']", p)?.textContent || "";
    const item = { id: p.dataset.id, name: p.dataset.name, price: +p.dataset.price, img: p.dataset.img, size, qty: 1 };
    const found = cart.find((i) => i.id === item.id && i.size === item.size);
    found ? found.qty++ : cart.push(item);
    save(cart); render(); openCart();
  }));
  $("[data-checkout]")?.addEventListener("click", () => {
    if (CONFIG.checkoutUrl) location.href = CONFIG.checkoutUrl;
    else toast("Online checkout is coming soon");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (modal?.classList.contains("open")) closeVideo();
    if (drawer?.classList.contains("open")) closeCart();
  });

  render();
})();
