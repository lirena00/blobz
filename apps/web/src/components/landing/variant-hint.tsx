"use client";

import { useEffect, useState } from "react";
import styles from "./variant-hint.module.css";

export function VariantHint() {
	const [scrolled, setScrolled] = useState(false);
	useEffect(() => {
		const update = () => setScrolled(window.scrollY > 80);
		update();
		window.addEventListener("scroll", update, { passive: true });
		return () => window.removeEventListener("scroll", update);
	}, []);

	return (
		<span aria-hidden="true" className={styles.hint} data-scrolled={scrolled}>
			<svg aria-hidden="true" fill="none" viewBox="0 0 64 36">
				<path
					d="M61 10C38 3 34 28 4 18M17 11Q10 16 3 18Q10 22 15 28"
					stroke="currentColor"
					strokeLinecap="round"
					strokeLinejoin="round"
					strokeWidth="2.3"
				/>
			</svg>
			<span>try to switch styles ...</span>
		</span>
	);
}
