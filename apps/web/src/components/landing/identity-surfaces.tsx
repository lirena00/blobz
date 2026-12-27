"use client";

import { Input } from "@blobz/ui/components/input";
import { AtSign, Heart, MessageCircle, Send, Sparkles } from "lucide-react";
import {
	type ChangeEvent,
	type CSSProperties,
	useCallback,
	useState,
} from "react";
import styles from "@/app/landing.module.css";
import {
	DEFAULT_HOME_NAME,
	useLandingName,
} from "@/components/landing/landing-name";
import { SiteAvatar as Avatar } from "@/components/site-variant";
import { DEMO_PEOPLE, getFirstName } from "@/lib/demo-people";

const SURFACE_CARD_CLASS = "relative min-w-0 rounded-2xl bg-card shadow-float";
const SURFACE_KICKER_CLASS = "font-medium text-muted-foreground text-xs";

const SWATCH_CLASS =
	"size-8 cursor-pointer rounded-full border-2 border-card ring-1 ring-border transition-[transform,box-shadow] duration-150 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100";

const PALETTES = [
	["#e8f7ff", "#38bdf8"],
	["#fff7ed", "#fb923c"],
	["#f0fdf4", "#4ade80"],
	["#faf5ff", "#c084fc"],
	["#fff1f2", "#fb7185"],
] as const;

const TEAM = [
	{ name: getFirstName(DEMO_PEOPLE.janakiAmmal), palette: PALETTES[0] },
	{ name: getFirstName(DEMO_PEOPLE.vikramSarabhai), palette: PALETTES[1] },
	{ name: getFirstName(DEMO_PEOPLE.kalpanaChawla), palette: PALETTES[2] },
	{ name: getFirstName(DEMO_PEOPLE.srinivasaRamanujan), palette: PALETTES[3] },
] as const;

const SECONDARY_ACTIVITY = [
	{
		action: "joined the tiny-wins channel",
		id: "kalpana-joined",
		name: getFirstName(DEMO_PEOPLE.kalpanaChawla),
		palette: PALETTES[1],
		time: "12m",
	},
	{
		action: "remixed a new palette",
		id: "vikram-remixed",
		name: getFirstName(DEMO_PEOPLE.vikramSarabhai),
		palette: PALETTES[3],
		time: "28m",
	},
] as const;
const WHITESPACE_PATTERN = /\s+/;

export function IdentitySurfaces() {
	const { name, setName } = useLandingName();
	const [paletteIndex, setPaletteIndex] = useState<number | null>(0);
	const [paletteEdited, setPaletteEdited] = useState(false);
	const [customPalette, setCustomPalette] = useState<readonly [string, string]>(
		["#e8f7ff", "#38bdf8"]
	);
	const palette =
		paletteIndex === null
			? customPalette
			: (PALETTES[paletteIndex] ?? PALETTES[0]);
	const avatarName = name.trim() || DEFAULT_HOME_NAME;
	const firstName = avatarName.split(WHITESPACE_PATTERN)[0] ?? "Blobz";
	const handleNameChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setName(event.target.value);
		},
		[setName]
	);
	const handlePaletteChange = useCallback(
		(event: React.MouseEvent<HTMLButtonElement>) => {
			const nextIndex = Number(event.currentTarget.dataset.paletteIndex);
			if (Number.isInteger(nextIndex)) {
				setPaletteIndex(nextIndex);
				setPaletteEdited(true);
			}
		},
		[]
	);
	const handleCustomColorChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const slot = event.currentTarget.dataset.paletteSlot;
			const color = event.currentTarget.value;
			setCustomPalette(([background, body]) =>
				slot === "background" ? [color, body] : [background, color]
			);
			setPaletteIndex(null);
			setPaletteEdited(true);
		},
		[]
	);
	const canvasStyle = {
		"--surface-accent": palette[1],
		"--surface-soft": palette[0],
	} as CSSProperties;
	const activityItems = [
		{
			action: "shipped a new profile",
			id: "profile-shipped",
			name: firstName,
			palette,
			time: "now",
		},
		...SECONDARY_ACTIVITY,
	];

	return (
		<div className="overflow-hidden rounded-3xl bg-muted">
			<div className="grid items-center gap-4 border-b bg-card p-4 sm:p-5 md:grid-cols-[1fr_auto] md:gap-8">
				<label
					className="flex items-center gap-3 font-medium text-muted-foreground text-xs"
					htmlFor="surface-name"
				>
					<span className="whitespace-nowrap pl-1">Name or seed</span>
					<Input
						className="h-10 min-w-0 rounded-xl bg-background px-3 text-foreground text-sm"
						id="surface-name"
						maxLength={42}
						onChange={handleNameChange}
						placeholder="Your name"
						value={name}
					/>
				</label>
				<fieldset className="min-w-0">
					<legend className="sr-only">Palette</legend>
					<div className="flex flex-wrap items-center gap-2">
						<span className="mr-1 font-medium text-muted-foreground text-xs">
							Palette
						</span>
						{PALETTES.map((option, index) => (
							<button
								aria-label={`Use palette ${index + 1}`}
								aria-pressed={paletteIndex === index}
								className={`${SWATCH_CLASS} aria-pressed:ring-2 aria-pressed:ring-primary`}
								data-palette-index={index}
								key={option[1]}
								onClick={handlePaletteChange}
								style={{
									background: `linear-gradient(135deg, ${option[0]} 50%, ${option[1]} 50%)`,
								}}
								type="button"
							/>
						))}
						<div
							className="flex items-center gap-2 text-muted-foreground text-xs data-[active=true]:text-foreground sm:border-l sm:pl-3"
							data-active={paletteIndex === null}
						>
							<span className="font-medium">Custom</span>
							<input
								aria-label="Custom background colour"
								className={`${styles.customColorInput} ${SWATCH_CLASS} appearance-none overflow-hidden bg-card p-0`}
								data-palette-slot="background"
								onChange={handleCustomColorChange}
								type="color"
								value={customPalette[0]}
							/>
							<input
								aria-label="Custom body colour"
								className={`${styles.customColorInput} ${SWATCH_CLASS} appearance-none overflow-hidden bg-card p-0`}
								data-palette-slot="body"
								onChange={handleCustomColorChange}
								type="color"
								value={customPalette[1]}
							/>
						</div>
					</div>
				</fieldset>
			</div>

			<div
				className={`${styles.surfaceCanvas} grid gap-4 p-4 sm:grid-cols-[0.9fr_1.1fr] sm:p-6 md:gap-6 md:p-8`}
				style={canvasStyle}
			>
				<article className={`${SURFACE_CARD_CLASS} overflow-hidden`}>
					<div className={styles.profileBanner} />
					<div className="absolute top-13 left-[1.35rem] rounded-2xl bg-card p-1.5 max-[640px]:top-11 [&_img]:block">
						<Avatar
							alt={`${avatarName}'s Blobz avatar`}
							customNativePalette={paletteEdited}
							name={avatarName}
							palette={palette}
							size={88}
						/>
					</div>
					<div className="px-[1.35rem] pt-[4.6rem] pb-[1.35rem]">
						<span className={SURFACE_KICKER_CLASS}>Profile</span>
						<h3 className="mt-[0.35rem] break-all font-semibold text-[1.2rem] tracking-[-0.03em]">
							{avatarName}
						</h3>
						<p className="mt-[0.4rem] text-muted-foreground text-xs leading-[1.55]">
							Designing friendly things for the internet.
						</p>
						<div className="mt-5 flex gap-4 text-muted-foreground text-xs [&_strong]:text-foreground">
							<span>
								<strong>248</strong> posts
							</span>
							<span>
								<strong>12.8k</strong> friends
							</span>
						</div>
					</div>
				</article>

				<article className="relative overflow-hidden rounded-2xl bg-code p-5 before:absolute before:-right-16 before:-bottom-24 before:size-68 before:rotate-[18deg] before:rounded-[46%_54%_65%_35%] before:bg-[var(--surface-accent)] before:opacity-20">
					<div className="relative flex items-center justify-between text-muted-foreground">
						<span className={SURFACE_KICKER_CLASS}>Social card</span>
						<Sparkles aria-hidden="true" className="size-4" />
					</div>
					<div className="relative grid min-h-48 grid-cols-[auto_minmax(0,1fr)] items-center gap-[1.1rem] max-[640px]:min-h-[10.5rem]">
						<div className="max-[640px]:[&_img]:!h-auto max-[640px]:[&_img]:!w-full rotate-[-4deg] rounded-[1.7rem] border border-border bg-secondary p-[0.35rem] max-[640px]:w-19 [&_img]:block">
							<Avatar
								alt=""
								customNativePalette={paletteEdited}
								name={avatarName}
								palette={palette}
								size={104}
							/>
						</div>
						<div>
							<p className="text-muted-foreground text-xs">Say hello to</p>
							<h3 className="mt-[0.3rem] max-w-68 break-words font-semibold text-[clamp(1.25rem,2.3vw,1.875rem)] leading-tight tracking-tight">
								{firstName}&apos;s tiny internet face.
							</h3>
						</div>
					</div>
					<div className="relative flex items-center justify-between font-mono text-[0.6875rem] text-muted-foreground">
						<span>Made to match your palette.</span>
						<span>1200 × 630</span>
					</div>
				</article>

				<article className={`${SURFACE_CARD_CLASS} p-4`}>
					<div className="flex items-center justify-between border-border border-b pb-3">
						<span className={SURFACE_KICKER_CLASS}>Recent activity</span>
						<div className="flex gap-2 text-muted-foreground">
							<Heart aria-hidden="true" className="size-3.5" />
							<MessageCircle aria-hidden="true" className="size-3.5" />
						</div>
					</div>
					<ul className="divide-y divide-border">
						{activityItems.map((item) => (
							<li
								className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 py-3 first:pt-3 last:pb-0"
								key={item.id}
							>
								<Avatar
									alt=""
									className="rounded-[0.68rem] ring-1 ring-border"
									customNativePalette={
										paletteEdited && item.id === "profile-shipped"
									}
									name={item.name}
									palette={item.palette}
									size={36}
								/>
								<p className="min-w-0 break-words text-muted-foreground text-xs leading-[1.4]">
									<strong className="text-foreground">{item.name}</strong>{" "}
									{item.action}
								</p>
								<time className="text-[0.6875rem] text-muted-foreground">
									{item.time}
								</time>
							</li>
						))}
					</ul>
				</article>

				<article className={`${SURFACE_CARD_CLASS} p-5`}>
					<div className="flex items-center justify-between border-border border-b pb-[0.9rem]">
						<div className="flex flex-col gap-[0.2rem]">
							<span className={SURFACE_KICKER_CLASS}>Team chat</span>
							<strong className="text-[0.9rem]"># tiny-wins</strong>
						</div>
						<div className="flex pl-2">
							{TEAM.map((member) => (
								<Avatar
									alt=""
									className="-ml-2 rounded-[0.55rem] border-2 border-card ring-1 ring-border"
									key={member.name}
									name={member.name}
									palette={member.palette}
									size={28}
								/>
							))}
						</div>
					</div>
					<div className="my-4 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-[0.65rem]">
						<Avatar
							alt=""
							className="rounded-[0.7rem]"
							customNativePalette={paletteEdited}
							name={avatarName}
							palette={palette}
							size={36}
						/>
						<div>
							<strong className="break-all text-xs">{avatarName}</strong>
							<p className="mt-[0.15rem] text-muted-foreground text-xs">
								These colors fit right in.
							</p>
						</div>
					</div>
					<div className="grid grid-cols-[auto_1fr_auto] items-center gap-2 rounded-[0.8rem] border border-border bg-muted px-3 py-[0.7rem] text-muted-foreground text-xs">
						<AtSign aria-hidden="true" className="size-4" />
						<span>Message the team</span>
						<Send aria-hidden="true" className="size-4" />
					</div>
				</article>
			</div>
		</div>
	);
}
