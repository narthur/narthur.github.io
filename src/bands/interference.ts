// The `.ts` extensions are required: this module is loaded by plain Node. See index.ts.
import { BACKGROUND } from '../theme.ts';
import type { VectorSketch } from './types.ts';
import { chain, contour, rng, simplify, toPathData, type Field } from './vector.ts';

/**
 * Wave interference, for "Using AI to Engage with Opposing Viewpoints".
 *
 * Wave sources sit along the strip. Near any one source alone its rings are plain; where two
 * neighbours overlap they make fringes, a structure neither source has on its own. The post's
 * conversation works the same way: two voices, and something only the overlap produces.
 *
 * Draws the outline of each crest: where the weight-normalised sum of the waves reaches CREST.
 * Distances wrap to the nearest image, and sin(kr) is continuous where the image switches, so the
 * strip tiles.
 */
export const PARAMS = {
	SOURCES: 10,
	LAMBDA: 22,
	FALLOFF: 45, // distance over which a source's share of the sum halves, 240-high units
	CREST: 0.4
};

const STROKE_WIDTH = 1.1;

/** The crest field: crosses 0.5 at the edge of each crest. Exported for the tiling test. */
export function waveField(W: number, H: number, seed: number): Field {
	const k = H / 240;
	const Wu = W / k;
	const rnd = rng(seed);
	const kw = (2 * Math.PI) / PARAMS.LAMBDA;
	// Evenly spread along the strip, alternating high and low, so every stretch has a source near
	// it and every source a neighbour to overlap with.
	const sources = Array.from({ length: PARAMS.SOURCES }, (_, i) => ({
		x: ((i + 0.5 + (rnd() - 0.5) * 0.5) * Wu) / PARAMS.SOURCES,
		y: (i % 2 ? 150 : 90) + (rnd() - 0.5) * 120,
		ph: rnd() * 2 * Math.PI
	}));
	const wrap = (d: number) => d - Wu * Math.round(d / Wu);
	return (px, py) => {
		const x = px / k;
		const y = py / k;
		let u = 0;
		let w2 = 0;
		for (const s of sources) {
			const r = Math.hypot(wrap(x - s.x), y - s.y);
			const w = 1 / (1 + r / PARAMS.FALLOFF);
			u += w * Math.sin(kw * r + s.ph);
			w2 += w * w;
		}
		// Normalised by the local weight, so a crest is as strong far from every source as beside
		// one: the strip has no empty stretches, and the fringes show where sources are evenly matched.
		return 0.5 + u / Math.sqrt(w2) - PARAMS.CREST;
	};
}

export const geometry: VectorSketch = ({ width: W, height: H, seed, accent }) => {
	const field = waveField(W, H, seed);
	const lines = chain(contour(field, W, H, 2580, 180)).map((l) => toPathData(simplify(l, 0.5)));
	return {
		width: W,
		height: H,
		background: BACKGROUND,
		strokeWidth: STROKE_WIDTH,
		paths: [{ d: lines.join(''), stroke: accent, opacity: 0.9 }]
	};
};
