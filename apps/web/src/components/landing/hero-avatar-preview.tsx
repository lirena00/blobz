"use client";

import { Popover } from "@base-ui/react/popover";
import { Avatar } from "@blobz/react";
import { ChevronDown, RotateCcw } from "lucide-react";
import { type ChangeEvent, useCallback, useRef } from "react";

import heroStyles from "@/app/personalized-hero.module.css";
import cardStyles from "./hero-avatar-demo.module.css";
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
	return (
		<>
			<Avatar
				alt=""
				frame="circle"
				name={avatarName}
				palette={PERSONAL_AVATAR_PALETTE}
				size={38}
			/>
			<span className={styles.triggerLabel}>
				<span>Your avatar</span>
				<span className={styles.triggerName} data-placeholder={!name.trim()}>
					{name.trim() || "Type your name"}
				</span>
			</span>
		</>
	);
}

export function HeroAvatarPreview() {
	const { name, setName } = useLandingName();
	const nameInput = useRef<HTMLInputElement>(null);
	const avatarName = name.trim() || DEFAULT_HOME_NAME;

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
			<Popover.Trigger className={`${heroStyles.nameDock} ${styles.trigger}`}>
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
								<Popover.Title className={cardStyles.name}>
									{avatarName}
								</Popover.Title>
								<Popover.Close
									aria-label="Close avatar preview"
									className={styles.closeButton}
								>
									<ChevronDown aria-hidden="true" />
								</Popover.Close>
							</div>
							<div className={styles.avatarImage}>
								<Avatar
									alt={`Blobz avatar for ${avatarName}`}
									frame="square"
									name={avatarName}
									palette={["transparent", PERSONAL_AVATAR_PALETTE[1]]}
									size="100%"
								/>
							</div>
							<div className={cardStyles.cardFooter}>
								<span className={cardStyles.paletteLabel}>
									<span
										aria-hidden="true"
										className={cardStyles.paletteDot}
										style={{ backgroundColor: PERSONAL_AVATAR_PALETTE[1] }}
									/>
									Sky palette
								</span>
								<span aria-hidden="true" className={cardStyles.wordmark}>
									blobz
								</span>
							</div>
						</div>
						<div className={styles.editor}>
							<Avatar
								alt=""
								frame="circle"
								name={avatarName}
								palette={PERSONAL_AVATAR_PALETTE}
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
							className={`${heroStyles.nameDock} ${styles.collapsedPreview}`}
						>
							<DockAvatarContent avatarName={avatarName} name={name} />
						</div>
					</Popover.Popup>
				</Popover.Positioner>
			</Popover.Portal>
		</Popover.Root>
	);
}
