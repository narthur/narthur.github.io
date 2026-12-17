// The `.ts` extensions are required: this module is loaded by plain Node. See index.ts.
import { BACKGROUND } from '../theme.ts';
import type { VectorSketch } from './types.ts';
import { rng, simplify, toPathData, type Point } from './vector.ts';

/**
 * Wandering loops within loops, for "Making a Non-Deterministic Review Loop Reliable".
 *
 * Each strand is a point on a small circle, riding a larger circle, riding the strip: nested
 * loops, each turning at its own rate. Neither cycle keeps steady time: their timing, their size
 * and the line the strand follows all drift, so the same process never traces quite the same
 * path twice. The post is about making a non-deterministic loop reliable.
 *
 * Tiles in x because both circles turn a whole number of times over the width, and every drift
 * is a sum of sines at whole-number frequencies, so it too repeats exactly at the seam.
 */
export const PARAMS = {
	STRANDS: 3,
	OUTER: [110, 200] as [number, number], // x advance per outer turn, 240-high units
	OUTER_R: [0.18, 0.28] as [number, number], // outer radius, share of its advance
	INNER_RATIO: [5, 9] as [number, number], // inner turns per outer turn
	INNER_R: [0.1, 0.16] as [number, number] // inner radius, share of the outer advance
};

const STROKE_WIDTH = 1.1;
const STEP = 0.4;

/** How far each cycle is allowed to wander. */
export type Drift = {
	PHASE: [number, number]; // radians the outer and inner cycles may run ahead or fall behind
	RADIUS: [number, number]; // share by which the outer and inner radii swell and shrink
	CENTRE: number; // 240-high units the strand's centre line wanders up and down
};

/**
 * A smooth, irregular curve over the width: a few sines at whole-number frequencies, so it
 * repeats exactly at the seam and the Band still tiles. Ranges roughly -1..1.
 */
function wobble(rnd: () => number, Wu: number): (t: number) => number {
	const parts = Array.from({ length: 3 }, () => ({
		f: 1 + Math.floor(rnd() * 5),
		p: rnd() * 2 * Math.PI,
		a: 0.3 + rnd() * 0.7
	}));
	const total = parts.reduce((n, q) => n + q.a, 0);
	return (t) =>
		parts.reduce((n, q) => n + q.a * Math.sin((2 * Math.PI * q.f * t) / Wu + q.p), 0) / total;
}

export function strands(
	W: number,
	H: number,
	seed: number,
	drift: Drift
): ((t: number) => Point)[] {
	const k = H / 240;
	const Wu = W / k;
	const rnd = rng(seed);
	const span = (r: [number, number]) => r[0] + rnd() * (r[1] - r[0]);
	return Array.from({ length: PARAMS.STRANDS }, (_, i) => {
		const y0 = 60 + (i * 120) / (PARAMS.STRANDS - 1) + (rnd() - 0.5) * 16;
		const n = Math.max(1, Math.round(Wu / span(PARAMS.OUTER)));
		const adv = Wu / n;
		const w1 = (2 * Math.PI * n) / Wu;
		const w2 = w1 * Math.round(span(PARAMS.INNER_RATIO));
		const r1 = adv * span(PARAMS.OUTER_R);
		const r2 = adv * span(PARAMS.INNER_R);
		const [p1, p2] = [rnd() * 2 * Math.PI, rnd() * 2 * Math.PI];
		const dir = i % 2 ? -1 : 1;
		const [g1, g2, g3, g4, g5] = Array.from({ length: 5 }, () => wobble(rnd, Wu));
		return (t: number): Point => {
			const a1 = w1 * t + p1 + drift.PHASE[0] * g1(t);
			const a2 = w2 * t + p2 + drift.PHASE[1] * g2(t);
			const R1 = r1 * (1 + drift.RADIUS[0] * g3(t));
			const R2 = r2 * (1 + drift.RADIUS[1] * g4(t));
			const y = y0 + drift.CENTRE * g5(t);
			return [
				(t + R1 * Math.cos(a1) + R2 * Math.cos(a2)) * k,
				(y + dir * (R1 * Math.sin(a1) + R2 * Math.sin(a2))) * k
			];
		};
	});
}

function epicycleWith(drift: Drift): VectorSketch {
	return ({ width: W, height: H, seed, accent }) => {
		const Wu = W / (H / 240);
		const paths = strands(W, H, seed, drift).map((f, i) => {
			const pts: Point[] = [];
			for (let t = -160; t <= Wu + 160; t += STEP) pts.push(f(t));
			return {
				d: toPathData(simplify(pts, 0.5)),
				stroke: accent,
				opacity: [0.6, 0.95, 0.75][i % 3]
			};
		});
		return { width: W, height: H, background: BACKGROUND, strokeWidth: STROKE_WIDTH, paths };
	};
}

/** Everything drifts at once: timing, size and the line the strand follows. */
export const geometry = epicycleWith({ PHASE: [7, 16], RADIUS: [0.45, 0.7], CENTRE: 26 });
