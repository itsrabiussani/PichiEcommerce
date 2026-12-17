# PichiPie Store — Design System (`DESIGN.md`)

## Concept & Direction
- **Product**: PichiPie Store — Bangladesh boutique e-commerce platform for heritage Dhakai Jamdani & Katan sarees, glass churi, cosmetics, men's linen/accessories, and smart everyday tech.
- **Character**: Warm, tactile, editorial, unhurried.
- **World**: Dhaka boutique craftsmanship meets modern daylight retail — warm handloom cotton, raw silk, terracotta dye, brass/gold zari, and crisp paper lookbooks.
- **Signature**: Warm Daylight Editorial framing — true-to-color product photography resting on `#FAF8F5` ivory paper with quiet `1px` hairline borders and `tabular-nums` BDT (`৳`) figures.

## Color Tokens
- **Ground (`--bg-ground`)**: `#FAF8F5` (Warm Ivory)
- **Elevated Surface (`--bg-surface`)**: `#FFFFFF` (Pure Card)
- **Secondary Surface (`--bg-linen`)**: `#F3EFE8` (Warm Linen)
- **Muted Band (`--bg-sand`)**: `#EAE4DA` (Sandstone)
- **Ink Primary (`--ink-primary`)**: `#1A1A1A` (Deep Charcoal)
- **Ink Secondary (`--ink-secondary`)**: `#4A4742` (Warm Charcoal)
- **Ink Muted (`--ink-muted`)**: `#767168` (Stone)
- **Hairline Border (`--border-hairline`)**: `rgba(26, 26, 26, 0.10)`
- **Accent Primary (`--accent-crimson`)**: `#9E2A2B` (Terracotta Crimson, hover `#822021`)
- **Accent Secondary (`--accent-gold`)**: `#B58938` (Heritage Gold)
- **Semantic Status**:
  - Success: `#1F6F50` (bg `#EDF7F2`)
  - Warning: `#9A5B13` (bg `#FDF5EA`)
  - Danger: `#B91C1C` (bg `#FEF2F2`)

## Typography
- **Headings (`--font-serif`)**: `'Playfair Display', Georgia, serif` (weights `500`, `600`, `700`; tight display tracking `-0.02em`)
- **Body & UI (`--font-sans`)**: `'Plus Jakarta Sans', system-ui, -apple-system, sans-serif` (weights `400`, `500`, `600`, `700`)
- **Figures & Prices**: `font-variant-numeric: tabular-nums` (`tabular-nums`) for all BDT prices, countdown digits, stock counts, and table metrics.

## Layout & Spacing Rules
- 4px base spacing grid; generous vertical section spacing (`64px`–`96px`).
- Nested radii: controls `10px–12px`, cards `16px`, feature panels `24px`.
- Zero `backdrop-blur` stacking on scrolling cards, zero glowing shadows, zero structural emojis (`lucide-react` vector icons at `16px`/`18px` with `1.5`–`1.75` stroke).

## Motion Rules
- Single easing curve: `cubic-bezier(0.22, 1, 0.36, 1)`.
- Animate only `transform`, `opacity`, `border-color`, and `background-color` (`180ms`–`240ms`).
- `LazyMotion` (`domAnimation`) reserved for drawers/modals; CSS transitions handle card and button states.
- All animations respect `prefers-reduced-motion: reduce`.
