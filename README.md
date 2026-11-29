# Morada Cambuí | Painel

Admin panel for Morada Cambuí, a store of pots, planters and garden pieces. The owner registers products, controls stock, records sales and sees reports.

## Status

- [x] Stage 1: panel structure, overview and products (create, edit, photo, price, cost, minimum stock)
- [x] Stage 2: stock (incoming goods, adjustments by counting, movement history with undo)
- [x] Stage 3: sales (cart, discount, payment method, sales channel with platform fees, automatic stock deduction, cancel)
- [x] Stage 4: reports (period totals, profit and margin, sales per day, best sellers, stopped products, by channel, payment and category)
- [x] Partners: discount customers (shop owners, landscapers, architects) with quantity discount tiers applied automatically on sales (placeholder percentages)
- [ ] Stage 5: login and database (Supabase)

For now the data is saved in the browser (`localStorage`) and starts with sample products. The public store website will come later and read the products from this panel.

## Stack

- Next.js (App Router) + TypeScript
- CSS Modules
- Local fonts: Cormorant Garamond and Jost (brand typefaces)

## Running locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. It redirects to `/painel`.

## Project structure

```
src/
  app/painel/        panel pages (overview, products, stock, sales, reports)
  app/painel/_components/  sidebar, page header, thumbnails
  lib/               types, browser store, sample data, formatting
public/images/
  marca/             logo and brand images
  vasos/             sample product photos
```

Developed by Lucas Fernando.
