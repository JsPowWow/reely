---
name: reely
description: The home of the reely packages and the docs of @reely/dommy, drawn as the pit wall of a race: timing screens, split-flap boards, a start-finish line.
colors:
  asphalt: "#e9edf1"
  panel: "#ffffff"
  graphite: "#182028"
  pit: "#0d1115"
  pit-raised: "#19212a"
  pit-line: "#2e3a46"
  pit-slate: "#8d9cab"
  slate: "#5b6b7a"
  line: "#cbd2d9"
  signal: "#f5c518"
  signal-ink: "#9c6d00"
  flag: "#d64545"
  flag-ink: "#b83a3a"
  code-text: "#e4e7eb"
typography:
  display:
    fontFamily: "'Big Shoulders Display', 'Arial Narrow', sans-serif"
    fontSize: "clamp(3.25rem, 6.6vw, 5.5rem)"
    fontWeight: 800
    lineHeight: 0.92
  headline:
    fontFamily: "'Big Shoulders Display', 'Arial Narrow', sans-serif"
    fontSize: "clamp(2.5rem, 5vw, 4rem)"
    fontWeight: 800
    lineHeight: 1
  title:
    fontFamily: "'Big Shoulders Display', 'Arial Narrow', sans-serif"
    fontSize: "clamp(2rem, 4vw, 3rem)"
    fontWeight: 800
    lineHeight: 1.05
  subtitle:
    fontFamily: "'Big Shoulders Display', 'Arial Narrow', sans-serif"
    fontSize: "1.75rem"
    fontWeight: 800
    lineHeight: 1.1
  chapter:
    fontFamily: "'Big Shoulders Display', 'Arial Narrow', sans-serif"
    fontSize: "clamp(1.75rem, 3.2vw, 2.25rem)"
    fontWeight: 800
    lineHeight: 1.05
  readout:
    fontFamily: "'Big Shoulders Display', 'Arial Narrow', sans-serif"
    fontSize: "2.75rem"
    fontWeight: 800
    lineHeight: 1
    fontFeature: "tnum"
  readout-phone:
    fontFamily: "'Big Shoulders Display', 'Arial Narrow', sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1
    fontFeature: "tnum"
  card-name:
    fontFamily: "'Big Shoulders Display', 'Arial Narrow', sans-serif"
    fontSize: "clamp(0.8125rem, 17cqi, 1.375rem)"
    fontWeight: 800
    lineHeight: 1
  lead:
    fontFamily: "'Atkinson Hyperlegible', system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "'Atkinson Hyperlegible', system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
  note:
    fontFamily: "'Atkinson Hyperlegible', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
  label:
    fontFamily: "'Atkinson Hyperlegible', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.3
  code:
    fontFamily: "'JetBrains Mono', ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  xs: "2px"
  sm: "3px"
  md: "4px"
  lg: "6px"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "0.75rem"
  lg: "1rem"
  xl: "1.5rem"
  2xl: "2rem"
  gutter: "clamp(1rem, 4vw, 3rem)"
  band: "clamp(3rem, 7vw, 5.5rem)"
components:
  button-primary:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.md}"
    padding: "0.8rem 1.35rem"
  button-primary-hover:
    backgroundColor: "{colors.asphalt}"
    textColor: "{colors.graphite}"
  button-demo:
    backgroundColor: "transparent"
    textColor: "{colors.graphite}"
    rounded: "{rounded.md}"
    padding: "0.5rem 0.9rem"
  button-demo-hover:
    backgroundColor: "{colors.graphite}"
    textColor: "{colors.asphalt}"
  button-solid:
    backgroundColor: "{colors.graphite}"
    textColor: "{colors.asphalt}"
    rounded: "{rounded.md}"
    padding: "0.6rem 1rem"
  button-solid-hover:
    backgroundColor: "{colors.slate}"
  install-line:
    backgroundColor: "{colors.graphite}"
    textColor: "{colors.asphalt}"
    typography: "{typography.code}"
    rounded: "{rounded.md}"
    padding: "0.7rem 0.9rem"
  header:
    backgroundColor: "{colors.pit}"
    textColor: "{colors.code-text}"
  footer:
    backgroundColor: "{colors.pit}"
    textColor: "{colors.code-text}"
  rail-link:
    backgroundColor: "transparent"
    textColor: "{colors.slate}"
    rounded: "{rounded.md}"
    padding: "0.35rem 0.5rem"
  rail-link-current:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.graphite}"
  demo-panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.lg}"
    padding: "2rem 1.5rem"
  code-pane:
    backgroundColor: "{colors.graphite}"
    textColor: "{colors.code-text}"
    typography: "{typography.code}"
    rounded: "{rounded.lg}"
    padding: "1.25rem 0"
  place-plate:
    backgroundColor: "{colors.graphite}"
    textColor: "{colors.asphalt}"
    width: "2.5rem"
  place-plate-leader:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.graphite}"
  readout-value:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.md}"
    padding: "0.1em 0.35em"
  result-plate:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.graphite}"
    typography: "{typography.subtitle}"
    rounded: "{rounded.md}"
    padding: "0.6rem 0.9rem"
  failure-plate:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.md}"
    padding: "0.6rem 0.9rem"
  input-field:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.graphite}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0.55rem 0.7rem"
  memory-card-back:
    backgroundColor: "{colors.graphite}"
    textColor: "{colors.slate}"
    rounded: "{rounded.md}"
  memory-card-face:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.md}"
  memory-card-found:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.graphite}"
  dialog:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.lg}"
    padding: "1.75rem 1.5rem 1.5rem"
    width: "min(30rem, 100% - 2rem)"
---

# Design System: reely

## Overview

**Creative North Star: "The Pit Wall"**

The site is the timing wall of a race weekend, the world the library was built for (a race scoreboard with split-flap letters). It commits to that world rather than nodding at it: a pit-black wall carries the header, every opening band and the footer; names, sections and short titles are posted in capitals in the condensed display face, as a timing screen posts them; the logo is "reely" on split-flap tiles with the first one lit; a chequered start line closes every opening band and a finish line opens the footer; the home board stands on the wall itself, large, its write counts in one row under it; the packages are rows of one classification sheet, not a grid of cards. The light asphalt pages between the bands are where reading and live demos happen, so the drama stays on the wall and the reading column stays calm.

The rest of this document predates the pit wall in places: where it says "graphite band", read the pit; the rules below in **The Pit Wall Rules** win over anything older.

### The Pit Wall Rules

- **The wall is pit black** (`--pit`, #0d1115): the site header, the opening band of every page (home, a package, dommy, a game) and the footer. A second tier under the header (dommy's package strip) is pit-raised (#19212a). Text on the wall is asphalt, quiet text code-text or pit-slate (#8d9cab, 6.9:1), rules pit-line (#2e3a46). Code panes and the dark tiles stay graphite (#182028), a step lighter than the wall.
- **Posted, not said:** the site's sections in the header, a band's title (the home claim, dommy's thesis, a game's title), a guide page's title (docs, evolution, labs), the scoreboard's title, the footer's headings, a layer's label and the credits' heading are capitals in the display face, tracked 0.04 to 0.06em except band titles (-0.005em). Package names are identifiers and stay lowercase wherever they appear (a package page's title, the sheet, the footer). Claims that are whole sentences under a band (example headings, docs section headings) stay sentence case, and so does a message to the reader (a page not found, a page that failed), which may hold an address.
- **The lit plate:** the current section in the header is a signal plate the strip's full height, as the leader's row is lit on a timing tower; the row pointed at on the packages sheet is lit the same way. Nothing else on the wall is yellow but the primary action, figures and the logo's first tile.
- **Start and finish lines:** a hard-stopped chequer (`--chequer`: asphalt and pit squares, 0.5rem; 0.375rem on phones) runs 1rem tall across the foot of every opening band (0.75rem below 45em) and across the top of the footer. It is never used elsewhere, never shaded and never animated.
- **Scale:** a band title runs clamp(3.25rem, 7vw, 6rem) at 0.88 (the home claim clamp(3rem, 6.4vw, 6rem), 13ch), never beyond 6rem; on a phone clamp(2.125rem, 10vw, 3rem), so a 390px phone still shows the whole home board and its counts; between 45em and 68.75em, where the home claim has the band to itself, it runs clamp(3.5rem, 9vw, 5.25rem) at 18ch. The packages heading is the one exception at clamp(3.5rem, 9vw, 7.5rem), a poster over the sheet. Guide titles clamp(2.5rem, 5.5vw, 4.5rem) at 0.9 over a 4px graphite rule; docs section headings 2rem over a 2px graphite rule.
- **Corners:** 2px on everything that sits on the wall (tiles, language plates, the primary action, the install line, the board's pause); light-surface components keep their 3 to 6px.

### Logo

"reely" posted on five split-flap tiles, the first lit: the mark is that first tile alone, a signal tile with a pit "r". The letters are drawn, not set: 8-unit strokes on a 40 by 56 tile, x-height 30, the hinge a 1-unit line across each tile at its middle, over the letter as on a real flap. The paths live once in `src/site/site.logo.tsx` (`logoGlyphs`), and `site.logo.spec.tsx` holds the files in `public/brand/` to the same drawing, with no font in them.

- **Files** (`apps/free-dom/public/brand/`): `reely-mark.svg` (40:56); `reely-horizontal-dark.svg` and `-light.svg` (212:56, for dark and light grounds); `reely-stacked-dark.svg` and `-light.svg` (150:180, the mark at twice the size over the drawn letters without tiles); `reely-banner-dark.svg` and `-light.svg` (896:112, 8:1, the tiles at 1.75 times between two chequered fields, for trackside boards and other long strips seen from afar). The favicon (`public/favicon.svg`) is the mark squared: a 32-unit signal tile, its hinge at the middle, a 5.5-unit "r", sharp at 16 and 32px.
- **Colours:** lit tile #f5c518 over #e9b90c, hinge #a88600, letter #0d1115. Dark tiles on a dark ground #2b3743 over #222c36; on a light ground #1f2933 over #182028; hinge #0d1115, letters #e9edf1. The stacked word is #e9edf1 on dark and #182028 on light.
- **Clear space:** half a tile's width (20 units at the drawn size) on every side; the banner carries its own.
- **Minimum size:** the horizontal logo 72px wide (a tile 13px tall), the mark 16px; below that, use the mark alone.
- **Don't:** recolour the tiles, light a tile other than the first, set the letters in a font, drop the hinge, stretch, rotate, outline, shadow, or put the logo on a busy image; on yellow use the light version on a pit plate.

The site header shows the horizontal logo inline (2.25rem tall, 1.875rem on phones), hidden from screen readers; its link is named "reely". The link preview (`public/og.png`, 1200 by 630) is the logo, the home claim in capitals and one line on the pit, over a finish line; it is rendered from the logo files and the site's fonts, not drawn by hand.

**Former North Star: "The Timing Screen"**

The whole site reads like a race timing screen: an asphalt ground, graphite ink and bands, white panels where the live demos run, signal yellow for whatever is current, leading or posted, and flag red for the one kind of write that matters most. Every number that the reader might compare (DOM writes, sizes, times, places) is set in a condensed display face with tabular figures, as a timing tower would post it. The world is carried by palette, type and plates, not by a story: headings say plainly what they show. The site is built with the library it documents, so the visual system is there to make each live demo and its write count legible, not to decorate around them.

Density is that of a working tool: a docs rail, a demo beside its source, a write board under each demo. The board is the demo's footnote, not its rival: figures at 1.75rem (1.5rem on phones), what the first render built on one line, the four write counts in one row wherever the board is 19rem wide; only the pit band posts them large. The home page (`/`) opens on a graphite band, its copy set to the top beside the board: the headline of why to pick `@reely/dommy`, a lead of one paragraph, three measured figures, the button to dommy with links to the first docs page and down to the packages, the credits naming which package draws which part of the board, and a live split-flap scoreboard on a white panel; below it, every package on the same white plate, in the order they stack. Every other package has a page at its name (`/signals`, `/queue`): the same graphite band with the package name, why it exists, its install line and links, beside its measured facts as a timing sheet, then one live example on asphalt with its source, and the reference of everything it exports. The dommy page (`/dommy`) is the same world at a larger scale: a graphite band opens it with the thesis and the first live demo, plain example sections follow on asphalt, then a short note on what dommy is and is not yet, and a graphite band of measured figures sums it up and leads on; its API reference has a page of its own (`/dommy/api`), on asphalt under the package strip. A game (`/games/memory`) is a whole small app in the same world: a graphite band that leads with the game on its white panel, the title and one line above it, its write board beside it and the credits under it, then the story of how the game is built: an article in one reading column on asphalt, a headline, a lede in slate, an index of the chapters, eight chapters (rules, state, machine, time, card, leaderboard, dialog, wrap-up), each a title, prose and region-cut code from the running modules, and an ending over a hairline linking to the sources on GitHub. Nothing is lifted by shadow; depth is the step from asphalt to white panel to graphite band.

Motion answers the reader: the write board tints the nodes a change touched and fades the tint, controls shift colour in 120ms, and a memory card turns over in 360ms. The one thing that moves on its own is the home page's scoreboard, a live race the reader can pause; it stops while off screen or in a hidden tab, and under reduced motion its rows jump and its letters change without turning.

**Key Characteristics:**

- A pit-black wall for the header, every opening band and the footer; asphalt ground, white demo panels and graphite code panes between; flat, bordered with 1px hairlines.
- Names and short titles posted in capitals in the display face; a chequered start line under every opening band, a finish line over the footer; the logo on split-flap tiles.
- Signal yellow marks state (current page, leader, posted result, primary action), never fills a surface for decoration.
- Big Shoulders Display at weight 800 for headings and every posted number; Atkinson Hyperlegible for prose; JetBrains Mono only for code. In Russian, their Cyrillic stand-ins (see Typography).
- Small, even corners (2px on the wall, 3 to 6px on light surfaces); plates, not pills.
- Every live demo ships with its write board; every code pane is the module that runs.

## Colors

A cool graphite-and-asphalt neutral scale with two race signals: a yellow for state and a red for node writes.

### Primary

- **Signal Yellow** (signal): the current page plate in the rails, the leader's place plate, a posted result plate in a demo (the preview a field writes, a delivery, a rate), the lines added since the previous step in a code pane, a found pair of memory cards, the primary action button, and figures or rules on graphite bands. On light surfaces it is a fill under graphite text, never a text colour.
- **Signal Ink** (signal-ink): signal yellow darkened for marks on light surfaces (4.6:1 on the panel): the text-edit and attribute-edit pips and deltas on the write board, the odd-count mark in an evolution demo, list markers in docs prose.

### Secondary

- **Flag Red** (flag): only for nodes added or removed: the write board's pip and delta, and the tint that flashes on an inserted node. It is the costliest write, so it gets the only red. Red set as small text (a delta, a failed route) uses Flag Ink (flag-ink, #b83a3a, 5.7:1 on white); on the pit it lifts to #e56b6b (6:1).

### Neutral

- **Asphalt** (asphalt): the page ground, text on graphite bands, the primary button's hover fill.
- **Panel White** (panel): demo panels, dialogs, memory card faces, read-out boxes, inputs, failure plates, inline code, mobile rail chips.
- **Graphite** (graphite): body text on light surfaces, the site header, the dommy page's opening and figures bands, code panes, memory card backs, the dialog scrim (at 0.72), place plates, the solid button, the hollow pip and delta of moved nodes, the border of a failure plate, the focus ring on light surfaces.
- **Slate** (slate): secondary text on light surfaces (leads, claims, captions, board labels, idle rail links, placeholders), input borders, hover of solid graphite controls, row rules on graphite bands.
- **Hairline** (line): every 1px border and rule on light surfaces, and the dashed outline of a pending plate.
- **Code Text** (code-text): text in code panes and code chips, and quiet prose on graphite (header links, pitch, table captions and notes).

### Named Rules

**The Signal Is State Rule.** Signal yellow means "this one": current, leading, posted, or the one primary action. A yellow surface that does not answer "which one?" does not belong.

**The Signal Ink Rule.** Yellow as text or a small mark on asphalt or white is signal ink; pure signal is for fills under graphite text and for anything on graphite.

**The Flag Means Nodes Rule.** Flag red marks node insertions and removals and nothing else: no error states, no emphasis, no hover. A failure is a white plate with a 2px graphite border; a moved node is graphite and signal ink, because it is no new node.

## Dark theme

The pit wall at night. The wall itself does not change: the header, the opening bands, the footer, their tiles, plates and chequer are the same pixels in both themes, and so is the logo. What changes is the ground they stand on and everything written there.

**Choosing.** The site follows `prefers-color-scheme` until the reader turns the header's theme tile (a half-filled disc beside the languages; `aria-pressed` says whether the page is dark, lit in signal when it is). A choice that differs from the system is kept (`persisted`, key `reely.theme`) and set as `data-theme` on `<html>`; turning back to what the system asks for forgets it, so the site follows the system again. A short script in `index.html` reads the key before the first paint.

**Tokens.** Every themed colour is one `light-dark()` pair in `styles.css`, switched by `color-scheme`; a component names the role, never a theme, and writes no rule of its own for the dark.

| Token                         | Role                                             | Light                 | Dark                   |
| ----------------------------- | ------------------------------------------------ | --------------------- | ---------------------- |
| `--ground`                    | page                                             | #e9edf1               | #161d25                |
| `--panel`                     | demo panel, dialog, card face, input             | #ffffff               | #232d38                |
| `--ink`                       | text, strong rules, the solid button, focus ring | #182028               | #e9edf1                |
| `--slate`                     | secondary text, input borders                    | #5b6b7a               | #a3b1be                |
| `--line`                      | hairlines                                        | #cbd2d9               | #3a4754                |
| `--pane` / `--pane-line`      | code panes and their edge                        | #182028 / #182028     | #0f1418 / #3a4754      |
| `--plate`                     | a dark plate carrying a number                   | #182028               | #3f4d5b                |
| `--signal-ink`                | yellow as text or a small mark                   | #9c6d00               | #f5c518                |
| `--flag` / `--flag-ink`       | node writes: mark / text                         | #d64545 / #b83a3a     | #e56b6b / #f08c8c      |
| `--tint-edit` / `--tint-node` | the write flash                                  | amber 0.2 / flag 0.13 | amber 0.16 / flag 0.16 |

`--graphite` and `--asphalt` are constants, for what is graphite or pale in both themes: text on a signal fill, the flap tiles, the card backs, a game's light gantry. Text and rules that must follow the theme use `--ink`; a signal fill always sets `color: var(--graphite)`, since ink is pale at night.

**Contrast.** `palette.spec.ts` holds every text pair of both themes to 4.5:1. In the dark: ink 14.4 on the ground and 11.9 on a panel; slate 7.8 and 6.4; signal ink 8.6 on a panel; flag ink 5.9; code text 14.9 on a pane; graphite on signal 10.1; asphalt on a plate 7.4. Slate stays above 5 on either write flash.

**Rules.** Elevation is still tone, not shadow: pit, then ground, then panel; code is a step below the ground, ruled off by a hairline. Signal and flag keep their meanings. A card back gains a slate edge, so it does not sink into the dark panel.

## Typography

**Display Font:** Big Shoulders Display, weight 800 (with Arial Narrow)
**Body Font:** Atkinson Hyperlegible, 400 and 700 (with system-ui)
**Label/Mono Font:** JetBrains Mono (with ui-monospace), code only

**Character:** a condensed, heavy timing-tower face for headings and numbers against a highly legible humanist sans for explanation; mono appears only where the reader is looking at code that runs.

**In Russian** (`:root:lang(ru)`), where neither face has Cyrillic: Fira Sans Extra Condensed 800 takes the display role and Golos Text 400/700 the body; mono stays. The site switches as a whole, live demos and games included: a demo's labels are words of `demo.words` (`say`, `t`, `word`), so its listing reads in English while its screen follows the language. Names that stay as they are (packages, identifiers) are code or marked `lang="en"`; `russian.pages.spec.tsx` fails on any other English on a Russian page.

### Hierarchy

- **Display** (800, clamp(3.25rem, 6.6vw, 5.5rem), 0.92; 2.75rem below 45em, at 14ch): the dommy page's thesis, max 11ch, balanced. The home headline is a step smaller, max 17ch (clamp(2.75rem, 5.4vw, 4.5rem); 2.5rem below 45em). The figures band title runs clamp(3rem, 7vw, 5rem) at 0.95.
- **Headline** (800, clamp(2.5rem, 5vw, 4rem), 1): dommy page example headings, which state the claim the example proves, balanced.
- **Title** (800, clamp(2rem, 4vw, 3rem), 1.05): docs and evolution page titles; evolution pairs it with a step number at clamp(5rem, 12vw, 8rem).
- **Subtitle** (800, 1.75rem, 1.1): section headings in docs prose, the guide ending, the wordmark.
- **Chapter** (800, clamp(1.75rem, 3.2vw, 2.25rem), 1.05): chapter titles in the game's article, balanced, 1rem above their prose; the labs' lab titles run the same step at clamp(1.75rem, 3vw, 2.25rem) and 1.1.
- **Readout** (800, 2.75rem, 1, tabular): write-board figures and a game's counters; the phone readout (2.25rem) takes over for a game's counters where its panel is under 24rem. A memory card's name is its own capped step (800, clamp(0.8125rem, 17cqi, 1.375rem), 1). Demo read-out boxes run 3.5rem, the opening demo up to 6rem, result plates 2rem, figures on the graphite band 2 to 3rem in signal.
- **Lead** (400, 1.1875rem, 1.55): the game article's lede in slate; the band pitch on a game's or package's opening band shares the size in code-text, at the body line height.
- **Body** (400, 1.0625rem, 1.5): prose at 62 to 68ch; leads and claims in slate at 1.125rem. Article prose (the game's story) runs at body size with a looser 1.65 line height, 68ch, paragraphs 1rem apart; its inline code sits on a panel-white plate (3px, 0.05em 0.3em) at 0.85em, and its links are bold graphite on a signal-ink underline offset 0.2em.
- **Note** (400, 0.9375rem): the credits on a graphite band (in code-text) and a game's status line (in slate); one step under body, never under label.
- **Label** (400, 0.875rem, 1.3): board labels, code captions, table heads, the keyboard hint; slate.
- **Code** (400, 0.8125rem, 1.6): code panes, 0.75rem on phones; inline code at 0.85em on panel white, and on asphalt where it sits inside a white panel. Inline code has no ligatures (`=>` stays two characters) and a short snippet stays on one line; a snippet longer than a phone's line (`.wraps`), and code a demo shows, wrap.

### Named Rules

**The Posted Number Rule.** Any figure that changes or is compared (writes, sizes, times, places, step numbers) is set in the display face at 800 with tabular figures.

**The Mono Is Code Rule.** JetBrains Mono appears only for code: code panes, inline code, code chips in demo results, and the install line. Labels and numbers never borrow it.

**The Posted Capitals Rule.** What a timing screen would post (sections, band and guide titles, board and layer labels, footer headings) is capitals in the display face (see The Pit Wall Rules); sentences, identifiers and prose are never capitalised. There is still no small label above a heading: a posted label is the heading itself.

## Layout

Two frames. Guide pages (docs and evolution) are a 17rem rail beside a main column capped at 76rem, padded 2.5rem on top and by the gutter (clamp(1rem, 4vw, 3rem)) at the sides; the rail sits on a 1px hairline and stays in view as the page is read, a screen tall, scrolling on its own to a current link that starts below the screen. The dommy page is full-width bands whose content centres in an 80rem measure, each padded vertically by clamp(3rem, 7vw, 5.5rem) or more: a graphite opening band at 7fr to 5fr (thesis beside the first demo), example sections on asphalt divided by hairlines (heading, one paragraph, then demo beside source), and a graphite figures band whose table (max 56rem) carries a visible caption. The home and dommy opening bands are 7fr to 5fr, in three parts: thesis and lead, the live proof, then the rest (figures, actions, the home band's credits). On a wide page the proof stands beside the other two; below 68.75em it is one column in that order, so a phone meets the live demo before anything but the claim. Below 45em every opening band tightens (1.25rem on top, 2rem below, 1.25rem between its parts) and the header and package strip lose height: the live demo, on home the whole scoreboard with its counters, is on the first screen of a 390px phone, so a band's claim stays a short paragraph. On a package's page the same holds below 45em: the measured facts run inline in two or three short lines, and each live example puts its demo right under its title, its claim after the demo and before the source. After a package's first example (on the dommy page too) comes "Paste and run": a whole program of a few lines that imports that package alone, in the code pane with its copy button, since a demo's module speaks two languages through the site's own words and cannot be pasted. A game page opens on a graphite band in one centred column, and the game leads it. The title (headline size) and the pitch share one row above the panel; under 45em they stack and line up with the panel's edge. The board is the largest thing on the first screen: square, clamp(20rem, 100svh - 13.5rem, 36rem), so a shorter window shrinks it before it falls below the fold. From 68.75em the panel is three columns with the board in the middle: counters, buttons and status before it, the write board after it, each side 14rem, so the board is centred on the page. Narrower, the write board goes under the game. The credits, a wrapped row, and the band's note follow the panel at its width.

The story under the game is one reading column on asphalt: every block of the article is centred at a 46rem measure, the column padded clamp(3rem, 7vw, 5.5rem) on top, the gutter at the sides and clamp(4rem, 9vw, 7rem) at the bottom. Below 45em the band tightens and the board takes what the screen's height leaves (100svh - 19rem, at least 14rem), so all sixteen cards are on the first screen of a phone; the counters hold one row, beside their labels, or over them in a panel under 18rem, and the two buttons hold one row, a long label wrapping inside its button. The headline and lede stand 1.25rem apart, the chapter index 1rem under them; each chapter opens clamp(2.5rem, 5vw, 3.5rem) under the one before, its title 1rem above its prose at 68ch. A code pane sits a step apart from the prose around it (1.5rem above, 1.75rem below; a pending source holds 6rem at 1.5rem). The ending stands 2.5rem under a hairline, itself 2.5rem below the last chapter.

A live demo and its source sit side by side at 5fr to 7fr with a 1.5rem gap; the demo is sticky while the source scrolls, so the lines it lights are on screen with it. A lit line off the screen or folded away is named on the pane's edge (“highlighted: line 50”), only once the reader has used the demo. A long demo source folds to the part it is about, and starts at line 1 when fewer than ten lines would be folded above; long lines scroll sideways, never wrap. A demo of rows keeps the same split: a few short rows across the full measure only stretch, and push their source off the screen. Sections do not alternate for variety's sake. Below 68.75em they stack and the dommy page's opening band goes to one column. A game measures its own panel (a container query): where the panel is at least 38rem, an 11rem column of readouts, buttons and status stands before the board, the code disclosure under the board; narrower, the readouts and buttons sit in a bar above the board. At 60em and narrower (phones and tablets held upright) the evolution rail becomes a wrap of chips, at least 2.75rem, above the page and the docs rail folds into one native disclosure, closed, drawn as a bordered button that counts the topics and names the current one (“All topics (15) · Keyed lists”) and opens to the wrap of topic plates (the “Deeper” group ends with the way to the Memory game’s article), so the page keeps the first screen and the column its width. With a coarse pointer every rail row and plate is at least 2.75rem tall. A long topic’s contents (Advanced topics) stand under its lead, each section’s link over plates for its parts; at 60em and narrower they fold into the same bordered disclosure, which counts them (“On this page · 24”). Below 45em the demo stage tightens to 0.75rem. Below 36em the site header wraps to two rows: the wordmark and the languages on the first, the sections on the second.

Rhythm comes from a short set of gaps (0.25, 0.5, 0.75, 1, 1.5, 2rem) and 2rem between page blocks. Prose holds 62 to 68ch; docs headings sit 1rem above their block and closer to it than to what came before.

## Elevation & Depth

The system is flat. There is no box-shadow anywhere in the build; depth is tonal: asphalt ground, white panels on it with a 1px hairline, graphite bands and code panes as the darkest layer. The only gradients are functional (the scroll cue at the edges of a code pane, the fade and arrow over its right edge while a line runs past it, and the hinge line across a split-flap tile) or hard-stopped patterns with no shading (the chequer on a memory card's back). A dialog does not lift either: it is a white panel on a graphite scrim (graphite at 0.72), the page behind held still.

### Named Rules

**The Flat Screen Rule.** Surfaces never lift. To separate, change the tone (asphalt, panel, graphite) or draw a hairline; never add a shadow.

## Shapes

Small, even corners: 3px on the smallest plates (inline code, code chips, keys, a card back's frame), 4px on controls, inputs, plates, rail items, list rows and memory cards, 6px on the demo panel, code pane and dialog. Pips on the write board are round, filled for new writes and hollow for moves. Place plates run square-edged inside their 4px row. Bands and sections meet in straight edges. Borders are 1px hairline on light surfaces; state is drawn with heavier strokes: 3px underline for the header's current link, 4px signal-ink underline on an odd count, 4px signal left edge on an added code line, 2px graphite border on a failure plate and on the current mobile chip, 1px graphite outline inset 2px on a wrong pair of cards, 2px underline on a quiet disclosure, dashed hairline on a pending plate.

## Components

### Buttons

Plain and firm: a filled or outlined plate with bold text, no icon.

- **Shape:** gently squared (4px).
- **Primary:** signal fill, graphite text, display face at 1.5rem, padding 0.8rem 1.35rem. One per view, on graphite bands; hover turns it asphalt.
- **Demo:** transparent with a 1px graphite border and bold body text, padding 0.5rem 0.9rem; hover fills graphite with asphalt text; disabled keeps a hairline border and slate text.
- **Solid:** graphite fill, asphalt text; hover goes slate. The "back to start" action at 0.6rem 1rem in bold body; the one action a dommy page demo is about in the display face at 1.5rem (0.75rem 1.25rem), and 2rem in the opening demo.
- **Secondary link:** bold asphalt text on a 2px slate underline that turns signal on hover.
- **Transitions:** background and border colour in 120ms ease-out, only without reduced motion.

### Inputs / Fields

- **Style:** panel white, 1px slate border, 4px, body text, padding 0.55rem 0.7rem; slate placeholder. The label sits above in bold slate.
- **Focus:** the global 3px graphite ring, 2px offset.

### Install Line

The `npm i @reely/dommy` command: mono at 0.9375rem, asphalt on graphite, a 1px slate border at 4px, selectable in one click, with its copy button beside it.

### Copy Button

On every code pane, at the far end of its caption row, and beside every install line: a quiet text button (bold 0.875rem on a 2px underline, no fill, no icon), slate on light ground and code-text on graphite, its underline turning signal ink (signal on graphite) on hover. After a copy it reads "Copied" for two seconds, announced through a polite live region. It copies the whole listing, folded or not, without region markers.

### Navigation

- **Header (now):** a pit-black strip at least 3.75rem tall: the logo (inline, 2.25rem) leading home, then the sections in display capitals at 1.25rem (tracked 0.04em) as full-height cells, hover pit-raised, the current one a signal plate with pit text; then the language tiles (display 1.125rem, 2px, the shown one signal). Below 40em the sections take a second row, ruled off by pit-line, sharing its width. Focus is a 3px signal ring, inset on the section cells. The sections hold one row: below 26em the longer Russian names are set at 1rem, and at 0.875rem below 19em.
- **Footer:** after every page, a finish line (the chequer, 1rem), then on the pit: "reely" in display capitals at clamp(4rem, 10vw, 7.5rem) over one line on what the packages are; three groups headed in pit-slate display capitals over a pit-line rule: every package (lowercase, in columns), dommy's docs, evolution and API reference, and more (the game, labs, GitHub, npm), each a bold asphalt link on a pit-line underline that turns signal on hover; under a rule, that the site is built with reely and the licence. It stands outside `main`, in `SiteFrame` with the loading bar.
- **Package strip (now):** the wall's second tier on pit-raised: the package name in mono asphalt, then its pages in bold code-text with a 3px underline, pit-slate on hover, signal for the current page.
- **Header (before the pit wall):** a graphite strip with the display wordmark at 1.75rem and bold code-text links (Packages, Games, Labs, GitHub); hover lightens to asphalt over a slate 3px underline, the current part of the site gets a signal underline. Below 36em it wraps to two rows: the wordmark and the language plates on the first, the sections on the second.
- **Package strip:** under the header on a package with several pages (dommy: overview, docs, evolution, API), a white strip on a hairline: the package name in bold graphite, then slate bold links; hover graphite over a hairline 3px underline, the current page graphite over a signal-ink underline. Focus is the global graphite ring. Below 36em the name takes its own row and the pages share the next.
- **Rail:** idle links in slate, hover graphite, the current page a signal plate with graphite bold text. Docs groups are headed in slate display at 1.125rem; evolution steps carry a display number in a 2rem column.
- **Mobile:** rail items become white chips with a hairline; the current chip is signal with a 2px graphite border.
- **Pager:** bold underlined graphite links split left and right over a hairline; the last page closes with where to go next instead.

### Demo Panel and Write Board

The signature component. A white panel (6px, hairline) with the live demo on a stage, and under a hairline the write board, posted as a timing tower posts a time: "Built at first render" heads the board across the full row as a plain slate display figure, fixed for that render (a shuffled game may build another number the next time); the four kinds of write follow in a two-column grid, each count on split-flap tiles (the scoreboard's tiles, sized with the figure at 0.68em by 1.08em, asphalt digits on graphite, one tile per digit; a changed digit turns through two drum digits, under reduced motion it changes in place), a slate label beneath: text edits and attribute edits with a signal-ink pip and delta, nodes moved with a hollow graphite pip and graphite delta, nodes added or removed with a flag pip and delta. A count still at zero is quiet: the same tile in asphalt with a hairline hinge and a slate digit, at full graphite once the first write of its kind arrives. After a small change (up to 100 records) each touched element (for a text node, the element holding it) is tinted, the tint fading over 600ms ease-out: amber (`--tint-edit`) for edits and moves, pale flag (`--tint-node`) for inserted nodes; under reduced motion the tint holds still for the 600ms and goes. The tint is laid as an inset shadow over the element's own background, under its content; slate text stays 4.5:1 on it over the panel. A part that paints over its whole box (a memory card's faces) shows the change itself and takes no visible tint. A part of the stage that is not the demo, such as the code disclosure under a game's board, is marked unmetered (`data-meter='off'`): it is not counted, flashed or lit, and not part of the figure built. Nor is a `tabindex` change counted, flashed or announced: it only says where focus goes next.

**The Fill Is A Write Rule.** A write is marked by a fill, focus by a 3px graphite ring outside the box: the flash never draws an outline or a border, so a reader on the keyboard always knows where they are.

**The Phone Board Rule.** Below 45em the write board is a strip, under every demo and game: the first render's figure and its label on one line, then the four kinds of write, figures at 1.5rem and labels at 0.75rem: in one row from 22.5em, each pip hanging in the gap beside its label, and in two pairs below that. All five counters stay. At any width a write count too long for its column shrinks to fit it, never running into its neighbour.

A game's board is the page's point, so it stays compact beside it: one column of the same figures (1.75rem) left of a hairline from 68.75em, under the game one wrapping row of them, "Built at first render" taking a cell like the rest.

### Code Pane

Graphite, 6px, code-text mono at 0.8125rem/1.6, lines kept on one line and scrolled horizontally with a light edge showing where a line runs on. Lines added since the previous step get a 4px signal left edge and a 14% signal wash. A slate caption above it names the module's file. Region markers are never shown.

**The folded listing:** only a demo's own module is folded; a snippet or a recipe quoted in prose (the docs' install lines and test, the story's regions) is shown whole. A demo listing of more than 30 lines shows 20: where lines are marked as new, the region with the most of them, led in by three lines; otherwise the module's `focus` region (`// #region focus` … `// #endregion`), which names what the section is about, shown whole and, when shorter than 20 lines, in the middle of them; without one, from the first exported PascalCase declaration, a demo module's component, with the comment above it (without one, from the first export; with no export, from the first line). A spec holds each demo pane to the name its section is about. When the pane starts past the first line, an italic code-text line at its top says how many are above. Under the pane a quiet disclosure, "Show all 86 lines" (bold slate on a 2px hairline underline; graphite over a signal-ink underline when hovered or open), opens it whole and then reads "Show fewer lines"; folding keeps the button in view. The folded lines stay put while the reader points at the demo: the bar below names a lit one that is folded away.

**The lit line:** pointing at an element of the demo beside the pane, or focusing it from the keyboard, lights the lines that create it (the opening tag or the factory call, through its props) with a 4px slate left edge (code-text would vanish into the page beside the pane) and a 10% code-text wash. A small change lights the lines of everything it touched for 600ms, as long as the nodes' tints show: over what is pointed at when the reader's own click or keystroke made it, and only while nothing is pointed at when the demo changes by itself. The wash fades in over 120ms only without reduced motion. Signal yellow stays for new lines: a lit new line keeps its signal edge and wash and takes the lit wash on top, so lit and new never read alike. When every lit line is off the screen, a graphite bar with a 3px code-text rule names the nearest one ("line 42") on that side of the pane, held at the screen's edge; the page is never scrolled for the reader. In a folded listing the bar also names a lit line that is folded away, underlined: clicking it opens the listing, and it stays for 2 seconds after the light goes out, long enough to reach it from the demo.

**The code that just ran:** a native disclosure under a game's board. Its summary is a quiet link: bold slate on a 2px hairline underline, graphite over a signal-ink underline when hovered or open. Open, one sentence above the pane says what the code did, its identifiers as inline code on asphalt (3px); the pane shows only the region that ran, its caption naming only the file.

### Story

How a game is built, told under it as an article: one reading column (see Layout) on asphalt. The headline is the display face at headline size (800, clamp(2.5rem, 5vw, 4rem), 1), balanced; the lede under it in slate at lead size. Then the chapter index, a navigation between two hairlines: every chapter title as a quiet link (slate on a hairline underline, graphite on signal ink when hovered) to its section, in two columns where 18rem each fits, one on a phone. Each chapter is a section with a chapter title, prose in article metrics, and the code it quotes: a code pane (the Code Pane above, its slate caption naming only the file) cut from the running module by its region markers, never a tidied copy; while the sources load, a slate line holds the pane's place. Links in the prose are bold graphite on a signal-ink underline; identifiers are inline code on panel white. The ending is a footer over a hairline, linking to the sources on GitHub.

### Credits

On a game's opening band, under the game: a code-text list at note size (0.9375rem) headed "The game is made with", one entry per package in a wrapped row, each a bold asphalt link on a signal underline (offset 0.2em) naming the package, then what part of the game it does (the flow, reactive state, the DOM, the timer, error reports). The home band's credits are the same list for the scoreboard, one entry per line under the copy.

### Timing Plates

Ranked rows (hairline, 4px) lead with a graphite place plate in the display face; the first row's plate is signal, and moves with whichever row leads. Read-out boxes are white with a hairline, display at 3.5rem. A posted result (a preview, a delivery, a rate) is a signal plate with display text at 2rem; not yet settled, it is a dashed hairline with slate text; a failed call is a white plate with a 2px graphite border and bold body text. A game's win posts its moves as a signal result plate (display 2rem) beside its place plate on the leaderboard. Result lists of code chips sit on graphite at 3px in mono.

### Memory Card

A card is a square button that turns over in place. The back is a graphite plate (4px), chequered as a finish flag in graphite mixed with slate (hard stops, quarter-card squares), with a slate hairline frame inset at 3px corners and a code-text display "r" at weight 800 on its own graphite plate; while a card may be turned, hovering turns its frame code-text. The pattern holds still. The board is a grid of four rows with one Tab stop; the arrows, Home and End move between cards, and each card's name tells its row and column. The face is white with a hairline: a graphite pictogram of the package drawn at a 2px round stroke, the slate `@reely/` scope under it, and the package name in the display face at 800. A found pair is posted as a signal plate under graphite text, scope included. A wrong pair waits to turn back while the board is busy, marked by a 1px graphite outline drawn inside its hairline (offset -2px), so the card keeps its size. The turn is a 3D flip of 360ms (cubic-bezier(0.22, 1, 0.36, 1)) and the face changes colour over 240ms, only without reduced motion; under it the card changes side in place.

### Dialog

A native modal dialog: a white panel (6px, hairline), min(30rem, 100% - 2rem) wide, over a scrim of graphite at 0.72; the page behind does not scroll. The title is display 800 at 2rem; actions sit in a row at the bottom, the one the dialog is about solid, the rest demo buttons. Escape, a click on the scrim or a button closes it.

### Packages Sheet

On the home page every package is one row of a classification sheet on asphalt, under a poster heading ("Packages", display 800 at clamp(3.5rem, 9vw, 7.5rem), capitals) and its slate lead. The sheet opens on a 4px graphite rule; each layer by dependency depth (a package sits one layer above the deepest reely package it is built on, measured by the build) is a block closed by a 2px graphite rule, its label in a 7rem column: "Layer" in slate capitals at 1rem over its number in display 800 at 4.5rem. A package is a row (hairline between rows) that opens its page: the slate `@reely/` scope over the name (display 800, 1.875rem, lowercase), what it is for (1rem, up to 42ch), its gzip size as a display figure at 2rem right-aligned with a slate "gzip", what reely packages it is built on in slate, and the version in slate tabular figures at the far end. Below 56em a row stacks: scope and name with the version and size at the right, then what it is for and what it is built on across the row; below 45em the layer's label heads its block on one line (number at 2.5rem).

Pointing at a row or focusing it lights it as the leader's row: a signal fill, its quiet text in graphite. What it stands on, however deep, takes a signal wash (24% signal over asphalt); every other row drops to 0.4 opacity. A row reached by its anchor from the credits gets a 2px signal-ink outline inside its edge. Fill and opacity move in 120ms ease-out, only without reduced motion. No row is featured and no row is a card.

### Package Facts

On a package's opening band, beside the name: a timing sheet of version, size and the packages it is built on. Labels in code-text, figures in signal at display 800 (clamp(2rem, 4vw, 3rem)), one slate rule per row; the packages it is built on are bold asphalt links to their pages. The name runs at display size with the `@reely/` scope stepped back above it in code-text at 0.4em. README and npm are links with a slate 2px underline that turns signal on hover, beside the install line.

### Home Figures

Across the foot of the home band, before its start line: a timing strip of three cells between two pit-line rules, ruled apart by pit-line verticals: what a JSX app of dommy ships (measured by the build), its third-party dependencies and how many packages there are, each a figure in signal at display 800 (clamp(2.75rem, 5vw, 4.5rem)) with its label beside it in code-text at 0.9375rem. Below 45em the cells stack, a 6.5rem figure column (2.5rem figures) beside each label, a rule between.

### What dommy is, and what it is not yet

On the dommy page, after the examples: an example-style heading and three short slate paragraphs (what it gives, how young it is, what is not there). No table, and no other library named.

### API Reference

The last section of a package page, and the whole of `/dommy/api`, where its title is the page's `h1` and every heading steps up a level. Built from the types each package publishes. Under the title and claim:

- **Filter:** a labelled search field (the input style, up to 24rem) with its count beside it in slate ("Showing 17 of 212"), announced politely. Names that contain what is typed, in any case, stay; Escape clears. A package with fewer than 12 names has no filter: it is read at a glance.
- **Index:** between two hairlines, one row per group of values: the group in slate, then each name a mono link on a hairline underline (signal ink when hovered). Types are not listed. It stands aside while filtering.
- **Values first,** under display headings at 1.75rem. Dommy's are grouped by where the source declares them (`reference.groups.ts`): Elements; Lists, conditions and async; Signals; Mount and setup; Router. Every other package has one group, "Functions and values".
- **Types last,** folded in a native `<details>` whose summary is the group heading with its count in slate, between hairlines. It opens when the address names a type, or when the filter matches one.

Entries stand flat on asphalt, parted by hairlines, with no card: the name in bold mono at body size, beside it, in slate, the subpath it comes from and a "Deprecated" plate (3px, slate border), and at the far end a bold "Source" link to GitHub; under them the signature on a graphite plate (6px, code-text mono), which wraps and never scrolls sideways; then the first paragraph of its JSDoc at 68ch, its identifiers as inline code on panel white. An entry without JSDoc ends at its signature; nothing stands in for a missing description. The factories per tag are one entry, "Tag factories": for HTML and for SVG, what they do said once, then each name as a white mono chip (3px, hairline) that opens its source. Every name is an anchor: the entry an address names has a 4px signal-ink underline under its name, a named chip a signal fill. In Russian the headings and labels are Russian, and what comes from the source stays English, marked so.

### Page Failed to Load

The site header, then in the guide column the title "This page failed to load.", a solid Retry button (it reloads) and a link to the packages. A tab opened before a deploy reloads once by itself and never loops.

### Console Echo

Under the logger's example, what reached the console is shown again as code on a graphite plate (6px), its last four lines in mono, under a small code-text title.

### Scoreboard

A split-flap board standing on the home band itself, with no white panel: the meter takes the wall's tones (`MutationMeter` with `onPit`), its write board in one row under the board (what the first render built, then the four counts; a quiet zero is an outlined tile). Above the board, its title in display capitals after a small flag-red live dot, and a bordered pause button that names what it will do (Pause, Resume). The board is pit-raised with a pit-line border (4px): a header row in pit-slate body text, then rows of a pit-line place plate (the leader's in signal), a car's colour bar, its name and its time on tiles. Tiles size with the board: 14 share the width left by the padding, the place column, the bar and every gap, up to 1.3rem wide, 1.62 times as tall (1.25 on phones, where the claim above is set in body size and tight too, so the whole field and its counts are on a 360 by 740 phone's first screen); the letters scale with them. Under 16rem the place column and the gaps tighten and the place header is left to screen readers. A changed letter turns through two drum letters, 55ms apart, each tile a little after the one before it; when a car passes another its row slides to its new place over 600ms. A race runs ten minutes, then the next one starts. The board's own writes are counted but not tinted, since its letters already show each change.

### Timing Sheet

Figures tables (docs sizes, the dommy page's size and speed band, the labs' comparison of signal cores): a visible caption, tabular figures right-aligned in the display face, one rule per row, labels left in body weight 400. Where a table compares candidates, the column that won has its head in bold graphite over a 3px signal underline; a table wider than a phone scrolls inside its own box, its caption held still. A game's leaderboard is the same sheet in a dialog: slate label heads, square-edged place plates (2.5rem by 2.25rem, display 1.75rem, the leader's in signal by CSS), moves right-aligned in display at 1.75rem, the date in display at body size (1.0625rem), the row of the win just posted on an asphalt wash.

## Do's and Don'ts

### Do:

- **Do** put the write board under every live demo, and show the module that renders it in a code pane beside it.
- **Do** set every posted figure in the display face at 800 (Big Shoulders Display; its Russian stand-in) with tabular figures.
- **Do** mark the current item with a signal plate or underline, and draw focus as a 3px graphite ring on light surfaces and a 3px signal ring on graphite.
- **Do** separate layers by tone and 1px hairlines (line on light, pit-line on the wall), and part sheets and sections with heavy graphite rules.
- **Do** move only in answer to the reader, with the home page's scoreboard as the one live exception, and under reduced motion drop transitions, fades and turns.

### Don't:

- **Don't** use box-shadow or any lift; the screen is flat.
- **Don't** set signal yellow as text on asphalt or white; use signal ink.
- **Don't** use flag red for anything but nodes added or removed.
- **Don't** use JetBrains Mono outside code, or a third accent hue.
- **Don't** round past 6px or use pill shapes.
- **Don't** add kickers or small labels above headings; capitals are for what is posted (The Posted Capitals Rule), never a tag over a heading.
- **Don't** put a white card around what stands on the wall when it can stand on the wall itself, or lay out anything as a grid of uniform cards.
- **Don't** use the chequer anywhere but a start or finish line, or gradients and glows for decoration.
