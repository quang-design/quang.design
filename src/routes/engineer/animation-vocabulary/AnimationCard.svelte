<script lang="ts">
	import type { AnimateFn } from './animations';
	import { createAnimationPlayback } from './playback';

	let {
		title,
		description,
		animate: animateFn
	}: {
		title: string;
		description: string;
		animate: AnimateFn;
	} = $props();

	const playback = createAnimationPlayback(() => animateFn);
</script>

<button type="button" class="anim-card" onclick={playback.play}>
	<div class="anim-stage">
		<div {@attach playback.attach} class="anim-play"></div>
	</div>
	<div class="anim-copy">
		<span class="ink-row-title">{title}</span>
		<span class="ink-row-desc">{description}</span>
		<span class="ink-label anim-hint">click to replay</span>
	</div>
</button>

<style>
	.anim-card {
		display: grid;
		grid-template-columns: calc(var(--grid) * 5) minmax(0, 1fr);
		align-items: stretch;
		width: 100%;
		margin: 0;
		padding: 0;
		border: 0;
		box-sizing: border-box;
		cursor: pointer;
		overflow: visible;
		text-align: left;
		white-space: normal;
		background: transparent;
		color: inherit;
		font: inherit;
		box-shadow: 0 0 0 var(--hair) var(--ink-25);
	}

	.anim-stage {
		align-self: stretch;
		min-width: 0;
		min-height: calc(var(--grid) * 5);
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		box-shadow: inset calc(-1 * var(--hair)) 0 0 var(--ink-25);
	}

	.anim-play {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		aspect-ratio: 1;
		width: min(100%, calc(var(--grid) * 5));
		height: auto;
		overflow: hidden;
	}

	.anim-copy {
		min-width: 0;
		display: flex;
		height: 100%;
		flex-direction: column;
		justify-content: center;
		gap: 0;
		padding: var(--grid);
	}

	.anim-hint {
		height: var(--grid);
		margin-top: 0;
		opacity: 0;
	}

	.anim-card:hover .anim-hint,
	.anim-card:focus-visible .anim-hint {
		opacity: 1;
	}

	.anim-card:hover,
	.anim-card:focus-visible {
		background-color: var(--ink-10);
	}

	.anim-card:focus-visible {
		outline: var(--hair) solid var(--ink);
		outline-offset: calc(var(--spacing) * -1);
	}
</style>
