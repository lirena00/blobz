"use client";

import { Popover } from "@base-ui/react/popover";
import { createAvatar } from "@blobz/avatar-core";
import { ChevronDown, Pencil, RotateCcw } from "lucide-react";
import { type ChangeEvent, useCallback, useRef } from "react";
import {
	SiteAvatar as Avatar,
	useSiteVariant,
} from "@/components/site-variant";

import { PERSONAL_AVATAR_PALETTE } from "./hero-avatar-presets";
import styles from "./hero-avatar-preview.module.css";
import { DEFAULT_HOME_NAME, useLandingName } from "./landing-name";

function overlapTrigger({
	anchor,
}: {
	readonly anchor: { readonly height: number };
}) {
	return -anchor.height;
}

function DockAvatarContent({
	name,
	avatarName,
}: {
	readonly name: string;
	readonly avatarName: string;
}) {
	const { variant } = useSiteVariant();
	const palette =
		variant === "concentrix" || variant === "orbes"
			? undefined
			: PERSONAL_AVATAR_PALETTE;
	return (
		<>
			<Avatar
				alt=""
				frame="circle"
				name={avatarName}
				palette={palette}
				size={38}
			/>
			<span className={styles.triggerLabel}>
				<span>Your avatar</span>
				<span className={styles.triggerName} data-placeholder={!name.trim()}>
					{name.trim() || "Type your name"}
				</span>
			</span>
			<Pencil
				aria-hidden="true"
				className="mr-2 size-3.5 text-muted-foreground"
			/>
		</>
	);
}

export function HeroAvatarPreview() {
	const { variant } = useSiteVariant();
	const palette =
		variant === "concentrix" || variant === "orbes"
			? undefined
			: PERSONAL_AVATAR_PALETTE;
	const { name, setName } = useLandingName();
	const nameInput = useRef<HTMLInputElement>(null);
	const avatarName = name.trim() || DEFAULT_HOME_NAME;
	const concentrixColors =
		variant === "concentrix"
			? createAvatar({ name: avatarName, variant: "concentrix" }).choices
			: null;

	const orbesColors =
		variant === "orbes"
			? createAvatar({ name: avatarName, variant: "orbes" }).choices
			: null;
	const changeName = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setName(event.currentTarget.value);
		},
		[setName]
	);
	const clearName = useCallback(() => {
		setName("");
		nameInput.current?.focus();
	}, [setName]);
	const focusName: NonNullable<Popover.Popup.Props["initialFocus"]> =
		useCallback(
			(interaction) => (interaction === "touch" ? true : nameInput.current),
			[]
		);

	return (
		<Popover.Root>
			<Popover.Trigger
				className={`flex min-h-14 items-center gap-2 rounded-full bg-card p-2 shadow-float ${styles.trigger}`}
			>
				<DockAvatarContent avatarName={avatarName} name={name} />
			</Popover.Trigger>
			<Popover.Portal>
				<Popover.Positioner
					align="center"
					className={styles.positioner}
					collisionAvoidance={{
						align: "shift",
						fallbackAxisSide: "none",
						side: "shift",
					}}
					collisionPadding={12}
					positionMethod="fixed"
					side="top"
					sideOffset={overlapTrigger}
				>
					<Popover.Popup className={styles.popup} initialFocus={focusName}>
						<div className={styles.previewCard}>
							<div className={styles.previewHeader}>
								<Popover.Title className="min-w-0 break-all font-semibold text-lg tracking-tight">
									{avatarName}
								</Popover.Title>
								<Popover.Close
									aria-label="Close avatar preview"
									className={styles.closeButton}
								>
									<ChevronDown aria-hidden="true" />
								</Popover.Close>
							</div>
							<div className={styles.avatarImage} data-variant={variant}>
								<Avatar
									alt={`Avatar for ${avatarName}`}
									frame="square"
									name={avatarName}
									palette={palette ? ["transparent", palette[1]] : undefined}
									size="100%"
								/>
							</div>
							<div className="flex items-center justify-between">
								<span className="flex items-center gap-2 text-muted-foreground text-xs">
									<span
										aria-hidden="true"
										className="size-2 rounded-full"
										style={{
											backgroundColor:
												concentrixColors?.outer ??
												orbesColors?.band ??
												PERSONAL_AVATAR_PALETTE[1],
										}}
									/>
									{concentrixColors?.palette ?? orbesColors?.palette ?? "Sky"}{" "}
									palette
								</span>
								<span
									aria-hidden="true"
									className="font-semibold tracking-tight"
								>
									blobz
								</span>
							</div>
						</div>
						<div className={styles.editor}>
							<Avatar
								alt=""
								frame="circle"
								name={avatarName}
								palette={palette}
								size={38}
							/>
							<label className={styles.editorLabel}>
								Your avatar
								<input
									autoComplete="off"
									className={styles.nameInput}
									maxLength={42}
									onChange={changeName}
									placeholder="Type your name"
									ref={nameInput}
									spellCheck={false}
									value={name}
								/>
							</label>
							{name ? (
								<button
									aria-label="Clear your name"
									className={styles.clearButton}
									onClick={clearName}
									type="button"
								>
									<RotateCcw aria-hidden="true" />
								</button>
							) : null}
						</div>
						<div
							aria-hidden="true"
							className={`flex min-h-14 items-center gap-2 rounded-full bg-card p-2 shadow-float ${styles.collapsedPreview}`}
						>
							<DockAvatarContent avatarName={avatarName} name={name} />
						</div>
					</Popover.Popup>
				</Popover.Positioner>
			</Popover.Portal>
		</Popover.Root>
	);
}
