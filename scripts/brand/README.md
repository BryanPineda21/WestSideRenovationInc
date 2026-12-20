# Brand images

Sources for the generated images in `app/`:

- `og-image.html` → `app/opengraph-image.png` and `app/twitter-image.png` (1200×630, shown when a link is shared)
- `icon.html` → `app/icon.png` (512×512) and `app/apple-icon.png` (180×180)

To regenerate: copy the HTML file into `public/_tmp/`, run the site (`npm run build && npm start`), open
`http://localhost:3000/_tmp/<file>.html` in Chrome at the exact size above, take a screenshot, save it over the
PNG in `app/`, then delete `public/_tmp/`. The pages load `/brand/logo-mark.svg` from the running site.
