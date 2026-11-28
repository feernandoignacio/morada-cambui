# Morada Cambuí

Website for Morada Cambuí, a store of pots, planters and garden pieces.

The home page opens with a shelf: every model stands on the same ground line under the canopy of the cambuí tree from the logo, each one with a hanging tag. Visitors can drag the shelf, swipe on mobile or use the arrow buttons.

The catalog (`/vasos`) works like a bookcase: each product type is a shelf, filtered by `?tipo=`. Each model has its own page (`/vasos/[slug]`) with the photo under the tree canopy, a size reference and a WhatsApp button.

## Stack

- Next.js (App Router) + TypeScript
- CSS Modules
- Local fonts: Cormorant Garamond and Jost (brand typefaces)

## Running locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Project structure

```
src/
  app/          pages and global styles
  components/   page sections (Header, Shelf, Pot, TypeIndex, Store, Visit, Footer)
  data/         product list, product types and store contact info
  fonts/        brand fonts
public/images/
  marca/        logo, seal and tree
  vasos/        product photos
  medidas/      size reference images
```

## Notes

- Contact info in `src/data/site.ts` is a placeholder until the store confirms the real data.
- Product photos are temporary and will be replaced by the store's own catalog.

Developed by Lucas Fernando.
