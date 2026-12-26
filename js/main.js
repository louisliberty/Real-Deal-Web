/* Real Deal — site behaviour (no dependencies) */
(() => {
  "use strict";

  /* ---------- CONFIG: edit these when accounts/links are ready ---------- */
  const CONFIG = {
    // Address of the Cloudflare checkout service (see README "Cart & checkout"), e.g.
    // "https://realdeal-checkout.<your-account>.workers.dev". Empty = "checkout opening soon".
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

  /* ---------- keep scroll position on refresh / hard refresh ----------
     The position is saved continuously while you scroll (not only when the page closes),
     then put back instantly on reload and re-applied while images, fonts and embeds
     finish loading, until the page settles or you scroll yourself. */
  const SCROLL_KEY = "rd-scroll:" + location.pathname;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const saveScroll = () => { try { sessionStorage.setItem(SCROLL_KEY, String(Math.round(window.scrollY))); } catch (_) {} };
  const nav0 = performance.getEntriesByType?.("navigation")[0];
  const isReload = nav0 ? nav0.type === "reload" : performance.navigation?.type === 1;
  const savedY = isReload && !location.hash ? parseInt(sessionStorage.getItem(SCROLL_KEY) || "0", 10) : 0;
  let restoring = savedY > 0;
  if (restoring) {
    const stop = () => { restoring = false; };
    ["wheel", "touchstart", "keydown", "mousedown"].forEach((ev) => addEventListener(ev, stop, { once: true, passive: true }));
    const go = () => { if (restoring && Math.abs(window.scrollY - savedY) > 1) window.scrollTo({ top: savedY, left: 0, behavior: "instant" }); };
    document.documentElement.classList.add("restoring");
    go();
    requestAnimationFrame(() => { go(); document.documentElement.classList.remove("restoring"); });
    addEventListener("load", () => { go(); [150, 400, 900, 1600].forEach((t) => setTimeout(go, t)); setTimeout(stop, 2000); }, { once: true });
    if (window.ResizeObserver) { const ro = new ResizeObserver(go); ro.observe(document.body); setTimeout(() => ro.disconnect(), 4000); }
  }
  let saveTick = 0;
  addEventListener("scroll", () => {
    if (restoring) return;           // don't overwrite the saved spot while restoring
    if (saveTick) return;
    saveTick = requestAnimationFrame(() => { saveTick = 0; saveScroll(); });
  }, { passive: true });
  addEventListener("pagehide", () => { if (!restoring) saveScroll(); });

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
  // Clicking inside the YouTube player moves the keyboard into it, where the page can't hear Esc.
  // When that happens, hand the keyboard straight back so Esc still closes the window.
  addEventListener("blur", () => setTimeout(() => {
    if (modal?.classList.contains("open") && document.activeElement && document.activeElement.tagName === "IFRAME") {
      $("[data-modal-close]", modal).focus({ preventScroll: true });
    }
  }, 0));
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

  /* ---------- product pages: gallery, colors, sizes, formats, checkout ---------- */
  const fmt = (n) => "$" + (Number.isInteger(n) ? n : n.toFixed(2));

  /* ---------- cart (saved in this browser) ---------- */
  const CART_KEY = "rd-cart-v2";
  const loadCart = () => { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (_) { return []; } };
  const saveCart = (c) => { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (_) {} };
  let cart = loadCart();
  const drawer = $("#cart"), scrim = $(".scrim");
  const siteRoot = (() => { const l = $('link[rel="stylesheet"]'); return l ? l.href.replace(/css\/styles\.css.*$/, "") : location.origin + "/"; })();
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const renderCart = () => {
    const count = cart.reduce((n, i) => n + i.qty, 0);
    $$("[data-cart-count]").forEach((el) => (el.textContent = count));
    const lines = $("[data-cart-lines]");
    if (!lines) return;
    lines.innerHTML = cart.length
      ? cart.map((i, idx) => `<div class="line">
          <a href="${esc(i.url)}"><img src="${esc(i.img)}" alt=""></a>
          <div><h3><a href="${esc(i.url)}">${esc(i.name)}</a></h3><p>${esc(i.variant || "")}</p>
            <div class="qty" role="group" aria-label="Quantity"><button type="button" data-dec="${idx}" aria-label="Less">−</button><span>${i.qty}</span><button type="button" data-inc="${idx}" aria-label="More">+</button></div></div>
          <div class="line-r"><b>${fmt(i.price * i.qty)}</b><button type="button" class="rm" data-remove="${idx}">Remove</button></div>
        </div>`).join("")
      : `<p class="cart-empty">Your cart is empty.</p><a class="btn ghost sm" href="${siteRoot}shop/">Browse the shop</a>`;
    $("[data-cart-total]").textContent = fmt(cart.reduce((n, i) => n + i.price * i.qty, 0));
    const co = $("[data-checkout]"); if (co) co.disabled = !cart.length;
  };
  const openCart = () => { drawer.classList.add("open"); scrim.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; };
  const closeCart = () => { drawer.classList.remove("open"); scrim.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; };
  const addToCart = (item) => {
    const found = cart.find((i) => i.key === item.key);
    if (found) found.qty = Math.min(10, found.qty + 1); else cart.push({ ...item, qty: 1 });
    saveCart(cart); renderCart(); openCart();
  };
  $$("[data-cart-open]").forEach((b) => b.addEventListener("click", openCart));
  $$("[data-cart-close]").forEach((b) => b.addEventListener("click", closeCart));
  $("[data-cart-lines]")?.addEventListener("click", (e) => {
    const t = e.target.closest("button"); if (!t) return;
    const i = +(t.dataset.inc ?? t.dataset.dec ?? t.dataset.remove);
    if (t.dataset.inc != null) cart[i].qty = Math.min(10, cart[i].qty + 1);
    else if (t.dataset.dec != null) { cart[i].qty--; if (cart[i].qty < 1) cart.splice(i, 1); }
    else if (t.dataset.remove != null) cart.splice(i, 1);
    saveCart(cart); renderCart();
  });
  $("[data-checkout]")?.addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    if (!cart.length) return;
    if (!CONFIG.checkoutUrl) return toast("Online checkout is opening soon");
    btn.disabled = true; const label = btn.textContent; btn.textContent = "Opening secure checkout…";
    try {
      const r = await fetch(CONFIG.checkoutUrl, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cart.map((i) => ({ key: i.key, qty: i.qty })), returnBase: siteRoot }) });
      const d = await r.json();
      if (d.url) { location.href = d.url; return; }
      toast(d.error || "Checkout isn't available right now");
    } catch (_) { toast("Checkout isn't available right now"); }
    btn.disabled = false; btn.textContent = label;
  });
  if ($("[data-clear-cart]")) { cart = []; saveCart(cart); }
  renderCart();

  const gal = $("[data-gallery]");
  const galMain = $("[data-gallery-main]");
  const showImg = (src, alt) => { if (galMain) { galMain.src = src; if (alt) galMain.alt = alt; } };

  const pp = $("section[data-product]");
  if (pp) {
    const p = JSON.parse(pp.dataset.product);
    const sizesEl = $("[data-sizes]", pp), sizeWrap = $("[data-size-wrap]", pp);
    const priceEl = $("[data-price]", pp), buy = $("[data-buy]", pp), nameEl = $("[data-colorname]", pp);
    let color = p.colors[0], size = null;
    const inStock = () => (color.sizes || []).filter((x) => !x.out);
    const update = () => {
      const priced = color.sizes ? inStock().length > 0 : color.price != null;
      const sel = color.sizes && size ? color.sizes.find((x) => x.s === size) : null;
      if (!priced) { priceEl.textContent = color.sizes ? "Sold out" : "Coming soon"; }
      else priceEl.textContent = fmt(color.sizes ? (sel ? sel.price : inStock()[0].price) : color.price);
      buy.disabled = !priced || (color.sizes && !sel);
      buy.textContent = !priced ? (color.sizes ? "Sold out" : "Not available") : (color.sizes && !sel ? "Pick a size" : "Add to cart");
    };
    const renderSizes = () => {
      const list = color.sizes || [];
      const avail = list.filter((x) => !x.out).map((x) => x.s);
      if (!avail.includes(size)) size = avail.length === 1 ? avail[0] : (avail.includes("L") ? "L" : avail[0] || null);
      sizesEl.innerHTML = list.map((x) =>
        `<label class="pp-opt${x.out ? " off" : ""}"><input type="radio" name="size" value="${x.s}"${x.s === size ? " checked" : ""}${x.out ? " disabled" : ""}>` +
        `<span class="pp-opt-l"><b>${x.s}</b>${x.out ? "<small>Sold out</small>" : ""}</span><span class="pp-opt-p">${fmt(x.price)}</span></label>`).join("");
      sizeWrap.hidden = !list.length;
    };
    const pickColor = (k, push) => {
      color = p.colors.find((c) => c.key === k) || p.colors[0];
      showImg(color.img, `${p.name}${color.key ? " in " + color.label : ""}`);
      if (nameEl) nameEl.textContent = color.label;
      $$(".pp-color", pp).forEach((b) => b.setAttribute("aria-pressed", b.dataset.color === color.key));
      $$(".pp-th", pp).forEach((b) => b.setAttribute("aria-pressed", b.dataset.color === color.key));
      renderSizes(); update();
      if (push && color.key) history.replaceState(null, "", `?color=${color.key}`);
    };
    pp.addEventListener("click", (e) => {
      const c = e.target.closest("[data-color]");
      if (c) return pickColor(c.dataset.color, true);
      if (e.target.closest("[data-buy]")) {
        const sel = color.sizes ? color.sizes.find((x) => x.s === size) : null;
        addToCart({
          key: [p.id, p.multi && color.key ? color.key : null, color.sizes ? size : null].filter(Boolean).join(":"),
          name: p.name, variant: [color.key ? color.label : "", size ? "Size " + size : ""].filter(Boolean).join(" · "),
          price: sel ? sel.price : color.price, img: color.img.replace(/^(\.\.\/)+/, siteRoot),
          url: location.pathname + (color.key && p.colors.length > 1 ? `?color=${color.key}` : ""),
        });
      }
    });
    sizesEl.addEventListener("change", (e) => { size = e.target.value; update(); });
    pickColor(new URLSearchParams(location.search).get("color") || color.key, false);
  }

  const ap = $("section[data-album]");
  if (ap) {
    const a = JSON.parse(ap.dataset.album);
    const priceEl = $("[data-price]", ap), buy = $("[data-buy]", ap);
    let f = a.formats[0];
    const update = () => {
      priceEl.textContent = fmt(f.price);
      buy.textContent = f.key === "digital" ? "Buy on Bandcamp" : "Add CD to cart";
    };
    ap.addEventListener("change", (e) => {
      const next = e.target.name === "fmt" && a.formats.find((x) => x.key === e.target.value);
      if (next && next.available) { f = next; update(); }
    });
    buy.addEventListener("click", () => {
      if (f.key === "digital") return window.open(f.url, "_blank", "noopener");
      addToCart({ key: `${a.id}:cd`, name: a.name, variant: "CD", price: f.price,
        img: $("[data-gallery-main]").getAttribute("src").replace(/^(\.\.\/)+/, siteRoot), url: location.pathname });
    });
    update();
  }

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (modal?.classList.contains("open")) closeVideo();
    if (drawer?.classList.contains("open")) closeCart();
  });

})();

/* Bandcamp players: full tracklist on desktop; compact player on phones so the page scrolls freely */
(() => {
  const small = matchMedia("(max-width: 700px)").matches;
  document.querySelectorAll("iframe.bc[data-bc-full]").forEach(f => {
    if (small) { f.style.height = "120px"; f.src = f.dataset.bcCompact.replace("artwork=small", "artwork=none"); f.classList.add("bc-compact"); }
  });
})();
