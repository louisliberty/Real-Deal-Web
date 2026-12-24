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
| `shop/index.html` | Merch, CDs and the book, with filters and Stripe "Buy now" checkout |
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
  4. Update the site address used in canonical tags and social previews. It's in two places: `SITE_URL` in the build script, or a find-and-replace across the HTML files from `https://louisliberty.github.io/Real-Deal-Web` to `https://realdealraps.com`.
  5. Before you cancel Bandzoogle, export the mailing list and order history. If the domain is registered through Bandzoogle, transfer it first.

## Store checkout: Stripe Payment Links

There's no monthly fee. Stripe takes its standard card processing fee on each sale. Fans can pay with a card, Apple Pay or Google Pay on Stripe's secure checkout page.

**One-time setup in Stripe**

1. Create a free account at stripe.com and add your bank account for payouts.
2. Go to **Product catalog → Add product** and create each product with its price. For apparel, create one product per size (for example *Charlie T-Shirt, L*) so the order shows which size to ship.
3. For each product, go to **Payment Links → New** and set:
   - **Collect customers' addresses:** billing and shipping. Choose the countries you ship to.
   - **Shipping rates:** add a flat rate (for example *Standard shipping $5*).
   - **After payment:** "Don't show confirmation page" → redirect to `https://<your-site>/thanks/`
   - *Optional:* allow customers to adjust quantity.
4. Copy each link (`https://buy.stripe.com/...`).

**Connect the links to the site**

Open **`js/main.js`** and paste each link into `STRIPE_LINKS`:

```js
const STRIPE_LINKS = {
  "book": "https://buy.stripe.com/xxxx",
  "tee:S": "https://buy.stripe.com/xxxx", "tee:M": "...", // one per size
  ...
};
```

Any product without a link shows "Online checkout is opening soon," so a fan never lands on a broken page. New orders show up in the Stripe dashboard and the Stripe mobile app, and Stripe emails the customer a receipt.

**Sales tax:** Stripe Tax can calculate and collect it automatically (a paid add-on). Check with an accountant what applies in Pennsylvania before you enable it.

**Adding a product later:** copy a product block in `shop/index.html`, change `data-id`, the name, the price and the image, then add its link to `STRIPE_LINKS`.

## Other things to fill in

In the `CONFIG` block at the top of `js/main.js`:

- **`signupUrl`:** the form action from your email-list provider (MailerLite, Mailchimp, etc.).
- **`socials`:** Instagram, X, Facebook and TikTok URLs. Icons with no URL stay hidden.

Content to confirm or swap:

- **Prices** in `shop/index.html` are placeholders. Make them match the prices in Stripe.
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
js/main.js              menu, video lightbox, sharing, shop filters, Stripe checkout links, signup
assets/img/             photos, album covers, merch, favicon
assets/fonts/           self-hosted Bebas Neue, Oswald, Barlow Condensed, Special Elite (SIL OFL)
```

### SEO

- Every public page has a self-referencing `<link rel="canonical">` pointing to its full address, plus a matching `og:url`.
- `/thanks/` has `<meta name="robots" content="noindex, follow">`, so the order confirmation page stays out of search results.
- The old `.html` forwarders are also marked noindex, and their canonical points to the new URL.

### Design

- **Colors:** Coal `#111213`, Steel `#2A2E33`, Molten `#FF6A13`, Ember `#FFA53B`, and Charlie blue `#7FB6EA` (used only for the campaign).
- **Type:** Bebas Neue for headlines, Oswald for labels and nav, Barlow Condensed for body text.
- Respects `prefers-reduced-motion`. Pages are keyboard navigable and include a skip link.
