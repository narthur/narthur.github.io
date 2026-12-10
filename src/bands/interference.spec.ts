import { describe, expect, it } from 'vitest';
import { geometry, waveField } from './interference';

describe('interference', () => {
	const sizes = [
		[1720, 120],
		[3440, 240],
		[6880, 480]
	];

	it('matches itself across the x seam at every height, so the Band tiles', () => {
		for (const [w, h] of sizes) {
			const f = waveField(w, h, 1);
			for (const y of [0, 0.15, 0.5, 0.99]) expect(f(0, y * h)).toBeCloseTo(f(w, y * h), 9);
		}
	});

	it('is the same field at any height, scaled', () => {
		const f240 = waveField(3440, 240, 86935);
		for (const [w, h] of sizes) {
			const f = waveField(w, h, 86935);
			const k = h / 240;
			for (const [x, y] of [
				[0, 0],
				[517, 61],
				[1720, 120],
				[3001, 233]
			])
				expect(f(x * k, y * k)).toBeCloseTo(f240(x, y), 9);
		}
	});

	it('is a pure function of the seed', () => {
		const g = (seed: number) =>
			JSON.stringify(geometry({ width: 3440, height: 240, seed, accent: '#8ded51' }));
		expect(g(3)).toBe(g(3));
		expect(g(3)).not.toBe(g(4));
	});

	it('draws the same crests at any height', () => {
		// Crest count, not path data: simplify works in output pixels, so the points differ slightly.
		const crests = (width: number, height: number) =>
			geometry({ width, height, seed: 86935, accent: '#8ded51' }).paths[0].d.split('M').length - 1;
		const at240 = crests(3440, 240);
		for (const [w, h] of [
			[1720, 120],
			[6880, 480]
		])
			expect(Math.abs(crests(w, h) - at240)).toBeLessThanOrEqual(at240 * 0.05);
	});
});
