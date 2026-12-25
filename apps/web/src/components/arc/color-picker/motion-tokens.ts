/** Motion presets are shared by the gallery and future registry consumers. */
export const motionTokens = {
	/** Blur radii in px for text and content crossfades. Keep blur small and brief. */
	blur: { soft: 4, subtle: 2, text: 8 },
	/** Interface motion stays under 300ms; exits are quicker than entries. `considered` is for the rare larger reveal. */
	duration: {
		considered: 0.36,
		exit: 0.14,
		fast: 0.15,
		instant: 0.1,
		standard: 0.2,
	},
	ease: {
		enter: [0.16, 1, 0.3, 1],
		exit: [0.7, 0, 0.84, 0],
		/** For elements that move while already on screen. */
		inOut: [0.65, 0, 0.35, 1],
		standard: [0.22, 1, 0.36, 1],
	},
	spring: {
		collapse: { damping: 84, stiffness: 1764, type: "spring" },
		gentle: { damping: 34, stiffness: 340, type: "spring" },
		/** Shape morphs, shared layout highlights, and width changes that follow new content. No bounce: sizes and positions settle without overshoot. */
		morph: { bounce: 0, type: "spring", visualDuration: 0.3 },
		/** Measured controls settle within a pixel in about a quarter second. Physical springs keep velocity on reversal. */
		resize: { damping: 68, stiffness: 1156, type: "spring" },
		responsive: { damping: 44, stiffness: 520, type: "spring" },
		/** Rolling digits and counters. Longer and critically damped so a wheel glides through its steps and eases into place. */
		roll: { bounce: 0, type: "spring", visualDuration: 0.6 },
		/** Panels, height changes, and layout shifts. Critically damped, never overshoots. */
		smooth: { bounce: 0, type: "spring", visualDuration: 0.3 },
		/** Presses, toggles, thumbs, and small indicators. Settles fast and never overshoots, so nothing jitters. */
		snappy: { bounce: 0, type: "spring", visualDuration: 0.2 },
	},
	/** Stagger steps in seconds. Keep total stagger under roughly 0.4s. */
	stagger: { char: 0.016, item: 0.035, line: 0.08, word: 0.04 },
} as const;

/** V2-only motion. Shared v1 paths keep motionTokens. Visual spring durations are 160ms and 240ms. */
export const motionTokensV2 = {
	...motionTokens,
	duration: {
		considered: 0.28,
		exit: 0.12,
		fast: 0.14,
		instant: 0.08,
		standard: 0.18,
	},
	press: { icon: 0.97, scale: 0.97, wide: 0.985 },
	spring: {
		...motionTokens.spring,
		morph: { bounce: 0, type: "spring", visualDuration: 0.24 },
		smooth: { bounce: 0, type: "spring", visualDuration: 0.24 },
		snappy: { bounce: 0, type: "spring", visualDuration: 0.16 },
	},
} as const;
