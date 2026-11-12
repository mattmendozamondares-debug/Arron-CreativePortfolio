# Requirements Document

## Introduction

This feature refines the Creative Publications section of the portfolio (`section#publications.pub-archive` in `matt-mondares/dist/index.html`, styled by `publications.css`, driven by `publications.js`). The section presents 32 publication posters, of which 10 are featured in a scroll-driven showcase.

The section follows the same scroll-down rhythm as the Mockup Design System section (`section#works.sequence`, driven by `sequence.js`): a centered title introduces the section, then work moves into view as the visitor scrolls. The section keeps its existing floating poster motion.

Scope is strictly the Creative Publications section and its three related dialogs: the all-publications gallery (`dialog#publication-library`), the poster viewer (`dialog#pub-viewer`), and the entrance, showcase and watermark inside `section#publications`. Navigation, the Mockup Design System section, other sections, and global styles are out of scope.

Findings from the codebase inspection that inform these requirements:
- The strings "Visual Archive" and "Publication Archive" were not found in `dist/`. The current heading, watermark (`.pub-backdrop`), and gallery heading (`#library-title`) all read "Creative Publications" in mixed case. Requirement 2 therefore codifies and verifies the single title, rather than assuming a rename is needed.
- The entrance action label currently reads "Explore all 32 ↗". The confirmed label is "Explore all 32 publications ↗".
- The entrance button, the persistent "Browse all 32 ↗" button, and the gallery dialog already exist. The gallery returns scroll position and focus to its opener on close. These requirements define the behavior to be verified and completed.

## Glossary

- **Publications_Section**: The `section#publications` element and its descendants, including the entrance, showcase, watermark, and dialogs listed in the Introduction.
- **Mockup_Section**: The `section#works` Mockup Design System section. It is the rhythm reference only and is not modified.
- **Section_Title**: The text "CREATIVE PUBLICATIONS", the single name for the Publications_Section.
- **Entrance**: The centered group of the orange folder icon, the Section_Title, and the Entrance_Label, shown before the showcase begins.
- **Entrance_Target**: The single interactive element that wraps the folder icon, the Section_Title, and the Entrance_Label.
- **Entrance_Label**: The visible text "Explore all 32 publications ↗" inside the Entrance_Target.
- **Watermark**: The Section_Title rendered as a faded, non-interactive backdrop behind the posters during the showcase.
- **Showcase**: The scroll-driven display of the 10 featured posters.
- **Featured_Poster**: One of the 10 publications shown in the Showcase.
- **Floating_Poster_Motion**: The existing motion in which Featured_Posters rise through the stage on alternating lanes and the floating folder decorations drift as the visitor scrolls.
- **Counter**: The position indicator in the form "NN / 10" showing the active Featured_Poster.
- **Browse_Button**: The persistent compact button labeled "Browse all 32 ↗" placed beside the Counter.
- **Gallery**: The full-screen dialog (`dialog#publication-library`) listing all 32 publications.
- **Poster_Viewer**: The dialog (`dialog#pub-viewer`) showing one publication at full size.
- **Opener**: The element that opened the Gallery (the Entrance_Target or the Browse_Button).
- **Return_Point**: The page scroll position and the active Featured_Poster recorded at the moment the Gallery opens.
- **Reduced_Motion_Preference**: The visitor's operating-system `prefers-reduced-motion: reduce` setting, or the site's existing paused-motion state.
- **Touch_Target**: The interactive area of a control, measured in CSS pixels.
- **Cream_Background**: The existing cream and light-peach background of the Publications_Section.

## Requirements

### Requirement 1: Scroll-Down Section Rhythm

**User Story:** As a visitor, I want the publications section to reveal itself the same way the Mockup Design System section does, so that the page feels consistent as I scroll.

#### Acceptance Criteria

1. WHEN the Publications_Section enters the viewport, THE Publications_Section SHALL display the Entrance centered in the viewport before any Featured_Poster is visible.
2. WHEN the visitor scrolls down from the Entrance, THE Publications_Section SHALL move the Featured_Posters into view in order, driven by scroll position.
3. WHILE the Showcase is active on a viewport at least 900 CSS pixels wide and at least 570 CSS pixels tall, THE Publications_Section SHALL keep its stage pinned to the viewport until the tenth Featured_Poster has been shown.
4. THE Publications_Section SHALL retain the Floating_Poster_Motion.
5. WHEN the visitor scrolls up, THE Publications_Section SHALL reverse the reveal so that the Showcase returns to the Entrance.
6. WHEN the visitor scrolls past the tenth Featured_Poster, THE Publications_Section SHALL release the pinned stage and allow normal page scrolling to the next section.

### Requirement 2: Single Consistent Title

**User Story:** As a visitor, I want the section to carry one name everywhere, so that I am never confused about what the section is called.

#### Acceptance Criteria

1. THE Publications_Section SHALL use the Section_Title "CREATIVE PUBLICATIONS" as its only name.
2. THE Publications_Section SHALL render the Section_Title in the Entrance as bold, uppercase, orange text.
3. THE Watermark SHALL display the text "CREATIVE PUBLICATIONS".
4. THE Gallery heading SHALL display the text "CREATIVE PUBLICATIONS".
5. THE Publications_Section SHALL contain no visible or accessible-name text reading "Visual Archive" or "Publication Archive".
6. THE Publications_Section SHALL expose the Section_Title through an accessible heading that labels the section landmark.

### Requirement 3: Entrance Presentation

**User Story:** As a visitor, I want a clear, short opening to the section, so that I understand what it contains before I scroll.

#### Acceptance Criteria

1. THE Entrance SHALL display a centered orange folder icon above the Section_Title.
2. THE Entrance SHALL display the Entrance on the Cream_Background.
3. THE Entrance SHALL contain only the folder icon, the Section_Title, the Entrance_Label, and a scroll cue, with no introductory paragraph.
4. THE Entrance SHALL fit within a single viewport height at widths from 360 to 1920 CSS pixels.
5. WHILE the Entrance is visible, THE Publications_Section SHALL display a scroll cue labeled "Scroll to explore".

### Requirement 4: Entrance Click Target

**User Story:** As a visitor, I want to open the full set of publications straight from the entrance, so that I can see everything without scrolling through the showcase.

#### Acceptance Criteria

1. THE Entrance_Target SHALL wrap the folder icon, the Section_Title, and the Entrance_Label as one interactive button.
2. THE Entrance_Target SHALL display the visible Entrance_Label "Explore all 32 publications ↗".
3. WHEN the visitor activates the Entrance_Target by click, tap, Enter, or Space, THE Publications_Section SHALL open the Gallery.
4. THE Entrance_Target SHALL have an accessible name that includes the Section_Title and the text "Explore all 32 publications".
5. THE Entrance_Target SHALL announce that it opens a dialog.
6. WHILE the viewport is 760 CSS pixels wide or narrower, THE Entrance_Target SHALL present a Touch_Target of at least 44 by 44 CSS pixels that includes the folder icon and the Section_Title.
7. WHEN the visitor hovers over or focuses the Entrance_Target, THE Entrance_Target SHALL display a visible change in the Entrance_Label background.

### Requirement 5: Title-to-Watermark Transition

**User Story:** As a visitor, I want the title to stay in place and fade into the background as posters rise, so that the section keeps its identity without competing with the work.

#### Acceptance Criteria

1. WHEN the first Featured_Posters begin to rise, THE Publications_Section SHALL keep the Section_Title horizontally and vertically centered in the stage.
2. WHILE the visitor scrolls from the Entrance into the Showcase, THE Publications_Section SHALL fade the Entrance folder icon and Entrance_Label out and the Watermark in, in proportion to scroll position.
3. WHILE the Showcase is active, THE Watermark SHALL render behind the Featured_Posters.
4. WHILE the Showcase is active, THE Watermark SHALL ignore pointer events and receive no keyboard focus.
5. WHILE the Showcase is active, THE Watermark SHALL be hidden from assistive technology.
6. WHILE the Showcase is active, THE Entrance_Target SHALL be removed from the tab order and the accessibility tree.
7. WHEN the visitor scrolls back to the Entrance, THE Entrance_Target SHALL return to the tab order and the accessibility tree.

### Requirement 6: Featured Showcase and Counter

**User Story:** As a visitor, I want to see the ten featured works one after another with a clear position indicator, so that I know how far through the selection I am.

#### Acceptance Criteria

1. THE Showcase SHALL present exactly 10 Featured_Posters.
2. WHILE the Showcase is active, THE Counter SHALL display the active Featured_Poster position in the form "NN / 10", with a zero-padded two-digit position.
3. WHEN the active Featured_Poster changes, THE Counter SHALL update to the new position.
4. WHEN the visitor clicks or activates a Featured_Poster, THE Poster_Viewer SHALL open showing that publication at full size.
5. WHILE the Poster_Viewer is open, THE Poster_Viewer SHALL provide previous and next controls scoped to the 10 Featured_Posters.
6. THE Showcase SHALL provide previous and next arrow buttons that move the active Featured_Poster by one position.
7. WHEN the first Featured_Poster is active, THE Showcase SHALL disable the previous arrow button, and WHEN the tenth Featured_Poster is active, THE Showcase SHALL disable the next arrow button.
8. WHEN keyboard focus moves to a Featured_Poster outside the active position, THE Showcase SHALL scroll that Featured_Poster into view.

### Requirement 7: Persistent Browse Button

**User Story:** As a visitor, I want a quick way to open the full set of publications at any point in the showcase, so that I can leave the featured selection whenever I want.

#### Acceptance Criteria

1. WHILE the Showcase is active, THE Browse_Button SHALL be visible beside the Counter.
2. THE Browse_Button SHALL display the visible label "Browse all 32 ↗".
3. WHEN the visitor activates the Browse_Button, THE Publications_Section SHALL open the Gallery.
4. THE Browse_Button SHALL announce that it opens a dialog.
5. THE Browse_Button SHALL present a Touch_Target of at least 44 CSS pixels in height.
6. WHILE the Entrance is the only visible content, THE Browse_Button SHALL be hidden from view and from the tab order.
7. WHEN the Browse_Button has keyboard focus, THE Browse_Button SHALL display a visible focus indicator.

### Requirement 8: All-Publications Gallery

**User Story:** As a visitor, I want a full-screen gallery of every publication, so that I can browse the whole body of work in one place.

#### Acceptance Criteria

1. WHEN the Gallery opens, THE Gallery SHALL display all 32 publications in a scrollable grid that fills the viewport.
2. THE Gallery SHALL display the title and category of each publication.
3. WHEN the visitor activates a publication in the Gallery, THE Poster_Viewer SHALL open showing that publication at full size, with previous and next controls scoped to all 32 publications.
4. WHEN the Gallery opens, THE Gallery SHALL start its grid at the top.
5. WHEN the visitor closes the Poster_Viewer that was opened from the Gallery, THE Gallery SHALL remain open.
6. THE Gallery SHALL provide a visible close button labeled "Close".
7. THE Gallery SHALL load publication images lazily so that opening the Gallery does not block interaction.

### Requirement 9: Gallery Close and Return

**User Story:** As a visitor, I want to land exactly where I was when I close the gallery, so that I do not lose my place on the page.

#### Acceptance Criteria

1. WHEN the Gallery opens, THE Publications_Section SHALL record the Return_Point.
2. WHEN the Gallery closes, THE Publications_Section SHALL restore the page to the recorded scroll position without visible scrolling animation.
3. WHEN the Gallery closes after being opened from the Browse_Button, THE Showcase SHALL show the same Featured_Poster and Counter value that were active when the Gallery opened.
4. WHEN the Gallery closes after being opened from the Entrance_Target, THE Publications_Section SHALL show the Entrance.
5. WHEN the visitor presses Escape while the Gallery is open and the Poster_Viewer is closed, THE Gallery SHALL close.
6. WHEN the visitor activates the close button, THE Gallery SHALL close.
7. WHEN the Gallery closes, THE Publications_Section SHALL return keyboard focus to the Opener without scrolling the page.
8. IF the Opener is no longer focusable when the Gallery closes, THEN THE Publications_Section SHALL move focus to the Publications_Section heading.
9. WHEN the visitor presses Escape while the Poster_Viewer is open above the Gallery, THE Poster_Viewer SHALL close and THE Gallery SHALL remain open.

### Requirement 10: Dialog Focus Management and Scroll Lock

**User Story:** As a keyboard or screen reader user, I want dialogs to manage focus correctly and lock the page behind them, so that I never lose context.

#### Acceptance Criteria

1. WHEN the Gallery opens, THE Gallery SHALL move keyboard focus to an element inside the Gallery.
2. WHILE the Gallery is open, THE Gallery SHALL keep keyboard focus inside the Gallery.
3. WHILE the Gallery is open, THE Publications_Section SHALL make the content behind the Gallery inert to pointer and keyboard interaction.
4. WHILE the Gallery is open, THE Gallery SHALL prevent the page behind from scrolling.
5. WHEN the Gallery closes, THE Gallery SHALL restore page scrolling.
6. THE Gallery SHALL expose a modal dialog role with an accessible name derived from its heading.
7. WHEN the Poster_Viewer closes, THE Publications_Section SHALL return keyboard focus to the element that opened the Poster_Viewer.
8. WHILE the Gallery is open and the visitor scrolls the Gallery grid, THE Gallery SHALL contain scroll chaining so that the page behind does not scroll.

### Requirement 11: Keyboard Operability and Focus Visibility

**User Story:** As a keyboard user, I want every control in this section to be reachable and visibly focused, so that I can use the section without a pointer.

#### Acceptance Criteria

1. THE Publications_Section SHALL make the Entrance_Target, the scroll cue, each Featured_Poster, the arrow buttons, the Browse_Button, the Gallery controls, and the Poster_Viewer controls operable by keyboard.
2. WHEN any interactive element in the Publications_Section has keyboard focus, THE Publications_Section SHALL display a visible focus indicator with a contrast ratio of at least 3:1 against adjacent colors.
3. WHILE a Featured_Poster is outside the visible range of the Showcase, THE Publications_Section SHALL exclude that Featured_Poster from the tab order.
4. WHEN the visitor presses the left or right arrow key while the Poster_Viewer is open, THE Poster_Viewer SHALL show the previous or next publication.
5. WHEN the Counter value changes, THE Publications_Section SHALL NOT move keyboard focus.

### Requirement 12: Reduced Motion and Static Fallback

**User Story:** As a visitor sensitive to motion, I want the section to respect my motion settings, so that I can read it comfortably.

#### Acceptance Criteria

1. WHERE the Reduced_Motion_Preference is active, THE Publications_Section SHALL replace the pinned scroll-driven Showcase with a horizontally scrollable row of the 10 Featured_Posters.
2. WHERE the Reduced_Motion_Preference is active, THE Publications_Section SHALL disable the Floating_Poster_Motion, the scroll-linked fade of the Section_Title, the scroll cue animation, and poster hover transforms.
3. WHERE the Reduced_Motion_Preference is active, THE Publications_Section SHALL show the Browse_Button and the Counter without requiring scroll-driven reveal.
4. WHERE the Reduced_Motion_Preference is active, THE Publications_Section SHALL restore the Gallery scroll position instantly on close.
5. WHEN the Reduced_Motion_Preference changes while the page is open, THE Publications_Section SHALL switch layouts without a page reload.
6. WHEN the viewport is narrower than 900 CSS pixels or shorter than 570 CSS pixels, THE Publications_Section SHALL use the same horizontally scrollable row as the reduced-motion layout.

### Requirement 13: Touch Targets and Mobile Usability

**User Story:** As a mobile visitor, I want controls that are easy to tap, so that I can use the section on a phone.

#### Acceptance Criteria

1. THE Publications_Section SHALL present every standalone button, including the arrow buttons, the Browse_Button, the Gallery close button, and the Poster_Viewer controls, with a Touch_Target of at least 44 by 44 CSS pixels.
2. WHILE the viewport is 390 CSS pixels wide, THE Publications_Section SHALL display the Entrance, the Counter, and the Browse_Button without horizontal page overflow.
3. WHILE the viewport is 390 CSS pixels wide, THE Section_Title SHALL fit within the viewport width without clipped characters.
4. WHEN the visitor swipes horizontally on the Showcase row in the narrow or reduced-motion layout, THE Showcase SHALL scroll the Featured_Posters and update the Counter.
5. THE Gallery grid SHALL reflow to a single column no wider than the viewport at widths below 480 CSS pixels.

### Requirement 14: True Centering of the Entrance

**User Story:** As a visitor, I want the folder, title, and button centered on the page, so that the opening looks balanced.

#### Acceptance Criteria

1. THE Entrance SHALL center the folder icon, the Section_Title, the Entrance_Label, and the scroll cue on the same vertical axis, which is the horizontal center of the viewport.
2. THE Section_Title SHALL render with equal left and right margins, with a difference of no more than 2 CSS pixels, at viewport widths from 360 to 1920 CSS pixels.
3. THE Section_Title SHALL scale with the viewport width so that it never overflows or clips, and SHALL stay on a single line at widths of 600 CSS pixels and wider.
4. THE Entrance SHALL center its content vertically within the stage.
5. WHILE the Section_Title fades into the Watermark, THE Watermark SHALL keep the same horizontal and vertical center as the Section_Title had in the Entrance.

### Requirement 15: Responsive Parallax Watermark

**User Story:** As a visitor, I want the faint background title to respond to my scrolling and pointer, so that the section feels alive and layered.

#### Acceptance Criteria

1. WHILE the Showcase is active, THE Watermark SHALL move vertically at a slower rate than the Featured_Posters in response to scroll position, producing a depth (parallax) effect.
2. WHILE the Showcase is active, THE Watermark SHALL shift slightly in scale or opacity in proportion to scroll position.
3. WHERE the visitor uses a fine pointer, THE Watermark SHALL shift by no more than 24 CSS pixels in response to pointer movement, with smoothed easing.
4. THE Watermark SHALL animate using only transform and opacity so that it does not trigger layout.
5. THE Watermark motion SHALL NOT change the Watermark color contrast so that Featured_Poster captions remain legible.
6. WHERE the Reduced_Motion_Preference is active, THE Watermark SHALL remain static and centered with no scroll or pointer motion.
7. WHILE the viewport uses the narrow or reduced-motion layout, THE Watermark SHALL remain static.

### Requirement 16: Smooth Showcase Appearance

**User Story:** As a visitor, I want the featured works header and posters to ease into view, so that nothing pops in abruptly.

#### Acceptance Criteria

1. WHEN the Showcase becomes active, THE Publications_Section SHALL fade in and translate the showcase header, which contains the "FEATURED WORKS" label, the Counter, and the Browse_Button, over a duration between 400 and 800 milliseconds with easing.
2. WHEN the Showcase becomes active, THE Publications_Section SHALL fade in the first Featured_Posters with a staggered delay of 60 to 120 milliseconds between posters.
3. THE Publications_Section SHALL drive the appearance in proportion to scroll position, so that it is fully reversible when the visitor scrolls back up.
4. THE Publications_Section SHALL NOT show the showcase header or any Featured_Poster at full opacity in a single frame at the moment the Showcase starts.
5. WHILE a showcase element is not yet visible, THE Publications_Section SHALL keep that element out of the tab order.
6. WHERE the Reduced_Motion_Preference is active, THE Publications_Section SHALL show the showcase header and posters without animation.
### Requirement 17: Out of Scope — No Changes Outside the Section

**User Story:** As the site owner, I want this work confined to the Creative Publications section, so that the rest of the portfolio remains unchanged.

#### Acceptance Criteria

1. THE implementation SHALL modify only markup, styles, and scripts that belong to the Publications_Section and its three dialogs.
2. THE implementation SHALL leave the site navigation unchanged.
3. THE implementation SHALL leave the Mockup_Section, including `sequence.css` and `sequence.js`, unchanged.
4. THE implementation SHALL leave all other sections, including About, Experience, Project archive, and the footer, unchanged.
5. THE implementation SHALL leave global styles in `style.css` and the shared script in `app.js` unchanged.
6. IF a requirement here appears to need a change outside the Publications_Section, THEN THE implementation SHALL scope the change to rules selected under `.pub-archive`, `#publication-library`, or `#pub-viewer`.
7. THE implementation SHALL leave the publication image assets and the publication manifest data unchanged.


