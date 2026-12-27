# @blobz/avatar-core

The framework-free, deterministic SVG engine behind Blobz. Generate Blobz,
Concentrix, Yarnz, and Orbes avatars from a stable name in Node.js, Bun, or the browser.

## Usage

```ts
import { createAvatar } from "@blobz/avatar-core";

const avatar = createAvatar({
  name: "Janaki",
  variant: "blobz",
  palette: ["#f2f1f4", "#7c6cf2"],
  frame: "rounded",
});

avatar.svg; // Complete 80Ã—80 accessible SVG markup
avatar.options; // Resolved semantic options (recommended)
avatar.choices; // Legacy, version-specific numeric indices
avatar.features; // Human-readable choices for a UI
```

## Variants

```ts
createAvatar({ name: "Janaki", variant: "blobz" });
createAvatar({ name: "Janaki", variant: "concentrix" });
createAvatar({ name: "Janaki", variant: "yarnz" });
createAvatar({ name: "Janaki", variant: "orbes" });
```

The four variants share the same optional `palette` (background and body,
six-digit hex colors) and `frame` options. Use `"transparent"` or `"none"` as the
background for an avatar without a backdrop. When an explicit variant is selected
without a palette, colors are determined from the name. Omitting the variant
keeps the default purple palette for existing users.
Passing a palette to `variant: "blobz"` uses the same v2 Blobz renderer as the legacy API.
Concentrix uses its original three-color presets when no palette is passed.
The default background is a light tint of the outer band; set
`options.surface` to `"transparent"` for sticker-style artwork.
An explicit two-color palette preserves the body color and derives distinct bands
using perceptual lightness and neighboring hues, rather than mixing toward white.
Choose a native preset with `options.palette` (for example, `"Orchid"`). Yarnz
derives a thread color from its body. Orbes uses its eight original color spectra
when the palette is omitted or derives a custom spectrum from the supplied body.
Advanced color options can override these derived colors.

All variants accept optional semantic overrides, with unselected traits drawn
from the name:

```ts
createAvatar({
  name: "Janaki",
  variant: "blobz",
  options: { eyes: "sleepy", mouth: "uwu" },
});
createAvatar({
  name: "Janaki",
  variant: "concentrix",
  options: { pattern: "sparkle", bands: 5 },
});
createAvatar({
  name: "Janaki",
  variant: "yarnz",
  options: { winding: "crossed", curl: "loop" },
});
```

The types `BlobzOptions`, `ConcentrixOptions`, `YarnzOptions` and `OrbesOptions` describe the
supported overrides. The `AVATAR_VARIANTS`, `AVATAR_CHOICES`,
`CONCENTRIX_TRAITS`, `YARNZ_TRAITS` and `ORBES_TRAITS` catalogues can be used to build a variant
picker or editor. Each SVG has an intrinsic 80Ã—80 size; Concentrix, Yarnz and Orbes
use a 160-unit artwork viewBox.

Orbes renders the original seven lighting patterns using scalable SVG gradients
and procedural SVG grain. It does not embed a PNG or require Canvas. Its appearance
is a vector approximation of the original pixel-rendered playground.
Orbes is always circular and transparent outside the sphere; the shared `frame`
prop is accepted but does not alter its shape. Its first palette color (or
`options.background`) tints the internal dark shadow, not a backdrop. Light shadow colors are
rendered as dark tints.

```ts
createAvatar({ name: "Janaki", variant: "orbes", options: { palette: "Nebula", lighting: "aurora", surface: "dark", glow: 100 } });
```

The Concentrix burst pattern always renders three layers. Its ray count
remains customizable through `options.rays`.

**Upcoming deprecation:** the legacy numeric `choices` input, positional `makeAvatar()` and `createCustomAvatar()` remain supported for backward compatibility in this release, but are planned for deprecation in a future release. Prefer explicit `variant` and semantic `options` for new integrations. [Migration guide](https://blobz.lirena.in/docs/migrate/blobz).

The existing numeric `choices` API is preserved for Blobz; semantic `options`
take precedence for overlapping traits. The positional `makeAvatar` API and
version 1 custom face definitions remain supported. Every `createAvatar()` result
now includes `variant` and fully resolved semantic `options`, alongside the existing
`choices` field. Use `avatar.options` directly when editing or saving avatars.
Keep the same seed, frame and explicit top-level palette to reproduce the same SVG.
The new variants retain semantic `choices`, not legacy numeric face indices. Their combination counts
describe nominal catalogue combinations, not guaranteed distinct images.

For compatibility with the original `index.html` generator, `makeAvatar` keeps
the same positional API:

```ts
import { makeAvatar } from "@blobz/avatar-core";

const avatar = makeAvatar(
  "Janaki",
  ["#f2f1f4", "#7c6cf2"],
  "circle"
);
```

## Legacy complete face definitions

`createCustomAvatar` renders semantic choices directly. It does not use a name
or a name-derived hash to select missing features, and it validates every
choice at runtime.

```ts
import { createCustomAvatar } from "@blobz/avatar-core";

const avatar = createCustomAvatar({
  palette: ["#ffffff", "#12b76a"],
  frame: "circle",
  choices: {
    shape: "leaf",
    eyes: "distorted",
    look: "centre",
    eyeSpacing: "medium",
    mouth: "wide smile",
    brows: "quizzical",
    mirrored: false,
    faceAngle: 2,
    bodyTilt: -4,
    facePosition: { x: 1, y: 0 },
  },
});
```

`toCustomAvatarChoices` converts a generated result into the semantic format,
which lets an editor use a generated face as its custom starting point. The
legacy `choices` option on `createAvatar` remains available for partial numeric
overrides.

[Browse the four styles and complete options reference](https://blobz.lirena.in/docs/variants).

The current feature space contains `3,316,950,000` combinations before palette
variation. It includes 21 silhouettes, 13 eye styles, 9 mouths, eight brow
styles, and 25 face angles. Bodies use a soft gradient and rim lighting with
highlights fitted to each silhouette.

The Faceprint v2 update adds `uwu` and `angry` mouths and removes the `tilted`
brow style. The generator draw order stays stable, but the updated option counts
change the generated mouth and brows for some names. Saved numeric brow index
`7` now selects `unibrow`; index `8` is no longer valid. Semantic custom choices
continue to use their named styles, except for the removed `tilted` option.

### Validate untrusted options

Call `assertAvatarOptions(variant, value)` to validate a runtime JSON object
against the variant's semantic options before rendering. It throws for invalid
or unknown options and narrows the input type in TypeScript:

```ts
import { assertAvatarOptions, createAvatar } from "@blobz/avatar-core";

const options: unknown = JSON.parse('{"pattern":"burst","rays":9}');
assertAvatarOptions("concentrix", options);
createAvatar({ name: "Janaki", variant: "concentrix", options });
```

## Upgrading to v2

Blobz v2 removes oval eyes and flat, frown, wobbly, and oh mouths.
Surviving seed-selected traits remain stable; retired slots resolve to dots,
smirk, angry, smile, and open respectively. Numeric eye and mouth indices have
changed. Convert stored indices using the previous package version, replace retired
traits, and prefer semantic options. See the [migration guide](https://blobz.lirena.in/docs/migrate/blobz).
