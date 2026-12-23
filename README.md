# PV-Master

PV Master by EC Master Electrical Services, packaged as an installable web app (PWA).
It runs in the browser, stays installed on the phone's home screen, and works offline after the first visit.

## Files

| File | Purpose |
|---|---|
| `index.html` | The whole app (your PV Master file plus the PWA hooks) |
| `manifest.webmanifest` | App name, colours and icons used when installing |
| `sw.js` | Service worker: offline cache and update handling |
| `icons/` | Home-screen icons (standard, maskable, Apple, favicon) |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |

## Publish on GitHub Pages (free HTTPS hosting, required for installing)

1. Create a new repository named `PV-Master` on GitHub.
2. Upload **the contents of this folder** to the repository root, so `index.html` sits at the top level (not inside another folder). Keep the `icons` folder and the hidden `.nojekyll` file.
3. Go to **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, select branch `main` and folder `/ (root)`, then **Save**.
4. After a minute, the app is live at `https://<your-github-username>.github.io/PV-Master/`.

All paths in the project are relative, so it works under the `/PV-Master/` address with no changes.

## Install on a phone

- **Android (Chrome):** open the link and tap **Install** on the banner, or Chrome menu **⋮ → Install app**.
- **iPhone / iPad (Safari only):** open the link, tap **Share → Add to Home Screen → Add**.

## Updating the app

1. Replace `index.html` in the repository with the new version.
2. In `sw.js`, change `const VERSION = 'v1';` to `'v2'` (then `'v3'`, and so on).
3. Commit. Installed phones show a **"A new version is ready — Reload"** bar the next time they are opened online.

If you skip step 2, phones may keep showing the old version for a while.

## Good to know

- **First visit needs internet.** The map library loads from a CDN and is cached after that. Everything else is stored on the phone.
- **Needs internet even after install:** the map background, address search and "detect my location". The calculations, roof layout and report work offline. Map areas you have viewed stay cached.
- **Saved projects live on the device.** They are stored per browser and per address. On iPhone the installed app and Safari do not share saved data, so create projects inside the installed app.
- **Test locally:** run `python3 -m http.server` in this folder and open `http://localhost:8000`. Service workers do not run from a double-clicked `file://` page.
- **Change the icon:** replace the PNGs in `icons/` with the same file names and sizes (192, 512, maskable 192/512, 180 Apple icon, 32 favicon).
