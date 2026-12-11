# Sorty website

The website for [Sorty](https://github.com/eitanb4u/sorty), the free Windows app that tidies any folder in one click.

Plain HTML, CSS and JavaScript. No build step: every file here is served as it is.

## Files

- `index.html`: the home page (hero with the interactive demo, how it works, features, install help, FAQ)
- `privacy.html`, `404.html`: the other pages
- `assets/css/site.css`: all the styles (same colors and tokens as the app)
- `assets/js/blobs.js`: the blob mascots, the same shapes and colors as in the app
- `assets/js/main.js`: the demo, the screenshot tabs, the theme switch and the latest version from GitHub
- `assets/img/screens/`: app screenshots in light and dark (1x and 2x)
- `assets/fonts/`: Plus Jakarta Sans (SIL Open Font License, see `OFL.txt`)
- `_headers`: security and caching headers for Cloudflare

## Try it on your PC

Any small web server works, for example:

```powershell
npx serve .
```

Then open the address it prints.

## Hosting

Hosted on Cloudflare. Every push to `main` goes live on its own.

## License

MIT for the site's code. The font has its own license (`assets/fonts/OFL.txt`).
