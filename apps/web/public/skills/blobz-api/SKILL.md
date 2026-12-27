---
name: blobz-api
description: Embed or troubleshoot Blobz hosted SVG avatars using an approved browser origin and an active paid endpoint. Use for image URL construction, crossorigin, CORS, plan limits, errors and browser verification.
---

# Blobz hosted avatar API

Use this path for a browser image URL. For local rendering, use [React](https://blobz.lirena.in/skills/blobz-react/SKILL.md), [shadcn](https://blobz.lirena.in/skills/blobz-shadcn/SKILL.md) or `@blobz/avatar-core` to avoid network requests and hosted usage.

## Confirm prerequisites

1. Ask for the active endpoint URL from the [dashboard](https://blobz.lirena.in/dashboard) and the exact embedding origin if they are missing. There is one endpoint per paid account, provisioned after the first confirmed Plus or Pro payment. A checkout redirect alone is insufficient. Leave signup, payments and origin changes to the account owner unless explicitly authorized.
2. Verify the site origin is approved. The allowlist has five slots. Use HTTPS for production. HTTP works only for `localhost` and `127.0.0.1`. Scheme, hostname and port must match. For example, `http://localhost:3000` and `http://localhost:3001` need separate entries. Exclude paths, wildcards, queries and fragments.
3. The endpoint is public. No API key, Authorization header or cookies are needed. Use an opaque, stable, non-sensitive ID because URLs can appear in logs. Origin checks limit browser embeds and cannot protect private data.

## Build the image URL

Use the endpoint copied from the dashboard, such as `https://blobz.lirena.in/api/v1/avatars/ENDPOINT_ID`. Replace the placeholder with the account URL. In `avatar-url.ts`, construct the URL from that trusted configuration, never from a user-supplied host. Keep the photo-first behavior already in the app.

```ts
export function avatarUrl(endpoint: string, id: string | number) {
  const name = String(id).trim();
  if (!name || name.length > 256) throw new RangeError("Invalid avatar seed");
  const url = new URL(endpoint);
  url.search = "";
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

Use a direct image request with anonymous CORS. Set `crossOrigin` before `src` when creating the element in JavaScript. A server-side image optimizer or proxy can lose the browser origin. In JSX:

```tsx
import { avatarUrl } from "./avatar-url";

type Props = {
  endpoint: string;
  user: { id: string | number; displayName: string };
};

export function HostedAvatar({ endpoint, user }: Props) {
  return (
    <img
      crossOrigin="anonymous"
      src={avatarUrl(endpoint, user.id)}
      width={48}
      height={48}
      alt={`${user.displayName}'s avatar`}
    />
  );
}
```

For literal HTML escape each query separator as `&amp;`:

```html
<img crossorigin="anonymous" src="https://blobz.lirena.in/api/v1/avatars/ENDPOINT_ID?name=user_123&amp;size=48" width="48" height="48" alt="Profile avatar">
```

Use empty alt text beside an identifying label. If the endpoint fails, retain the app's local fallback or initials. Avoid retry loops.

## Verify and diagnose

Check a single synthetic image from the approved page in browser DevTools. Expect status 200, `image/svg+xml`, an approved `Access-Control-Allow-Origin` matching the page and `Cache-Control: no-store`. Inspect `RateLimit-Limit`, `RateLimit-Remaining` and `RateLimit-Reset` (Unix seconds). Browser scripts cannot set `Origin` manually. A CORS failure can hide the JSON body from scripts.

| Status | Check |
| --- | --- |
| 403 `origin_required` or `origin_forbidden` | Check anonymous CORS and exact approved origin. |
| 403 `subscription_inactive`, `billing_period_unavailable` or `unknown_plan` | Ask the owner to verify the subscription and current billing window. |
| 404 `endpoint_not_found` | Compare the ID with the active endpoint in the dashboard. |
| 414 or 422 `invalid_request` | Check total URL length, parameter names, duplicates, encoding and ranges. |
| 429 `monthly_quota_exceeded` or `burst_limit_exceeded` | Honor `Retry-After` in seconds. Use a local fallback until then. |

Successful requests count account-wide. Plus includes 5 million and Pro 10 million per usage month. The burst cap is 10,000 per minute. Yearly plans still reset monthly. Avoid unnecessary reloads and network tests. If no approved endpoint is available, test URL construction locally and report the remaining setup.

[Quickstart](https://blobz.lirena.in/docs/api/quickstart.md) · [Origins and privacy](https://blobz.lirena.in/docs/api/origins-and-security.md) · [Limits and errors](https://blobz.lirena.in/docs/api/limits-and-errors.md) · [Endpoint reference](https://blobz.lirena.in/docs/api/reference/render-avatar)
