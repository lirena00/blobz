"use client";

import { AVATAR_VARIANTS, type AvatarVariant } from "@blobz/avatar-core";
import { Avatar, type AvatarProps } from "@blobz/react";
import { usePathname } from "next/navigation";
import {
	type ChangeEvent,
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useId,
	useMemo,
	useState,
} from "react";
import { AvatarArtVariantProvider } from "@/components/ui/avatar";
import { VariantHint } from "./landing/variant-hint";
import styles from "./site-variant.module.css";

const VARIANTS = {
	blobz: { label: "Blobz" },
	concentrix: { label: "Concentrix" },
	orbes: { label: "Orbes" },
	yarnz: { label: "Yarnz" },
} as const;

interface VariantContextValue {
	readonly setVariant: (variant: AvatarVariant) => void;
	readonly variant: AvatarVariant;
}

const VariantContext = createContext<VariantContextValue>({
	setVariant: () => undefined,
	variant: "blobz",
});

export function useSiteVariant() {
	return useContext(VariantContext);
}

export function SiteVariantContent({
	blobz,
	concentrix,
	yarnz,
	orbes,
}: Record<AvatarVariant, ReactNode>) {
	const { variant } = useSiteVariant();
	return { blobz, concentrix, orbes, yarnz }[variant];
}

export function SiteVariantName() {
	const { variant } = useSiteVariant();
	return VARIANTS[variant].label;
}

/** The site preference never changes the public library's default API. */
export function SiteAvatar({
	choices,
	options,
	customNativePalette = false,
	transparentBackground,
	...props
}: Omit<AvatarProps, "variant"> & {
	readonly customNativePalette?: boolean;
	readonly transparentBackground?: boolean;
}) {
	const { variant } = useSiteVariant();
	if (variant === "blobz") {
		return (
			<Avatar {...props} choices={choices} options={options} variant="blobz" />
		);
	}
	if (variant === "concentrix") {
		return (
			<Avatar
				{...props}
				options={transparentBackground ? { surface: "transparent" } : undefined}
				palette={customNativePalette ? props.palette : undefined}
				variant="concentrix"
			/>
		);
	}
	if (variant === "orbes") {
		return (
			<Avatar
				{...props}
				palette={customNativePalette ? props.palette : undefined}
				variant="orbes"
			/>
		);
	}
	return <Avatar {...props} variant={variant} />;
}

export function VariantSwitcher({
	floating = false,
}: {
	readonly floating?: boolean;
}) {
	const { variant, setVariant } = useSiteVariant();
	const pathname = usePathname();
	const id = useId();
	const handleChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const next = AVATAR_VARIANTS.find(
				(item) => item === event.currentTarget.value
			);
			if (next) {
				setVariant(next);
			}
		},
		[setVariant]
	);

	return (
		<fieldset className={floating ? styles.floating : styles.inline}>
			<legend className="sr-only">Avatar variant</legend>
			{floating && pathname === "/" ? <VariantHint /> : null}
			<div className={styles.pill} data-variant={variant}>
				{AVATAR_VARIANTS.map((item) => (
					<label className={styles.option} key={item}>
						<input
							checked={variant === item}
							className="sr-only"
							name={id}
							onChange={handleChange}
							type="radio"
							value={item}
						/>
						<span className={styles.label}>
							<Avatar
								alt=""
								frame="circle"
								name="blobz"
								size={24}
								variant={item}
							/>
							{VARIANTS[item].label}
						</span>
					</label>
				))}
			</div>
		</fieldset>
	);
}

export function SiteVariantProvider({
	children,
}: {
	readonly children: ReactNode;
}) {
	const [variant, setVariant] = useState<AvatarVariant>("blobz");
	const pathname = usePathname();
	const isCreator = pathname === "/create" || pathname === "/create/";
	const value = useMemo(() => ({ setVariant, variant }), [variant]);

	return (
		<VariantContext.Provider value={value}>
			<div
				className={isCreator ? "min-h-screen" : styles.page}
				data-site-variant={variant}
			>
				<AvatarArtVariantProvider
					nativePalette={variant === "concentrix" || variant === "orbes"}
					variant={variant}
				>
					{children}
				</AvatarArtVariantProvider>
			</div>
			{isCreator || pathname === "/sponsor" || pathname === "/admin" ? null : (
				<VariantSwitcher floating />
			)}
		</VariantContext.Provider>
	);
}
