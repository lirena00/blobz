import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cache } from "react";
import { DEMO_PEOPLE } from "./demo-people";

const DEMO_PEOPLE_IMPORT_PATTERN =
	/^import \{ DEMO_PEOPLE \} from "@\/lib\/demo-people";\r?\n/m;
const DEMO_PERSON_PATTERN = /DEMO_PEOPLE\.(\w+)/g;
const DEMO_PERSON_NAMES: ReadonlyMap<string, string> = new Map(
	Object.entries(DEMO_PEOPLE)
);

export const EXAMPLE_FILENAMES = {
	avatar: "avatar-example.tsx",
	"avatar-account-menu": "avatar-account-menu-example.tsx",
	"avatar-badge": "avatar-badge-example.tsx",
	"avatar-chip": "avatar-chip-example.tsx",
	"avatar-circle": "avatar-circle-example.tsx",
	"avatar-group": "avatar-group-example.tsx",
	"avatar-image": "avatar-image-example.tsx",
	"avatar-profile": "avatar-profile-example.tsx",
	"avatar-select": "avatar-select-example.tsx",
	"avatar-sizes": "avatar-sizes-example.tsx",
	"avatar-social-proof": "avatar-social-proof-example.tsx",
	"avatar-square": "avatar-square-example.tsx",
	"avatar-status": "avatar-status-example.tsx",
	"avatar-status-positions": "avatar-status-positions-example.tsx",
	"avatar-surfaces": "avatar-surfaces-example.tsx",
	"avatar-team-list": "avatar-team-list-example.tsx",
	"avatar-unread": "avatar-unread-example.tsx",
	"group-chat": "group-chat-example.tsx",
	"profile-card": "profile-card-example.tsx",
	"profile-card-featured": "profile-card-featured-example.tsx",
	"testimonial-card": "testimonial-card-example.tsx",
	"testimonial-card-compact": "testimonial-card-compact-example.tsx",
	"user-table": "user-table-example.tsx",
} as const;

export type ComponentPreviewName = keyof typeof EXAMPLE_FILENAMES;

export const readExampleSource = cache(
	async (filename: string): Promise<string> => {
		const source = await readFile(
			join(process.cwd(), "src/components/docs/examples", filename),
			"utf8"
		);
		return source
			.replace(DEMO_PEOPLE_IMPORT_PATTERN, "")
			.replace(DEMO_PERSON_PATTERN, (_expression: string, key: string) => {
				const name = DEMO_PERSON_NAMES.get(key);
				if (name === undefined) {
					throw new Error(`Unknown demo person in ${filename}: ${key}`);
				}
				return JSON.stringify(name);
			})
			.replaceAll("@/registry/blobz/components/", "@/components/blobz/")
			.replaceAll("@/registry/blobz/blocks/", "@/components/blobz/")
			.replaceAll("@blobz/ui/components/", "@/components/ui/")
			.trim();
	}
);
