# Component Architecture

## Entry

- `src/main.tsx`
- `src/routes.tsx`

## Central configuration

- `src/config/brand.ts`
- `src/config/navigation.ts`
- `src/config/animations.ts`

## Pages

- `src/App.tsx` — homepage
- `src/pages/ProductPage.tsx` — Northline, Redform and Fieldnote
- `src/pages/LegalPage.tsx` — privacy and terms

## Shared components

- `src/components/InquiryForm.tsx`

## Data

- `src/data/services.ts`

## Styles

- `src/index.css` — global tokens and reset
- `src/App.css` — homepage
- `src/components/InquiryForm.css`
- `src/pages/ProductPage.css`
- `src/pages/LegalPage.css`

## Architecture decisions

- Brand values are centralized.
- Route components are lazy-loaded.
- GSAP animations are scoped using `gsap.context`.
- ScrollTrigger is registered once.
- Framer Motion is used for a lightweight reduced-motion-aware ambient orb.
- The inquiry form is frontend-only and clearly reports that no data was sent.
- Reusable visual behavior is expressed through consistent classes and centralized tokens.

## Cleanup

- GSAP contexts revert on route component unmount.
- Menu body overflow state is restored.
- Menu Escape listener is removed.
- Route change scroll position is reset.
- There is no WebGL/WebAssembly scene or persistent Three.js resource in the current implementation.
