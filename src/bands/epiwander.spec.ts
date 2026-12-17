import { describe, expect, it } from 'vitest';
import { geometry, strands } from './epiwander';

const DRIFT = {
	PHASE: [7, 16] as [number, number],
	RADIUS: [0.45, 0.7] as [number, number],
	CENTRE: 26
};

describe('epiwander', () => {
	it('repeats one width along, at every height, so the Band tiles', () => {
		for (const [w, h] of [
			[1720, 120],
			[3440, 240],
			[6880, 480]
		]) {
			const Wu = w / (h / 240);
			for (const f of strands(w, h, 33644, DRIFT))
				for (const t of [-37, 0, 211, 1500]) {
					const [x0, y0] = f(t);
					const [x1, y1] = f(t + Wu);
					expect(x1 - x0).toBeCloseTo(w, 6);
					expect(y1).toBeCloseTo(y0, 6);
				}
		}
	});

	it('is a pure function of the seed', () => {
		const g = (seed: number) =>
			JSON.stringify(geometry({ width: 3440, height: 240, seed, accent: '#8ded51' }));
		expect(g(33644)).toBe(g(33644));
		expect(g(33644)).not.toBe(g(33645));
	});
});
