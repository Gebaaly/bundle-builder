# Bundle Builder

A responsive React + TypeScript + Tailwind CSS v4 rebuild of the Wyze security-system bundle builder: a 4-step accordion configurator on the left, a live order review panel on the right.

**Live demo:** https://bundle-builder-eosin.vercel.app/

## Quick Start

```bash
npm install
npm run dev        # Start the Vite dev server
npm run build      # Production build to dist/
npm run preview    # Serve the production build locally
npm run lint       # Run ESLint
npm run typecheck  # TypeScript compiler check, no emit
npm test           # Run Vitest in watch mode
npm run test:ci    # Run Vitest once
```

## Folder Overview

```text
scripts/download-images.mjs # Fetches CDN images listed in src/data/data.json
src/
  assets/images/            # Bundled product, variant, and badge PNGs
  components/
    builder/                # Accordion, Builder, StepHeader, StepContent, ProductCard, VariantSelector
    common/                 # Button, Icon (inline SVGs), QuantityStepper
    layout/                 # AppLayout (responsive 2-col desktop / stacked tablet & mobile)
    review/                 # ReviewPanel, ReviewItem, OrderSummary, Checkout dialog
  context/                  # BundleContext + bundleReducer
  data/                     # data.json (single source of truth)
  hooks/                    # useLocalStorage (versioned save/load/validation)
  styles/                   # global.css (@theme tokens + Tailwind v4)
  test/                     # Vitest setup (jest-dom matchers)
  types/                    # Shared TypeScript interfaces
  utils/                    # calculations (line keys, totals, grouping), formatPrice (currency + asset URLs)
```

## Architecture & Design Decisions

### Line-Key State Model

Quantities are keyed by **line key** in `state.quantities`:

- Products without variants use `productId` (e.g., `sense-hub`).
- Products with variants use `productId:variantId` (e.g., `cam-v4:cam-v4-white`).

`state.activeVariant[productId]` tracks only the currently previewed variant chip on a `ProductCard`. Clicking a variant chip switches the card's image and binds the card's `QuantityStepper` to `quantities[productId:activeVariant]` without altering quantities of other variants.

In the review panel, every line with `qty > 0` is rendered as its own row. A variant label (e.g., `(White)`) is shown **only** when the same product has more than one variant in the cart, matching the seeded Figma state.

### Data and Assets

`src/data/data.json` is the single source of truth: the four steps, every product and variant, the review-panel copy, and the seeded totals the design starts from.

Every `image` field is a bare filename. `resolveImageUrl` (`src/utils/formatPrice.ts`) turns it into a URL by building a filename → URL map with `import.meta.glob('../assets/images/*', { eager: true, query: '?url' })`, so Vite bundles and hashes each PNG and the same path works in dev and in the production build. To add a product, drop its PNG in `src/assets/images/` and reference the filename from `data.json`; an unknown filename resolves to `null` and the card falls back to a neutral placeholder block.

### Wyze Cam Pan v3 Card vs. Review Price (`cardPrice` / `price`)

In `src/data/data.json`, Wyze Cam Pan v3 defines `cardPrice: 34.98` / `cardCompareAtPrice: 39.98` (displayed on its product card) alongside `price: 23.99` / `compareAtPrice: 28.99` (used in the review panel and totals). This preserves the Figma design's seeded totals (`$187.89` total, `$238.81` compare-at, `$50.92` savings).

### Monthly Plan Included in Total

Consistent with the Figma seeded breakdown, `Cam Unlimited` (`$9.99/mo`, compare-at `$12.99/mo`) is included in the bundle total (`$187.89`) and compare-at total (`$238.81`), while `Fast Shipping` (`$5.99` struck / `FREE`) is excluded from the compare-at sum.

### Steps 2–4 Component Reuse

Steps 2 (`Choose your plan`), 3 (`Choose your sensors`), and 4 (`Add extra protection`) reuse the same data-driven `ProductCard` component as Step 1.

### Responsive Breakpoints

- **Desktop (`>=1280px`, `xl:`):** Two columns (`768px` builder + `29px` gap + `399px` review panel) centered in a `1440px` viewport; horizontal product cards (`361.5px`, 2 per row, 5th card centered).
- **Tablet (`768–1279px`, `md:`):** Stacked layout; vertical product cards (`224.6px`); two-column review panel with large `131px` guarantee badge and inline line prices.
- **Mobile (`<768px`):** Single column with `"Let's get started!"` page heading, `"HOME MONITORING PLAN"` subheading, and full-width horizontal cards, tested down to `320px` with no horizontal overflow.

### Estimated Design Values

- **Font:** Loaded `Outfit` from Google Fonts with `system-ui` fallback (`src/styles/global.css`).
- **Estimated colors (not in Figma variables):** Panel tint `#EDF2FF`, discount red `#E5484D`, savings green `#00A67E`, active chip border `#3CBFA0` / background `#E9F8F3`, inline link blue `#1A1AE6`.

## Tests

Vitest + Testing Library. The suite covers the pricing and totals helpers, review grouping, the reducer's clamping and per-variant isolation, `localStorage` save/load including corrupt and unknown-id payloads, and integration tests that keep the card and review steppers in sync, advance the accordion, and reload a saved bundle.

## Clearing Saved State

Saved bundles are stored under `bundle-builder:v1` in `localStorage`. To reset to the seeded defaults, run in the browser DevTools console:

```js
localStorage.removeItem('bundle-builder:v1')
location.reload()
```
