# go.bynoor.io (`NoorGO`)

Personal link directory homepage & static URL shortener for **Mohammad Noor Abu Khlaif** ([bynoor.io](https://bynoor.io)), built for GitHub Pages with zero build dependencies.

## Features

- **Instagram-Bio-First Directory (`index.html`)**: The pocket edition of `bynoor.io`: the same name with the portrait as its second "o", the same stone (`#f5f4f2`) and pine (`#163323`), and self-hosted `Fraunces`, `DM Sans` and `Readex Pro`. Gold (`#ffd98a`) is only for booking a call. On wide screens the card stays put while the links scroll.
- **Focused Category Filtering**: Instant segmented filter (`All`, `Work`, `Builds`, `Learn`) with sliding indicator and keyboard arrow navigation.
- **Share & QR Sheet**: One-tap native share / copy URL and an inline SVG QR code for `https://go.bynoor.io`.
- **Static Short-Link Redirector (`404.html` + `redirect.js`)**: Instant client-side redirects for short slugs (e.g. `go.bynoor.io/book`, `go.bynoor.io/kit`, `go.bynoor.io/aura`, `go.bynoor.io/resume`) with a branded 404 fallback that suggests the closest link for unknown paths.
- **Search**: `robots.txt`, `sitemap.xml` and `llms.txt`. Update the date in `sitemap.xml` and `dateModified` in `index.html` after a change.

## Adding or Updating Links

- **New talk**: change the "Latest talk" card in `index.html` and `llms.txt`, and point `new`, `latest` and `talk` at it in `redirect.js`. `go.bynoor.io/new` can then stay in a bio or story for good.
- **Homepage directory cards**: Update `index.html`.
- **Short-link redirects & quick-copy drawer**: Edit `REDIRECTS` and `FEATURED_SLUGS` in `redirect.js`.
