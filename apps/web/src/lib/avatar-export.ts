import {
	type AvatarDefinition,
	type AvatarRenderResult,
	createAvatar,
	createCustomAvatar,
} from "@blobz/avatar-core";

export const renderDefinition = (
	definition: AvatarDefinition
): AvatarRenderResult => {
	if (definition.type === "generated") {
		return createAvatar(definition);
	}

	return createCustomAvatar(definition);
};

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
