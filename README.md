# Rubipu — Official Website

Multilingual official homepage for **Rubipu** (easy piano sheet music, kids rainbow-piano books, jazz chord cheat sheets and posters by Jinsu Kim · Rubipu).

Live site (GitHub Pages, free forever): **https://kjsev1022-max.github.io/rubipu/**

## Languages

`EN | 한국어 | Español | 日本語 | 中文`

- Every headline, intro, section title, level/age/genre description, button and footer switches instantly.
- The chosen language is saved in `localStorage` (`rubipu_lang`).
- You can also link directly to a language with `?lang=ko` (or `en`, `es`, `ja`, `zh`), e.g. `https://kjsev1022-max.github.io/rubipu/?lang=ko`.
- If no choice is saved yet, the browser language is used.

## Files

| Path | Purpose |
|---|---|
| `index.html` | Page structure (semantic HTML, translated through `data-i18n` attributes) |
| `styles.css` | Cream `#FFF6E9` · deep teal `#1A464E` · orange `#F79A55` design system |
| `i18n.js` | All UI copy in the 5 languages |
| `app.js` | Language switcher, catalogue rendering, filters |
| `products.json` | **The single source of truth for the product catalogue** |
| `assets/brand/` | Official Rubipu avatar, banner, sticker, favicon |
| `assets/products/` | 720×720 product thumbnails |
| `assets/fonts/` | Fredoka & Nunito variable fonts (SIL OFL, licences included) |

## Updating the catalogue

Edit **`products.json`** only. Each product is one object:

```json
{
  "id": "unique-slug",
  "gumroadId": "gumroad permalink id",
  "filters": ["piano"],
  "free": false,
  "price": 4.99,
  "priceLabel": "$4.99",
  "pages": 20,
  "level": "Lv.17–25",
  "title": "Product title shown on the card",
  "image": "assets/products/file.jpg",
  "url": "https://rubipu.gumroad.com/l/your-product-slug",
  "age":   { "en": "Ages 8–100", "ko": "8–100세", "es": "8–100 años", "ja": "8–100歳", "zh": "8–100岁" },
  "genre": { "en": "Easy Piano · Classics", "ko": "이지 피아노 · 클래식", "es": "Piano fácil · Clásicos", "ja": "やさしいピアノ・クラシック", "zh": "简单钢琴 · 经典" },
  "desc":  { "en": "…", "ko": "…", "es": "…", "ja": "…", "zh": "…" },
  "alt":   { "en": "…", "ko": "…", "es": "…", "ja": "…", "zh": "…" }
}
```

- `filters` may contain any of: `free`, `kids`, `piano`, `jazz`, `posters`, `guitar`.
  A product without a matching filter (for example the Korean Hangul workbook) still appears under **All**.
- `free: true` (or `price: 0`) shows the **FREE** ribbon, `$0` price and the "Free download" button.
- `fit: "contain"` is optional — use it for 16:9 cover images so they are letterboxed on the cream card background instead of cropped.
- `level` can be a plain string (same in all languages) or an object with the 5 language keys.
- New thumbnail: add a 720×720 JPG/PNG to `assets/products/` and point `image` to it.

After editing, commit and push to `main` — GitHub Pages redeploys automatically in about a minute.

## Local preview

```bash
python3 -m http.server 8000
# open http://localhost:8000/
```

## Deploy

Hosted with GitHub Pages from this repository (`main` branch, root folder). No build step, no server, no cost.
