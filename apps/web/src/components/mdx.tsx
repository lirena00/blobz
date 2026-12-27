import { Accordion, Accordions } from "fumadocs-ui/components/accordion";
import { File, Files, Folder } from "fumadocs-ui/components/files";
import { Step, Steps } from "fumadocs-ui/components/steps";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import { TypeTable } from "fumadocs-ui/components/type-table";
import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import {
	AvatarComparison,
	AvatarGuideList,
} from "@/components/docs/avatar-comparison";
import { ComponentGallery } from "@/components/docs/component-gallery";
import { ComponentInstallation } from "@/components/docs/component-installation";
import { ComponentPreview } from "@/components/docs/component-preview";
import { VariantGallery } from "@/components/docs/variant-gallery";

export const getMDXComponents = (
	components?: MDXComponents
): MDXComponents => ({
	...defaultMdxComponents,
	Accordion,
	Accordions,
	AvatarComparison,
	AvatarGuideList,
	ComponentGallery,
	ComponentInstallation,
	ComponentPreview,
	File,
	Files,
	Folder,
	Step,
	Steps,
	Tab,
	Tabs,
	TypeTable,
	VariantGallery,
	...components,
});

export const useMDXComponents = getMDXComponents;

declare global {
	type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
