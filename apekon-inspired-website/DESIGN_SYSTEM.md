# Design System

## Brand

The current placeholder brand is `Fakhri`.

Brand values are centralized in `src/config/brand.ts`:

- Primary: red `#EF1C24`
- Secondary: deep red `#B80F19`
- Ink: white `#FFFFFF`
- White: `#FFFFFF`
- Background: obsidian `#080808`
- Surface: charcoal `#111111`
- Raised surface: `#191919`
- Muted text: `#A8A8A8`

`src/main.tsx` exposes the configured brand values as CSS custom properties. Hero,
preloader, project cards, product/legal pages, form controls and route transitions
consume those shared tokens. The palette uses red accents and white typography on
dark surfaces; no warm-gray paper sections remain.

## Typography

- Font: Arial/Helvetica fallback in the current implementation
- Heading weight: 700
- Body weight: 400
- H1 desktop: approximately 56–118 px depending on route
- H2 desktop: approximately 52–112 px
- H3: approximately 24–30 px
- Body: approximately 16–20 px
- Large heading letter spacing: approximately −3 px to −7 px
- Metadata letter spacing: approximately 1 px to 2 px
- Body line height: approximately 1.45–1.55

The reference Montserrat Z was not copied. An authorized/open font should replace the fallback before production if final brand typography is supplied.

## Layout

- Desktop gutter: 22 px
- Mobile gutter: 16 px
- Desktop section spacing: 90 px
- Mobile section spacing: 70 px
- Full-viewport hero
- Percentage-based editorial splits
- Three-column project layout on desktop
- One-column project layout on mobile
- Eight-cell industry grid on desktop
- Two-column industry grid at tablet/mobile

## Visual treatment

- Thin 1 px white dividers
- Low-opacity white borders
- Near-black surfaces
- White typography and muted silver supporting text
- Red brand accent for calls to action, metadata and 3D highlights
- CSS radial/linear gradient hero
- CSS orb with highlight and mesh treatment
- Minimal card shadows
- Large whitespace
- Editorial product panels

## Components

- Header
- Menu button and overlay
- Hero copy
- Orb visual
- Section metadata
- Editorial headline
- Service row
- Project card
- Industry card
- Team panel
- Footer
- Inquiry form
- Legal text section

## Responsive behavior

Desktop and laptop layouts retain multi-column structures. Tablet and mobile layouts reduce grids, shorten headings and preserve touch targets. Continuous ambient movement is reduced on mobile and removed under `prefers-reduced-motion`.
