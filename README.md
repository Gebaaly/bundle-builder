# Bundle Builder

A responsive React + TypeScript + Tailwind CSS v4 security-system bundle builder with a 4-step accordion configurator on the left and a live order review panel on the right.

## Quick Start

```bash
npm install
npm run dev        # Start Vite dev server
npm run lint       # Run ESLint
npm run typecheck  # Run TypeScript compiler check
npm test -- --run  # Run Vitest unit & integration tests
npm run build      # Production build (dist/)
```

## Folder Overview

```text
public/images/              # Self-contained product PNGs and SVG placeholders
scripts/download-images.mjs # Fetches CDN images listed in src/data/data.json
src/
  components/
    builder/                # Accordion, Builder, StepHeader, StepContent, ProductCard, VariantSelector
    common/                 # Button, Icon (inline SVGs), QuantityStepper
    layout/                 # AppLayout (responsive 2-col desktop / stacked tablet & mobile)
    review/                 # ReviewPanel, ReviewItem, OrderSummary, Checkout dialog
  context/                  # BundleContext + bundleReducer
  data/                     # data.json (single source of truth)
  hooks/                    # useLocalStorage (versioned save/load/validation)
  styles/                   # global.css (@theme tokens + Tailwind v4)
  types/                    # Shared TypeScript interfaces
  utils/                    # calculations (line keys, totals, grouping), formatPrice
```

## Architecture & Design Decisions

### Line-Key State Model
Quantities are keyed by **line key** in `state.quantities`:
- Products without variants use `productId` (e.g., `sense-hub`).
- Products with variants use `productId:variantId` (e.g., `cam-v4:cam-v4-white`).

`state.activeVariant[productId]` tracks only the currently previewed variant chip on a `ProductCard`. Clicking a variant chip switches the card's image and binds the card's `QuantityStepper` to `quantities[productId:activeVariant]` without altering quantities of other variants.

In the review panel, every line with `qty > 0` is rendered as its own row. A variant label (e.g., `(White)`) is shown **only** when the same product has more than one variant in the cart, matching the seeded Figma state.

### Wyze Cam Pan v3 Card vs. Review Price (`cardPrice` / `price`)
In `src/data/data.json`, Wyze Cam Pan v3 defines `cardPrice: 34.98` / `cardCompareAtPrice: 39.98` (displayed on its product card) alongside `price: 23.99` / `compareAtPrice: 28.99` (used in the review panel and totals). This preserves the Figma design's seeded totals (`$187.89` total, `$238.81` compare-at, `$50.92` savings).

### Monthly Plan Included in Total
Consistent with the Figma seeded breakdown, `Cam Unlimited` (`$9.99/mo`, compare-at `$12.99/mo`) is included in the bundle total (`$187.89`) and compare-at total (`$238.81`), while `Fast Shipping` (`$5.99` struck / `FREE`) is excluded from the compare-at sum.

### Steps 2–4 Component Reuse
Steps 2 (`Choose your plan`), 3 (`Choose your sensors`), and 4 (`Add extra protection`) reuse the same data-driven `ProductCard` component as Step 1.

### Responsive Breakpoints
- **Desktop (`>=1280px`, `xl:`):** Two columns (`768px` builder + `29px` gap + `399px` review panel) centered in a `1440px` viewport; horizontal product cards (`361.5px`, 2 per row, 5th card centered).
- **Tablet (`768–1279px`, `md:`):** Stacked layout; vertical product cards (`224.6px`); two-column review panel with large `131px` guarantee badge and inline line prices.
- **Mobile (`<768px`):** Single column with `"Let's get started!"` page heading, `"HOME MONITORING PLAN"` subheading, and full-width horizontal cards tested down to `320px` with no horizontal overflow.

### Estimated Design Values & Tooling Notes
- **Font:** Loaded `Outfit` from Google Fonts with `system-ui` fallback (`src/styles/global.css`).
- **Estimated colors (not in Figma variables):** Panel tint `#EDF2FF`, discount red `#E5484D`, savings green `#00A67E`, active chip border `#3CBFA0` / background `#E9F8F3`, inline link blue `#1A1AE6`.
- **ESLint:** `eslint-plugin-jsx-a11y` was omitted because `6.10.2` declares a peer dependency on `eslint <= 9` while this repo uses `eslint@10`.

## Clearing Saved State

Saved bundles are stored under `bundle-builder:v1` in `localStorage`. To reset to the seeded defaults, run in the browser DevTools console:

```js
localStorage.removeItem('bundle-builder:v1')
location.reload()
```

## Assets to replace

The following assets currently use local SVG placeholders in `public/images/` and should be replaced with exported Figma/product PNGs (updating the corresponding `image` path in `src/data/data.json` when swapped):

| Placeholder file | Intended asset | Intended source |
| --- | --- | --- |
| `public/images/sensors/sense-hub.svg` | Wyze Sense Hub product render | Figma file image fill (`sense-hub.png`) |
| `public/images/badge-100-percent-guarantee.svg` | 100% satisfaction guarantee badge | Figma file image fill (`badge-100-percent-guarantee.png`) |
| `public/images/cameras/cam-v4-black.svg` | Wyze Cam v4 (Black variant) | Figma / Wyze product render (`cam-v4-black.png`) |
| `public/images/cameras/cam-pan-v3-black.svg` | Wyze Cam Pan v3 (Black variant) | Figma / Wyze product render (`cam-pan-v3-black.png`) |
| `public/images/cameras/cam-duo-doorbell-silver.svg` | Wyze Duo Cam Doorbell (Silver/White variant) | Figma / Wyze product render (`cam-duo-doorbell-silver.png`) |
| `public/images/cameras/cam-battery-pro-black.svg` | Wyze Battery Cam Pro (Black variant) | Figma / Wyze product render (`cam-battery-pro-black.png`) |
