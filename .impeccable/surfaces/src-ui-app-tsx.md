---
version: 1
slug: "src-ui-app-tsx"
primary_target: "src/ui/App.tsx"
related_targets: []
---

## Scope

The game screen (level play, sandbox, dev playground): commit graph, terminal, task panel, file panel and mini editor. Mode: Operate. Desktop first, tablet usable.

## Audience and task

Serbian beginners type git commands and watch the graph change; they must always know the task, the current state (branch, HEAD, staged files) and what the last command did.

## Direction contract

THESIS: The repository is a city transit diagram: branches are lines, commits are stations, HEAD is the "Vi ste ovde" marker. It refuses the dark IDE panel with thin lines and neon that git tools ship.

OWN-WORLD: White ground (light) or night-map ink (dark); each branch lane owns one saturated line colour (red, blue, green, orange, purple) drawn thick; lane changes are vertical with large rounded corners, placed in the gap between two stations (45° diagonals were tried and dropped: at this column width they cut through station names); stations are white discs with a dark ring, merge commits are interchange capsules. Overpass (signage-derived sans) for all UI and its sibling Overpass Mono in the terminal. Abandoned commits stay drawn as a dashed "ukinuta linija" ghost (nothing disappears). Conflicts carry a crossed hatch, never colour alone. Square-ish 6px radii, flat fills, no gradients or glass.

STORY: The player reads the task, types a command, sees git's output with a Serbian note under it, and watches a new station appear on its line or a line branch off and rejoin. They trust the map as the truth of their repo.

FIRST VIEWPORT: Dark top bar (Komitaj, level line badge, level title, moves). Graph field takes the wide column: level title and one-line subtitle top-left, the transit map across the middle, "Vi ste ovde · HEAD → main" marker at the current station. Narrow column 500px: task card, dark terminal board (output, Serbian notes, prompt focused on load), file chips at the bottom.

FORM: City transit line map, candidate 1 of 7 (IMPECCABLE'S PICK); seed:4eec37ae37c92d46. Signature move: a new commit appears as a station popping onto its line while the line extends to it; a new branch draws a new coloured line turning off its parent line; a merge joins two lines into an interchange.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

None. Layout: the player chooses graph left or right (default left, remembered per browser).
