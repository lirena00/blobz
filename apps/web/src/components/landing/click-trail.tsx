"use client";

import { useEffect } from "react";
import styles from "./click-trail.module.css";

export function ClickTrail() {
	useEffect(() => {
		const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
		const showTrail = (event: MouseEvent) => {
			if (!motion.matches || event.detail === 0) {
				return;
			}

			const trail = document.createElement("span");
			trail.className = styles.trail;
			trail.style.left = `${event.clientX}px`;
			trail.style.top = `${event.clientY}px`;
			trail.setAttribute("aria-hidden", "true");
			document.body.append(trail);
			const burst = trail.animate(
				[
					{ opacity: 1, scale: 0.15 },
					{ offset: 0.35, opacity: 1, scale: 0.75 },
					{ opacity: 0, scale: 1 },
				],
				{ duration: 320, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
			);
			const removeTrail = () => trail.remove();
			burst.onfinish = removeTrail;
			burst.oncancel = removeTrail;
		};

		document.addEventListener("click", showTrail, true);
		return () => document.removeEventListener("click", showTrail, true);
	}, []);

	return null;
}
