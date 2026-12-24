---
name: TÊN THƯƠNG HIỆU
colors:
  surface: '#fcf9f3'
  surface-dim: '#dcdad4'
  surface-bright: '#fcf9f3'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3ed'
  surface-container: '#f0eee8'
  surface-container-high: '#ebe8e2'
  surface-container-highest: '#e5e2dc'
  on-surface: '#1c1c18'
  on-surface-variant: '#454840'
  inverse-surface: '#31312d'
  inverse-on-surface: '#f3f0ea'
  outline: '#76786f'
  outline-variant: '#c6c7bd'
  surface-tint: '#58624d'
  primary: '#414b38'
  on-primary: '#ffffff'
  primary-container: '#59634e'
  on-primary-container: '#d4dfc4'
  inverse-primary: '#c0cab1'
  secondary: '#86513d'
  on-secondary: '#ffffff'
  secondary-container: '#ffb9a0'
  on-secondary-container: '#7a4733'
  tertiary: '#454944'
  on-tertiary: '#ffffff'
  tertiary-container: '#5d615b'
  on-tertiary-container: '#d9dcd4'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dce6cc'
  primary-fixed-dim: '#c0cab1'
  on-primary-fixed: '#151e0e'
  on-primary-fixed-variant: '#404a36'
  secondary-fixed: '#ffdbcf'
  secondary-fixed-dim: '#fcb69d'
  on-secondary-fixed: '#351003'
  on-secondary-fixed-variant: '#6a3a27'
  tertiary-fixed: '#e0e4dc'
  tertiary-fixed-dim: '#c4c8c0'
  on-tertiary-fixed: '#191d18'
  on-tertiary-fixed-variant: '#444842'
  background: '#fcf9f3'
  on-background: '#1c1c18'
  surface-variant: '#e5e2dc'
typography:
  display-lg:
    fontFamily: Playfair Display
    fontSize: 56px
    fontWeight: '400'
    lineHeight: 64px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Playfair Display
    fontSize: 36px
    fontWeight: '400'
    lineHeight: 44px
    letterSpacing: -0.015em
  headline-lg:
    fontFamily: Playfair Display
    fontSize: 40px
    fontWeight: '400'
    lineHeight: 48px
    letterSpacing: -0.015em
  headline-lg-mobile:
    fontFamily: Playfair Display
    fontSize: 28px
    fontWeight: '400'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Playfair Display
    fontSize: 28px
    fontWeight: '400'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Playfair Display
    fontSize: 22px
    fontWeight: '500'
    lineHeight: 30px
    letterSpacing: 0em
  body-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 30px
    letterSpacing: 0em
  body-md:
    fontFamily: Be Vietnam Pro
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
    letterSpacing: 0em
  body-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
    letterSpacing: 0.01em
  label-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
    letterSpacing: 0.08em
  label-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.1em
spacing:
  gutter: 1.5rem
  margin: 2rem
  space-xs: 0.5rem
  space-sm: 1rem
  space-md: 1.5rem
  space-lg: 3rem
  space-xl: 5rem
---

## Brand & Style

This design system embodies the quiet authority of a contemporary Vietnamese architecture magazine—refined, tactile, and unhurried. It speaks to architects, interior designers, and discerning homeowners who view surface and pigment as structural materials rather than mere decoration. The interface evokes the stillness of sun-drenched limewashed walls, raw timber, and terracotta tiles, inviting slow, deliberate exploration without commercial urgency or e-commerce clutter.

Visually, the design system blends **Editorial Minimalism** with **Tactile Materiality**. Generous whitespace frames asymmetric, magazine-inspired compositions, anchored by thin hairline dividers, chapter-style section numbering, and understated image captions. Surfaces remain flat and honest—free of gradients, glassmorphism, heavy shadows, or uniformly rounded corners—allowing photography, typography, and pigment swatches to carry the emotional weight.

## Colors

The palette is rooted in natural Vietnamese mineral pigments and aged architectural surfaces, defaulting to a calm, sunlit `light` mode.

- **Backgrounds & Surfaces:** The primary canvas uses warm limewash white (`#F6F3ED`), paired with a secondary light surface (`#EAE5DB`) for subtle tonal shifts, editorial callouts, and alternating bands. For dramatic pacing and rhythm shifts, full-bleed dark sections transition to deep moss-earth (`#292D28` or `#3B4234`) with light ink (`#F6F3ED`).
- **Ink & Hierarchy:** Primary body and headline text use deep charcoal-moss (`#292D28`) for crisp, high-contrast legibility. Secondary metadata, chapter numbers, and image captions use muted olive-grey (`#66685E`).
- **Accents:** Moss green (`#59634E`) serves as the primary brand accent for active states, subtle markers, and architectural highlights. Terracotta (`#AE725C`) acts as a warm secondary accent for editorial emphasis, pull-quote rules, and curated pigment highlights.
- **Rules:** Avoid pure `#FFFFFF` or `#000000`, and never apply color gradients. All color transitions occur through flat, solid surface blocks or 1px hairline dividers.

## Typography

The typographic pairing contrasts expressive editorial warmth with crisp, contemporary legibility, with full support for Vietnamese diacritics.

- **Headlines (`Playfair Display`):** Used for display titles, chapter headings, and pull quotes. Its high-contrast strokes and classical proportions evoke print architecture journals. Keep weights light to regular (`400`–`500`) to preserve an airy, refined tone.
- **Body & Navigation (`Be Vietnam Pro`):** Used for long-form architectural essays, navigation links, chapter indices, and image captions. Generous line heights (`1.6x`–`1.65x`) ensure effortless reading across dense editorial columns.
- **Labels & Metadata:** `label-lg` and `label-sm` are set in uppercase `Be Vietnam Pro` with wide tracking (`0.08em`–`0.1em`) for chapter numbers (e.g., `01 — CHẤT LIỆU`), photo credits, and pigment codes.

## Layout & Spacing

The design system uses a **12-column fluid grid** with generous outer margins and deliberate asymmetric column spans. Rather than filling every column, layouts intentionally leave 2 to 4 columns open as breathing room, echoing editorial print spreads.

- **Desktop (≥ 1024px):** 12-column grid with `2rem` (`32px`) outer margins and `1.5rem` (`24px`) gutters. Editorial text blocks typically span 5 or 6 columns, offset from full-bleed or 7-column architectural photography.
- **Tablet (768px – 1023px):** 8-column grid with `1.5rem` (`24px`) margins and `1.25rem` (`20px`) gutters. Asymmetric splits simplify to 4/4 or 5/3 column ratios.
- **Mobile (< 768px):** 4-column grid with `1rem` (`16px`) margins and `1rem` (`16px`) gutters. All multi-column spreads stack vertically with `space-lg` (`3rem`) separation between major editorial blocks.
- **Rhythm:** Vertical section padding uses `space-xl` (`5rem`) or greater to establish a calm, unhurried pace.

## Elevation & Depth

Hierarchy is achieved strictly through **low-contrast hairline outlines** and **tonal surface shifts**—never through drop shadows, ambient glows, or frosted-glass blurs.

- **Hairline Dividers:** Use `1px` solid borders in muted olive-grey at low opacity (`rgba(41, 45, 40, 0.14)` on light surfaces, `rgba(246, 243, 237, 0.16)` on dark surfaces) to separate chapters, index rows, and image captions.
- **Tonal Layers:** Distinguish secondary editorial blocks, pigment archives, or callout panels by stepping from `#F6F3ED` to `#EAE5DB`, or by transitioning to a deep `#292D28` / `#3B4234` section band.

## Shapes

The shape language is **Sharp (`0px`)**. Architectural photography, pigment swatches, cards, and interactive controls feature crisp, 90-degree corners. Avoiding rounded corners reinforces the precision of architectural drafting, physical paint sample boards, and printed magazine pages.

## Components

- **Buttons & Editorial Links:** Primary actions appear as understated text links with a `1px` bottom hairline rule or minimal rectangular outlines (`0px` radius, `1px` border in `#292D28`, `space-sm` horizontal padding). Hover states shift the background to `#292D28` with `#F6F3ED` text, or underline with `#AE725C` terracotta.
- **Pigment Swatches & Chips:** Displayed as sharp-edged rectangular color blocks (`0px` radius) accompanied by `label-sm` pigment codes and Vietnamese names below. Filter chips use `1px` hairline borders without fill, shifting to `#59634E` moss green when active.
- **Lists & Chapter Indices:** Structured as full-width rows separated by `1px` bottom hairline dividers, pairing a `label-lg` chapter number on the left with a `headline-sm` title and subtle arrow on the right.
- **Checkboxes & Radio Buttons:** Sharp `0px` square or minimal `1px` bordered indicators in `#292D28`, filling with `#59634E` moss green when selected.
- **Input Fields:** Minimalist bottom-border-only inputs (`1px` solid `#66685E`, no background fill, `0px` radius) that transition to `#292D28` on focus. Used sparingly for newsletter or architectural sample inquiries.
- **Cards & Image Frames:** Borderless architectural photography paired with `body-sm` or `label-sm` captions aligned flush-left beneath the image, separated by `space-xs`.