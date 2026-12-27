# Changelog

Notable changes to Blobz’s public packages, registry and studio.

## v2.0.0 — Upcoming

This release brings four art styles together under one deterministic avatar API.

### Added

- Concentrix, Yarnz, and Orbes, alongside the original Blobz variant.
- A typed, variant-specific `options` API across Avatar Core, React, shadcn fallbacks, and hosted SVG URLs.
- Resolved semantic `options` and `variant` on every generated result, with legacy `choices` retained.
- Name-seeded native palettes for explicit variants, with optional color and trait overrides.
- A multi-variant studio with generated and manual modes, visual customization controls, React and shadcn code snippets, JSON configuration, SVG and PNG exports.
- A dedicated variant catalogue, getting-started guide, and migration instructions.

### Changed

- The studio uses the unified generation options for previews and exported configuration.
- The shadcn components support variant-aware avatar fallbacks.
- Documentation, comparison guides, API reference and README reflect the expanded avatar toolkit.

### Breaking changes

- Blobz now has 13 eye styles and 9 mouth styles: removed the oval eyes and flat, frown, wobbly, and oh mouths. The other variants are unchanged.
- Existing name-seeded Blobz avatars retain their surviving traits; retired seed slots deterministically resolve to dots (oval), smirk (flat), angry (frown), smile (wobbly), or open (oh).
- The Blobz trait space is now 3,316,950,000 combinations before colors and frames.
- Numeric eye and mouth indices have been compacted. Convert saved v1 choices with the previous renderer before upgrading. Replace removed semantic traits or keep the previous package or saved SVGs for exact historical artwork.

### Backward compatibility

- Calls that omit `variant` keep the original Blobz default palette.
- `makeAvatar()`, numeric `choices`, `createCustomAvatar()`, and React `CustomAvatar` remain supported for now. We plan to deprecate these legacy APIs in a future release; no legacy entry point is removed in v2.0.0.
- When migrating, pass the original palette to preserve existing colors. Pin the previous package version or retain saved SVGs if exact legacy output is required.

See the [migration guide](https://blobz.lirena.in/docs/migrate/blobz) for upgrade examples.
