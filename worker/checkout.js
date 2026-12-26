/**
 * Real Deal shop: checkout service (Cloudflare Worker)
 * ---------------------------------------------------
 * The website's cart sends { items: [{ key, qty }], returnBase } here.
 * This worker looks every item up in the CATALOG below (prices live here, never in the
 * browser), asks Stripe for one Checkout page covering the whole cart, and sends back its URL.
 *
 * Setup (one time, free): see the "Cart & checkout" section of the repo README.
 *   Secret (Settings → Variables and Secrets):  STRIPE_SECRET_KEY = sk_live_... (or sk_test_... to try it)
 *   Optional variables:
 *     SHIPPING_CENTS   flat shipping per order in cents, e.g. 500 for $5.00 (omit for no shipping charge)
 *     SHIP_COUNTRIES   countries you ship to, e.g. "US" or "US,CA" (default "US")
 *     ALLOWED_ORIGINS  sites allowed to use this checkout (default below)
 *     AUTOMATIC_TAX    "true" to have Stripe Tax add sales tax (Stripe Tax must be turned on)
 *
 * This file is generated from the shop data. When prices or stock change, the site update
 * also updates this file; paste the new version into the Worker.
 */

const CATALOG = {
 "book": {
  "name": "No Mercy: Justice for Charlie",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/book-no-mercy.webp"
 },
 "hoodie:army-green:S": {
  "name": "Charlie Hoodie — Army Green / S",
  "price": 5000,
  "image": "https://realdealraps.com/assets/img/shop/hoodie-army-green.webp"
 },
 "hoodie:army-green:M": {
  "name": "Charlie Hoodie — Army Green / M",
  "price": 5000,
  "image": "https://realdealraps.com/assets/img/shop/hoodie-army-green.webp"
 },
 "hoodie:army-green:L": {
  "name": "Charlie Hoodie — Army Green / L",
  "price": 5000,
  "image": "https://realdealraps.com/assets/img/shop/hoodie-army-green.webp"
 },
 "hoodie:army-green:XL": {
  "name": "Charlie Hoodie — Army Green / XL",
  "price": 5000,
  "image": "https://realdealraps.com/assets/img/shop/hoodie-army-green.webp"
 },
 "hoodie:army-green:3XL": {
  "name": "Charlie Hoodie — Army Green / 3XL",
  "price": 5500,
  "image": "https://realdealraps.com/assets/img/shop/hoodie-army-green.webp"
 },
 "hoodie:peach:S": {
  "name": "Charlie Hoodie — Peach / S",
  "price": 5000,
  "image": "https://realdealraps.com/assets/img/shop/hoodie-peach.webp"
 },
 "hoodie:peach:M": {
  "name": "Charlie Hoodie — Peach / M",
  "price": 5000,
  "image": "https://realdealraps.com/assets/img/shop/hoodie-peach.webp"
 },
 "hoodie:peach:L": {
  "name": "Charlie Hoodie — Peach / L",
  "price": 5000,
  "image": "https://realdealraps.com/assets/img/shop/hoodie-peach.webp"
 },
 "hoodie:peach:XL": {
  "name": "Charlie Hoodie — Peach / XL",
  "price": 5000,
  "image": "https://realdealraps.com/assets/img/shop/hoodie-peach.webp"
 },
 "hoodie:peach:3XL": {
  "name": "Charlie Hoodie — Peach / 3XL",
  "price": 5500,
  "image": "https://realdealraps.com/assets/img/shop/hoodie-peach.webp"
 },
 "hoodie:carolina-blue:S": {
  "name": "Charlie Hoodie — Carolina Blue / S",
  "price": 5000,
  "image": "https://realdealraps.com/assets/img/shop/hoodie-carolina-blue.webp"
 },
 "hoodie:carolina-blue:M": {
  "name": "Charlie Hoodie — Carolina Blue / M",
  "price": 5000,
  "image": "https://realdealraps.com/assets/img/shop/hoodie-carolina-blue.webp"
 },
 "hoodie:green:S": {
  "name": "Charlie Hoodie — Green / S",
  "price": 5000,
  "image": "https://realdealraps.com/assets/img/shop/hoodie-green.webp"
 },
 "hoodie:green:M": {
  "name": "Charlie Hoodie — Green / M",
  "price": 5000,
  "image": "https://realdealraps.com/assets/img/shop/hoodie-green.webp"
 },
 "hoodie:navy:S": {
  "name": "Charlie Hoodie — Navy / S",
  "price": 5000,
  "image": "https://realdealraps.com/assets/img/shop/hoodie-navy.webp"
 },
 "hoodie:navy:3XL": {
  "name": "Charlie Hoodie — Navy / 3XL",
  "price": 5500,
  "image": "https://realdealraps.com/assets/img/shop/hoodie-navy.webp"
 },
 "hoodie:black:S": {
  "name": "Charlie Hoodie — Black / S",
  "price": 5000,
  "image": "https://realdealraps.com/assets/img/shop/hoodie-black.webp"
 },
 "hoodie:royal-blue:S": {
  "name": "Charlie Hoodie — Royal Blue / S",
  "price": 5000,
  "image": "https://realdealraps.com/assets/img/shop/hoodie-royal-blue.webp"
 },
 "hoodie:yellow:XL": {
  "name": "Charlie Hoodie — Yellow / XL",
  "price": 5000,
  "image": "https://realdealraps.com/assets/img/shop/hoodie-yellow.webp"
 },
 "hoodie:white:S": {
  "name": "Charlie Hoodie — White / S",
  "price": 5000,
  "image": "https://realdealraps.com/assets/img/shop/hoodie-white.webp"
 },
 "hoodie:white:3XL": {
  "name": "Charlie Hoodie — White / 3XL",
  "price": 5500,
  "image": "https://realdealraps.com/assets/img/shop/hoodie-white.webp"
 },
 "tee:sky-blue:S": {
  "name": "Charlie T-Shirt — Sky Blue / S",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tee-sky-blue.webp"
 },
 "tee:sky-blue:M": {
  "name": "Charlie T-Shirt — Sky Blue / M",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tee-sky-blue.webp"
 },
 "tee:sky-blue:L": {
  "name": "Charlie T-Shirt — Sky Blue / L",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tee-sky-blue.webp"
 },
 "tee:sky-blue:XL": {
  "name": "Charlie T-Shirt — Sky Blue / XL",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tee-sky-blue.webp"
 },
 "tee:sky-blue:2XL": {
  "name": "Charlie T-Shirt — Sky Blue / 2XL",
  "price": 3300,
  "image": "https://realdealraps.com/assets/img/shop/tee-sky-blue.webp"
 },
 "tee:black:S": {
  "name": "Charlie T-Shirt — Black / S",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tee-black.webp"
 },
 "tee:black:M": {
  "name": "Charlie T-Shirt — Black / M",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tee-black.webp"
 },
 "tee:black:L": {
  "name": "Charlie T-Shirt — Black / L",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tee-black.webp"
 },
 "tee:black:XL": {
  "name": "Charlie T-Shirt — Black / XL",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tee-black.webp"
 },
 "tee:navy:S": {
  "name": "Charlie T-Shirt — Navy / S",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tee-navy.webp"
 },
 "tee:navy:M": {
  "name": "Charlie T-Shirt — Navy / M",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tee-navy.webp"
 },
 "tee:navy:L": {
  "name": "Charlie T-Shirt — Navy / L",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tee-navy.webp"
 },
 "tee:navy:XL": {
  "name": "Charlie T-Shirt — Navy / XL",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tee-navy.webp"
 },
 "tee:carolina-blue:S": {
  "name": "Charlie T-Shirt — Carolina Blue / S",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tee-carolina-blue.webp"
 },
 "tee:carolina-blue:L": {
  "name": "Charlie T-Shirt — Carolina Blue / L",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tee-carolina-blue.webp"
 },
 "tee:carolina-blue:XL": {
  "name": "Charlie T-Shirt — Carolina Blue / XL",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tee-carolina-blue.webp"
 },
 "tee:carolina-blue:4XL": {
  "name": "Charlie T-Shirt — Carolina Blue / 4XL",
  "price": 3700,
  "image": "https://realdealraps.com/assets/img/shop/tee-carolina-blue.webp"
 },
 "tee:irish-green:M": {
  "name": "Charlie T-Shirt — Irish Green / M",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tee-irish-green.webp"
 },
 "tee:irish-green:L": {
  "name": "Charlie T-Shirt — Irish Green / L",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tee-irish-green.webp"
 },
 "tee:irish-green:XL": {
  "name": "Charlie T-Shirt — Irish Green / XL",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tee-irish-green.webp"
 },
 "tee:irish-green:3XL": {
  "name": "Charlie T-Shirt — Irish Green / 3XL",
  "price": 3500,
  "image": "https://realdealraps.com/assets/img/shop/tee-irish-green.webp"
 },
 "tee:pink:L": {
  "name": "Charlie T-Shirt — Pink / L",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tee-pink.webp"
 },
 "tee:pink:XL": {
  "name": "Charlie T-Shirt — Pink / XL",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tee-pink.webp"
 },
 "tee:pink:2XL": {
  "name": "Charlie T-Shirt — Pink / 2XL",
  "price": 3300,
  "image": "https://realdealraps.com/assets/img/shop/tee-pink.webp"
 },
 "tee:pink:3XL": {
  "name": "Charlie T-Shirt — Pink / 3XL",
  "price": 3500,
  "image": "https://realdealraps.com/assets/img/shop/tee-pink.webp"
 },
 "tee:white:L": {
  "name": "Charlie T-Shirt — White / L",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tee-white.webp"
 },
 "crewneck:white:S": {
  "name": "Charlie Crewneck Sweatshirt — White / S",
  "price": 4000,
  "image": "https://realdealraps.com/assets/img/shop/crewneck-white.webp"
 },
 "crewneck:white:M": {
  "name": "Charlie Crewneck Sweatshirt — White / M",
  "price": 4000,
  "image": "https://realdealraps.com/assets/img/shop/crewneck-white.webp"
 },
 "crewneck:white:L": {
  "name": "Charlie Crewneck Sweatshirt — White / L",
  "price": 4000,
  "image": "https://realdealraps.com/assets/img/shop/crewneck-white.webp"
 },
 "crewneck:white:XL": {
  "name": "Charlie Crewneck Sweatshirt — White / XL",
  "price": 4000,
  "image": "https://realdealraps.com/assets/img/shop/crewneck-white.webp"
 },
 "tank:black:S": {
  "name": "Charlie Tank Top — Black / S",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tank-black.webp"
 },
 "tank:black:L": {
  "name": "Charlie Tank Top — Black / L",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tank-black.webp"
 },
 "tank:black:XL": {
  "name": "Charlie Tank Top — Black / XL",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tank-black.webp"
 },
 "tank:black:2XL": {
  "name": "Charlie Tank Top — Black / 2XL",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tank-black.webp"
 },
 "tank:navy:S": {
  "name": "Charlie Tank Top — Navy / S",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tank-navy.webp"
 },
 "tank:navy:M": {
  "name": "Charlie Tank Top — Navy / M",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tank-navy.webp"
 },
 "tank:navy:L": {
  "name": "Charlie Tank Top — Navy / L",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tank-navy.webp"
 },
 "tank:navy:XL": {
  "name": "Charlie Tank Top — Navy / XL",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tank-navy.webp"
 },
 "tank:navy:3XL": {
  "name": "Charlie Tank Top — Navy / 3XL",
  "price": 3500,
  "image": "https://realdealraps.com/assets/img/shop/tank-navy.webp"
 },
 "tank:white:S": {
  "name": "Charlie Tank Top — White / S",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tank-white.webp"
 },
 "tank:white:M": {
  "name": "Charlie Tank Top — White / M",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tank-white.webp"
 },
 "tank:white:L": {
  "name": "Charlie Tank Top — White / L",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tank-white.webp"
 },
 "tank:white:XL": {
  "name": "Charlie Tank Top — White / XL",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/tank-white.webp"
 },
 "tank:white:2XL": {
  "name": "Charlie Tank Top — White / 2XL",
  "price": 3200,
  "image": "https://realdealraps.com/assets/img/shop/tank-white.webp"
 },
 "tank:white:3XL": {
  "name": "Charlie Tank Top — White / 3XL",
  "price": 3500,
  "image": "https://realdealraps.com/assets/img/shop/tank-white.webp"
 },
 "beanie:carolina-blue": {
  "name": "Charlie Beanie — Carolina Blue",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/beanie-carolina-blue.webp"
 },
 "snapback:blue": {
  "name": "Charlie Snapback Hat — Blue",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/snapback-blue.webp"
 },
 "chef-tee:black:S": {
  "name": "Ya Boy RD Da Chef T-Shirt — Black / S",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/chef-tee-black.webp"
 },
 "chef-tee:black:M": {
  "name": "Ya Boy RD Da Chef T-Shirt — Black / M",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/chef-tee-black.webp"
 },
 "chef-tee:black:L": {
  "name": "Ya Boy RD Da Chef T-Shirt — Black / L",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/chef-tee-black.webp"
 },
 "chef-tee:black:XL": {
  "name": "Ya Boy RD Da Chef T-Shirt — Black / XL",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/chef-tee-black.webp"
 },
 "chef-tee:black:2XL": {
  "name": "Ya Boy RD Da Chef T-Shirt — Black / 2XL",
  "price": 3200,
  "image": "https://realdealraps.com/assets/img/shop/chef-tee-black.webp"
 },
 "chef-tee:black:3XL": {
  "name": "Ya Boy RD Da Chef T-Shirt — Black / 3XL",
  "price": 3500,
  "image": "https://realdealraps.com/assets/img/shop/chef-tee-black.webp"
 },
 "chef-tee:white:S": {
  "name": "Ya Boy RD Da Chef T-Shirt — White / S",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/chef-tee-white.webp"
 },
 "chef-tee:white:M": {
  "name": "Ya Boy RD Da Chef T-Shirt — White / M",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/chef-tee-white.webp"
 },
 "chef-tee:white:2XL": {
  "name": "Ya Boy RD Da Chef T-Shirt — White / 2XL",
  "price": 3300,
  "image": "https://realdealraps.com/assets/img/shop/chef-tee-white.webp"
 },
 "chef-tee:white:3XL": {
  "name": "Ya Boy RD Da Chef T-Shirt — White / 3XL",
  "price": 3500,
  "image": "https://realdealraps.com/assets/img/shop/chef-tee-white.webp"
 },
 "chef-tank:black:S": {
  "name": "Ya Boy RD Da Chef Tank Top — Black / S",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/chef-tank-black.webp"
 },
 "chef-tank:white:S": {
  "name": "Ya Boy RD Da Chef Tank Top — White / S",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/chef-tank-white.webp"
 },
 "chef-tank:white:M": {
  "name": "Ya Boy RD Da Chef Tank Top — White / M",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/chef-tank-white.webp"
 },
 "chef-tank:white:XL": {
  "name": "Ya Boy RD Da Chef Tank Top — White / XL",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/chef-tank-white.webp"
 },
 "chef-tank:white:2XL": {
  "name": "Ya Boy RD Da Chef Tank Top — White / 2XL",
  "price": 3300,
  "image": "https://realdealraps.com/assets/img/shop/chef-tank-white.webp"
 },
 "raise-it-tee:yellow:S": {
  "name": "Raise It T-Shirt — Yellow / S",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/raise-it-tee-yellow.webp"
 },
 "raise-it-tee:yellow:M": {
  "name": "Raise It T-Shirt — Yellow / M",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/raise-it-tee-yellow.webp"
 },
 "raise-it-tee:yellow:L": {
  "name": "Raise It T-Shirt — Yellow / L",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/raise-it-tee-yellow.webp"
 },
 "raise-it-tee:yellow:XL": {
  "name": "Raise It T-Shirt — Yellow / XL",
  "price": 3000,
  "image": "https://realdealraps.com/assets/img/shop/raise-it-tee-yellow.webp"
 },
 "raise-it-tee:yellow:2XL": {
  "name": "Raise It T-Shirt — Yellow / 2XL",
  "price": 3300,
  "image": "https://realdealraps.com/assets/img/shop/raise-it-tee-yellow.webp"
 },
 "raise-it-tee:yellow:3XL": {
  "name": "Raise It T-Shirt — Yellow / 3XL",
  "price": 3500,
  "image": "https://realdealraps.com/assets/img/shop/raise-it-tee-yellow.webp"
 },
 "the-statute-volume-2-upmc:cd": {
  "name": "The Statute Vol. 2: UPMC — CD",
  "price": 2000,
  "image": "https://realdealraps.com/assets/img/shop/cd-statute-vol2.webp"
 },
 "the-statute-volume-1:cd": {
  "name": "The Statute Vol. 1 — CD",
  "price": 2000,
  "image": "https://realdealraps.com/assets/img/shop/cd-statute-vol1.webp"
 },
 "charlie-album:cd": {
  "name": "Charlie — CD",
  "price": 2000,
  "image": "https://realdealraps.com/assets/img/shop/album-charlie.webp"
 },
 "the-mount-oliver-project:cd": {
  "name": "The Mount Oliver Project — CD",
  "price": 2000,
  "image": "https://realdealraps.com/assets/img/shop/cd-mount-oliver.webp"
 },
 "the-working-mans-emcee:cd": {
  "name": "The Working Man's Emcee — CD",
  "price": 2000,
  "image": "https://realdealraps.com/assets/img/shop/album-working-mans-emcee.webp"
 }
};

const DEFAULT_ORIGINS = "https://realdealraps.com,https://www.realdealraps.com,https://louisliberty.github.io";
const SIGNABLE = "charlie-album:cd"; // the Charlie CD can be signed on request

export default {
  async fetch(request, env) {
    const allowed = (env.ALLOWED_ORIGINS || DEFAULT_ORIGINS).split(",").map((s) => s.trim()).filter(Boolean);
    const origin = request.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : allowed[0],
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin",
    };
    const reply = (status, body) =>
      new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...cors } });

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return reply(405, { error: "Use POST" });
    if (!allowed.includes(origin)) return reply(403, { error: "Origin not allowed" });
    if (!env.STRIPE_SECRET_KEY) return reply(500, { error: "Checkout is not configured yet" });

    let data;
    try { data = await request.json(); } catch { return reply(400, { error: "Bad request" }); }
    const items = Array.isArray(data.items) ? data.items.slice(0, 50) : [];
    if (!items.length) return reply(400, { error: "Your cart is empty" });

    // Where to send the buyer afterwards: must be on an allowed site.
    let base = String(data.returnBase || "");
    if (!allowed.some((o) => base === o || base.startsWith(o + "/"))) base = allowed[0];
    base = base.replace(/\/+$/, "");

    const p = new URLSearchParams();
    p.set("mode", "payment");
    p.set("success_url", `${base}/thanks/?order={CHECKOUT_SESSION_ID}`);
    p.set("cancel_url", `${base}/shop/`);
    p.set("billing_address_collection", "auto");

    let i = 0, signable = false;
    for (const it of items) {
      const prod = CATALOG[it && it.key];
      const qty = Math.min(10, Math.max(1, parseInt(it && it.qty, 10) || 0));
      if (!prod || !qty) return reply(400, { error: `"${(it && it.key) || "item"}" is no longer available` });
      p.set(`line_items[${i}][quantity]`, String(qty));
      p.set(`line_items[${i}][price_data][currency]`, "usd");
      p.set(`line_items[${i}][price_data][unit_amount]`, String(prod.price));
      p.set(`line_items[${i}][price_data][product_data][name]`, prod.name);
      if (prod.image) p.set(`line_items[${i}][price_data][product_data][images][0]`, prod.image);
      p.set(`line_items[${i}][price_data][product_data][metadata][key]`, it.key);
      if (it.key === SIGNABLE) signable = true;
      i++;
    }

    (env.SHIP_COUNTRIES || "US").split(",").map((c) => c.trim().toUpperCase()).filter(Boolean)
      .forEach((c, n) => p.set(`shipping_address_collection[allowed_countries][${n}]`, c));

    const ship = parseInt(env.SHIPPING_CENTS || "", 10);
    if (ship > 0) {
      p.set("shipping_options[0][shipping_rate_data][type]", "fixed_amount");
      p.set("shipping_options[0][shipping_rate_data][display_name]", "Standard shipping");
      p.set("shipping_options[0][shipping_rate_data][fixed_amount][amount]", String(ship));
      p.set("shipping_options[0][shipping_rate_data][fixed_amount][currency]", "usd");
    }
    if (signable) {
      p.set("custom_fields[0][key]", "sign_to");
      p.set("custom_fields[0][type]", "text");
      p.set("custom_fields[0][optional]", "true");
      p.set("custom_fields[0][label][type]", "custom");
      p.set("custom_fields[0][label][custom]", "Sign the Charlie CD to (optional)");
    }
    if (env.AUTOMATIC_TAX === "true") p.set("automatic_tax[enabled]", "true");

    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, "Content-Type": "application/x-www-form-urlencoded" },
      body: p.toString(),
    });
    const session = await res.json();
    if (!res.ok) return reply(502, { error: (session.error && session.error.message) || "Stripe error" });
    return reply(200, { url: session.url });
  },
};
