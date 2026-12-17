import { describe, expect, it } from 'vitest';
import { DRIFT, geometry, strands } from './epiwander';

const at = (width: number, height: number, seed = 33644) =>
	geometry({ width, height, seed, accent: '#8ded51' });

/** Every vertex of a path's `d`. */
const vertices = (d: string) =>
	[...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);

/** Distance from a point to the nearest segment of a polyline. */
const distance = ([px, py]: number[], line: number[][]) =>
	Math.min(
		...line.slice(1).map(([bx, by], i) => {
			const [ax, ay] = line[i];
			const [dx, dy] = [bx - ax, by - ay];
			const s = Math.max(
				0,
				Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1))
			);
			return Math.hypot(px - ax - s * dx, py - ay - s * dy);
		})
	);

describe('epiwander', () => {
	it('has strands that repeat one width along, at every height', () => {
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

	it('draws past both edges, so the drawn Band tiles', () => {
		const W = 3440;
		for (const { d } of at(W, 240).paths) {
			const line = vertices(d);
			const near = line.filter(([x]) => x >= 0 && x < 40);
			expect(near.length).toBeGreaterThan(0);
			// simplify() keeps every vertex within 0.5px of the curve, so twins sit within ~1px.
			for (const [x, y] of near) expect(distance([x + W, y], line)).toBeLessThan(1);
		}
	});

	it('is a pure function of the seed', () => {
		const g = (seed: number) => JSON.stringify(at(3440, 240, seed));
		expect(g(33644)).toBe(g(33644));
		expect(g(33644)).not.toBe(g(33645));
	});

	it('draws the same strands at any height, scaled', () => {
		const base = strands(3440, 240, 33644, DRIFT);
		for (const [w, h] of [
			[1720, 120],
			[6880, 480]
		]) {
			const k = h / 240;
			strands(w, h, 33644, DRIFT).forEach((f, i) => {
				for (const t of [-37, 0, 211, 1500]) {
					const [x, y] = f(t);
					const [bx, by] = base[i](t);
					expect(x).toBeCloseTo(bx * k, 6);
					expect(y).toBeCloseTo(by * k, 6);
				}
			});
		}
		// Drawn output is these strands sampled; simplify works in output pixels, so vertices differ.
		for (const [w, h] of [
			[1720, 120],
			[6880, 480]
		])
			expect(at(w, h).paths.length).toBe(base.length);
	});
});
