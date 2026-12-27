import {
	type AvatarFrame,
	type AvatarPalette,
	type CreateAvatarOptions,
	type CreateConcentrixAvatarOptions,
	type CreateOrbesAvatarOptions,
	type CreateYarnzAvatarOptions,
	createAvatar,
	type GeneratedAvatarResult,
} from "@blobz/avatar-core";

interface CreatorAppearance {
	readonly frame: AvatarFrame;
	readonly name: string;
}
export type VariantCreatorDefinition =
	| (CreateConcentrixAvatarOptions & CreatorAppearance)
	| (CreateOrbesAvatarOptions & CreatorAppearance)
	| (CreateYarnzAvatarOptions &
			CreatorAppearance & { readonly palette: AvatarPalette });

export type BlobzCreatorDefinition = Omit<CreateAvatarOptions, "choices"> &
	CreatorAppearance & {
		readonly variant: "blobz";
	};

export type CreatorDefinition =
	| VariantCreatorDefinition
	| BlobzCreatorDefinition;

export const renderDefinition = (
	definition: CreatorDefinition
): GeneratedAvatarResult => createAvatar(definition);

type ComponentCodeFormat = "react" | "shadcn";

function serializeProp(
	name: string,
	value: unknown,
	indentation: string
): string {
	return `${indentation}${name}={${JSON.stringify(value, null, 2).replaceAll("\n", `\n${indentation}`)}}`;
}

/** Copy the active configuration exactly, including seed, explicit palette and overrides. */
export function createComponentCode(
	definition: CreatorDefinition,
	format: ComponentCodeFormat
): string {
	const shadcn = format === "shadcn";
	const indentation = shadcn ? "        " : "      ";
	const props = [
		serializeProp("name", definition.name, indentation),
		`${indentation}variant="${definition.variant}"`,
	];
	if (!shadcn) {
		props.push(`${indentation}frame="${definition.frame}"`);
	}
	if (definition.palette !== undefined) {
		props.push(serializeProp("palette", definition.palette, indentation));
	}
	if (definition.options !== undefined) {
		props.push(serializeProp("options", definition.options, indentation));
	}
	const attributes = props.join("\n");
	if (shadcn) {
		return `// Install: npx shadcn@latest add https://blobz.lirena.in/r/avatar.json
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function ProfileAvatar() {
  return (
    <Avatar frame="${definition.frame}">
      <AvatarFallback
${attributes}
      />
    </Avatar>
  );
}`;
	}
	return `// Install: npm install @blobz/react
import { Avatar } from "@blobz/react";

export function ProfileAvatar() {
  return (
    <Avatar
${attributes}
    />
  );
}`;
}

const PNG_SIZE = 1280;

export const createPngBlob = async (svg: string): Promise<Blob> => {
	const url = URL.createObjectURL(
		new Blob([svg], { type: "image/svg+xml;charset=utf-8" })
	);
	try {
		const image = new Image();
		await new Promise<void>((resolve, reject) => {
			image.onload = () => resolve();
			image.onerror = () => reject(new Error("Could not render the avatar."));
			image.src = url;
		});
		const canvas = document.createElement("canvas");
		canvas.width = PNG_SIZE;
		canvas.height = PNG_SIZE;
		const context = canvas.getContext("2d");
		if (!context) {
			throw new Error("Could not create a PNG canvas.");
		}
		context.drawImage(image, 0, 0, PNG_SIZE, PNG_SIZE);
		return await new Promise<Blob>((resolve, reject) => {
			canvas.toBlob((blob) => {
				if (blob) {
					resolve(blob);
				} else {
					reject(new Error("Could not create a PNG file."));
				}
			}, "image/png");
		});
	} finally {
		URL.revokeObjectURL(url);
	}
};

export const downloadBlob = (blob: Blob, fileName: string): void => {
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.download = fileName;
	link.href = url;
	document.body.append(link);
	link.click();
	link.remove();
	window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};
