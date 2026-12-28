![Blobz — A face worth keeping. Blobz, Concentrix, Yarnz, and Orbes avatars on the dark Blobz theme.](./cover.png)

# Blobz

**A face worth keeping.** Blobz is an open-source identity toolkit that turns any stable name, username, or ID into a playful, recognizable SVG avatar.

Digital identities should feel like people, not generic silhouettes or boring initials. Blobz makes expressive, customizable avatars easy to use everywhere: profile pictures, chat, team lists, social cards, account menus and more. The same name, style, palette and options generate the same artwork for a given renderer version. No image uploads, remote calls, or random seeds to save.

[![npm: avatar-core](https://img.shields.io/npm/v/@blobz/avatar-core?label=avatar-core&color=18a6d3)](https://www.npmjs.com/package/@blobz/avatar-core)
[![npm: react](https://img.shields.io/npm/v/@blobz/react?label=react&color=7c6cf2)](https://www.npmjs.com/package/@blobz/react)
[![License: MIT](https://img.shields.io/badge/license-MIT-0b1830)](./LICENSE)

[Documentation](https://blobz.lirena.in/docs) · [Playground](https://blobz.lirena.in/create) · [Components](https://blobz.lirena.in/docs/components) · [Variants](https://blobz.lirena.in/docs/variants) · [Changelog](./CHANGELOG.md)

## Four art styles, one API

| Variant | Artwork | Customize |
| --- | --- | --- |
| [Blobz](https://blobz.lirena.in/docs/variants/blobz) | Expressive blob characters | Shapes, eyes, expressions, and pose |
| [Concentrix](https://blobz.lirena.in/docs/variants/concentrix) | Layered geometric characters | Patterns, bands, rays, faces, and native color presets |
| [Yarnz](https://blobz.lirena.in/docs/variants/yarnz) | Soft, winding yarn characters | Winding, curls, strands, and expressions |
| [Orbes](https://blobz.lirena.in/docs/variants/orbes) | Abstract glowing spheres | Lighting, grain, glow, and gradient spectra |

Explicitly selecting a variant uses its native name-seeded colors by default. Override individual traits with the semantic `options` object, or supply your own palette. `createAvatar()` returns the fully resolved `options` and selected `variant` for convenient editing and reuse.

## Pick your way in

| You want to… | Use |
| --- | --- |
| Add avatars and blocks to a shadcn/ui app | [Public `@blobz` registry](https://blobz.lirena.in/docs/components) |
| Put avatars in a React app | [`@blobz/react`](https://www.npmjs.com/package/@blobz/react) |
| Generate SVG without React | [`@blobz/avatar-core`](https://www.npmjs.com/package/@blobz/avatar-core) |
| Design and export avatars | [Playground](https://blobz.lirena.in/create) |
| Serve avatar images by URL | [Free hosted API](./docs/hosted-api.md) |

The registry and local packages are **free and MIT-licensed**. They work without an account, API key, subscription or network request.

### shadcn registry

In an existing shadcn project:

```bash
npx shadcn@latest add @blobz/avatar
```

```tsx
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

<Avatar variant="outline" frame="circle">
  <AvatarImage src={user.photoUrl} alt="" />
  <AvatarFallback
    name={user.id}
    variant="concentrix"
    options={{ pattern: "sparkle", palette: "Orchid" }}
    alt={user.name}
  />
</Avatar>
```

The CLI copies editable source and installs dependencies. The generated fallback appears when the photo loads, fails, or is absent. The root's `variant` controls the UI surface, while the fallback's `variant` controls the art style. Status badges, unread counts, groups, profile cards, account menus, selectors, team lists, chat panels and user tables build on these primitives.

### React: one component

```bash
bun add @blobz/react
```

```tsx
import { Avatar } from "@blobz/react";

<Avatar name="Janaki" variant="blobz" size={64} />
<Avatar name="Janaki" variant="concentrix" options={{ pattern: "rings" }} size={64} />
<Avatar name="Janaki" variant="yarnz" options={{ curl: "loop" }} size={64} />
<Avatar name="Janaki" variant="orbes" options={{ lighting: "aurora" }} size={64} />
```

### Anywhere else: SVG as a string

```bash
bun add @blobz/avatar-core
```

```ts
import { createAvatar } from "@blobz/avatar-core";

const { svg, options, features } = createAvatar({
  name: "Janaki",
  variant: "yarnz",
  frame: "rounded",
  options: { winding: "crossed", expression: "happy" },
});
```

All omitted options remain deterministic. Choose `frame` and a top-level two-color `palette` to control the crop and colors. Orbes is always circular with a transparent exterior and dark internal shadow.

[Explore every variant and option](https://blobz.lirena.in/docs/variants).

## Upgrading to Blobz v2

The original Blobz style now has 13 eye styles and 9 mouths, with 3,316,950,000 trait combinations before colors and frames. Oval eyes and flat, frown, wobbly, and oh mouths have been removed. Existing numeric eye and mouth choices must be migrated using the previous renderer. See the [changelog](./CHANGELOG.md) for details.

The `variant` + `options` API is the recommended approach. The numeric `choices` input, positional `makeAvatar()`, and `createCustomAvatar()` / React `CustomAvatar` APIs are still supported for backward compatibility and are planned for deprecation in a future release.

Existing calls that omit `variant` retain the original Blobz colors. To migrate to the explicit variant while preserving your existing default colors, pass the original palette:

```tsx
<Avatar name="Janaki" variant="blobz" palette={["#f2f1f4", "#7c6cf2"]} />
```

[Read the migration guide](https://blobz.lirena.in/docs/migrate/blobz) for numeric overrides, saved custom faces, hosted URLs and registry fallbacks.

## What's in this repo

| Path | Role |
| --- | --- |
| [`packages/avatar-core`](./packages/avatar-core) | Deterministic framework-free TypeScript SVG engine |
| [`packages/react`](./packages/react) | React 18/19 image components |
| [`packages/ui`](./packages/ui) | Shared avatar primitives and theme |
| [`apps/web/src/registry/blobz`](./apps/web/src/registry/blobz) | Installable shadcn components and blocks |
| [`apps/web`](./apps/web) | Playground, docs, dashboard, and hosted image API |
| [`packages/db`](./packages/db) | Account, billing, and usage data |
| [`packages/auth`](./packages/auth) | Authentication and sessions |

## Run locally

```bash
bun install
bun run dev:web
```

The site runs at `http://localhost:3001`. The playground and docs are available without an account. The public avatar API runs locally without a database or payment provider. Existing subscription management uses the services in [`apps/web/.env.schema`](./apps/web/.env.schema); see [CONTRIBUTING.md](./CONTRIBUTING.md) for setup.

## License

MIT. See [LICENSE](./LICENSE). The published packages include their own license copies.
