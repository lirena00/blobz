import { Avatar } from "@blobz/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
	AVATAR_GUIDES,
	type AvatarGuide,
	type GuideMode,
	getAvatarGuides,
} from "@/lib/avatar-guides";
import { DEMO_PEOPLE } from "@/lib/demo-people";

// The DiceBear and Boring Avatars images use these same seeds, in this order.
const names = [
	DEMO_PEOPLE.janakiAmmal,
	"Jaya Anand",
	DEMO_PEOPLE.kalpanaChawla,
];
const palettes = [
	["#e8f7ff", "#38bdf8"],
	["#fff7ed", "#fd8a6a"],
	["#faf5ff", "#c084fc"],
] as const;

function Samples({ source }: { readonly source: AvatarGuide | "blobz" }) {
	if (source === "dicebear" || source === "boring-avatars") {
		return (
			<Image
				alt=""
				className="w-full"
				height={240}
				src={`/docs/compare/${source}.png`}
				unoptimized
				width={768}
			/>
		);
	}
	return (
		<div className="grid grid-cols-3 gap-[3.125%]">
			{names.map((name, index) =>
				source === "shadcn" ? (
					<span
						className="flex aspect-square items-center justify-center rounded-full bg-muted font-medium @lg:text-lg @sm:text-base text-foreground text-xs"
						key={name}
					>
						{name
							.split(" ")
							.map((part) => part[0])
							.join("")}
					</span>
				) : (
					<Avatar
						alt=""
						frame="circle"
						key={name}
						name={name}
						palette={palettes[index]}
						size="100%"
					/>
				)
			)}
		</div>
	);
}

export function AvatarComparison({ source }: { readonly source: AvatarGuide }) {
	const { label, style } = AVATAR_GUIDES[source];
	return (
		<figure className="not-prose @container mt-2 mb-6 rounded-2xl bg-card px-3 py-5 sm:px-6">
			<div className="flex items-center justify-evenly @lg:gap-6 gap-3">
				<div className="w-full max-w-56">
					<p className="mb-3 text-center font-medium text-sm">
						{label}{" "}
						<span className="block @sm:inline font-normal text-muted-foreground text-xs">
							{style}
						</span>
					</p>
					<Samples source={source} />
				</div>
				<ArrowRight
					aria-hidden="true"
					className="mt-8 size-4 shrink-0 text-muted-foreground"
				/>
				<div className="w-full max-w-56">
					<p className="mb-3 text-center font-medium text-sm">
						Blobz{" "}
						<span className="block @sm:inline font-normal text-muted-foreground text-xs">
							Generated
						</span>
					</p>
					<Samples source="blobz" />
				</div>
			</div>
			<figcaption className="mt-5 text-center text-muted-foreground text-xs leading-5">
				{names.join(" · ")}
			</figcaption>
		</figure>
	);
}

export function AvatarGuideList({ mode }: { readonly mode: GuideMode }) {
	return (
		<ul className="not-prose @container mt-2 mb-6 grid gap-3">
			{getAvatarGuides(mode).map(({ id, label, description, href }) => (
				<li key={id}>
					<Link
						className="group flex items-center @lg:gap-5 gap-3 rounded-2xl bg-card @lg:p-5 p-4 transition-colors hover:bg-secondary motion-reduce:transition-none"
						href={{ pathname: href }}
					>
						<div className="@lg:w-40 @sm:w-28 w-20 shrink-0">
							<Samples source={id} />
						</div>
						<div className="min-w-0 flex-1">
							<span className="font-semibold text-base text-foreground tracking-tight">
								{label}
							</span>
							<p className="mt-1 text-muted-foreground text-sm leading-5">
								{description}
							</p>
						</div>
						<ArrowUpRight
							aria-hidden="true"
							className="size-4 text-muted-foreground group-hover:text-foreground motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
						/>
					</Link>
				</li>
			))}
		</ul>
	);
}
