---
name: blobz-api
description: Embed and troubleshoot public Blobz SVG avatars. Use for URL construction, CORS, burst protection and browser verification.
---

# Blobz hosted avatar API

Use the public URL for hosted images. For local rendering, use [React](https://blobz.lirena.in/skills/blobz-react/SKILL.md), [shadcn](https://blobz.lirena.in/skills/blobz-shadcn/SKILL.md) or `@blobz/avatar-core`.

## Build the image URL

Use `https://blobz.lirena.in/api/v1/avatars` from any origin. No account, key or site approval is required. Use a public name or opaque stable ID because URLs can appear in logs. Preserve photo-first behavior and the local fallback.

```ts
export function avatarUrl(id: string | number) {
  const name = String(id).trim();
  if (!name || name.length > 256) throw new RangeError("Invalid avatar seed");
  const url = new URL("https://blobz.lirena.in/api/v1/avatars");
  url.searchParams.set("name", name);
  url.searchParams.set("variant", "concentrix");
  url.searchParams.set("options", JSON.stringify({ pattern: "sparkle" }));
  url.searchParams.set("frame", "circle");
  url.searchParams.set("size", "48");
  if (url.href.length > 4096) throw new RangeError("Avatar URL too long");
  return url.href;
}
```

- `name` is required, 1–256 characters after trimming. `frame` accepts `rounded` (default), `circle` or `square`.
- `palette` accepts two comma-separated six-digit hex colors, background then body. With no variant, the legacy default is `#f2f1f4,#7c6cf2`; explicit variants use native seeded colors. Let `URLSearchParams` encode the hash signs once.
- `variant` accepts `blobz`, `concentrix`, `yarnz`, or `orbes`. Use `options` as URL-encoded JSON for semantic overrides. See [variant options](https://blobz.lirena.in/docs/api/variant-options.md). Orbes ignores `frame`.
- `size` is an integer from 16 to 1024, default 80. Omit unused parameters. Unknown and duplicate keys are rejected.

Use a plain image tag. For canvas access, set `crossOrigin="anonymous"` before assigning the source. In JSX:

```tsx
import { avatarUrl } from "./avatar-url";

type Props = {
  user: { id: string | number; displayName: string };
};

export function HostedAvatar({ user }: Props) {
  return (
    <img
      src={avatarUrl(user.id)}
      width={48}
      height={48}
      alt={`${user.displayName}'s avatar`}
    />
  );
}
```

For literal HTML escape each query separator as `&amp;`:

```html
<img src="https://blobz.lirena.in/api/v1/avatars?name=user_123&amp;size=48" width="48" height="48" alt="Profile avatar">
```

Use empty alt text beside an identifying label. If the endpoint fails, retain the app's local fallback or initials. Avoid retry loops.

## Verify and diagnose

Verify status 200, `image/svg+xml` and `Access-Control-Allow-Origin: *`. Traffic monitoring uses `Cache-Control: no-store`.

| Status | Check |
| --- | --- |
| 403 `origin_blocked` | Use a local fallback and contact the operator about the block. |
| 414 or 422 `invalid_request` | Check total URL length, parameter names, duplicates, encoding and ranges. |
| 429 `burst_limit_exceeded` | Honor `Retry-After` in seconds and use a fallback until then. |
| 503 `busy` or `unavailable` | Honor `Retry-After` and use a local fallback. |

There is no monthly quota. Each server instance accepts 300 requests per IP and 3,000 in total per minute. Cache hits skip the renderer. For bulk generation, render locally.

[Quickstart](https://blobz.lirena.in/docs/api/quickstart.md) · [Origins and privacy](https://blobz.lirena.in/docs/api/origins-and-security.md) · [Limits and errors](https://blobz.lirena.in/docs/api/limits-and-errors.md) · [Endpoint reference](https://blobz.lirena.in/docs/api/reference/render-avatar)
