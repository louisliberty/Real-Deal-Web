# Real Deal — Official Website

The official hub for **Real Deal (Trevor Weller)**, *The Working Man's Emcee*. It brings his music, music videos, battles, merch and the **#JusticeForCharlie** campaign together in one place.

It's a plain static site (HTML, CSS and vanilla JavaScript) with no build step and no dependencies, so it can be hosted anywhere: GitHub Pages, Netlify, Cloudflare Pages or a normal web host.

## Pages

| File | Page |
|---|---|
| `index.html` | Home: hero, career ticker, hub tiles and the latest album |
| `music.html` | Full discography and music videos (they play in a lightbox) |
| `battles.html` | KOTD title run, the fight card (battle videos) and the career timeline |
| `justice-for-charlie.html` | Charlie's story, ways to help, events and the book (sky-blue theme) |
| `shop.html` | Merch, CDs and the book, with filters and a cart drawer |

On phones, a bottom tab bar keeps every section one tap away.

## Run it locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000   # then visit http://localhost:8000
```

## Publish with GitHub Pages

Go to the repo's **Settings → Pages**, choose *Deploy from a branch*, pick `main` and `/ (root)`, then save. The site goes live at `https://<user>.github.io/Real-Deal-Web/`. To use your own domain (for example realdealraps.com), add it under *Custom domain* on that same page.

## Things to fill in before launch

Everything you'd change day to day is in the `CONFIG` block at the top of **`js/main.js`**:

- **`checkoutUrl`**: the cart works, but checkout needs a store (Shopify, Big Cartel, Square, etc.). Until you add one, the Checkout button shows "coming soon".
- **`signupUrl`**: the form action from your email-list provider (MailerLite, Mailchimp, etc.).
- **`socials`**: Instagram, X, Facebook and TikTok URLs. Icons with no URL stay hidden.

Content to confirm or swap:

- **Prices** in `shop.html` are placeholders.
- **Cover art** is still missing for *The Statute Vol. 1*, *The Mountains & Molehills*, *Fight or Flight Mode* and *The Renaissance*. Put the images in `assets/img/` and swap the placeholder tiles in `music.html` for `<img>` tags.
- **Streaming links** currently go to Spotify, Apple Music and YouTube searches. Replace them with direct album links.
- **Campaign video**: the Justice for Charlie page plays "The Waiting Room" for now. Replace the video ID (`data-yt="…"`) with the actual #JusticeForCharlie video.
- **Events**: the calendar shows an empty state. A comment in `justice-for-charlie.html` explains how to add events.
- **Story copy and legal review**: Trevor should approve the Justice for Charlie wording before launch.

## Structure

```
index.html  music.html  battles.html  justice-for-charlie.html  shop.html
css/styles.css          design system and layout (steel-mill theme)
js/main.js              menu, video lightbox, sharing, shop filters, cart, signup
assets/img/             photos, album covers, merch, favicon
assets/fonts/           self-hosted Bebas Neue, Oswald, Barlow Condensed, Special Elite (SIL OFL)
```

### Design

- **Colors:** Coal `#111213`, Steel `#2A2E33`, Molten `#FF6A13`, Ember `#FFA53B`, and Charlie blue `#7FB6EA` (used only for the campaign).
- **Type:** Bebas Neue for headlines, Oswald for labels and nav, Barlow Condensed for body text.
- Respects `prefers-reduced-motion`. Pages are keyboard navigable and include a skip link.
