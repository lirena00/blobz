---
name: blobz
description: Integrate Blobz deterministic SVG avatars into an app. Use when asked to add Blobz, choose between React, shadcn and the hosted image API, or replace generic user placeholders while preserving uploaded photos.
---

# Add Blobz to an application

Find the target app, its package manager and the existing avatar or profile component. Identify the stable account ID, photo field, display name and current image failure handling. Reuse one integration across the requested surfaces.

## Choose the smallest fitting integration

Follow the user's explicit choice. Otherwise, use the existing stack and the required output. Read the matching skill if available locally or fetch its linked Markdown. The quick paths below work independently.

- **[React](https://blobz.lirena.in/skills/blobz-react/SKILL.md)** for local rendering in React. Install `@blobz/react` with the app's package manager. Import `Avatar` from `@blobz/react` and render `<Avatar name={user.id} variant="blobz" size={40} frame="circle" alt="" />` in the existing fallback. Use semantic `options` for custom artwork. The legacy custom API is supported for backward compatibility and planned for deprecation. Avatar works in Server Components.
- **[shadcn](https://blobz.lirena.in/skills/blobz-shadcn/SKILL.md)** for a configured shadcn project that needs editable UI primitives or blocks. Check `components.json` and inspect `npx shadcn@latest add @blobz/avatar --dry-run` before installing. Preserve local edits. Use `AvatarImage` for a photo and `AvatarFallback name={user.id}` for a generated face. Use the configured UI alias. Add the specific block only if needed.
- **[Hosted API](https://blobz.lirena.in/skills/blobz-api/SKILL.md)** when a browser needs an image URL and the user has chosen the paid service. Ask for the active dashboard endpoint and the approved page origin when missing. Set `name` with `URLSearchParams` and use a native image with `crossorigin="anonymous"` or JSX `crossOrigin="anonymous"`. No API key is required. Keep private data out of the URL.
- **Local SVG outside React** for a framework-free app without a hosted endpoint. Install `@blobz/avatar-core` and use `createAvatar({ name: user.id, variant: "blobz", frame: "circle" }).svg`. For an image source, use `data:image/svg+xml;charset=utf-8,` followed by `encodeURIComponent(svg)`.

Select `blobz`, `concentrix`, `yarnz`, or `orbes` explicitly and use variant-specific `options`. See the [variant reference](https://blobz.lirena.in/docs/variants.md).

React, shadcn and the core package render locally. If the user only wants a fallback, avoid adding a paid dependency. Never start checkout or change account settings on an integration request alone.

## Integrate and verify

1. Preserve working photos, initials or custom fallbacks where requested. Use the generated face when the photo is missing or fails. Reset image error state when the source changes. Keep existing dimensions and use a consistent palette in background-then-body order.
2. Prefer an opaque, stable ID over a mutable display name, email or random seed. Keep numeric zero valid. Use meaningful alt text when the image identifies the user and `alt=""` when adjacent text already names them.
3. Run the project's type check and relevant tests. Check a working photo, a missing photo and a failed image. Confirm a repeated ID renders the same face across reloads and the app's existing styles still work.
4. Report the integration, files changed, verification and any remaining user-controlled setup. For API work, verify from an approved browser origin using a synthetic seed and avoid repeated requests.

[Documentation index](https://blobz.lirena.in/llms.txt) · [Full reference](https://blobz.lirena.in/llms-full.txt) · [Playground](https://blobz.lirena.in/create)
