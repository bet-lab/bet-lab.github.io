<script lang="ts">
	// The ground's heat coming up in the lane after the work: the three covers warm and breathing, and
	// the warmth running along the buried pipe to the heat pump behind the slatted wall. Laid over the
	// picture in its own coordinates, like the sheets; the stage says how much of it is there.
	import type { Rect } from './media.js';
	import { GLOW } from './sketch.js';

	let { still = false, part }: { still?: boolean; part?: Rect } = $props();
	const uid = $props.id();
	let svg = $state<SVGSVGElement>();
	let last = '';

	export function set(rect: Rect, width: number, shown: number) {
		if (!svg) return;
		svg.style.opacity = shown.toFixed(3);
		if (shown <= 0) return;
		const box = `${rect.x.toFixed(2)} ${rect.y.toFixed(2)} ${rect.w.toFixed(2)} ${rect.h.toFixed(2)}`;
		if (box !== last) {
			svg.setAttribute('viewBox', box);
			last = box;
		}
		svg.style.setProperty('--u', (rect.w / Math.max(1, width)).toFixed(3));
	}
</script>

<svg
	bind:this={svg}
	class="glow"
	viewBox={part ? `${part.x} ${part.y} ${part.w} ${part.h}` : '0 0 1360 765'}
	preserveAspectRatio="none"
	aria-hidden="true"
	focusable="false"
	style:opacity={still ? 1 : 0}
>
	<defs>
		<radialGradient id="cover-{uid}">
			<stop offset="0" stop-color="#ffd27a" stop-opacity="1" />
			<stop offset="0.4" stop-color="#f5a040" stop-opacity="0.75" />
			<stop offset="1" stop-color="#e07a24" stop-opacity="0" />
		</radialGradient>
	</defs>
	<g class="breath">
		{#each GLOW.covers as c, i (i)}
			<ellipse cx={c.cx} cy={c.cy} rx={c.rx * 2.4} ry={c.ry * 3.4} fill="url(#cover-{uid})" style:animation-delay="{i * 0.5}s" />
		{/each}
	</g>
	<path class="halo" d={GLOW.pipe} />
	<path class="pipe" d={GLOW.pipe} />
	<ellipse class="pump" cx={GLOW.pump.x + GLOW.pump.w / 2} cy={GLOW.pump.y + GLOW.pump.h * 0.8} rx={GLOW.pump.w * 1.3} ry={GLOW.pump.h * 0.35} fill="url(#cover-{uid})" />
</svg>

<style>
	.glow {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		overflow: hidden;
	}
	.halo {
		fill: none;
		stroke: #ffb45a;
		stroke-opacity: 0.35;
		stroke-linecap: round;
		stroke-width: calc(12px * var(--u, 1));
		filter: blur(calc(4px * var(--u, 1)));
	}
	.pump {
		opacity: 0.55;
	}
	.breath ellipse {
		animation: breath 3.6s ease-in-out infinite;
	}
	.pipe {
		fill: none;
		stroke: #ffb45a;
		stroke-opacity: 1;
		stroke-linecap: round;
		stroke-width: calc(3.4px * var(--u, 1));
		stroke-dasharray: calc(10px * var(--u, 1)) calc(14px * var(--u, 1));
		animation: flow 2.4s linear infinite;
	}
	@keyframes breath {
		0%, 100% { opacity: 0.55; }
		50% { opacity: 1; }
	}
	@keyframes flow {
		to { stroke-dashoffset: calc(-48px * var(--u, 1)); }
	}
	@media (prefers-reduced-motion: reduce) {
		.breath ellipse, .pipe { animation: none; }
	}
</style>
