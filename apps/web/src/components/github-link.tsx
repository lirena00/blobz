import { Sparkle, Star } from "lucide-react";
import { Suspense, type SVGProps } from "react";

import { GITHUB_REPOSITORY_URL } from "@/lib/site";

const STAR_COUNT_PATTERN = /"stargazerCount":\s*(\d+)/;
const STAR_CACHE_SECONDS = 3600;
const GITHUB_TIMEOUT_MS = 3000;
const repositoryPath = new URL(GITHUB_REPOSITORY_URL).pathname;

async function getStarCount(): Promise<number | null> {
	const options = {
		next: { revalidate: STAR_CACHE_SECONDS },
		signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS),
	};

	try {
		const response = await fetch(
			`https://api.github.com/repos${repositoryPath}`,
			options
		);
		if (response.ok) {
			const data: unknown = await response.json();
			if (
				data &&
				typeof data === "object" &&
				"stargazers_count" in data &&
				typeof data.stargazers_count === "number" &&
				Number.isSafeInteger(data.stargazers_count) &&
				data.stargazers_count >= 0
			) {
				return data.stargazers_count;
			}
			return null;
		}

		if (response.status !== 403 && response.status !== 429) {
			return null;
		}

		const page = await fetch(GITHUB_REPOSITORY_URL, options);
		if (!page.ok) {
			return null;
		}
		const count = STAR_COUNT_PATTERN.exec(await page.text())?.[1];
		return count ? Number(count) : null;
	} catch {
		return null;
	}
}

export function MdiGithub(props: SVGProps<SVGSVGElement>) {
	return (
		<svg
			height="1em"
			viewBox="0 0 24 24"
			width="1em"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<title>GitHub</title>
			{/* Material Design Icons by Pictogrammers, Templarian/MaterialDesign license. */}
			<path
				d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5c.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34c-.46-1.16-1.11-1.47-1.11-1.47c-.91-.62.07-.6.07-.6c1 .07 1.53 1.03 1.53 1.03c.87 1.52 2.34 1.07 2.91.83c.09-.65.35-1.09.63-1.34c-2.22-.25-4.55-1.11-4.55-4.92c0-1.11.38-2 1.03-2.71c-.1-.25-.45-1.29.1-2.64c0 0 .84-.27 2.75 1.02c.79-.22 1.65-.33 2.5-.33s1.71.11 2.5.33c1.91-1.29 2.75-1.02 2.75-1.02c.55 1.35.2 2.39.1 2.64c.65.71 1.03 1.6 1.03 2.71c0 3.82-2.34 4.66-4.57 4.91c.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2"
				fill="currentColor"
			/>
		</svg>
	);
}

function RepositoryLink({ stars }: { readonly stars: number | null }) {
	return (
		<a
			aria-label={
				stars === null
					? "Blobz on GitHub"
					: `Star Blobz on GitHub, ${stars} ${stars === 1 ? "star" : "stars"}`
			}
			className="group inline-flex h-11 min-w-11 items-center justify-center gap-2.5 rounded-full bg-card px-3 text-muted-foreground text-xl transition-[background-color,color,transform] duration-150 ease-out hover:bg-accent hover:text-foreground focus-visible:text-foreground motion-safe:active:scale-[0.97] motion-reduce:transition-none"
			href={GITHUB_REPOSITORY_URL}
			rel="noopener noreferrer"
			target="_blank"
		>
			<MdiGithub aria-hidden="true" className="size-5" />
			{stars !== null && (
				<>
					<span aria-hidden="true" className="h-4 w-px bg-input" />
					<span className="inline-flex items-center gap-1.5 font-medium text-foreground text-sm tabular-nums">
						<span
							aria-hidden="true"
							className="relative size-5 text-muted-foreground transition-colors duration-150 group-hover:text-github-star group-focus-visible:text-github-star group-active:text-github-star motion-reduce:transition-none"
						>
							<Star className="size-5 fill-transparent transition-[fill,transform] duration-200 ease-(--ease-out) group-hover:fill-current group-focus-visible:fill-current group-active:fill-current motion-safe:group-hover:rotate-12 motion-safe:group-hover:scale-110 motion-reduce:transition-none" />
							<Sparkle className="absolute -top-1 -right-1 size-2 scale-0 fill-current opacity-0 transition-[transform,opacity] duration-200 ease-(--ease-out) motion-safe:group-hover:scale-100 motion-safe:group-hover:opacity-100" />
							<Sparkle className="absolute -bottom-0.5 -left-1 size-1.5 scale-0 fill-current opacity-0 transition-[transform,opacity] duration-200 ease-(--ease-out) motion-safe:group-hover:scale-100 motion-safe:group-hover:opacity-100" />
						</span>
						{stars.toLocaleString("en-US")}
					</span>
				</>
			)}
		</a>
	);
}

async function RepositoryStars() {
	return <RepositoryLink stars={await getStarCount()} />;
}

export function GitHubLink() {
	return (
		<Suspense fallback={<RepositoryLink stars={null} />}>
			<RepositoryStars />
		</Suspense>
	);
}
