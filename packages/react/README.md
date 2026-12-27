# @blobz/react

The React component library for Blobz. It renders deterministic, name-generated
Blobz, Concentrix, Yarnz and Orbes avatars, and explicit custom Blobz faces.
Supports React 18 and 19.

## Usage

```tsx
import { Avatar } from "@blobz/react";

export function Profile() {
  return (
    <Avatar
      name="Janaki"
      variant="blobz"
      palette={["#f2f1f4", "#7c6cf2"]}
      frame="rounded"
      size={64}
    />
  );
}
```

The component forwards standard image props and its ref to the underlying
`HTMLImageElement`:

```tsx
<Avatar
  name={user.id}
  alt={`${user.name}'s avatar`}
  className="rounded-xl"
  loading="lazy"
  size="3rem"
/>
```

Pass an empty `alt` string when the image is decorative.

## Variants

```tsx
<Avatar name="Janaki" variant="blobz" />
<Avatar name="Janaki" variant="concentrix" />
<Avatar name="Janaki" variant="yarnz" />
<Avatar name="Janaki" variant="orbes" />
```

Every variant accepts the same `name`, `size`, `frame` and optional two-color
`palette` props. The background color can also be `"transparent"` or `"none"`.
With an explicit variant and no palette, colors are seeded
from the name. Omitting `variant` keeps the original Blobz
default palette, including for existing integrations.

Concentrix uses its original three-color presets when the palette is omitted,
with a matching background by default. Set `options={{ surface: "transparent" }}`
for sticker-style artwork.
Custom two-color palettes preserve the body color and derive contrasting bands.
Orbes uses its original spectra and seven lighting patterns as scalable SVG.
It is always circular, with a transparent exterior. The first palette color
(or `options.background`) tints the internal dark shadow; light colors are rendered as dark tints.
`frame` is ignored for Orbes.
Concentrix's burst pattern always has three layers, and the ray count remains adjustable.

Use the optional `options` prop to pin individual traits:

```tsx
<Avatar name="Janaki" variant="blobz" options={{ eyes: "sleepy" }} />
<Avatar name="Janaki" variant="concentrix" options={{ pattern: "sparkle", bands: 5 }} />
<Avatar name="Janaki" variant="yarnz" options={{ winding: "crossed", curl: "loop" }} />
<Avatar name="Janaki" variant="orbes" options={{ palette: "Prism", lighting: "aurora", glow: 100 }} />
```

**Upcoming deprecation:** numeric `choices` and the separate `CustomAvatar` entry point are retained for backward compatibility and planned for deprecation in a future release. Prefer `Avatar` with explicit `variant` and semantic `options`. [Migration guide](https://blobz.lirena.in/docs/migrate/blobz).

The legacy `choices` prop remains supported on Blobz; when combined with
`options`, semantic options take precedence on overlapping traits.
For TypeScript, `AvatarComponentProps` covers the full component API, while
`AvatarProps<"yarnz">` (or another variant) describes that variant's props.

[Browse the four styles and option catalogues](https://blobz.lirena.in/docs/variants).

## Legacy custom faces

`CustomAvatar` renders a complete semantic definition without using a name to
choose any facial feature:

```tsx
import { CustomAvatar } from "@blobz/react/custom";

const definition = {
  type: "custom",
  version: 1,
  frame: "circle",
  palette: ["#ffffff", "#12b76a"],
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
} as const;

<CustomAvatar definition={definition} size={64} />;
```

## Upgrading to v2

Version 2 curates the original Blobz face catalogue. Numeric eyes and mouths
have new indices; migrate stored choices using the previous package version.
See the [migration guide](https://blobz.lirena.in/docs/migrate/blobz) for the five
removed traits and recommended semantic replacements.
