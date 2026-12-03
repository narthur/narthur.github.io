// The `.ts` extensions are required: this module is loaded by plain Node. See index.ts.
import { BACKGROUND } from '../theme.ts';
import type { VectorSketch } from './types.ts';
import { rng, simplify, toPathData, type Point } from './vector.ts';

/**
 * Evenly spaced streamlines, for "An Easier Way to Complete Job Forms".
 *
 * Jobard and Lefer's algorithm (1997) has one job: fill a space completely with flow lines, none
 * closer than a set distance to its neighbours. Nobody places the lines. It starts one, then keeps seeding a new
 * one wherever there is still room beside an existing one, until there is room nowhere. That is the
 * post's tedious fill handed off: everything that can be filled, filled, without being told where.
 *
 * The flow is a sum of sinusoids with whole cycles across the width, distances wrap in x, and lines
 * that cross the seam are drawn at both ends, so the Band tiles.
 */
export const PARAMS = { SEP: 9, TEST: 0.55, STEP: 1.5, WAVES: 4 };

const STROKE_WIDTH = 1.1;

export const geometry: VectorSketch = ({ width: W, height: H, seed, accent }) => {
	const rnd = rng(seed);
	const k = H / 240;
	const sep = PARAMS.SEP * k;
	const test = sep * PARAMS.TEST;
	const h = PARAMS.STEP * k;

	const waves = Array.from({ length: PARAMS.WAVES }, () => ({
		nx: 1 + Math.floor(rnd() * 6),
		ky: (rnd() - 0.5) * 6,
		amp: 0.25 + rnd() * 0.5,
		ph: rnd() * 2 * Math.PI
	}));
	const angle = (x: number, y: number) =>
		waves.reduce(
			(a, w) => a + w.amp * Math.sin((2 * Math.PI * w.nx * x) / W + (w.ky * y) / H + w.ph),
			0
		);

	// Spatial hash of every point laid so far, wrapping in x. Lines are traced in unwrapped x, so
	// the cells must tile W exactly: with a cell of exactly `sep`, a point past the seam lands a
	// column off and the 3x3 lookup in `near` can miss it.
	const cx = Math.round(W / sep);
	const cell = W / cx;
	const grid = new Map<number, Point[]>();
	const key = (x: number, y: number) =>
		Math.floor(y / cell) * cx + (((Math.floor(x / cell) % cx) + cx) % cx);
	const add = (p: Point) => {
		const kk = key(p[0], p[1]);
		const list = grid.get(kk);
		if (list) list.push(p);
		else grid.set(kk, [p]);
	};
	const near = (x: number, y: number, d: number) => {
		const gi = Math.floor(x / cell);
		const gj = Math.floor(y / cell);
		for (let j = gj - 1; j <= gj + 1; j++)
			for (let i = gi - 1; i <= gi + 1; i++) {
				for (const [px, py] of grid.get(j * cx + (((i % cx) + cx) % cx)) ?? []) {
					let ddx = Math.abs(px - x) % W;
					if (ddx > W / 2) ddx = W - ddx;
					if (ddx * ddx + (py - y) ** 2 < d * d) return true;
				}
			}
		return false;
	};

	const trace = (sx: number, sy: number): Point[] => {
		const half = (dir: 1 | -1) => {
			const pts: Point[] = [];
			let [x, y] = [sx, sy];
			for (let s = 0; s < W / (2 * h); s++) {
				const a = angle(x, y);
				x += dir * h * Math.cos(a);
				y += dir * h * Math.sin(a);
				if (y < 0 || y > H || near(x, y, test)) break;
				pts.push([x, y]);
			}
			return pts;
		};
		return [...half(-1).reverse(), [sx, sy], ...half(1)];
	};

	const lines: Point[][] = [];
	const lay = (line: Point[]) => {
		if (line.length < 6) return;
		line.forEach(add);
		lines.push(line);
	};
	lay(trace(rnd() * W, H / 2));
	// The array iterator re-reads the length, so lines laid during the walk are visited too: `lines`
	// is its own queue.
	for (const line of lines) {
		for (let i = 0; i < line.length; i += 3) {
			const [x, y] = line[i];
			const a = angle(x, y);
			for (const side of [1, -1]) {
				const nx = x - side * sep * Math.sin(a);
				const ny = y + side * sep * Math.cos(a);
				if (ny < 0 || ny > H || near(nx, ny, sep * 0.99)) continue;
				lay(trace(nx, ny));
			}
		}
	}

	// Lines are traced in unwrapped x. Draw each at whichever shifts of W put part of it on the strip.
	const ds: string[] = [];
	for (const line of lines) {
		const simple = simplify(line, 0.4);
		const xs = simple.map((p) => p[0]);
		const lo = Math.min(...xs);
		const hi = Math.max(...xs);
		for (let m = Math.floor(-hi / W); m <= Math.ceil((W - lo) / W); m++) {
			if (hi + m * W < 0 || lo + m * W > W) continue;
			ds.push(toPathData(simple.map(([x, y]) => [x + m * W, y])));
		}
	}

	return {
		width: W,
		height: H,
		background: BACKGROUND,
		strokeWidth: STROKE_WIDTH,
		paths: [{ d: ds.join(''), stroke: accent, opacity: 0.4 }]
	};
};
