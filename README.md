# Morada Cambuí | Painel

Admin panel for Morada Cambuí, a store of pots, planters and garden pieces. The owner registers products, controls stock, records sales, manages partners and sees reports.

It runs as a Windows desktop app (Electron) and also as a web page on Vercel, from the same code.

## Download

Latest Windows installer: https://github.com/feernandoignacio/morada-cambui/releases/latest/download/Morada-Cambui.exe

The installed app checks GitHub Releases for new versions, downloads them in the background and shows a "Reiniciar e atualizar" bar when one is ready.

## Status

- [x] Stage 1: panel structure, overview and products (create, edit, photo, price, cost, minimum stock)
- [x] Stage 2: stock (incoming goods, adjustments by counting, movement history with undo)
- [x] Stage 3: sales (cart, discount, payment method, sales channel with platform fees, automatic stock deduction, cancel)
- [x] Stage 4: reports (period totals, profit and margin, sales per day, best sellers, stopped products, by channel, payment and category)
- [x] Partners: discount customers (shop owners, landscapers, architects), search by name, CPF or CNPJ, and quantity discount tiers applied automatically on sales (placeholder percentages)
- [x] Desktop app: Windows installer, data saved in a local file, automatic updates
- [ ] Stage 5: login and database (Supabase)

Where the data lives for now:

- Desktop app: `%APPDATA%\morada-cambui\morada-dados.json`, read and written by the Electron main process (no browser storage limit, so photos fit).
- Web: the browser `localStorage`.

Both start with sample products. The two are separate: data typed on the web page does not show up in the app. The public store website will come later.

## Stack

- Next.js (App Router, static export) + TypeScript
- CSS Modules
- Electron + electron-builder + electron-updater
- Fonts: Montserrat (panel text) and the brand typefaces in the logo images

## Running locally

```bash
npm install
npm run dev      # web version at http://localhost:3000
npm run app      # builds the panel and opens it in the desktop app
npm run build:win  # builds the Windows installer in dist/
```

`next build` exports the panel to `out/`. The desktop app serves that folder through its own `app://` protocol, so it works offline. Detail pages use query strings (`/painel/vendas/venda?id=...`) because a static export has no dynamic routes.

## Releasing a new version

1. Change `version` in `package.json` (for example `1.1.0`) and commit.
2. Push a tag with the same version: `git tag v1.1.0` and `git push origin v1.1.0`.
3. GitHub Actions (`.github/workflows/release.yml`) builds the installer on Windows and publishes it as a release. Installed apps update themselves.

## Project structure

```
electron/            desktop app: main process, preload, data file, updater, icon
src/
  app/painel/        panel pages (overview, products, stock, sales, partners, reports)
  app/painel/_components/  sidebar, page header, thumbnails, update notice
  lib/               types, store (browser or desktop file), sample data, formatting, routes
public/images/
  marca/             logo and brand images
  vasos/             sample product photos
```

Developed by Lucas Fernando.
