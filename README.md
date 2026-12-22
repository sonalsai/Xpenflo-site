# TrackFlow website

The website for TrackFlow, a simple expense tracker for Android: https://sonal-aot.github.io/trackflow-site/

Plain HTML, CSS and JavaScript, served by GitHub Pages from `main`. No build step.

## Publishing a new version of the app

1. Build the release APK and name it `TrackFlow-<version>.apk`.
2. Create a GitHub release tagged `v<version>` with that APK attached. Write the notes as plain lines.
   Add a last line `SHA-256: <checksum>` (from `shasum -a 256 TrackFlow-<version>.apk`).
3. The page lists the release and points its Download button at the newest APK. The 1.0.0 entry in
   `index.html` is only shown when GitHub can't be reached; update it now and then.

Screenshots in `img/` use made-up demo data.
