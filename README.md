# Real Deal — Official Website

The official hub for **Real Deal (Trevor Weller)**, *The Working Man's Emcee*. It brings his music, music videos, battles, merch and the **#JusticeForCharlie** campaign together in one place.

It's a plain static site (HTML, CSS and vanilla JavaScript) with no build step and no dependencies, so it can be hosted anywhere: GitHub Pages, Netlify, Cloudflare Pages or a normal web host.

## Pages

Every page lives in its own folder, so URLs are clean: `/music/`, `/videos/`, `/rap-battles/`, `/justice-for-charlie/`, `/shop/`, `/thanks/`. The old `.html` addresses (and `/battles.html`) still exist as tiny pages that forward to the new URLs, so existing links and bookmarks keep working.

| File | Page |
|---|---|
| `index.html` | Home: hero, career ticker, hub tiles and the latest album |
| `music/index.html` | All 8 albums with Bandcamp players to stream and buy (latest release featured), plus featured music videos |
| `videos/index.html` | All 40 official music videos, newest first, each playing in a lightbox |
| `rap-battles/index.html` | KOTD title run, the top 10 battles (newest first, filterable by league) and the career timeline |
| `justice-for-charlie/index.html` | Charlie's story, ways to help, events and the book (sky-blue theme) |
| `shop/index.html` | Shop grid: every product and album, with filters. Each card links to its product page. |
| `shop/<product>/index.html` | One page per product (17), for example `/shop/charlie-hoodie/`: photo gallery, description, color picker, every size with its price (sold-out sizes shown), and Buy now. Albums get a Digital/CD format choice and a Bandcamp player. Link to a color directly with `?color=pink`. |
| `thanks/index.html` | Order-confirmed page that Stripe redirects to after payment |

On phones, a bottom tab bar keeps every section one tap away.

## Run it locally

Serve the folder with any local web server. Opening the files directly won't work, because links go to folder URLs like `/music/`:

```bash
python3 -m http.server 8000   # then visit http://localhost:8000
```

## Hosting: GitHub Pages (free)

The site is served straight from the `main` branch. Any change pushed to `main` goes live within a minute or two.

- **Live address:** `https://louisliberty.github.io/Real-Deal-Web/`
- **Custom domain (realdealraps.com):**
  1. Open the repo's **Settings → Pages**, enter `realdealraps.com` under *Custom domain*, and save. GitHub adds a `CNAME` file for you.
  2. Where the domain is registered (Bandzoogle, GoDaddy, Namecheap, etc.), set these DNS records:
     - Four `A` records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`
     - A `CNAME` record for `www` pointing to `louisliberty.github.io`
  3. Once the domain checks out, tick **Enforce HTTPS**.
  4. Before you cancel Bandzoogle, export the mailing list and order history. If the domain is registered through Bandzoogle, transfer it first.

## Cart & checkout (Stripe + a free Cloudflare Worker)

Fans add items to a cart (saved in their browser), then pay once for the whole order on Stripe's secure checkout page (cards, Apple Pay, Google Pay). Digital albums don't go in the cart: their button goes straight to Bandcamp, which handles the download.

A static site can't talk to Stripe by itself, so a tiny **checkout service** runs on Cloudflare's free Workers plan: **`worker/checkout.js`**. It holds the product list and prices, so nobody can change a price in their browser. It asks Stripe for one checkout page covering the cart and sends the buyer there. After paying, buyers land on `/thanks/` and the cart empties.

**Cost:** $0 a month. The Workers free plan allows 100,000 requests a day, and each checkout click is one request. Stripe charges only its normal fee per sale. You don't need to create any products in Stripe.

### One-time setup (about 20 minutes)

1. **Stripe:** create an account at stripe.com and connect the bank account for payouts. Then go to **Developers → API keys** and copy the **Secret key** (`sk_live_…`). To do a test run first, use test mode's `sk_test_…` key.
2. **Cloudflare:** create a free account at dash.cloudflare.com, then open **Workers & Pages → Create → Create Worker** and name it `realdeal-checkout`. Click **Deploy**, then **Edit code**. Replace everything with the contents of `worker/checkout.js` and click **Deploy** again.
3. **Add the key:** in the Worker, go to **Settings → Variables and Secrets → Add** and choose type **Secret**. Name it `STRIPE_SECRET_KEY` and paste the key. The key never goes on the website.
4. **Optional settings** (same screen, type Text):
   - `SHIPPING_CENTS`: flat shipping per order in cents, for example `500` for $5.00. Leave it out for no shipping charge.
   - `SHIP_COUNTRIES`: countries you ship to, for example `US` or `US,CA`. The default is `US`.
   - `AUTOMATIC_TAX`: set to `true` once Stripe Tax is turned on, if you want sales tax added automatically.
5. **Connect the site:** copy the Worker's address (for example `https://realdeal-checkout.<account>.workers.dev`). Paste it into `checkoutUrl` at the top of **`js/main.js`**, then commit. Until then, the Checkout button shows "Online checkout is opening soon."

Orders show up in the Stripe dashboard and the Stripe mobile app, with each item's name, color and size plus the shipping address. Stripe emails the buyer a receipt. When the *Charlie* CD is in the cart, checkout adds an optional "Sign the Charlie CD to" box.

**When prices or stock change,** the shop pages and `worker/checkout.js` are regenerated together. Paste the new `worker/checkout.js` into the Worker again (step 2) so checkout matches the site.

**Sales tax:** check with an accountant what applies in Pennsylvania before you turn on `AUTOMATIC_TAX`.

## Other things to fill in

In the `CONFIG` block at the top of `js/main.js`:

- **`signupUrl`:** the form action from your email-list provider (MailerLite, Mailchimp, etc.).
- **`socials`:** Instagram, X, Facebook and TikTok URLs. Icons with no URL stay hidden.

Content to confirm or swap:

- **Albums:** digital albums are always bought on Bandcamp ($10). CDs are $20 through Stripe for *The Statute Vol. 2*, *The Statute Vol. 1*, *Charlie*, *The Mount Oliver Project* and *The Working Man's Emcee*. Albums without a CD show the CD option greyed out as "Not available." The *Charlie* CD can be signed on request; checkout asks for the name automatically.
- **New album:** on Bandcamp, open the album, click *Share / Embed*, and copy the number after `album=`. Then add a new album card at the top of the grid in `music/index.html` (copy an existing `<article class="bcard">` block and change the album number, title, date and link).
- **New videos:** copy an existing `<article class="vcard">` block at the top of the grid in `videos/index.html`, then change the YouTube ID (in both `data-yt` and the thumbnail URL), the title and the credit line.
- **Spotify and Apple Music links** on the home page go to search results. Replace them with direct album links.
- **Campaign video**: the Justice for Charlie page plays "The Waiting Room" for now. Replace the video ID (`data-yt="…"`) with the actual #JusticeForCharlie video.
- **Events**: the calendar shows an empty state. A comment in `justice-for-charlie/index.html` explains how to add events.
- **Story copy and legal review**: Trevor should approve the Justice for Charlie wording before launch.

## Structure

```
index.html               home page
music/ videos/ rap-battles/ justice-for-charlie/ shop/ thanks/   one folder per page (index.html inside)
*.html                   forwarders from the old URLs
css/styles.css          design system and layout (steel-mill theme)
js/main.js              menu, video lightbox, sharing, shop filters, product pages, cart, signup
worker/checkout.js       Cloudflare Worker: builds one Stripe checkout for the whole cart
assets/img/             photos, album covers, merch, favicon
assets/fonts/           self-hosted Bebas Neue, Oswald, Barlow Condensed, Special Elite (SIL OFL)
```

### SEO

- Every public page has a self-referencing `<link rel="canonical">` with its full **realdealraps.com** address (for example `https://realdealraps.com/rap-battles/`), plus a matching `og:url`. These already use the custom domain, so nothing needs to change when the domain is pointed here.
- `/thanks/` has `<meta name="robots" content="noindex, follow">`, so the order confirmation page stays out of search results.
- The old `.html` forwarders are also marked noindex, and their canonical points to the new URL.

### Design

- **Colors:** Coal `#111213`, Steel `#2A2E33`, Molten `#FF6A13`, Ember `#FFA53B`, and Charlie blue `#7FB6EA` (used only for the campaign).
- **Type:** Bebas Neue for headlines, Oswald for labels and nav, Barlow Condensed for body text.
- Respects `prefers-reduced-motion`. Pages are keyboard navigable and include a skip link.
