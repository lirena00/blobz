import { ArrowUpRight, Settings, UserRound } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import {
	Avatar,
	AvatarBadge,
	AvatarCount,
	AvatarFallback,
} from "@/components/ui/avatar";
import { COMPONENT_CATALOG, type ComponentId } from "@/lib/component-catalog";
import { AvatarTeamList } from "@/registry/blobz/blocks/avatar-team-list";
import { GroupChat } from "@/registry/blobz/blocks/group-chat";
import { UserTable } from "@/registry/blobz/blocks/user-table";
import {
	AvatarChip,
	AvatarChipLabel,
	AvatarChipRemove,
} from "@/registry/blobz/components/avatar-chip";
import {
	AvatarProfile,
	AvatarProfileContent,
	AvatarProfileDescription,
	AvatarProfileName,
} from "@/registry/blobz/components/avatar-profile";
import { ProfileCard } from "@/registry/blobz/components/profile-card";
import { TestimonialCard } from "@/registry/blobz/components/testimonial-card";
import { AvatarBadgeExample } from "./examples/avatar-badge-example";
import { AvatarGroupExample } from "./examples/avatar-group-example";
import { AvatarSelectExample } from "./examples/avatar-select-example";

const people = [
	{
		avatar: { name: "Janaki", palette: ["#dff4ff", "#38bdf8"] },
		id: "janaki",
		name: "Janaki Ammal",
	},
	{
		avatar: { name: "Vikram", palette: ["#fff0e2", "#fa9769"] },
		id: "vikram",
		name: "Vikram Sarabhai",
	},
] as const;

function AvatarPreview() {
	return (
		<div className="flex items-center gap-4">
			<Avatar frame="circle" size="lg">
				<AvatarFallback name="Janaki" palette={people[0].avatar.palette} />
				<AvatarBadge status="online" />
			</Avatar>
			<Avatar size="xl">
				<AvatarFallback name="Kalpana" palette={["#f4e7ff", "#c994ec"]} />
				<AvatarCount count={3} />
			</Avatar>
			<Avatar frame="square" size="lg">
				<AvatarFallback name="Vikram" palette={people[1].avatar.palette} />
			</Avatar>
		</div>
	);
}

function ChipPreview() {
	return (
		<div className="flex flex-col items-center gap-2">
			{people.map(({ id, name, avatar }) => (
				<AvatarChip key={id}>
					<Avatar frame="circle" size="sm">
						<AvatarFallback {...avatar} />
					</Avatar>
					<AvatarChipLabel>{name}</AvatarChipLabel>
					<AvatarChipRemove />
				</AvatarChip>
			))}
		</div>
	);
}

function AccountMenuPreview() {
	return (
		<div className="w-60 rounded-xl border bg-popover p-1.5 text-sm shadow-float">
			<AvatarProfile density="compact">
				<Avatar frame="circle">
					<AvatarFallback {...people[0].avatar} />
				</Avatar>
				<AvatarProfileContent>
					<AvatarProfileName>{people[0].name}</AvatarProfileName>
					<AvatarProfileDescription>
						janaki@example.com
					</AvatarProfileDescription>
				</AvatarProfileContent>
			</AvatarProfile>
			<div className="mt-1 space-y-1 border-t pt-1">
				<div className="flex items-center gap-2 rounded-md bg-accent px-2 py-1.5">
					<UserRound className="size-4" /> View profile
				</div>
				<div className="flex items-center gap-2 px-2 py-1.5">
					<Settings className="size-4" /> Account settings
				</div>
			</div>
		</div>
	);
}

const previews: Record<ComponentId, ReactNode> = {
	avatar: <AvatarPreview />,
	"avatar-account-menu": <AccountMenuPreview />,
	"avatar-chip": <ChipPreview />,
	"avatar-group": (
		<div className="scale-125">
			<AvatarGroupExample />
		</div>
	),
	"avatar-profile": (
		<div className="w-full max-w-80 [zoom:0.83]">
			<AvatarBadgeExample />
		</div>
	),
	"avatar-select": (
		<div className="w-full max-w-72">
			<AvatarSelectExample />
		</div>
	),
	"avatar-team-list": (
		<AvatarTeamList
			className="max-w-[21rem] [zoom:0.8]"
			members={[
				{ ...people[0], role: "Owner", status: "online" },
				{ ...people[1], role: "Admin", status: "away" },
			]}
		/>
	),
	"group-chat": (
		<GroupChat
			channel="release"
			className="max-w-sm [zoom:0.8] [&_header]:min-h-12 [&_header]:py-2 [&_ol]:gap-3 [&_ol]:py-3"
			messages={[
				{
					author: people[0],
					id: "1",
					text: "The new avatars are live!",
					time: "9:41",
				},
				{
					author: people[1],
					id: "2",
					text: "Generated from the name?",
					time: "9:42",
				},
			]}
			participants={people}
		/>
	),
	"profile-card": (
		<ProfileCard
			avatar={{ name: "Kalpana", palette: ["#e7fbe8", "#9ce786"] }}
			bio="Exploring the skies through aerospace research."
			className="max-w-[21rem] [zoom:0.8]"
			description="Aerospace engineer"
			name="Kalpana Chawla"
		/>
	),
	"testimonial-card": (
		<TestimonialCard
			attribution="Product team"
			avatar={{ name: "Maya", palette: ["#f4e8ff", "#b881eb"] }}
			className="max-w-[21rem] gap-2 p-3 [zoom:0.8] [&_blockquote]:text-lg! [&_div]:gap-2 [&_figcaption]:gap-0"
			name="Maya"
			quote="“A little character goes a long way.”"
			variant="compact"
		/>
	),
	"user-table": (
		<UserTable
			className="max-w-[540px] [zoom:0.8] [&_table]:min-w-0 [&_td]:py-2 [&_th]:py-2 @max-[27rem]:[&_tr>*:last-child]:hidden @max-[27rem]:[&_tr>*:nth-child(2)]:hidden"
			users={[
				{
					...people[0],
					email: "janaki@example.com",
					lastSeen: "2m ago",
					role: "Owner",
					status: "active",
				},
				{
					...people[1],
					email: "vikram@example.com",
					lastSeen: "1h ago",
					role: "Admin",
					status: "invited",
				},
			]}
		/>
	),
};

export function ComponentGallery() {
	return (
		<div className="not-prose @container/gallery mb-10">
			<ul
				aria-label="Component previews"
				className="grid @min-[36rem]/gallery:grid-cols-2 @min-[52rem]/gallery:grid-cols-3 @min-[66rem]/gallery:grid-cols-4 grid-cols-1 gap-4"
			>
				{COMPONENT_CATALOG.map(({ id, title, description }) => (
					<li
						className={`group relative min-w-0 rounded-2xl bg-card p-1.5 transition-colors hover:bg-secondary motion-reduce:transition-none ${id === "user-table" ? "@min-[36rem]/gallery:col-span-2" : ""}`}
						data-gallery-card={id}
						key={id}
					>
						<div
							aria-hidden="true"
							className="@container flex @min-[52rem]/gallery:h-38 h-44 items-center justify-center overflow-hidden rounded-xl bg-code px-3"
							inert
						>
							{previews[id]}
						</div>
						<div className="px-3 py-2.5">
							<Link
								className="flex items-center justify-between gap-2 font-semibold text-foreground text-sm tracking-tight after:absolute after:inset-0 after:z-20 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-ring focus-visible:after:outline-offset-2"
								href={`/docs/components/${id}`}
							>
								{title}
								<ArrowUpRight
									aria-hidden="true"
									className="size-4 text-muted-foreground transition-[color,transform] duration-150 group-hover:text-foreground motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 motion-reduce:transition-none"
								/>
							</Link>
							<p className="mt-1 text-muted-foreground text-xs">
								{description}
							</p>
						</div>
					</li>
				))}
			</ul>
		</div>
	);
}
