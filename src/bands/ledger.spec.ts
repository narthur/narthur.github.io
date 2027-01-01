import { describe, expect, it } from 'vitest';
import { geometry, PARAMS } from './ledger';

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

	it('draws the same marks at any height, scaled', () => {
		const nums = (w: number, h: number) =>
			draw(w, h).paths.map((p) => [...p.d.matchAll(/[\d.]+/g)].map((m) => Number(m[0])));
		const at240 = nums(3440, 240);
		for (const [w, h] of [
			[1720, 120],
			[6880, 480]
		]) {
			const got = nums(w, h);
			expect(got.map((p) => p.length)).toEqual(at240.map((p) => p.length));
			// Both renders round to 0.1, so scaling the 240 value by h/240 drifts by at most 0.15.
			got.forEach((p, i) =>
				p.forEach((v, j) => expect(Math.abs(v - (at240[i][j] * h) / 240)).toBeLessThanOrEqual(0.15))
			);
		}
	});

	it('stops a run after PATIENCE misses, with kept changes thinning down the column', () => {
		const { CELL, PATIENCE } = PARAMS;
		const rows = Math.floor(240 / CELL);
		// Per column (keyed by x), the row of each mark and whether it was kept.
		const cols = new Map<string, { row: number; kept: boolean }[]>();
		draw(3440, 240).paths.forEach((p, i) => {
			for (const m of p.d.matchAll(/M([\d.]+) ([\d.]+)L[\d.]+ ([\d.]+)/g)) {
				const row = Math.floor((Number(m[2]) + Number(m[3])) / 2 / CELL);
				const marks = cols.get(m[1]) ?? [];
				marks.push({ row, kept: i === 1 });
				cols.set(m[1], marks);
			}
		});
		let early = 0;
		let late = 0;
		let stopped = 0;
		for (const marks of cols.values()) {
			marks.sort((a, b) => a.row - b.row);
			expect(marks.map((m) => m.row)).toEqual(marks.map((_, n) => n));
			if (marks.length < rows) {
				stopped++;
				expect(marks.slice(-PATIENCE).every((m) => !m.kept)).toBe(true);
				expect(marks.at(-PATIENCE - 1)?.kept ?? true).toBe(true);
			}
			early += marks.filter((m) => m.kept && m.row < rows / 3).length;
			late += marks.filter((m) => m.kept && m.row >= (2 * rows) / 3).length;
		}
		expect(stopped).toBeGreaterThan(cols.size / 2);
		expect(early).toBeGreaterThan(late * 3);
	});
});
