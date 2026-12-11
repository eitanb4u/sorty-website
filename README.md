# Sorty website

The website for [Sorty](https://github.com/eitanb4u/sorty), the free Windows app that tidies any folder in one click.

Plain HTML, CSS and JavaScript. No build step: every file in `public` is served as it is.

## Files

- `wrangler.jsonc`: Cloudflare settings (serve the `public` folder, use `404.html` for missing pages)
- `public/index.html`: the home page (hero with the interactive demo, how it works, features, install help, FAQ)
- `public/privacy.html`, `public/404.html`: the other pages
- `public/assets/css/site.css`: all the styles (same colors and tokens as the app)
- `public/assets/js/blobs.js`: the blob mascots, the same shapes and colors as in the app
- `public/assets/js/main.js`: the demo, the screenshot tabs, the theme switch and the latest version from GitHub
- `public/assets/img/screens/`: app screenshots in light and dark (1x and 2x)
- `public/assets/fonts/`: Plus Jakarta Sans (SIL Open Font License, see `OFL.txt`)
- `public/_headers`: security and caching headers for Cloudflare

## Try it on your PC

Any small web server works, for example:

```powershell
npx serve public
```

Then open the address it prints.

## Hosting

Hosted on Cloudflare Workers (static assets), connected to this GitHub repo. Every push to `main` goes live on its own.

## License

MIT for the site's code. The font has its own license (`public/assets/fonts/OFL.txt`).
