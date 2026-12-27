---
name: blobz-react
description: Install and integrate @blobz/react in React or Next.js. Use for stable generated avatars, photo fallbacks, branded palettes, indexed face overrides, and saved CustomAvatar definitions rendered locally.
---

# Blobz for React

## Install in the consuming app

Check the app’s package versions, ESM support, lockfile and workspace boundaries. Reuse the installed package when present. For framework-free SVGs, use `@blobz/avatar-core`.

Run one command in the target workspace:

```bash
npm i @blobz/react
pnpm add @blobz/react
yarn add @blobz/react
bun add @blobz/react
```

No stylesheet, account, API key or network request is required. Import the named exports from the package entry points. Avatar renders ordinary images with encoded SVG data URLs and work in Server Components. Use them directly, including in Next.js.

## Choose the stable seed

```tsx
import { Avatar } from "@blobz/react";

export function UserAvatar({ id, displayName }: { id: string | number; displayName: string }) {
  return (
    <Avatar
      name={id}
      variant="blobz"
      alt={`${displayName}'s avatar`}
      size={40}
      frame="circle"
      palette={["#eef9ff", "#38bdf8"]}
    />
  );
}
```

- `name` is a string or number. Blobz converts it to a string, trims it and lowercases it. Prefer the stable ID, including zero. Avoid empty seeds and private emails. Set `alt=""` when an adjacent label identifies the person. The default alt text includes the normalized seed.
- `frame` is `rounded` (default), `circle` or `square`. `palette` is a readonly pair of six-digit hex colors, background first, body second. Explicit variants use name-seeded native palettes. Omitted variant preserves the legacy default colors.
- `size` sets both dimensions. Numbers set intrinsic dimensions too. CSS lengths such as `"3rem"` use inline styles. Default is 80. Pass `className`, `style`, `loading`, `ref` or other normal image attributes. Avoid overriding `src`, `width` or `height`.

## Preserve existing photos

Prefer the app's existing image fallback slot. When there is no failure handler, use a small client component for the photo and keep the generated face as the fallback. Key the photo by its URL so a new source can load after an earlier failure.

```tsx
"use client";

import { Avatar } from "@blobz/react";
import { useState } from "react";

type Person = { id: string | number; displayName: string; photo?: string | null };

function Photo({ person }: { person: Person }) {
  const [failed, setFailed] = useState(false);
  const alt = `${person.displayName}'s avatar`;
  if (!person.photo || failed) {
    return <Avatar name={person.id} alt={alt} frame="circle" size={40} />;
  }
  return (
    <img
      src={person.photo}
      alt={alt}
      width={40}
      height={40}
      style={{ borderRadius: "50%", objectFit: "cover" }}
      onError={() => setFailed(true)}
    />
  );
}

export function ProfilePhoto({ person }: { person: Person }) {
  return <Photo key={person.photo ?? ""} person={person} />;
}
```

Keep the project's image component when it already handles photos. If the project uses shadcn, see the [shadcn skill](https://blobz.lirena.in/skills/blobz-shadcn/SKILL.md) for its built-in fallback.

## Customize the artwork

Choose one of the four variants: `blobz`, `concentrix`, `yarnz`, or `orbes`. Use semantic options to pin the traits you need; other traits remain seeded.

```tsx
<Avatar name={user.id} variant="blobz" options={{ eyes: "sleepy", mouth: "uwu" }} />
<Avatar name={user.id} variant="concentrix" options={{ pattern: "sparkle", palette: "Orchid" }} />
<Avatar name={user.id} variant="yarnz" options={{ winding: "crossed", curl: "loop" }} />
<Avatar name={user.id} variant="orbes" options={{ lighting: "aurora", glow: 100 }} />
```

The legacy choices and CustomAvatar APIs are still supported for backwards compatibility and planned for deprecation in a future release. New integrations should use variant and options. Preserve an explicit legacy palette when migrating an existing identity. See the [variants](https://blobz.lirena.in/docs/variants.md) and [migration guide](https://blobz.lirena.in/docs/migrate/blobz.md).

## Verify

Run the project's type check and relevant tests. Check the image has `data-blobz-avatar` and `data-blobz-source="generated"` or `"custom"`. Confirm stable IDs give identical image sources, a new photo recovers after an error, and no remote avatar request occurs. If a Content Security Policy blocks the image, inspect `img-src` for data URI support and follow the app's security policy.

[React docs](https://blobz.lirena.in/docs/react.md) · [Avatar props](https://blobz.lirena.in/docs/react/avatar.md) · [Custom face catalogue](https://blobz.lirena.in/docs/react/custom-avatar.md) · [Accessibility](https://blobz.lirena.in/docs/react/styling-and-accessibility.md)
