# Xpenflo website

The website for Xpenflo, a simple expense tracker for Android. Live at https://xpenflo.vercel.app/. React + Vite; the build is plain static files.

## Run and build

```sh
npm ci            # install the exact versions in package-lock.json
npm run dev       # local preview while editing
npm test          # checks how GitHub releases are read
npm run build     # writes the site to dist/
```

Deploy the `dist/` folder to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages…).
Links inside it are relative, so it works at a domain root or in a subfolder.

## Publishing a new version of the app

1. Build the release APK and name it `Xpenflo-<version>.apk`.
2. Create a release in the GitHub repo named in `src/releases.js` (`REPO`), tagged `v<version>`, with
   that APK attached. Write the notes as plain lines and end them with `SHA-256: <checksum>`
   (from `shasum -a 256 Xpenflo-<version>.apk`).
3. The site lists it and points its Download buttons at the newest APK. No rebuild needed.
   The built-in entry in `src/releases.js` only shows when GitHub can't be reached; update it with each release.

Screenshots in `src/screens/` use made-up demo data. The amounts on the coloured notes in `src/App.jsx` come from
them, so change both together. The look (colours, type, corners) is the app's own.

The font in `src/fonts/` is a smaller cut of Anek Latin with only the letters the site uses. Its licence (SIL Open Font
License 1.1) is beside it.

## Copyright

© 2026 Xpenflo. All rights reserved. This repo is public so people can download the app and check its
releases. No licence is given to copy or reuse the code, logo or screenshots.
