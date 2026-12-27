# go.bynoor.io (`NoorGO`)

The link in Noor's bio, and a short-link redirector. Static files on GitHub Pages, with no build step and no dependencies.

## What the page is for

Most visitors arrive on a phone from Instagram. The page has one main job: **get them to book a call**.

## The idea

نور is Noor, and Arabic for light. So the page is lit by one lamp:

- **The red dot is the light.** It starts as the dot of the ن. Move it and the letters throw their shadows away from it. Further down it follows along as the booking button, and at the end it fills the screen. Keep that red for the light and for booking.
- **Yellow is lit, dark green is unlit.** Each "I want to" row is dark until someone opens it.
- **The type and the robot come from the slides** on present.bynoor.io.

In order: the word and the booking button, "I want to" (build something, invite you to speak, learn to code, ace my interview), a vote from the newest talk, who Noor is, and booking again. The rows are in the visitor's words.

## Search

bynoor.io is the site that should rank. This page backs it up: it uses the same name, job and `@id` for Noor in its structured data, and links to the speaking pages in the words people search for. Keep the facts here the same as on bynoor.io, and `llms.txt` in step with the page.

## Everyday changes

- **New talk:** change the vote part in `index.html`, its questions in `app.js` (`habits`), `llms.txt`, and point `new`, `latest` and `talk` at it in `redirect.js`. `go.bynoor.io/new` can then stay in a bio or story for good.
- **New short link:** add it to `REDIRECTS` in `redirect.js`. It works at once, whether or not the page shows it.
- **After any change:** update the date in `sitemap.xml` and `dateModified` in `index.html`.

## Files

| File | What it does |
| --- | --- |
| `index.html`, `styles.css` | The page |
| `app.js` | The light and its shadows, the rows, the vote, the button that follows, click tracking, copying and sharing |
| `redirect.js` | Every short link |
| `404.html` | Sends short links on their way, or suggests the closest one |
| `robots.txt`, `sitemap.xml`, `llms.txt` | For search engines and AI assistants |
