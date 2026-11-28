---
name: Komitaj
description: A browser game that teaches Git as a city transit map.
colors:
  line-blue: '#0067b1'
  line-red: '#d9070f'
  line-green: '#00803a'
  line-orange: '#f39200'
  line-purple: '#82358f'
  line-brown: '#7a4f2a'
  map-white: '#ffffff'
  platform-grey: '#f2f3f5'
  rule-grey: '#d4d7dc'
  ink: '#1f1d1e'
  ink-soft: '#55585f'
  ghost-grey: '#80848c'
  warm: '#b86800'
  board: '#1b1b1d'
  board-ink: '#f2f2ee'
  board-soft: '#a9abb1'
  board-amber: '#ffcc00'
  board-error: '#ff8a7a'
  night-ground: '#10151c'
  night-surface: '#171d26'
  night-ink: '#eceef1'
typography:
  display:
    fontFamily: 'Overpass Variable, Segoe UI, system-ui, sans-serif'
    fontSize: '2.5rem'
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: '-0.02em'
  headline:
    fontFamily: 'Overpass Variable, Segoe UI, system-ui, sans-serif'
    fontSize: '1.75rem'
    fontWeight: 800
    lineHeight: 1.15
  title:
    fontFamily: 'Overpass Variable, Segoe UI, system-ui, sans-serif'
    fontSize: '1.375rem'
    fontWeight: 800
    lineHeight: 1.2
  body:
    fontFamily: 'Overpass Variable, Segoe UI, system-ui, sans-serif'
    fontSize: '1.0625rem'
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: 'Overpass Variable, Segoe UI, system-ui, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 800
    lineHeight: 1.3
  mono:
    fontFamily: 'Overpass Mono Variable, ui-monospace, Cascadia Mono, monospace'
    fontSize: '14px'
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "'liga' 0, 'calt' 0"
rounded:
  tag: '4px'
  control: '6px'
spacing:
  '1': '4px'
  '2': '8px'
  '3': '12px'
  '4': '16px'
  '5': '24px'
  '6': '32px'
  '7': '48px'
components:
  button-primary:
    backgroundColor: '{colors.line-blue}'
    textColor: '{colors.map-white}'
    rounded: '{rounded.control}'
    padding: '8px 16px'
  button-secondary:
    backgroundColor: '{colors.map-white}'
    textColor: '{colors.ink}'
    rounded: '{rounded.control}'
    padding: '8px 16px'
  branch-label:
    backgroundColor: '{colors.line-blue}'
    textColor: '{colors.map-white}'
    rounded: '{rounded.tag}'
    height: '26px'
  here-tag:
    backgroundColor: '{colors.line-red}'
    textColor: '{colors.map-white}'
    rounded: '{rounded.tag}'
    height: '28px'
  file-chip:
    backgroundColor: '{colors.map-white}'
    textColor: '{colors.ink}'
    rounded: '{rounded.control}'
    padding: '6px 10px'
  terminal:
    backgroundColor: '{colors.board}'
    textColor: '{colors.board-ink}'
    typography: '{typography.mono}'
    padding: '16px 24px'
---

# Design System: Komitaj

## Overview

**Creative North Star: "The City Line Map"**

The repository is drawn as a city transit diagram. Branches are lines in saturated colours, commits are stations (white discs with a dark ring), merge commits are interchanges, and HEAD is the red "Vi ste ovde" marker. Everything else on screen serves that map: a dark top bar, a white map field, and a dark terminal styled like a departure board.

The system is flat and confident. Colour is reserved for meaning: each line colour belongs to one branch lane, red marks the player's position and problems, amber marks the terminal prompt. Neutral surfaces stay quiet so the lines carry the screen. Type is a signage sans (Overpass) with its own mono sibling, so the map labels and the terminal read as one family.

It rejects the category default for git tools: dark IDE panels with thin lines and neon accents.

**Key Characteristics:**

- Thick lines (10px) with large rounded corners; lane changes are vertical, placed between two stations.
- One colour per branch lane, in a fixed order: blue, red, green, orange, purple, brown.
- Stations are white discs with a 5px ring; interchanges are capsules; abandoned commits are dashed grey ghosts.
- Dark terminal board with an amber prompt and a Serbian note under every command.
- Flat surfaces, no shadows, no gradients, no glass.

## Colors

A white map with six transit line colours, a near-black ink, and a dark terminal board; the dark theme turns the map into a night map.

### Primary

- **Line Blue** (#0067b1): the first lane (main), primary buttons, focus rings, the Serbian-note station dot.
- **Line Red** (#d9070f): the second lane, the "Vi ste ovde" marker and ring, problem notes, conflicts, the Dev badge.

### Secondary

- **Line Green** (#00803a), **Line Orange** (#f39200), **Line Purple** (#82358f), **Line Brown** (#7a4f2a): further branch lanes, in this order. Green also marks staged files; orange marks text selection. The orange lane line is 2.35:1 on white, below the 3:1 for marks: it stays because the line is 10px thick and always carries its branch label.

### Neutral

- **Map White** (#ffffff): the map field, the task card, file chips, station fills.
- **Platform Grey** (#f2f3f5): the side column background.
- **Rule Grey** (#d4d7dc): 1px dividers and chip borders.
- **Ink** (#1f1d1e): text, station rings, the top bar.
- **Ink Soft** (#55585f): secondary text, commit hashes on the map.
- **Ghost Grey** (#80848c): abandoned commits and lines, untracked files (3.75:1 on white).
- **Warm** (#b86800 light, #ffa630 dark): small orange marks that must pass 3:1, the stars and the modified-file dot.
- **Board** (#1b1b1d), **Board Ink** (#f2f2ee), **Board Soft** (#a9abb1), **Board Amber** (#ffcc00), **Board Error** (#ff8a7a): the terminal.
- **Night Ground** (#10151c), **Night Surface** (#171d26), **Night Ink** (#eceef1): the dark theme. Line colours brighten there (blue #3d9be9, red #ff5a52, green #2fc46f, orange #ffa630, purple #c27ae0, brown #c99566) and their label text turns dark.

### Named Rules

**The One Lane, One Colour Rule.** A line colour always means the same lane for the whole session. Never use a line colour for decoration.

**The Label Contrast Rule.** Every line colour carries its own label text colour (`--line-N-on`) that passes 4.5:1 on it; orange takes dark text, the rest take white (light theme) or night ink (dark theme).

**The Colour Is Not Enough Rule.** Conflicts carry a crossed hatch and abandoned commits a dash pattern, so neither state depends on colour alone.

## Typography

**Display Font:** Overpass Variable (with Segoe UI, system-ui)
**Body Font:** Overpass Variable
**Label/Mono Font:** Overpass Mono Variable (with ui-monospace)

**Character:** Overpass descends from highway signage: open, plain and legible at small sizes, which suits station names and short instructions. The mono sibling keeps the terminal in the same family.

### Hierarchy

- **Display** (800, 2.5rem, 1.1): the map field title.
- **Headline** (800, 1.75rem, 1.15): the task card title.
- **Title** (800, 1.375rem): the wordmark in the top bar.
- **Body** (400, 1.0625rem, 1.5): task text and Serbian notes; notes max ~60ch.
- **Label** (800, 0.875rem): branch labels, badges, panel headings.
- **Mono** (400, 14px, 1.55): terminal, file names, commit hashes.

### Named Rules

**The Typed Characters Rule.** Code, file names and hashes never use ligatures: `--no-ff` must not render as `--no-ﬀ`.

## Layout

Desktop: a 64px top bar over two columns, the map field (flexible) and a 500px side column with the task card, terminal and file chips. The player chooses in Settings whether the map sits left or right; the choice is remembered. Below 1200px the target card shrinks to 260px. At 900px and below the columns stack (map above, at least 320px or 45vh). At 600px and below the page becomes one scrolling column (see Phones) and the top bar drops the title, badge and move counter.

The map lays out one column per commit (140px apart, time left to right) and one lane per branch (136px apart). A small map is scaled up to 1.35x to own its field; a wide one stays 1:1 and scrolls just enough to keep HEAD in view. Spacing follows a 4/8/12/16/24/32/48px scale.

## Elevation & Depth

Flat. No shadows anywhere; depth comes from tonal layers (map white, platform grey, dark board, dark top bar) and 1px rules. The focused terminal input gets an inset 2px amber line at its top.

## Shapes

Corners are small and square-ish: 6px for controls and chips, 4px for branch labels and the "Vi ste ovde" tag. Stations are perfect circles (radius 13px), interchanges are full capsules, the current station has a 4px red ring 7px outside it. Lines use round caps and joins, and lane changes bend through 28px radius corners.

## Components

### Buttons

- **Shape:** gently squared corners (6px).
- **Primary:** Line Blue fill, white text, 8px 16px, weight 700.
- **Secondary:** Map White fill, 1px Rule Grey border, Ink text.
- **Hover / Focus:** hover darkens the border; focus shows a 3px Line Blue outline offset 2px.
- **Icon buttons (top bar):** 36px square, transparent, 10% white wash on hover, 20px stroke icons (2px, round caps).

### Chips (file panel)

- **Style:** Map White, 1px Rule Grey border, mono file name plus a state word.
- **State dot:** ring = saved, dashed grey = untracked, orange = modified, green = staged, crossed red hatch = conflict; deleted files are struck through and disabled.

### Inputs / Fields

- **Terminal input:** borderless on the board, amber caret and prompt, inset amber top line when focused.
- **Editor:** full-height mono textarea on Map White, 2px Line Blue inset ring on focus, Cancel and Save buttons below.

### Navigation

- **Top bar:** Ink background, wordmark with the two-line mark, red badge, page items and icon buttons; the gear at the right end opens Settings.
- **Settings dialog:** language (Srpski / English, each in its own language), theme (Kao sistem / Svetla / Tamna), map side and progress as segmented radio groups (real radio inputs, Ink fill for the checked one), a sound checkbox, help text in Ink Soft.

### Commit map (signature component)

- **Stations** pop in with a spring; **lines** draw in along their path in 0.4s; **labels** and the **"Vi ste ovde" marker** slide to their new place in 0.35s (ease-out). With reduced motion the new state appears at once.
- Branch labels stack above their station, the current branch closest; the "Vi ste ovde" tag sits on top of the stack.
- Each station shows its 7-character hash and a short commit subject (truncated with an ellipsis).
- **Remote-tracking labels** (`origin/main`): Map White fill, a 2px dashed outline in the lane colour and Ink text, stacked above the local labels. Commits that only the server has (after `git fetch`) continue the local line when they are ahead of it, otherwise they get their own lane. The legend gains an "origin" entry only when such labels exist.

### Depo (the hosting site)

- The game's stand-in for GitHub, named "Depo" (a train depot), with its own look and never GitHub's branding; every view says "Depo je naš GitHub u igri".
- **Tab:** when a level has a server, the files panel becomes two tabs, "Fajlovi | Depo" (underlined Ink tab for the selected one, arrow keys switch). A push switches to the Depo tab, so the site update and the map change are seen together.
- **Compact view:** the depot mark (an Ink shed with a track), the owner / name in mono, a 130px map of the server's history (no "Vi ste ovde": nobody stands on the server), the newest commit with its author, and a small "Proširi" button.
- **Proširi:** a modal dialog (Esc or the backdrop closes it) with the clone address and two tabs. "Kod": a branch choice (the default one tagged "glavna"), a large map, the branch's files (click to read one) and its first-parent history. "Pull request-ovi (n)": the list, a form for a new one (from branch, into branch, title), and one request with its commits, reviews and the merge box.
- **Pull requests:** state chips in line colours: "otvoren" Line Green (a line still running), "spojen" Line Purple. Reviews are Platform Grey blocks with a left rule, Line Green for an approval and Line Red for requested changes. The merge box has the same left rule by status (green mergeable, red conflict or changes requested, orange waiting for a review, purple merged) and a sentence saying what to do; a Merge button that cannot act is disabled (grey, flat) rather than hidden.
- **More repositories:** with a fork on the server a "Repozitorijum" picker appears in the panel and the dialog. "Fork" sits beside "Zatvori" only on a repository the player may not push to.
- **Target card:** a level whose goal is only on the Depo shows the Depo's target map there, under "Na Depou, u owner/name:".

### Final project

- **Terminus:** below the level line, an uppercase eyebrow "Završna stanica" over a Platform Grey card: the terminus mark (all six line colours running into one large interchange), the title, a lead line, the stage strip, "Rešeno etapa: n od 10", and a large primary button ("Kreni na završnu stanicu", "Nastavi od etape n", or with the stars "Igraj ponovo"). Colour is still meaning: the six lines are the lessons that meet here.
- **Stage strip:** ten small stations on a dark line, filled when solved, the red "Vi ste ovde" ring on the current (or next) stage; it sits on the terminus card and under the map title of the project screen.
- **Badge:** in the project the top-bar badge is light (Ground, Ink text) with a stripe of the six line colours along its bottom, instead of the levels' red.
- **Intro:** the level intro's panel with the story, how the project works, the primary "Kreni od etape n" above the stage list. Stages are small stations: filled when solved, the red ring on the next one, dashed grey for the ones still waiting (disabled). Any solved stage can be opened again.
- **Play:** the level's task card with an eyebrow "Etapa n od 10: title" and a soft "Zašto sada:" line under the task; the restart button says "Kreni etapu ispočetka".
- **Stage done:** a short panel ("Etapa rešena!", moves, the "why"), "Sledeća etapa" focused. The last stage shows the project's done panel with its stars.

### Terminal (departure board)

- Commands echo with a git-style prompt (`pekara (main|MERGING) $`), git output stays English, `fatal:`/`error:`/`CONFLICT` lines turn Board Error, hints turn Board Soft.
- Under the output, a Serbian note in the sans face, marked by a small station disc (blue, or red when the command failed).
- What the colleague does during a level ("U međuvremenu: ...") is a note of its own, without a command line: italic, with a Line Purple station disc. A colleague's push also switches the side panel to the Depo tab.

### Level screens

- **Side column by phase:** intro panel (eyebrow "Nivo N" + mono command summary, title, Priča, Šta je ovo, an "Kao u životu" block on Platform Grey, a large primary "Kreni"), then task card + terminal + files, then the done panel (stars, "Ukratko" list, "Na tvom računaru" with a dark board code block, "Sledeći nivo" / "Igraj ponovo").
- **Hints:** a small secondary button; revealed hints are Platform Grey blocks labelled "Savet N od 3". The star cost of the next hint is written next to the button before it is taken.
- **Target card:** a 360px card in the map field's bottom-right corner with the target map shrunk to fit (or target file chips when the goal is about the index); click opens a modal dialog with the large map.
- **Stars:** Warm; earned stars are filled, missing ones outlined, so they read without colour.
- **Inline code** in texts: mono on Surface Strong, 4px corners.

### Conflicts

- **Editor:** for a file with conflict markers, a note, a legend and a live "markers left" count sit above the text. Behind the transparent textarea a backdrop colours whole lines: our side (HEAD) in a Line Blue tint, their side in a Line Green tint, marker lines in a red hatch (so they read without colour).
- **Map:** a merge in progress draws a dashed capsule (the interchange `git commit` will create) one column after the last station, with dashed lines from HEAD and from MERGE_HEAD; a banner with a 2px Line Red border above the map says what is being merged and how to finish or abort.
- Committing the markers by mistake shows a red-bordered notice in the task card telling the player to restart.

### Phones

- At 600px and below: an orange dismissible "best on a computer" note above the screen, one scrolling column (map 300px, terminal 380px), the target card under the map, and the top bar keeps only icons.

### Home and level list

- **Home:** the tagline at display size beside a live map of the finished last level (two lines meeting at an interchange); primary "Počni / Nastavi" and secondary "Svi nivoi".
- **Level list:** levels are stops on one vertical Line Blue line. Solved stops get a filled centre, the next recommended stop wears the red "Vi ste ovde" ring; every stop is a link, with its stars or "Nije rešen" on the right.

## Do's and Don'ts

### Do:

- **Do** give every new branch lane the next line colour in order and keep it for the session.
- **Do** keep lane changes vertical and in the gap between two stations, so they never cross a station name.
- **Do** show abandoned commits as dashed ghosts instead of removing them.
- **Do** pair every state colour with a second signal (hatch, dash, text).
- **Do** disable ligatures for code, file names and hashes.

### Don't:

- **Don't** use dark IDE panels with thin lines and neon accents.
- **Don't** add shadows, gradients or glass; the system is flat.
- **Don't** use coloured side stripes on cards or callouts.
- **Don't** use a line colour for decoration.
