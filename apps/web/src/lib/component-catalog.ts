export const COMPONENT_CATALOG = [
	{
		description: "Shapes, status and unread counts",
		id: "avatar",
		title: "Avatar",
	},
	{
		description: "Overlapping faces and overflow",
		id: "avatar-group",
		title: "Avatar Group",
	},
	{
		description: "Identity rows with badges",
		id: "avatar-profile",
		title: "Avatar Profile",
	},
	{
		description: "Selected people and assignees",
		id: "avatar-chip",
		title: "Avatar Chip",
	},
	{
		description: "Bios and profile actions",
		id: "profile-card",
		title: "Profile Card",
	},
	{
		description: "Quotes with attribution",
		id: "testimonial-card",
		title: "Testimonial Card",
	},
	{
		description: "Pick a person from a list",
		id: "avatar-select",
		title: "Avatar Select",
	},
	{
		description: "Profile and account actions",
		id: "avatar-account-menu",
		title: "Avatar Account Menu",
	},
	{
		description: "Members, roles and presence",
		id: "avatar-team-list",
		title: "Avatar Team List",
	},
	{
		description: "Messages and participants",
		id: "group-chat",
		title: "Group Chat",
	},
	{
		description: "People, roles and activity",
		id: "user-table",
		title: "User Table",
	},
] as const;

export type ComponentId = (typeof COMPONENT_CATALOG)[number]["id"];
