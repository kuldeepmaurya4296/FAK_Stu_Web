# Animation Inventory

## Preloader-to-hero handoff

- **Target:** Preloader identity, WebGL canvas and hero HUD
- **Trigger:** Loader progress reaches 100; reveal begins at about 4.95 seconds
- **Wipe:** A circular mask expands from the center over 1.7 seconds, revealing the hero beneath the black preloader
- **Canvas ring:** A 34 px equilateral triangle lattice is drawn only around the expanding perimeter, with flickering white lines and subtle red/cyan chromatic offsets
- **Dissolve:** The wireframe fades as the circumference moves beyond the viewport
- **Hero timing:** Navigation and CTA fade in as the wave passes; five overflow-masked headline lines stagger upward behind it
- **Performance:** Canvas uses a capped 1.5 device-pixel ratio, precomputed lattice edges and GSAP ticker cleanup
- **Reduced motion:** Loader exits quickly and the hero renders directly in its final state

## FLIP wordmark handoff

- **Target:** Fakhri wordmark
- **Trigger:** Hero reveal event
- **Initial:** Centered below the preloader emblem
- **Final:** Top-left header position
- **Method:** GSAP Flip captures the header layout, moves the wordmark to the loader identity, then animates it back to its header layout
- **Duration:** 1.25 seconds
- **Easing:** `power4.inOut`
- **Cleanup:** Temporary inline position and sizing styles are cleared after the flip

## Orb entrance and ambient movement

- **Target:** `.orb-wrap` / `.hero-orb`
- **Trigger:** Hero reveal event and continuous loop
- **Entrance:** Scale 0.72 to 1 over 1.5 seconds
- **Ambient:** Float approximately −12 px, 7-second loop
- **Opacity:** 0 to 1
- **Desktop:** Full-size ambient orb
- **Mobile:** Smaller orb and less shadow
- **Reduced motion:** Framer Motion float and GSAP entrance are disabled

## Icosphere wireframe and particle assembly

- **Target:** Subdivided icosphere wireframe and 2,600-particle sphere
- **Trigger:** Hero reveal event
- **Wireframe:** Fades/scales in, rotates subtly, then fades out over approximately 1.7 seconds
- **Particles:** Start scattered and morph into the centered sphere after the reveal event
- **Background:** Existing GLSL silk ribbon continues moving underneath the transition
- **Mobile:** Same scene with the existing responsive Canvas pixel ratio
- **Reduced motion:** WebGL transition is replaced by the static orb

## SplitText-style masked headline

- **Target:** Five semantic hero headline lines
- **Trigger:** Hero reveal event, after the logo and orb begin moving
- **Mask:** Each line is clipped by an overflow-hidden wrapper
- **Initial:** Inner line translated down by 112% with a slight X rotation
- **Final:** `yPercent:0`, `rotationX:0`, opacity 1
- **Duration:** 820 ms per line; 130 ms stagger
- **Easing:** `power4.out`
- **Implementation:** Original line-mask spans; no paid SplitText plugin required
- **Reduced motion:** All lines render immediately in the final position

## Section reveals

- **Target:** `.reveal`
- **Trigger:** ScrollTrigger or viewport threshold
- **Initial:** `y:28px`, opacity 0
- **Final:** `y:0`, opacity 1
- **Duration:** 850 ms
- **Easing:** `power3.out`
- **Start:** 88% viewport threshold
- **Direction:** Downward page scroll
- **Mobile:** Same reveal behavior with shorter vertical movement

## Menu overlay

- **Target:** `.menu-panel`
- **Trigger:** Menu button
- **Initial:** opacity 0, visibility hidden
- **Final:** opacity 1, visibility visible
- **Duration:** approximately 450 ms
- **Mobile:** Full viewport with 92 px minimum link targets
- **Keyboard:** Escape closes and restores body scrolling

## Menu content

- **Target:** Numbered menu rows
- **Trigger:** Menu opens
- **Final:** Full visible row
- **Desktop:** Large editorial links
- **Mobile:** Smaller 38 px headings and tight vertical spacing

## Product page entrance

- **Target:** Product hero copy
- **Trigger:** Route mount
- **Initial:** `y:24px`, opacity 0
- **Final:** `y:0`, opacity 1
- **Stagger:** 100 ms
- **Reduced motion:** Immediate final state

## Route transition

- **Target:** A full-viewport mosaic of paired triangular tiles
- **Trigger:** Click on a same-origin link that changes the route
- **Cover:** Tiles scale from 0 to 1 in a randomized cascade
- **Reveal:** After the next route mounts, tiles scale back to 0 from the edges
- **Duration:** Approximately 300 ms to cover and 300 ms to reveal, plus a short route handoff; the stagger makes each full phase about 600 ms
- **Easing:** `power2.inOut`
- **Colors:** Charcoal with restrained dark-red accents
- **Same-page anchors:** Native in-page scrolling remains unchanged
- **Desktop and mobile:** Same full-screen transition
- **Reduced motion:** Route changes immediately without the overlay
- **Browser history:** Back/forward navigation remains native

## GSAP cleanup

The homepage and product pages use `gsap.context()` and revert timelines on unmount. ScrollTrigger instances created inside the homepage context are cleaned with the context. Body overflow and Escape listeners are cleaned on menu close/unmount.

## Mobile and reduced-motion behavior

No complex section is hidden on mobile. The same section hierarchy is preserved. Ambient movement is reduced or disabled. Grid layouts and link targets are adapted for touch.
