---
name: blobz-shadcn
description: Install Blobz shadcn components and blocks in a React project. Use for @blobz registry commands, generated AvatarFallback, photos, status badges, avatar groups, profile cards, account menus, team lists, selectors, chat and user tables.
---

# Blobz for shadcn

Use the public `@blobz` registry for editable source. The components generate avatars locally through `@blobz/react`. No hosted API or account is needed.

## Inspect before adding

1. Locate the consuming app's `components.json`, React version and lockfile. Check `aliases.ui`, `aliases.components`, Tailwind configuration, CSS variables and any existing avatar implementation. The registry uses Base UI and shadcn styles. For a project without shadcn, use the [React skill](https://blobz.lirena.in/skills/blobz-react/SKILL.md) unless the user wants shadcn initialized.
2. Run the CLI from the app directory. Choose the runner matching the project. Start with a dry run for the requested item, then run the same command without `--dry-run` after reviewing the target paths.
   
   ```bash
   npx shadcn@latest add @blobz/avatar --dry-run
   npx shadcn@latest add @blobz/avatar
   ```

   Use `pnpm dlx`, `yarn dlx` or `bunx --bun` instead of `npx` when appropriate. An up-to-date CLI resolves the public namespace. If it cannot, check the [registry](https://blobz.lirena.in/r/registry.json) and merge `"@blobz": "https://blobz.lirena.in/r/{name}.json"` into the existing `registries` object in `components.json`.
3. The avatar targets `@ui/avatar.tsx`. An existing shadcn Avatar may use Radix or have local changes. Compare the incoming file and preserve existing exports, styles and call sites. Never blindly overwrite shared code. If replacing it would break unrelated screens, keep a separate integration or use `@blobz/react` inside the current fallback.
4. Inspect the CLI output and diff. Additional components target `@components/blobz/<item>.tsx`. Use your actual aliases, not the example aliases. Resolve any leftover `@/registry/blobz/components/avatar-profile` imports to the installed `components/blobz/avatar-profile` path. Verify that installed UI primitives match the project's shadcn style.

## Preserve photos and generate fallbacks

```tsx
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type Person = { id: string | number; name: string; photo?: string | null };

export function PersonAvatar({ person }: { person: Person }) {
  const alt = `${person.name}'s avatar`;
  return (
    <Avatar size="lg" frame="circle">
      {person.photo && <AvatarImage src={person.photo} alt={alt} />}
      <AvatarFallback name={person.id} alt={alt} variant="concentrix" options={{ pattern: "rings" }} />
    </Avatar>
  );
}
```

The Base UI image handles loading, failure and URL changes. Supply `name` without children for a generated fallback. Children take precedence when provided. Use `alt=""` for both images beside a visible name. Prefer an opaque stable ID, including numeric zero. Art variants and semantic `options` belong on `AvatarFallback` or the block `avatar` source, not the root surface variant. Explicit variants use native seeded colors unless overridden. The palette order is background then body. Numeric `choices` is legacy and planned for deprecation. [Variant reference](https://blobz.lirena.in/docs/variants.md).

Avatar sizes are `sm` (32px), `default` (40px), `lg` (48px) and `xl` (64px). Frames are `rounded`, `circle` and `square`. Variants are `default`, `outline` and `elevated`. Use `className` for custom sizes. Preserve the registry's online and away CSS variables in the light and dark themes.

## Select the right item

Substitute the item in the install command. The CLI installs registry dependencies. Add extra primitives only when your composition uses them. For example, the full chip demo uses `button`, and the full profile examples use `button badge`.

| Item | What to use | Example and props |
| --- | --- | --- |
| `@blobz/avatar` | Avatar, AvatarImage, AvatarFallback, AvatarBadge, AvatarCount | [Avatar](https://blobz.lirena.in/docs/components/avatar.md) |
| `@blobz/avatar` | AvatarGroup and AvatarGroupCount for overlapping people. Give the group an accessible name. | [Groups](https://blobz.lirena.in/docs/components/avatar-group.md) |
| `@blobz/avatar-profile` | AvatarProfile with content, name, description and action slots | [Identity row](https://blobz.lirena.in/docs/components/avatar-profile.md) |
| `@blobz/avatar-chip` | AvatarChip, AvatarChipLabel and AvatarChipRemove. Wire removal and label the action. | [Chip](https://blobz.lirena.in/docs/components/avatar-chip.md) |
| `@blobz/profile-card` | ProfileCard with `avatar`, `name`, optional biography and actions | [Profile](https://blobz.lirena.in/docs/components/profile-card.md) |
| `@blobz/testimonial-card` | TestimonialCard with `avatar`, `name` and `quote` | [Testimonial](https://blobz.lirena.in/docs/components/testimonial-card.md) |
| `@blobz/avatar-select` | AvatarSelect with `items` and `onValueChange` | [Select](https://blobz.lirena.in/docs/components/avatar-select.md) |
| `@blobz/avatar-account-menu` | AvatarAccountMenu with account identity and action callbacks | [Account menu](https://blobz.lirena.in/docs/components/avatar-account-menu.md) |
| `@blobz/avatar-team-list` | AvatarTeamList with `members`, roles and presence | [Team](https://blobz.lirena.in/docs/components/avatar-team-list.md) |
| `@blobz/group-chat` | GroupChat with `channel`, `messages`, optional participants and typing | [Chat](https://blobz.lirena.in/docs/components/group-chat.md) |
| `@blobz/user-table` | UserTable with `users`, roles, email, activity and status | [Table](https://blobz.lirena.in/docs/components/user-table.md) |

For blocks, map the existing record to `{ id: String(user.id), name: user.name, avatar: { name: user.id, src: user.photo ?? undefined } }` and supply required block fields. Keep callbacks and state in a client boundary. Use `online`, `away`, `busy` or `offline` for presence. UserTable instead uses `active`, `invited` or `suspended`.

## Verify

Run the consuming app's type check and tests. Inspect the installed imports and ensure the CSS build scans the new files. Test valid, absent, broken and updated photos, consistent ID-based faces, keyboard interaction and accessible labels. Confirm existing Avatar consumers still work. Report any unresolved merge or missing alias before declaring the installation complete.
