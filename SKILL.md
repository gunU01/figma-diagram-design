---
name: figma-diagram-design
description: Use when creating or reworking a diagram inside a Figma file (flows, step cards, loops, before/after panels, comparison lists) with the Plugin API. Plans first, keeps the diagram small, offers numbered proposals, and audits the result before reporting it done.
---

# Figma diagram design

Build diagrams as editable Figma layers. Never paste a flattened image of a diagram.

If your client has a `figma-use` skill, load it before any `use_figma` call.

## 1. Plan before drawing

State in a few lines:

- **Type:** chain, loop, before/after, card list, hierarchy, timeline.
- **Nodes:** what appears.
- **Cuts:** what you leave out.
- **Space:** target width and height, and the lowest y the page allows.

Use a table or plain text instead when the content is a list with no relationships.

## 2. Budget

Per diagram:

- At most 9 nodes and 12 connectors. Above that, split it.
- Accent color on 1 or 2 focal elements.
- No shadows.
- One idea per node: a title and at most two lines of description.

## 3. Facts

Use only what the user or their sources confirmed. Do not add numbers, claims or steps to fill space. Mark anything you inferred and say so in your report. Numbering implies order, so number only real sequences.

## 4. Color and type

- Read the palette and fonts already in the file and reuse them. Prefer variables and styles over raw values.
- One accent hue per project, plus neutrals. A sequence may use steps of the accent from light to dark.
- Text contrast 4.5:1 (3:1 for large text). Lines and arrows 3:1.
- Check that a font style exists before loading it.

## 5. Layout

- Use auto layout for rows and stacks. Use absolute positions only for rings, connectors and badges.
- Snap to a 4px grid.
- Peers share one size. In a row, stretch cards to equal height.
- Fit the text by shortening copy first, then resizing the container. Shrink type last.
- Watch for one- or two-character orphan lines.

## 6. Connectors

- Straight or right-angle segments. No two connectors on the same path.
- A connector never passes behind a node it does not connect.
- Keep labels short and keep them off nodes.
- In a loop, show direction clearly. Arrowheads must not look like extra shapes.

## 7. Proposals

When the user asks for design options:

1. Ask yourself what may change: shape, list styling, copy or layout. Change only that. If it is unclear, ask.
2. Build the requested number as frames beside the page, numbered top to bottom, named `(proposal) <topic> N`.
3. Keep the same content in every option unless the user asked for copy options.
4. Apply the chosen one to the original, then delete only the frames you made. Keep frames the user edited until they say otherwise.

## 8. Helpers and audit

- `scripts/helpers.js`: paste the functions you need into a `use_figma` script.
- `scripts/audit.js`: set `ROOT_ID` and run it. It reports text overlaps, out-of-frame layers, clipped layers, the lowest edge and low-contrast text. It is read-only.

The audit uses bounding boxes and an estimated background, so treat each finding as something to look at, not a verdict. It does not check connector routing, wording or facts.

## 9. Done means checked

Take a screenshot after the last change and look at it. Report what you checked, what you did not, and every copy change you made.
