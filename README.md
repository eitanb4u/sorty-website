# Sorty website

The website for [Sorty](https://github.com/eitanb4u/sorty), the free Windows app that tidies any folder in one click.

Plain HTML, CSS and JavaScript. No build step: every file in `public` is served as it is.

The site comes in English (`/`) and Hebrew (`/he/`, right to left). Visitors in Israel get Hebrew automatically, everyone else English, and the language switch in the nav remembers a visitor's own choice.

## Files

- `wrangler.jsonc`: Cloudflare settings (serve the `public` folder, use `404.html` for missing pages, run `src/worker.js` for `/` and `/privacy` only)
- `src/worker.js`: picks English or Hebrew: the `?lang=` switch first, then the `sorty-lang` cookie, then the visitor's country (Israel gets Hebrew)
- `public/index.html`: the home page (hero with the interactive demo, how it works, features, install help, FAQ)
- `public/privacy.html`, `public/404.html`: the other pages
- `public/he/`: the Hebrew pages (same layout, `dir="rtl"`). When you change text on an English page, change it here too
- `public/assets/css/site.css`: all the styles (same colors and tokens as the app)
- `public/assets/js/blobs.js`: the blob mascots, the same shapes and colors as in the app
- `public/assets/js/main.js`: the demo, the screenshot tabs, the theme switch and the latest version from GitHub
- `public/assets/img/screens/`: app screenshots in light and dark (1x and 2x)
- `public/assets/fonts/`: Plus Jakarta Sans for Latin text and Rubik for Hebrew (both SIL Open Font License, see `OFL.txt` and `Rubik-OFL.txt`)
- `public/_headers`: security and caching headers for Cloudflare

## Try it on your PC

Any small web server works, for example:

```powershell
npx serve public
```

Then open the address it prints. That shows both languages (`/` and `/he/`), but not the automatic choice by country, which only runs on Cloudflare. To try that too, run `npx wrangler dev`.

## Hosting

Hosted on Cloudflare Workers (static assets), connected to this GitHub repo. Every push to `main` goes live on its own.

## License

MIT for the site's code. The fonts have their own license (`public/assets/fonts/OFL.txt` and `Rubik-OFL.txt`).
