# Hosted avatar API

The public API serves deterministic SVG avatars using the same renderer as the local packages. Open the [playground](https://blobz.lirena.in/create), customize an avatar and select **Code → URL** to copy its image URL.

```html
<img src="https://blobz.lirena.in/api/v1/avatars?name=Janaki&amp;variant=concentrix&amp;size=80" width="80" height="80" alt="Janaki avatar" />
```

The only required parameter is `name`. Use a public name or an opaque stable ID because the URL can appear in logs. See the [quickstart](../apps/web/content/docs/api/quickstart.mdx) and [variant options](../apps/web/content/docs/api/variant-options.mdx).

## Request handling

- No account, subscription, API key, origin approval or monthly quota is required.
- Anonymous cross-origin requests work with `Access-Control-Allow-Origin: *`. A plain image tag works without a special attribute.
- While monitoring is enabled, the API uses `Cache-Control: no-store` to enforce origin blocks. Without monitoring, browsers can reuse SVGs for one hour and shared caches for one day.
- The full URL is limited to 4,096 characters. The trimmed seed must be 1–256 characters. Size must be an integer between 16 and 1,024. See [limits and errors](../apps/web/content/docs/api/limits-and-errors.mdx).

## Abuse protection

Each server instance accepts 300 requests per IP and 3,000 total per 60-second window. Invalid requests count. Cache hits bypass the handler. When either ceiling is reached, the handler returns an uncached `429` with `Retry-After` in seconds. The counters reset on instance restart and are independent across instances.

Vercel supplies the client IP in `X-Forwarded-For`. On other hosts, configure the trusted proxy to overwrite that header with one validated address. Missing or malformed values share a single bucket.

For protection before requests reach the app, configure a [Vercel Firewall rate limit](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) on the avatar path. The application limiter does not configure the firewall. Monitor uncached requests and 429 responses when adjusting thresholds.

## Traffic administration

Apply the migration in `packages/db/src/migrations` before setting `BLOBZ_ADMIN_ID` to the existing verified owner's Better Auth user ID. The owner needs a credential account with a Better Auth password hash. The `/admin` page and every block action check the session server-side. Public signup is disabled.

The API counts requests by normalized `Origin` or referring site with one atomic database write per request. Missing sources appear as unknown. A blocked origin returns `403`. The headers can be absent or spoofed. Counts start when monitoring is enabled and exclude requests that never reach the handler or cannot be recorded during database failures or overload. Without `BLOBZ_ADMIN_ID`, monitoring and the admin page are disabled.

## Billing

New API subscriptions and public account registrations are disabled. Dodo supporter checkout is separate from API access. Configure `DODO_PRODUCT_PLUS_MONTHLY` and `DODO_PRODUCT_PRO_MONTHLY` for the optional supporter links. The billing integration uses the server settings in [the environment schema](../apps/web/.env.schema).

## Verification

Run `bun run docs:generate-api` from `apps/web` after editing [OpenAPI](../apps/web/openapi.json). Verify a plain image URL, a playground URL with custom options, an invalid query and a burst rejection. Use the local packages for bulk rendering.
