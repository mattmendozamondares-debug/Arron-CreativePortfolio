# Design Document

## Overview

This design refines `section#publications.pub-archive` and its two dialogs (`#publication-library`, `#pub-viewer`) in `matt-mondares/dist/`. It covers all 17 requirements and keeps the work confined to `publications.css`, `publications.js` and the publications markup inside `index.html`.

The current implementation already has the right skeleton: a sticky pinned stage, a scroll-scrubbed poster path, a Browse button, and a gallery. This design fixes what is wrong in it and fills the gaps.

The main changes:

1. **True centering.** The left offset is caused by a leftover flex rule on a grid container (see "Root cause of the left offset"). The fix is a grid with one `minmax(0,1fr)` track, a symmetric folder/title/label layout so the title sits at the stage center, and a trailing letter-spacing compensation.
2. **One motion model.** A single scroll coordinate `e` (entrance progress, 0 to 1) drives the entrance fade, the title-to-watermark crossfade, the header reveal, and the poster reveal. This is the same approach `sequence.js` uses (`clampUnit`, smoothstep `ease`, one timeline).
3. **Watermark moves into the stage.** It is re-parented from `.pub-window` to `.pub-stage` so that it shares the exact center of the title. It gets scroll parallax and pointer drift using `transform` and `opacity` only.
4. **Smooth reveal.** Header and posters follow the scroll-derived target through a time-based damped follower, with a short delay line that gives a 90 ms stagger. The result is reversible and never pops.
5. **Accessibility gaps.** Explicit focus-visible rules, correct inert thresholds, a focus-return fallback, Escape and scroll-lock behavior, touch targets, and a persistent accessible heading.
6. **Scope.** Every rule in `publications.css` is scoped under `.pub-archive`, `#publication-library` or `#pub-viewer`.

### Findings from inspecting the real code

All numbers below were measured in headless Chrome against the real `dist/index.html` (Windows, content width = viewport minus a 15 px scrollbar).

#### Root cause of the left offset

In `publications.css`, `.pub-intro` is declared twice:

```css
/* line 2: original flex hero */
.pub-intro{display:flex;align-items:center;justify-content:space-between;gap:6%; ...}
/* later: converted to a centered grid, but the old declarations are not removed */
.pub-intro{position:relative;display:grid;min-height:min(80svh,760px);place-items:center;padding:50px 3%;text-align:center}
```

The second rule changes `display` to `grid` and adds `place-items:center`, but the first rule's `justify-content:space-between` and `gap:6%` still apply. In a grid container, `justify-content:space-between` with one track degrades to `start`, and it also disables the default `stretch` of `auto` tracks. The single column therefore shrinks to the entry's max-content width and packs against the left padding edge.

Measured computed values at a 1440 px window (content width 1409 px):

| Value | Measured |
|---|---|
| `.pub-intro` `grid-template-columns` | `1212.64px` (not the 1323 px available) |
| `.pub-intro` `justify-content` | `space-between` (inherited from the flex rule) |
| `#pub-title` / `.pub-entry` left and right | 42.3 px and 154.1 px |
| Centre of entry vs centre of intro | 648.6 px vs 704.5 px: **55.9 px left** |
| Same at 1920 px | 859.8 px vs 944.5 px: **84.7 px left** |

Secondary causes, both small:

- `.pub-name` has `letter-spacing:-.075em`. The negative spacing is also applied after the last glyph, so the text box is `0.075em` narrower than its ink and the ink sits about `0.04em` (about 4 px at 110 px) right of center.
- The title is not vertically centered either. Folder, title and label are stacked in one column, so the title sits about 55 to 60 px below the stage center (measured 59 px at 1440 px). Req 5.1 and 14.5 need the title center to equal the stage center, because the watermark uses that center.

#### Other gaps found in the current code

| ID | Gap | Where | Requirement |
|---|---|---|---|
| G1 | Title offset (above) | CSS `.pub-intro` | 14.1 to 14.4 |
| G2 | Whole `.pub-intro` fades with `opacity = 1 - e`, including the title, so the title does not stay in place as a watermark. Folder and label fade with the title. | `paint()` | 5.1, 5.2 |
| G3 | The watermark is positioned inside `.pub-window`, which sits between the bar and the toolbar. Its center is not the stage center. It is also CSS-opacity-toggled at `e >= .88`, not scroll-linked, and has no parallax. | CSS `.scrub .pub-backdrop`, `paint()` | 5.2, 5.3, 14.5, 15.1 to 15.4 |
| G4 | Header, toolbar and floating folders switch with `visibility` at `e = .88`, a single-frame pop. Posters have no opacity ramp. | `.scrub:not(.showing-work) ...`, `paint()` | 16.1 to 16.5 |
| G5 | `intro.inert` flips at `e = .88` and `.scrub .pub-intro[inert]{visibility:hidden}` hides the title in a single frame while it still has opacity 0.12. The header is only inert-toggled in the same step. | `paint()`, CSS | 5.6, 5.7, 16.5 |
| G6 | `.pub-intro` is `position:absolute; inset:0; z-index:2` in scrub mode and keeps receiving pointer events, so it covers the posters while it is fading. | CSS | 5.4, 6.4 |
| G7 | No `:focus-visible` rules in `publications.css`; the section relies on the global `a/button:focus-visible` outline. In scrub mode neighbouring cards paint over a focused card's outline (later siblings stack above). | CSS | 11.2 |
| G8 | Focus return after the Gallery closes runs before the scroll restore and before `paint()` re-evaluates `inert`. There is no fallback if the Opener is no longer focusable (Req 9.8). | `library` `close` handler | 9.7, 9.8 |
| G9 | After the Poster_Viewer closes, focus return is left entirely to the browser. It is not asserted or tested (Req 10.7). | `viewer` | 10.7 |
| G10 | Scroll lock relies only on `body:has(dialog[open]){overflow:hidden}`. It is correct but is not verified, and `paint()` keeps running while a dialog is open. | CSS, `paint()` | 10.4, 10.5, 10.8 |
| G11 | Touch targets: `.browse-library` and `.library-head button` are about 38 px high (36 px at narrow widths); `.pub-cue` is 29 px high. | CSS | 7.5, 13.1 |
| G12 | The label reads "Explore all 32 ↗" instead of "Explore all 32 publications ↗", and the arrow glyph is part of the accessible name. The Gallery close button's visible text is "Close ×" but its accessible name is "Close full gallery". | HTML | 4.2, 4.4, 8.6 |
| G13 | Reduced motion: the `.pub-cue span` animation (`scroll-hint`, defined in `style.css`) is stopped only when JS sets `html.paused`. There is no `prefers-reduced-motion` rule of its own. | CSS | 12.2 |
| G14 | Title size uses `vw`, which includes the scrollbar (about 1% too wide), and a separate `max-width:760px` override with a different clamp. | CSS | 14.3, 13.3 |
| G15 | The section accessible name comes from `#pub-title`, whose only content is the entry button. When the button becomes inert in the Showcase the heading loses its name. | HTML | 2.6, 5.6 |
| G16 | `publications.css` mixes unscoped selectors (`.floating-folders`, `.browse-library`, `.library-head`, `.entry-action`, `.folder-*`, `.pub-library`) with the section. | CSS | 17.6 |

`style.css` defines the `scroll-hint` keyframes and the global focus outline (`outline:3px solid #97431d; outline-offset:4px`). The outline contrast is about 6.3:1 on `#fff8ee` and 5.5:1 on `#fbe6d4`, which already satisfies 3:1. Both files stay untouched.

## Architecture

### Layout

Everything stays inside the existing structure. The only structural move is the watermark, which becomes a child of `.pub-stage`.

```
section#publications.pub-archive            aria-labelledby="pub-title"
└─ .pub-run#publication-gallery             (tall scroll runway when pinned)
   └─ .pub-stage                            (sticky, 100svh, container-type:inline-size)
      ├─ .pub-backdrop  [aria-hidden]       z0   NEW PARENT: was inside .pub-window
      ├─ header.pub-intro                   z2   absolute inset:0 when pinned
      │   ├─ h2#pub-title                        aria-label, tabindex=-1
      │   │   └─ button.pub-entry                folder + title + label
      │   └─ a.pub-cue
      ├─ .pub-bar                           z1   FEATURED WORKS, Counter, Browse_Button
      ├─ .pub-window                        z1   posters + floating folders
      └─ .pub-toolbar                       z1   status, meter, arrows
dialog#publication-library                  (Gallery)
dialog#pub-viewer                           (Poster_Viewer)
```

### Layouts

| Layout | Condition (existing `measure()` logic) | Behavior |
|---|---|---|
| Pinned (`.scrub`) | `(min-width:900px) and (min-height:570px)`, no `prefers-reduced-motion`, no `html.paused` | Sticky stage, scroll-driven, watermark parallax, reveal followers |
| Row (static) | anything else | Intro in normal flow, horizontally scrollable poster row, no scroll motion, watermark not rendered |

`html.paused` and `prefers-reduced-motion` both route to the Row layout, exactly as today, so Req 12 is covered by one switch. `measure()` is already re-run on `wide`, `reduced`, `resize` and the `paused` class mutation, which gives Req 12.5 without a reload.

### Motion model

The entrance progress is `e = clamp01((scrollY - start) / introDistance)` with `introDistance = 0.7 * stageHeight` (unchanged). Showcase progress `s = clamp01((scrollY - start - introDistance) / distance)` is also unchanged. All entrance and reveal curves are pure functions of `e`, using the smoothstep from `sequence.js`: `smooth(x) = x*x*(3-2*x)`.

| Curve | Formula | Drives |
|---|---|---|
| `entranceOpacity(e)` | `1 - smooth(clamp01(e / 0.5))` | folder icon and label (done at e = 0.5) |
| `titleOpacity(e)` | `1 - markProgress(e)` | title text in the Entrance |
| `markProgress(e)` | `smooth(clamp01((e - 0.15) / 0.6))` | watermark opacity (done at e = 0.75) |
| `headerTarget(e)` | `smooth(clamp01((e - 0.2) / 0.6))` | FEATURED WORKS, Counter, Browse_Button, toolbar |
| `posterTarget(e)` | `smooth(clamp01((e - 0.55) / 0.45))` | poster opacity |

Phase boundary: `ENTRANCE_END = 0.5`. For `e < 0.5` the Entrance is interactive; for `e >= 0.5` the Entrance button and scroll cue are inert and the header is interactive (`headerTarget(0.5) = 0.5`). Posters become focusable when `posterTarget >= 0.5` (at `e = 0.775`). This follows one rule: an element is out of the tab order whenever its target opacity is below 0.5 (Req 16.5), and the Entrance is out of the tab order whenever the Showcase has started (Req 5.6, 5.7).

The title and watermark share the same geometry, so the crossfade (`titleOpacity + markProgress = 1`) keeps the text visually in place and only changes its color and weight of presence. Because both are centered on the stage, nothing moves during the crossfade (Req 5.1, 14.5).

### Smooth reveal (Req 16)

Scroll gives the target, time gives the smoothness:

- A **delay line** records `(t, target)` samples for the last 1 s (at most 64 samples).
- Each revealed element `k` reads the target at `now - delay_k` and moves toward it with a **damped follower**: `v += (target - v) * (1 - exp(-dt / tau))`, with `tau = 130 ms`. The follower reaches 98% in `4 * tau = 520 ms`, inside the 400 to 800 ms window of Req 16.1.
- Stagger is `STAGGER_MS = 90` (inside 60 to 120 ms of Req 16.2): header delay 0, poster `k` delay `(min(k,2) + 1) * 90` ms, toolbar delay `3 * 90` ms.
- Because the target is a function of scroll position, scrolling up reverses the same path (Req 16.3). A follower can never jump: the largest per-frame change is bounded by `1 - exp(-dt/tau)` of the remaining distance (Req 16.4).
- A rAF loop runs only while the last scroll event is younger than `maxDelay + 4*tau` (about 0.8 s). After that, values snap to the targets and the loop stops. There is no idle rendering, matching the glow pattern at the end of `sequence.js`.

In the Row layout and for reduced motion, no follower runs. All inline reveal styles are cleared and elements show immediately (Req 16.6).

### Watermark (Req 15)

The watermark is `.pub-backdrop > .pub-backdrop-text` inside `.pub-stage`.

- **Centering.** `.pub-backdrop{position:absolute; inset:0; display:grid; place-items:center}` with the same `--pub-title-size`, weight, letter-spacing and trailing-space compensation as the title. The base `transform` is the identity, so centering never depends on a translate hack.
- **Scroll parallax.** `y = -s * 96 px`, `scale = 1 + 0.06 * s`. Over a normal run the posters move about 0.9 px per scroll px, the watermark about 0.02 px per scroll px, so it is much slower (Req 15.1, 15.2). At `s = 0` the transform is the identity, so the crossfade starts exactly at the title position.
- **Pointer drift.** Only where `(hover:hover) and (pointer:fine)` matches and the layout is pinned. The target is the pointer position relative to the stage center, normalized to -1..1, multiplied by 24 and then length-capped to 24 px. A frame-rate independent follower (`tau = 120 ms`) eases toward it. On `pointerleave` the target returns to 0. The loop stops when the value is within 0.05 px of the target (Req 15.3).
- **Composition.** One function writes `transform: translate3d(dx, y + dy, 0) scale(sc)` and `opacity: markProgress(e)`. Nothing else is animated (Req 15.4). `will-change: transform, opacity` is set only on the pinned layout.
- **Contrast.** The color stays `#bd580e1a` and opacity never exceeds 1, so it never becomes stronger than today's backdrop (Req 15.5).
- **Static cases.** In the Row layout the element is `display:none`; JS also never writes to it, so there is no scroll or pointer motion (Req 15.6, 15.7).
- **Isolation.** `pointer-events:none`, `aria-hidden="true"`, no focusable content (Req 5.4, 5.5), and `z-index:0` below `.pub-window` (Req 5.3).

### Dialogs: focus, inert and scroll lock

- The native `showModal()` makes the rest of the document inert and traps Tab. The design keeps it and adds tests (Req 10.2, 10.3).
- Scroll lock keeps the existing `body:has(#publication-library[open])` and `body:has(#pub-viewer[open])` rules. They are the only two selectors in the file that start outside the three allowed roots. A dialog cannot stop keyboard or touch chaining from the header area on its own, so an overflow lock on the root scroller is required. This is called out in "Open questions".
- `.pub-library-grid` keeps `overscroll-behavior:contain` (Req 10.8). The dialog roots add `overscroll-behavior:contain`.
- `paint()` returns early while either dialog is open, then runs once after the close handler restores the scroll position.
- Close order in the Gallery `close` handler (fixes G8): restore scroll instantly, run `paint()`, then restore focus.
- Focus return uses `restoreFocus(opener)`: if the opener is connected, not inside `[inert]`, not disabled and visible, focus it with `preventScroll`; otherwise focus `#pub-title` (which has `tabindex="-1"`) (Req 9.7, 9.8).
- Viewer: `viewerOpener = document.activeElement` is recorded on open and restored with the same function on `close` (Req 10.7).

### Rhythm reference

`sequence.js` is read-only. The design copies its ideas, not its code: one scroll coordinate, smoothstep easing, a heading that fades while content enters, an intro cue that fades and becomes `inert`, and a `MutationObserver`/`matchMedia` driven `measure()`. Nothing in `sequence.js` or `sequence.css` is referenced or changed. Note that classic-script top-level `const` names (`clampUnit`, `ease`, `root`, `preference`) are shared globals across scripts; all new names live inside the existing `publications.js` IIFE.

```mermaid
stateDiagram-v2
    [*] --> Entrance: e = 0
    Entrance --> Crossfade: e > 0.15
    Crossfade --> Showcase: e >= 0.5 (Entrance inert, header interactive)
    Showcase --> Posters: e >= 0.775 (posters interactive)
    Posters --> Released: s = 1 + hold
    Released --> Posters: scroll up
    Posters --> Showcase: scroll up
    Showcase --> Entrance: scroll up (fully reversible)
    Entrance --> Gallery: click / Enter / Space
    Showcase --> Gallery: Browse all 32
    Gallery --> Viewer: activate poster
    Viewer --> Gallery: Escape / close
    Gallery --> [*]: close, restore scroll + focus
```

## Components and Interfaces

### Files and selectors to change

Only these files change. Nothing else is touched.

| File | Change |
|---|---|
| `matt-mondares/dist/index.html` | Edits only inside `section#publications`, `dialog#publication-library`, `dialog#pub-viewer`. No `<script>`/`<link>` change (the helpers live in `publications.js`). |
| `matt-mondares/dist/publications.css` | Rewritten with all rules scoped under `.pub-archive`, `#publication-library`, or `#pub-viewer`. |
| `matt-mondares/dist/publications.js` | Add pure helpers, new `paint()` model, followers, watermark, dialog focus handling, error guards. |
| `matt-mondares/package.json`, `matt-mondares/tests/**` | New. Test-only files outside `dist/`. Not deployed. |

Files that stay byte-identical: `style.css`, `app.js`, `work.css`, `work.js`, `sequence.css`, `sequence.js`, nav markup, other sections, `publications/manifest.js`, and everything under `publications/`.

#### `index.html` edits

| Selector / node | Change | Req |
|---|---|---|
| `h2#pub-title` | Add `aria-label="Creative Publications"` and `tabindex="-1"`. The heading keeps its name when the inner button is inert, and is the focus fallback. | 2.6, 9.8, 5.6 |
| `.pub-entry` label `.entry-action` | Text becomes `Explore all 32 publications <span aria-hidden="true">↗</span>`. | 4.2, 4.4 |
| `.pub-name` | Keep text "Creative Publications"; uppercase is applied by CSS. | 2.1, 2.2 |
| `.pub-backdrop` | Move out of `.pub-window` into `.pub-stage` (first child). Contents: `<span class="pub-backdrop-text">Creative Publications</span>`. Keep `aria-hidden="true"`. | 2.3, 5.3, 14.5 |
| `.pub-cue` | Text unchanged ("Scroll to explore"). Spec label is satisfied by the existing visible text. | 3.5 |
| `#publication-library .library-head button` | Visible text `Close <span aria-hidden="true">×</span>`; remove `aria-label` so the accessible name equals the visible text. | 8.6 |
| `#library-title` | Text unchanged ("Creative Publications", uppercase by CSS). | 2.4 |
| `#pub-viewer` | No markup change. | |

#### `publications.css` selectors

All selectors are rewritten with a scope prefix. Rules that apply to cards inside the Gallery are written twice via `:is()`: `.pub-archive .pub-card, #publication-library .pub-card`.

| Group | Selectors | Purpose |
|---|---|---|
| Tokens | `.pub-archive` | Colors, `--pub-title-size: clamp(34px, 7.65cqi, 145px)`, `--pub-track: .075em` |
| Entrance (fix) | `.pub-archive .pub-intro`, `.pub-archive .pub-intro h2`, `.pub-archive .pub-entry`, `.pub-archive .pub-folder`, `.pub-archive .entry-action`, `.pub-archive .pub-name`, `.pub-archive .pub-cue` | Single-track grid, symmetric rows, title at center, fixed letter-spacing compensation, pointer-events layering |
| Watermark | `.pub-archive .pub-backdrop`, `.pub-archive .pub-backdrop-text` | Stage-level centered watermark, `display:none` outside `.scrub` |
| Reveal | `.pub-archive .pub-bar`, `.pub-archive .pub-toolbar`, `.pub-archive .floating-folders`, `.pub-archive .scrub .pub-card` | Remove the `visibility` toggle; opacity and transform are inline from JS |
| Stage | `.pub-archive .pub-run`, `.pub-archive .pub-stage` | `container-type:inline-size`, z-order |
| Posters | `.pub-archive .pub-window`, `.pub-track`, `.pub-card`, `.pub-art`, `.pub-caption` | Unchanged visuals, plus `z-index` on `:focus-within` |
| Controls | `.pub-archive .pub-arrows button`, `.pub-archive .browse-library`, `#publication-library .library-head button`, `#pub-viewer button` | Min 44 px targets, focus and hover |
| Focus | `.pub-archive :is(a,button):focus-visible`, `#publication-library :is(a,button):focus-visible`, `#pub-viewer :is(a,button):focus-visible` | Explicit 3 px ring, `outline-offset:3px` |
| Gallery | `#publication-library`, `#publication-library[open]`, `#publication-library .library-head`, `#publication-library .pub-library-grid`, `#publication-library .pub-card` | Full viewport, single column under 480 px |
| Viewer | `#pub-viewer`, `#pub-viewer[open]`, `#pub-viewer .pub-view-*` | Unchanged layout, 44 px controls |
| Scroll lock | `body:has(#publication-library[open])`, `body:has(#pub-viewer[open])` | Kept as is (see Open questions) |
| Reduced motion | `@media (prefers-reduced-motion:reduce)` with `.pub-archive .pub-cue span{animation:none}` and `.pub-art` hover transform off | Req 12.2 independent of `html.paused` |

Key rules for the fix (illustrative, final values chosen in implementation):

```css
.pub-archive .pub-stage{container-type:inline-size;position:relative;--pub-title-size:clamp(34px,7.65cqi,145px)}

/* Centering fix: no flex leftovers, one stretching track */
.pub-archive .pub-intro{
  display:grid;grid-template-columns:minmax(0,1fr);
  justify-content:center;align-content:center;justify-items:center;
  gap:0;padding:50px 3%;text-align:center;min-height:min(80svh,760px);
}
.pub-archive .pub-intro h2{width:100%;margin:0;justify-self:stretch}

/* Folder above, label below, title exactly at the center */
.pub-archive .pub-entry{
  display:grid;grid-template-rows:minmax(0,1fr) auto minmax(0,1fr);
  justify-items:center;row-gap:clamp(18px,3vw,44px);
  max-width:100%;padding:12px;border:0;background:transparent;border-radius:20px;
}
.pub-archive .pub-entry .pub-folder{align-self:end;width:clamp(100px,min(15vw,24svh),225px);margin:0}
.pub-archive .pub-entry .entry-action{align-self:start}

/* Title and watermark share one typographic definition */
.pub-archive :is(.pub-name,.pub-backdrop-text){
  font:800 var(--pub-title-size)/.98 Jakarta,DM,sans-serif;
  letter-spacing:-.075em;padding-inline-end:.075em; /* cancels the trailing negative spacing */
  text-transform:uppercase;text-wrap:balance;
}
```

#### `publications.js` structure

The file keeps its IIFE. A DOM-free helper block comes first. When `document` is undefined (Node tests), the file exports the helpers and returns before touching the DOM; in the browser nothing changes at the script-tag level.

```js
// pure, exported for tests when `typeof document === 'undefined'`
const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth  = x => x * x * (3 - 2 * x);
const ENTRANCE_END = 0.5, STAGGER_MS = 90, TAU_MS = 130, DRIFT_MAX = 24;

function phaseFor(e)                // 'entrance' | 'showcase'
function entranceOpacity(e)         // folder + label
function markProgress(e)            // watermark in / title out
function titleOpacity(e)            // 1 - markProgress(e)
function headerTarget(e)            // FEATURED WORKS, Counter, Browse, toolbar
function posterTarget(e)            // posters
function isInteractive(target)      // target >= 0.5
function follow(v, target, dtMs, tauMs = TAU_MS)   // damped follower
class DelayLine { push(t, v); at(t) }              // bounded history
function staggerDelay(kind, k)      // ms: header 0, poster (min(k,2)+1)*90, toolbar 270
function driftTarget(px, py, rect, max = DRIFT_MAX) // {x, y}, |v| <= max
function markTransform(s, drift)    // {x, y, scale} from showcase progress s
function layoutMode(wide, reduced, paused) // 'pinned' | 'row'
function counterLabel(index, total) // 'NN / 10'
function clampIndex(i, n)
function focusTarget(opener, heading, usable) // opener if usable, else heading
```

DOM part (changed or added functions):

| Function | Change |
|---|---|
| `paint()` | Computes `e`, `s`; writes entrance, title and watermark opacity; sets `entry.inert`/`cue.inert` from `phaseFor(e)`; updates targets and pushes into the delay line; sets `data-phase`; returns early when a dialog is open. |
| `renderReveal(now)` | rAF loop for followers. Writes opacity/transform inline for header, toolbar, folders and cards; sets `inert` from `isInteractive(target)`. |
| `renderMark()` | Writes `transform` and `opacity` of `.pub-backdrop-text` from `markTransform` and the current drift. |
| `onPointerMove` / `onPointerLeave` | Pointer drift target for the watermark; ignored for touch or when not pinned. |
| `openLibrary` / `library close` | Record the Return_Point (scrollY, scrollLeft, opener); on close restore scroll, `paint()`, then `restoreFocus`. |
| `openArtwork` / `viewer close` | Record `viewerOpener`; on close `restoreFocus`. |
| `measure()` | Also toggles the watermark `hidden` state, clears reveal styles when leaving the pinned layout. |
| `artworkCard()` | Adds `img.onerror` handling. |

## Data Models

```ts
// existing, unchanged (publications/manifest.js)
type Publication = { file: string; title: string; category: string; width: number; height: number };
declare const publicationManifest: Publication[];   // 32 entries

// fixed in publications.js (unchanged indexes)
const FEATURED_INDEXES = [8,12,2,0,1,7,18,19,9,11];  // 10 featured posters

type Phase = 'entrance' | 'showcase';                 // written to .pub-run[data-phase]
type Layout = 'pinned' | 'row';

interface ScrollState {
  e: number;           // entrance progress 0..1
  s: number;           // showcase progress 0..1
  coordinate: number;  // s * (total-1), existing
  active: number;      // Math.round(coordinate), existing
}

interface RevealState {
  target: { header: number; poster: number };   // functions of e
  value: Map<Element, number>;                  // damped follower values
  history: DelayLine;                           // <= 64 samples, <= 1000 ms
}

interface Drift { x: number; y: number; tx: number; ty: number }   // |x|,|y|,hypot <= 24

interface ReturnPoint {
  top: number; left: number;     // scrollY and poster-row scrollLeft
  opener: HTMLElement;           // Entrance_Target or Browse_Button
  active: number;                // Counter index at open time (for verification)
}
```

Constants:

| Name | Value | Meaning |
|---|---|---|
| `ENTRANCE_END` | 0.5 | Entrance becomes inert, header interactive |
| `STAGGER_MS` | 90 | Within 60 to 120 ms (Req 16.2) |
| `TAU_MS` | 130 | Settle (98%) at 520 ms (Req 16.1) |
| `DRIFT_MAX` | 24 px | Pointer drift cap (Req 15.3) |
| `WM_TRAVEL` | 96 px | Watermark scroll travel (Req 15.1) |
| `WM_SCALE` | 0.06 | Watermark scale gain (Req 15.2) |
| `MIN_TARGET` | 44 px | Touch target (Req 13.1) |

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

After the prework reflection, the per-criterion properties were merged where one implied another. For example, "entrance fades out", "watermark fades in" and "title and watermark are complementary" became Property 1; "Entrance out of tab order", "Browse hidden in Entrance" and "off-screen posters out of tab order" became Property 2; "arrow keys in viewer", "arrow buttons", and "disabled at ends" became Property 7. Properties 11 to 13 run in a real browser because they depend on layout, focus and scrolling; the others run on the pure helpers in `publications.js`.

### Property 1: Entrance and watermark curves are bounded, monotone and complementary

*For any* entrance progress `e` in [0, 1] and any `e1 <= e2` in [0, 1]: `entranceOpacity`, `titleOpacity`, `markProgress`, `headerTarget` and `posterTarget` return values in [0, 1]; `entranceOpacity` and `titleOpacity` are non-increasing; `markProgress`, `headerTarget` and `posterTarget` are non-decreasing; and `titleOpacity(e) + markProgress(e) = 1`.

**Validates: Requirements 5.2, 15.2, 15.5**

### Property 2: Interactivity follows visibility

*For any* entrance progress `e` in [0, 1]: the Entrance button and scroll cue are inert if and only if `e >= ENTRANCE_END`; the header (Counter, Browse_Button) and toolbar are inert if and only if `headerTarget(e) < 0.5`; a poster is inert if and only if `posterTarget(e) < 0.5` or its lane distance exceeds 0.96. The Entrance and the header are never both interactive, and for `e < ENTRANCE_END` no poster is interactive.

**Validates: Requirements 1.1, 5.6, 5.7, 7.6, 11.3, 16.5**

### Property 3: Layout selection

*For any* combination of viewport width, viewport height, reduced-motion flag and paused flag, `layoutMode` returns `pinned` if and only if the width is at least 900, the height is at least 570, reduced motion is off and motion is not paused; otherwise it returns `row`.

**Validates: Requirements 1.3, 12.1, 12.6**

### Property 4: Damped follower never jumps and settles in 400 to 800 ms

*For any* start value `v0` in [0, 1], any target in [0, 1] and any frame step `dt` in (0, 50] ms: one `follow` step moves the value toward the target without overshoot and by at most `1 - exp(-dt/tau)` of the remaining distance, and a step input from 0 to 1 sampled at `dt = 16.7` ms first reaches 98% at a time between 400 ms and 800 ms. In particular, the first frame after a 0-to-1 step is below 1.

**Validates: Requirements 16.1, 16.4**

### Property 5: Stagger delays are in range and ordered

*For any* poster index `k` in 0..9: the delay between consecutive poster slots is `STAGGER_MS`, which is between 60 and 120 ms; poster delays are non-decreasing in `k`; and the header delay is strictly less than every poster delay.

**Validates: Requirements 16.2**

### Property 6: Reveal is a function of scroll position and is reversible

*For any* sequence of entrance progress values `e1 ... en` and a settle time of at least `maxDelay + 4*tau` after the last value, the follower state equals the state obtained by applying only the last value `en` directly; in particular, scrolling to any `e` and back to `e0` returns every revealed element to its `e0` state.

**Validates: Requirements 1.5, 16.3**

### Property 7: Counter, stepping and end-stop buttons

*For any* collection length `n` in 1..32, any current index `i` in 0..n-1 and any step in {-1, +1}: `clampIndex` returns an index in 0..n-1 that differs from `i` by at most 1; `counterLabel(i, n)` equals the zero-padded two-digit pair `pad(i+1) + " / " + pad(n)`; the previous button is disabled if and only if `i = 0`, and the next button is disabled if and only if `i = n-1`. *For any* scroll coordinate, the active index is `round(coordinate)` and is non-decreasing in scroll offset.

**Validates: Requirements 1.2, 6.2, 6.3, 6.5, 6.6, 6.7, 11.4**

### Property 8: Pointer drift is capped and eased

*For any* pointer position and stage rectangle, `driftTarget` returns a vector whose length is at most 24 CSS px (and each axis at most 24). *For any* current drift and target, repeated `follow` steps never move the drift farther from the target and converge to it, and *for any* pointer outside the stage rectangle the target is still within the cap.

**Validates: Requirements 15.3**

### Property 9: Watermark transform is anchored, slower than the posters and scroll-only

*For any* showcase progress `s` in [0, 1]: `markTransform(0, drift0)` equals the identity transform (so the watermark starts at the title center); the scale is non-decreasing in `s`; and *for any* scroll distance of at least the stage height, the watermark's vertical rate `|dy/dscroll|` is below 10% of the poster rate `0.5 / 0.53` in the pinned layout. The produced style object contains only `transform` and `opacity`.

**Validates: Requirements 5.1, 14.5, 15.1, 15.2, 15.4**

### Property 10: Focus fallback

*For any* opener and any result of the "is usable" check: `focusTarget` returns the opener if and only if it is usable, and returns the Publications_Section heading otherwise.

**Validates: Requirements 9.8, 10.7**

### Property 11: Entrance and watermark centering across widths (browser)

*For any* viewport width in 360..1920 and height in 570..1200: the folder, title, label and scroll cue share one vertical axis equal to the horizontal center of the content box (difference at most 1 px); the title's left and right margins differ by at most 2 px; the title center equals the stage center vertically (difference at most 2 px); at 600 px and wider the title is a single line; the title and the watermark (at `e = 0`, forced visible) have centers within 1 px of each other; and at widths below 600 px no title line extends beyond the viewport.

**Validates: Requirements 3.4, 13.2, 13.3, 14.1, 14.2, 14.3, 14.4, 14.5**

### Property 12: Gallery return round trip (browser)

*For any* page scroll position inside the section and any Opener (Entrance_Target when `e < 0.5`, otherwise Browse_Button): opening the Gallery and closing it by the close button or by Escape restores `scrollY` exactly, restores the Counter value and active poster that were shown, and leaves focus on the Opener (or on the section heading when the Opener is not usable), without any visible scrolling.

**Validates: Requirements 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 12.4**

### Property 13: Modal focus containment and scroll lock (browser)

*For any* number `n` of Tab and Shift+Tab presses (0..60) while the Gallery or the Poster_Viewer is open: the focused element stays inside the open dialog; the page `scrollY` does not change under wheel, touch-pan or keyboard scrolling; and content outside the dialog is not reachable by pointer hit-testing.

**Validates: Requirements 10.2, 10.3, 10.4, 10.8**

### Property 14: Gallery cards carry title, category and lazy images

*For any* manifest entry rendered by `artworkCard`, the card shows the entry's title and category text and its image has `loading="lazy"`, a non-empty `alt`, and explicit `width` and `height`.

**Validates: Requirements 8.2, 8.7**

### Property 15: Stylesheet scope

*For any* rule in `publications.css` (including rules inside `@media`), every selector in its selector list begins with `.pub-archive`, `#publication-library` or `#pub-viewer`. The only permitted exceptions are the two scroll-lock rules `body:has(#publication-library[open])` and `body:has(#pub-viewer[open])`, and the `@media` conditions themselves.

**Validates: Requirements 17.1, 17.6**

### Property 16: Focus ring contrast

*For any* background color in the section palette (`#fff8ee`, `#fffaf5`, `#fbe6d4`, `#fff7ec`, `#fff4e6`, `#ffdfbe`, `#fff5e8`) the contrast ratio between the focus outline color and that background is at least 3:1.

**Validates: Requirements 11.2**

## Error Handling

| Situation | Handling |
|---|---|
| `publicationManifest` missing or not an array | Guard at the top of the IIFE. The Featured track and Gallery stay empty, the Browse_Button and Entrance button are disabled with `aria-disabled="true"`, and `console.warn` records the cause. Other scripts are unaffected. |
| Featured index out of range | `featured` is built with `.filter(Boolean)`. The Counter uses `featured.length`, and a warning is logged if the length is not 10. |
| A required DOM node is missing | `querySelector` results are validated once. If a required node is null the script logs a warning and returns before registering listeners. |
| Poster image fails to load (`error` event) | The card keeps its caption and button. The `<img>` is replaced by a block with the title text and `role="img"`; the viewer shows "Image unavailable" in `.pub-view-image` instead of a broken image. |
| `showModal()` throws (`InvalidStateError`) or is missing | Wrapped in `try/catch`; when missing, the `open` attribute is set and a Close handler removes it. A failed open does not record a Return_Point. |
| Gallery `close` fires with no Return_Point | Handler returns early (existing guard). |
| Opener removed, hidden, disabled or inside `[inert]` at close | `focusTarget` falls back to `#pub-title` (`tabindex="-1"`). Focus is applied with `preventScroll:true`. |
| `ResizeObserver` or `IntersectionObserver` missing | Layout falls back to the Row layout (`measure()` is forced to `row`), the section is fully usable without scroll-driven motion. |
| `matchMedia` change events | `measure()` recomputes everything, clears inline reveal styles in the Row layout and cancels pending animation frames. |
| Zero-height stage (hidden or detached) | All divisors use `Math.max(1, ...)` as today; `e` and `s` clamp to [0, 1]. |
| Page scrolled while a dialog is open | `paint()` returns early. After close, scroll is restored first, then `paint()` runs once. |
| Rapid scroll direction changes | Targets are always recomputed from the current `scrollY`; the delay line is bounded to 64 samples, so memory cannot grow. |
| Touch or pen pointer | Pointer drift ignores events whose `pointerType` is not `mouse`, and is off unless `(hover:hover) and (pointer:fine)` matches. |
| Fonts load late | `document.fonts.ready` already triggers `measure()`. The title uses `cqi`, so the layout is stable regardless of the font fallback width. |

## Testing Strategy

### Approach

The section is mostly layout, focus and scroll behavior, which only a real browser can verify, but its motion model and state logic are pure functions. The strategy therefore has three layers.

- **Property-based tests** on the pure helpers (Properties 1 to 10, 14, 15, 16). Library: `fast-check`, run with Node's built-in `node:test` runner. `publications.js` exports its helpers when `document` is undefined, so tests `require('../dist/publications.js')` without a DOM.
- **Browser tests** with `@playwright/test` using the installed Chrome (`channel: 'chrome'`, no browser download). They cover Properties 11, 12 and 13 with `fast-check` generating widths, scroll positions and Tab counts through `page.evaluate`, and all example-based criteria.
- **Scope checks** (git diff and CSS parse) that guard Requirement 17.

Property-based testing is appropriate here because the helpers are pure functions with large input spaces (progress values, frame steps, pointer positions, viewport sizes). It is not used for static copy checks (title text, labels, ARIA attributes), single-event behaviors, or the reduced-motion switch; those are example tests.

New test files live outside the deployed folder:

```
matt-mondares/package.json              devDependencies pinned: fast-check, @playwright/test
matt-mondares/tests/unit/*.test.js      node:test + fast-check (pure helpers, CSS scope, contrast)
matt-mondares/tests/e2e/*.spec.js       Playwright (layout, focus, dialogs, reduced motion)
```

### Property test configuration

- Minimum 100 iterations per property (`fc.assert(..., { numRuns: 100 })`). Browser properties (11, 12, 13) also use 100 runs, reusing one page and mutating the viewport or scroll position between runs.
- Each property is implemented by exactly one property-based test.
- Each test carries a tag comment in this format:
  `// Feature: creative-publications-archive, Property N: <property text>`

### Unit and example tests

| Area | Examples | Requirements |
|---|---|---|
| Copy and structure | Section name, Gallery heading, watermark text, "Explore all 32 publications ↗", "Browse all 32 ↗", "Scroll to explore", no "Visual Archive" or "Publication Archive", Entrance contains four items only, accessible names, `aria-haspopup`, heading name when the Entrance is inert | 2.x, 3.3, 3.5, 4.1 to 4.5, 7.2, 7.4, 8.6 |
| Entrance interaction | Click, tap, Enter, Space open the Gallery; hover and focus change the label background | 4.3, 4.7 |
| Showcase | 10 posters; poster click opens the viewer; viewer arrows; arrow buttons disabled at the ends; focus on an off-position poster scrolls it into view; Counter change does not move focus | 6.1, 6.4, 6.8, 11.5 |
| Reveal | At `e = 0` no header or poster is visible; mid-scroll opacity is strictly between 0 and 1; scrolling back restores the Entrance | 1.1, 1.5, 16.x |
| Watermark | Computed `pointer-events:none`, `aria-hidden`, behind posters, inline style keys limited to `transform` and `opacity`, no layout-shift entries during a scripted scroll and pointer sweep | 5.3 to 5.5, 15.4 |
| Dialogs | Focus enters the Gallery; Escape closes the viewer only; Escape closes the Gallery; close button; Gallery grid starts at top on reopen; viewer close returns focus; scroll lock engaged and released | 8.x, 9.x, 10.x |
| Reduced motion and narrow | `emulateMedia({ reducedMotion: 'reduce' })` gives the Row layout, no `scroll-hint` animation, no inline watermark or reveal styles, Browse and Counter visible, instant scroll restore; toggling the media feature at run time switches layout without reload; 390 px has no horizontal overflow and Gallery is a single column | 12.x, 13.x, 15.6, 15.7 |
| Touch targets | Every button in the section and both dialogs is at least 44 by 44 px at 390 and 1440 px (the Entrance button and Browse button included) | 4.6, 7.5, 13.1 |
| Scope | `git diff --name-only` equals the allowlist; `index.html` diff hunks fall inside the publications region and the diff touches no `<nav>` or other section; `style.css`, `app.js`, `work.*`, `sequence.*`, `publications/` are byte-identical to `HEAD` | 17.1 to 17.5, 17.7 |

### Viewport matrix

Property 11 samples widths 360 to 1920 at random, plus the fixed set 360, 390, 600, 760, 899, 900, 1280, 1366, 1440, 1920, and heights 570, 760 and 1024. Screenshots of the Entrance at 390, 1366 and 1440 and of the Showcase at 1440 are attached to the review for visual inspection, not pixel-compared.

### Verification of the root cause fix

A dedicated regression example asserts, for each fixed width, that the computed `grid-template-columns` of `.pub-intro` equals the content width minus padding, and that the entry center differs from the intro center by at most 1 px. Before the fix it fails with offsets of 55.9 px (1440) and 84.7 px (1920).

### Open questions for review

1. **Scroll-lock selectors.** `body:has(#publication-library[open])` and `body:has(#pub-viewer[open])` start at `body`, so they are technically outside the three allowed roots. They exist in the file today and a dialog alone cannot stop keyboard or touch chaining from the header area. This design keeps them as the only documented exceptions. If you prefer a strict reading of Requirement 17.6, the alternative is a JS-only lock (wheel and touch handlers plus `overscroll-behavior`), which cannot stop keyboard scroll when focus is on the Close button.
2. **Watermark in the Row layout.** The design hides the watermark in the Row layout (narrow, short or reduced motion), where it would only repeat the title above the poster row. Requirements 15.6 and 15.7 are then satisfied because nothing moves. If you want it visibly rendered and static behind the poster row, that needs an extra non-scrolling wrapper around `.pub-window`.
3. **Tests outside `dist/`.** `package.json` and `tests/` are new files in `matt-mondares/`, outside `dist/`, and are not deployed. If you do not want a Node toolchain in the repository, the property tests can be dropped and only browser example tests kept.
4. **Section name through `aria-label`.** The heading `#pub-title` gets `aria-label="Creative Publications"` so it keeps its name when the inner button is inert. This differs slightly from the previous markup, where the heading's name came from the button content.
