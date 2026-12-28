import { ArrowRight, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import styles from "./sponsor-slots.module.css";

const openSlots = [2, 3, 4] as const;

export const SPONSOR_EMAIL =
	"mailto:hi@lirena.in?subject=Blobz%20website%20sponsorship";

export function SponsorLink() {
	return (
		<Link
			className={`${styles.link} inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full font-semibold text-base tracking-tight hover:text-link max-[359px]:text-sm sm:text-lg`}
			href={{ pathname: "/sponsor" }}
		>
			Sponsor Blobz <ArrowRight aria-hidden="true" className="size-4" />
		</Link>
	);
}

export function SponsorSlots({
	contact = false,
}: {
	readonly contact?: boolean;
}) {
	return (
		<nav
			aria-label="Website sponsors"
			className="flex items-center gap-1.5 max-[359px]:gap-1"
		>
			<a
				aria-label="Blobz is sponsored by Hiokipi. Visit hiokipi.com"
				className={`${styles.slot} grid size-10 place-items-center rounded-full bg-secondary hover:bg-accent max-[359px]:size-9 sm:size-11`}
				href="https://www.hiokipi.com"
				rel="noopener noreferrer"
				target="_blank"
				title="Sponsored by Hiokipi"
			>
				<Image
					alt=""
					className="rounded-full max-[359px]:size-6"
					height={30}
					src="/hiokipi.svg"
					unoptimized
					width={30}
				/>
			</a>
			{openSlots.map((slot) => (
				<Link
					aria-label={`Ask about sponsor slot ${slot}`}
					className={`${styles.slot} grid size-10 place-items-center rounded-full border border-input border-dashed text-muted-foreground hover:border-foreground hover:text-foreground max-[359px]:size-9 sm:size-11`}
					href={
						contact ? SPONSOR_EMAIL : { hash: "website", pathname: "/sponsor" }
					}
					key={slot}
					title="Your website could be here"
				>
					<Plus aria-hidden="true" className="size-4" />
				</Link>
			))}
		</nav>
	);
}
