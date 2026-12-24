---
name: Blobz
description: A dark interface for trying and installing expressive SVG avatars.
colors:
  background: "#181819"
  foreground: "#f1efec"
  card: "#202021"
  popover: "#252526"
  muted: "#242425"
  muted-foreground: "#aaa8a5"
  primary: "#ebe8e3"
  primary-foreground: "#1b1a19"
  secondary: "#282829"
  accent: "#303031"
  border: "#343435"
  input: "#464647"
  ring: "#a4c7ed"
  code: "#151516"
  code-panel: "#27282b"
  sticker-edge: "#faf8f4"
typography:
  display:
    fontFamily: "Inter, sans-serif"
    fontSize: "clamp(2rem, 4vw, 3.25rem)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.04em"
  section:
    fontFamily: "Inter, sans-serif"
    fontSize: "clamp(1.75rem, 2.6vw, 2.25rem)"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Inter, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  control:
    fontFamily: "Inter, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
  label:
    fontFamily: "Inter, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
  code:
    fontFamily: "Geist Mono, monospace"
    fontSize: "0.8125rem"
    lineHeight: 1.85
rounded:
  pill: "999px"
  snippet: "1rem"
  panel: "1.5rem"
spacing:
  compact: "0.5rem"
  standard: "1rem"
  generous: "1.5rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.pill}"
    padding: "0 1.25rem"
    height: "2.75rem"
  code-panel:
    backgroundColor: "{colors.code-panel}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.panel}"
---

# Design System: Blobz

## Overview

The avatar stickers frame a compact introduction to Blobz. The visitor can open the playground, read the docs, copy an install command and try a name. That name carries into the profile, social card, activity and chat examples.

- Warm charcoal surfaces and off-white controls
- Inter for interface text and Geist Mono for code
- Colorful avatars with a light sticker edge

## Colors

The shared dark palette lives in `packages/ui/src/styles/globals.css`. The web app adds code surfaces, links and sticker edges in `src/index.css`. Use semantic Tailwind utilities for these roles. The documentation uses the same dark palette as the rest of the site.

## Typography

Inter carries the wordmark, headings, controls and body text. Use the `section-title` utility for section headings. Reserve Geist Mono for commands, code and technical values.

## Layout

The content container spans up to 68rem with fluid side gutters. At 1024px and above, the brand and actions flank a centered navigation pill. Below that width the menu moves into a dropdown and five stickers form a row above the headline. The documentation sidebar and table of contents account for the sticky header height.

## Elevation & Depth

Use `shadow-float` for the navigation, install panel and avatar trigger. The previews use a subtle tint from the selected palette.

## Shapes

Use pills for actions and navigation, 1rem corners for snippets and 1.5rem corners for larger panels. The sticker outlines follow the silhouette of each avatar.

## Components

The `site-action` utility sets the size and press feedback for links. The hero leads with Playground and Docs. The hero, integration examples and documentation share Fumadocs installation tabs. The package manager defaults to npm and follows the last selection. The hero also includes an Agent prompt. The name preview expands from its trigger and keeps the editor close to the original position.

## Do's and Don'ts

- Keep the name preview at the bottom of the hero.
- Use the shared theme for interface colors.
- Keep keyboard focus visible and respect reduced motion.
- Avoid placing stickers over text or controls.
- Avoid using avatar palette values for interface text.
