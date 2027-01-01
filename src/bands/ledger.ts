// The `.ts` extensions are required: this module is loaded by plain Node, which will not resolve an
// extensionless specifier. See index.ts.
import { BACKGROUND } from '../theme.ts';
import type { VectorSketch } from './types.ts';
import { rng, toPathData, type Point } from './vector.ts';

/**
 * An experiment ledger, for "Applying the Auto Research Technique".
 *
 * Each column is one auto research run and each row one experiment in it, top to bottom. A kept
 * change is a full bar, a discarded one a short dash. Early on most proposals help; as the metric
 * nears its floor they mostly don't, so the bars thin out, and a run stops once it has gone
 * PATIENCE experiments without keeping one, leaving a ragged lower edge.
 *
 * Columns are evenly spaced with a count that divides the width, so the Band tiles without any
 * mark crossing the seam.
 */
export const PARAMS = {
	CELL: 8, // row pitch, and the target column pitch (columns stretch to tile), in Band units at 240 high
	PATIENCE: 6,
	START: 0.7, // chance the first experiment is kept, on top of FLOOR
	DECAY: 9, // mean experiments for START's share to fall by a factor of e; each run scales it 0.5x-1.5x
	FLOOR: 0.03 // keep chance that never decays
};

const STROKE_WIDTH = 1.6;

export const geometry: VectorSketch = ({ width: W, height: H, seed, accent }) => {
	const k = H / 240;
	const Wu = W / k;
	const rnd = rng(seed);
	const count = Math.max(1, Math.round(Wu / PARAMS.CELL));
	const gap = Wu / count;
	const rows = Math.floor(240 / PARAMS.CELL);
	const kept: Point[][] = [];
	const dropped: Point[][] = [];

	for (let i = 0; i < count; i++) {
		const x = (i + 0.5) * gap;
		const decay = PARAMS.DECAY * (0.5 + rnd());
		let misses = 0;
		for (let n = 0; n < rows && misses < PARAMS.PATIENCE; n++) {
			const y = (n + 0.5) * PARAMS.CELL;
			const h = PARAMS.CELL * 0.36;
			if (rnd() < PARAMS.START * Math.exp(-n / decay) + PARAMS.FLOOR) {
				kept.push([
					[x, y - h],
					[x, y + h]
				]);
				misses = 0;
			} else {
				dropped.push([
					[x, y - 0.6],
					[x, y + 0.6]
				]);
				misses++;
			}
		}
	}

	const place = (ls: Point[][]) =>
		ls.map((l) => toPathData(l.map(([px, py]) => [px * k, py * k] as Point))).join('');

	return {
		width: W,
		height: H,
		background: BACKGROUND,
		strokeWidth: STROKE_WIDTH,
		paths: [
			{ d: place(dropped), stroke: accent, opacity: 0.4 },
			{ d: place(kept), stroke: accent, opacity: 1 }
		]
	};
};
