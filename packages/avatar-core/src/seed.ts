// biome-ignore-all lint/suspicious/noBitwiseOperators: Stable seeded hashing and random arithmetic.
export const hashAvatarSeed = (value: string, seed = 0): number => {
	let first = 0xde_ad_be_ef ^ seed;
	let second = 0x41_c6_ce_57 ^ seed;
	for (let index = 0; index < value.length; index += 1) {
		const character = value.charCodeAt(index);
		first = Math.imul(first ^ character, 2_654_435_761);
		second = Math.imul(second ^ character, 1_597_334_677);
	}
	first =
		Math.imul(first ^ (first >>> 16), 2_246_822_507) ^
		Math.imul(second ^ (second >>> 13), 3_266_489_909);
	second =
		Math.imul(second ^ (second >>> 16), 2_246_822_507) ^
		Math.imul(first ^ (first >>> 13), 3_266_489_909);
	return 4_294_967_296 * (2_097_151 & second) + (first >>> 0);
};

export const createSeededRandom = (seed: number): (() => number) => {
	let state = seed;
	return () => {
		state |= 0;
		state = (state + 0x6d_2b_79_f5) | 0;
		let value = Math.imul(state ^ (state >>> 15), 1 | state);
		value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
		return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
	};
};
