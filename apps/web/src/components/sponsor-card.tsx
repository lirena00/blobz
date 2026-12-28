import { SponsorTape } from "./landing/sponsor-tape";
import { SponsorLink, SponsorSlots } from "./sponsor-slots";

export function SponsorCard() {
	return (
		<div className="mt-3 flex w-full max-w-64 shrink-0 flex-col items-start gap-1 border-t pt-4 pb-3 xl:pb-20">
			<SponsorSlots />
			<SponsorLink />
			<SponsorTape compact />
		</div>
	);
}
