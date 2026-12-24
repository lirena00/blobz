---
name: Blobz
description: A playful, approachable avatar playground for developers.
colors:
  sky: "#38bdf8"
  sky-text: "#0369a1"
  ink-navy: "#0b1830"
  cloud: "#f9fdff"
  white: "#ffffff"
  slate: "#60708a"
  sky-soft: "#e8f7ff"
  line: "#d8eef9"
  code-background: "#071426"
  code-surface: "#0b1b2e"
  code-text: "#c7eaff"
  control-primary: "oklch(0.205 0 0)"
typography:
  display:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "clamp(3.25rem, 5.5vw, 5.25rem)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Inter, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  code:
    fontFamily: "Geist Mono, monospace"
    fontSize: "0.8rem"
    lineHeight: 1.85
rounded:
  control: "1.625rem"
  snippet: "1rem"
  dock: "1.25rem"
  avatar-card: "1.75rem"
  pill: "999px"
spacing:
  compact: "0.5rem"
  standard: "1rem"
  generous: "1.5rem"
  section-mobile: "4rem"
components:
  button-primary:
    backgroundColor: "{colors.control-primary}"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    padding: "0 1rem"
    height: "2.75rem"
  avatar-card:
    rounded: "{rounded.avatar-card}"
    padding: "1.6rem 1.75rem 2rem"
  code-panel:
    backgroundColor: "{colors.code-surface}"
    textColor: "{colors.code-text}"
    rounded: "{rounded.snippet}"
---

# Design System: Blobz

## Overview

**Creative North Star: "The Avatar Playground"**

Playful, approachable, and developer-friendly. Expressive avatar characters provide the personality; clear technical controls support trying, copying, and integrating them. This record captures the existing implementation, with emphasis on the landing page.

**Key Characteristics:**
- Pale sky surfaces with dark, high-weight headings.
- Rounded controls and layered avatar cards.
- A floating translucent navigation bar.
- A dark installation section with readable code.

## Colors

Sky supplies the bright accent, Ink Navy anchors headings, Cloud holds the page, and Slate supports secondary copy. Sky Text is the darker accent used for small text. White and Sky Soft separate cards and quiet regions; Line defines their boundaries.

The installation section uses Code Background, Code Surface, and Code Text. Avatar palettes may introduce additional colors without redefining the interface palette. Shared shadcn controls use semantic CSS variables from `packages/ui/src/styles/globals.css`; their default primary is neutral rather than the landing page's sky accent.

Documentation has its own light/dark overrides in `src/index.css`. Those values are evidence of that surface, not a request to apply its theme to the landing page.

## Typography

Bricolage Grotesque carries the display headings and wordmark. Inter is the active body and control family. Geist Mono carries code; Geist Sans is loaded but is not the global body font.

The hero uses the display role above, with a centered two-line heading on desktop and a balanced heading that wraps naturally below 900px. Body descriptions use relaxed leading around 1.7. Eyebrows are small, bold, uppercase, and tracked in supporting sections.

## Layout

The shared container is `min(78rem, calc(100% - var(--site-gutter) * 2))`, centered. The gutter is 1rem, reduced to 0.5rem below 640px. In the hero, sixteen avatar stickers surround the centered copy and installation tabs. A smaller subset frames the content below 900px. The avatar preview sits at the bottom of the section, and the sticker composition stays fixed as the page scrolls normally. Installation columns stack below 820px.

The landing page alternates spacious pale sections with a dark installation area. Avatar interaction and integration examples are real product demonstrations.

## Elevation & Depth

Observed depth combines tonal separation, soft shadows, and a translucent floating header. The header uses an inset white highlight plus `0 14px 40px rgb(14 87 120 / 10%)`, with 18px backdrop blur. Avatar cards use `0 18px 42px rgb(14 87 120 / 9%)`. Code panels rely on borders and tonal changes.

## Shapes

Controls and navigation are strongly rounded. Avatar cards use the larger card radius; the interaction dock is slightly tighter. Thin cool borders distinguish pale surfaces. Avatar frames remain user-selectable: circle, rounded, or square.

## Components

Buttons are compact and confident, with clear primary and secondary choices. The shared primary uses semantic primary colors, rounded corners, a focus ring, and a subtle active displacement. Landing interactions commonly maintain a 2.75rem minimum height.

Inputs use rounded borders and a visible focus ring. The hero's name input is integrated into a white dock rather than presented as an isolated form card. Invalid and disabled states come from the shared components.

Navigation floats in a translucent pill. Desktop links give way to a menu below 640px; the wordmark hides below 380px. Preserve keyboard focus visibility and the reduced-transparency treatment.

The signature hero demonstration is a field of colorful avatars with white sticker outlines. Individual stickers tilt and reveal their names on hover. The name preview expands from its pill into a larger pastel card with a name input.

Code panels have a filename or command header, copy action, scrollable monospace body, and a documentation link. Integration tabs distinguish React, shadcn, and the hosted API.

Motion uses short state transitions, commonly 150–220ms. Reduced-motion styles remove animation and active transforms. Hover-only enhancements are restricted to fine pointers where implemented.

## Do's and Don'ts

- Do keep avatar expression and technical controls readable together.
- Do preserve the confirmed Sky, Ink Navy, Cloud, and Slate palette roles.
- Do preserve working inputs, integration tabs, copy/download actions, and links.
- Do retain visible focus and reduced-motion behavior.
- Don't treat missing documentation as permission to replace the existing identity.
- Don't apply changes to documentation, studio, dashboard, or registry components as part of the landing-page task.
