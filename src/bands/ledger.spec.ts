import { describe, expect, it } from 'vitest';
import { geometry } from './ledger';

const draw = (width: number, height: number, seed = 9241) =>
	geometry({ width, height, seed, accent: '#8ded51' });

// x of every mark's start point, from "M x y L x y" segments.
const xs = (d: string) => [...d.matchAll(/M([\d.]+)[ ,]/g)].map((m) => Number(m[1]));

describe('ledger', () => {
	it('spaces columns evenly across the x seam, so the Band tiles', () => {
		const W = 3437; // not a multiple of the cell pitch: a fixed pitch would leave an odd gap
		const cols = [
			...new Set(
				xs(
					draw(W, 240)
						.paths.flatMap((p) => p.d)
						.join('')
				).map((x) => x.toFixed(1))
			)
		]
			.map(Number)
			.sort((a, b) => a - b);
		const pitch = cols[1] - cols[0];
		expect(cols[0] + (W - cols.at(-1)!)).toBeCloseTo(pitch, 1);
	});

	it('is a pure function of the seed', () => {
		const g = (seed: number) => JSON.stringify(draw(3440, 240, seed));
		expect(g(3)).toBe(g(3));
		expect(g(3)).not.toBe(g(4));
	});

	it('draws the same marks at any height', () => {
		const marks = (w: number, h: number) => draw(w, h).paths.map((p) => p.d.split('M').length);
		const at240 = marks(3440, 240);
		expect(marks(1720, 120)).toEqual(at240);
		expect(marks(6880, 480)).toEqual(at240);
	});
});
