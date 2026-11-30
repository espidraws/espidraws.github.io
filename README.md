# Espi Draws

Portfolio site built with [Astro](https://astro.build), published on GitHub Pages.

## Editing content

Go to [app.pagescms.org](https://app.pagescms.org), sign in with GitHub and open this repository.
Every save is a commit; the site updates about two minutes later.

| Section | What it edits | File |
|---|---|---|
| Pricing | Every price, promo, deal and pricing note | `src/content/pricing.json` |
| Thumbnail carousels | The thumbnails on the main page | `src/content/thumbnail-carousels.json` |
| Thumbnail gallery | Extra thumbnails for the full gallery | `src/content/thumbnail-gallery.json` |
| Character carousel | Characters with their sketch, flat and rendered versions | `src/content/character-carousel.json` |
| Character gallery | Any other character art, for the full gallery | `src/content/character-gallery.json` |
| Client reviews | The clients and their reviews | `src/content/reviews.json` |
| Terms of service | The terms at the bottom of the page | `src/content/terms.json` |
| Profile and links | Name, picture, links and section titles | `src/content/site.json` |

- **Carousel thumbnail:** paste the YouTube link. The client, views, likes and image come from YouTube.
- **Gallery thumbnail:** upload the image and choose its type.
- **Carousel character:** upload its three versions; the three columns change together.
- **Gallery character:** upload any image, in any size and order.
- Everything in a carousel also appears in its gallery.
- **Client review:** write the name, YouTube channel and review. The avatar and subscribers come from YouTube, and the
  review also shows on that client's thumbnails. Reviews are not imported from YT Jobs; add new ones here.

Images live in `public/uploads/`. Thumbnails should be 1280×720. The empty space around transparent characters is cropped.

## Working on the code

Requires Node.js 22.23 or newer.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # output in dist/
```
