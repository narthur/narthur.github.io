import { describe, expect, it } from 'vitest';
import { geometry } from './grain';

const draw = (width: number, height: number, seed: number) =>
	geometry({ width, height, seed, accent: '#8ded51' });

/** Every vertex of every path, parsed back out of the path data. */
const points = (d: string) =>
	d
		.split(/[ML]/)
		.filter(Boolean)
		.map((s) => s.trim().split(' ').map(Number) as [number, number]);

describe('grain', () => {
	it('draws a line that runs off the right edge again at the left, so the Band tiles', () => {
		const W = 3440;
		const pts = points(draw(W, 240, 43914).paths[0].d);
		const over = pts.filter(([x]) => x > W + 1);
		// A seam with nothing crossing it would pass vacuously.
		expect(over.length).toBeGreaterThan(0);
		for (const [x, y] of over)
			expect(pts.some(([px, py]) => Math.abs(px - (x - W)) < 0.25 && Math.abs(py - y) < 0.25)).toBe(
				true
			);
	});

	it('keeps every line inside the strip and apart from its neighbours', () => {
		const [W, H] = [3440, 240];
		const sep = 9;
		const subpaths = draw(W, H, 43914)
			.paths[0].d.split('M')
			.filter(Boolean)
			.map((s) => points('M' + s));
		for (const pts of subpaths) for (const [, y] of pts) expect(y >= 0 && y <= H).toBe(true);
		// Away from the seam, vertices of different lines never come closer than about half the
		// spacing (simplification moves vertices, so not the full spacing). Without the stop at a
		// neighbour, lines run into and along each other and this fails.
		const mid = subpaths.map((pts) => pts.filter(([x]) => x > W / 4 && x < (3 * W) / 4));
		let min = Infinity;
		for (let a = 0; a < mid.length; a++)
			for (let b = a + 1; b < mid.length; b++)
				for (const [ax, ay] of mid[a])
					for (const [bx, by] of mid[b]) min = Math.min(min, Math.hypot(ax - bx, ay - by));
		expect(min).toBeGreaterThanOrEqual(sep * 0.5);
	});

	it('is a pure function of the seed', () => {
		const g = (seed: number) => JSON.stringify(draw(3440, 240, seed));
		expect(g(3)).toBe(g(3));
		expect(g(3)).not.toBe(g(4));
	});

	it('draws about the same number of lines at any height', () => {
		// Line count, not path data: the step and spacing scale with H, but tracing accumulates
		// floating-point differences, so the lines are not identical.
		const lines = (w: number, h: number) => draw(w, h, 43914).paths[0].d.split('M').length - 1;
		const at240 = lines(3440, 240);
		for (const [w, h] of [
			[1720, 120],
			[6880, 480]
		])
			expect(Math.abs(lines(w, h) - at240)).toBeLessThanOrEqual(at240 * 0.1);
	});
});
