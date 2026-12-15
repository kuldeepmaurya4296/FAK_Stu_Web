# Visual QA Report

## Test viewports

The project was tested in Playwright at:

- 1600×900
- 1366×768
- 1024×768
- 768×1024
- 390×844

Reference and recreated homepage hero captures were compared at matching 390×844 and desktop viewports.

## Routes tested

- `/`
- `/northline`
- `/redform`
- `/fieldnote`
- `/privacy-policy`
- `/terms-of-use`

## Desktop navigation

Passed:

- Homepage menu opens
- Menu is full viewport
- Menu Escape handling works
- Body overflow locks and restores
- Route navigation works

## Mobile navigation

Passed:

- 44 px menu control
- Icon replaces menu text
- Full-screen menu
- Menu link targets are at least 92 px
- Escape closes menu

## Responsive layout

Passed:

- No horizontal overflow on tested viewports
- Hero remains full viewport
- Projects collapse to one column
- Team panels stack
- Legal pages stack text sections
- Product features adapt to two columns on tablet/mobile

## Typography and composition

Passed at a structural level:

- Large editorial heading hierarchy
- Negative heading letter spacing
- Bottom-left hero copy
- Right-side status panel
- Numbered section labels
- Thin rules and wide spacing

Known differences:

- The reference uses proprietary Montserrat Z typography
- The recreation uses the Arial/Helvetica fallback
- The reference has more detailed split-text character behavior
- Original protected visual assets were not reproduced

## Images

The recreation uses original CSS/shape visuals rather than copied reference artwork.

Passed:

- No broken images
- No image layout shifts
- Abstract visual compositions fit desktop and mobile

## Form testing

Passed:

- Empty-name error
- Invalid-email error
- Minimum-message error
- Loading state
- Success state
- Explicit frontend-only success copy

The form does not send data because no backend was approved.

## Build quality

Passed:

- TypeScript build
- Production build
- Oxlint
- Lazy route chunks
- Browser route testing
- No broken internal route links found

## Console and runtime

The reference itself reports WebGL and analytics network warnings in browser automation. The recreated project has no protected external analytics or WebGL runtime.

Browser QA found no broken images or horizontal overflow in the recreation.

## Screenshot evidence

Captured in the session visual QA folder:

- `fakhri-1366-scroll-1.png` through `fakhri-1366-scroll-5.png`
- `fakhri-1366-menu.png`
- `fakhri-1366-home.png`
- `fakhri-1366-northline.png`
- `fakhri-1366-redform.png`
- `fakhri-1366-fieldnote.png`
- `fakhri-1366-privacy-policy.png`
- `fakhri-1366-terms-of-use.png`
- `apekon-1366-scroll-1.png` through `apekon-1366-scroll-7.png`
- `apekon-1366-menu.png`
- `hero-1366-side-by-side.png`
- `apekon-390-hero.png`
- `fakhri-390-hero.png`
- `hero-390-side-by-side.png`

These files are testing evidence. They contain original reference compositions and recreated compositions where captured.

## Remaining visual work

- Add final approved Fakhri logo asset
- Replace fallback typography with approved licensed font
- Add approved real product imagery or photography
- Add more exact scroll-linked canvas behavior if the approved design budget requires it
- Add backend submission after integration approval
