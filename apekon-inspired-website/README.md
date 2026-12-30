# Fakhri Inspired Website

A responsive React/Vite/TypeScript recreation of the editorial, animated visual structure observed on Apekon, rebuilt with a separate Fakhri brand system.

## Technology

- React 18
- Vite
- TypeScript
- Tailwind CSS 
- React Router
- GSAP and ScrollTrigger
- Framer Motion
- Lucide React

## Run

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173/`.

## Build

```bash
npm run build
npm run lint
```

## Routes

- `/`
- `/northline`
- `/redform`
- `/fieldnote`
- `/privacy-policy`
- `/terms-of-use`

## Brand configuration

Update `src/config/brand.ts` for company name, contact details, services, projects and brand colors.

## Demo functionality

The inquiry form is frontend-only. It validates fields and displays loading, success and error states but does not submit or store data.

Internal route links use an original triangular mosaic wipe; same-page section links keep their native scrolling behavior. The transition is disabled when reduced motion is requested.

The homepage loader hands off to the WebGL hero through a GSAP-driven circular shockwave. An HTML Canvas triangle lattice flickers along the expanding edge with subtle red/cyan offsets; the hero headline, navigation and CTA reveal behind it. The WebGL scene continues with the temporary icosphere wireframe, particle assembly and GLSL silk background.

## Documentation

- [REFERENCE_ANALYSIS.md](./REFERENCE_ANALYSIS.md)
- [PAGE_STRUCTURE.md](./PAGE_STRUCTURE.md)
- [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)
- [ANIMATION_INVENTORY.md](./ANIMATION_INVENTORY.md)
- [COMPONENT_ARCHITECTURE.md](./COMPONENT_ARCHITECTURE.md)
- [BUSINESS_REQUIREMENTS.md](./BUSINESS_REQUIREMENTS.md)
- [VISUAL_QA_REPORT.md](./VISUAL_QA_REPORT.md)
- [VISUAL_QA_CHECKLIST.md](./VISUAL_QA_CHECKLIST.md)

## Important limitation

This project uses original placeholder visuals and copy. It does not copy proprietary Apekon source code, logos, protected artwork or exact written content.
