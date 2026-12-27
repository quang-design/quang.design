import anime from 'animejs';
import type { Attachment } from 'svelte/attachments';
import type { AnimateFn } from './animations';

export type AnimeInstance = {
	finished: Promise<void>;
};

export type AnimeRuntime = {
	running: AnimeInstance[];
	remove: (targets: unknown) => void;
};

const defaultRuntime = anime as unknown as AnimeRuntime;

export function createAnimationPlayback(
	getAnimate: () => AnimateFn,
	runtime: AnimeRuntime = defaultRuntime
) {
	let stageEl: HTMLElement | undefined;
	let animCleanup: void | (() => void);
	let loopTimer: ReturnType<typeof setTimeout> | undefined;
	let visible = false;
	let disposed = false;
	let playGen = 0;

	function stop() {
		playGen += 1;
		clearTimeout(loopTimer);
		loopTimer = undefined;
		if (typeof animCleanup === 'function') animCleanup();
		animCleanup = undefined;
		if (!stageEl) return;
		runtime.remove(stageEl.querySelectorAll('*'));
		runtime.remove(stageEl);
	}

	function play() {
		if (disposed || !stageEl) return;
		stop();
		const token = playGen;
		stageEl.innerHTML = '';

		const countBefore = runtime.running.length;
		animCleanup = getAnimate()(stageEl);
		const newInstances = runtime.running.slice(countBefore);

		if (newInstances.length > 0 && visible) {
			const finished = newInstances.map((instance) => instance.finished);
			Promise.all(finished)
				.then(() => {
					if (disposed || !visible || token !== playGen) return;
					loopTimer = setTimeout(play, 1000);
				})
				.catch(() => {});
		}
	}

	const attach: Attachment<HTMLElement> = (el) => {
		disposed = false;
		stageEl = el;
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const observer = new IntersectionObserver(
			(entries) => {
				if (disposed || !entries[0]) return;
				visible = entries[0].isIntersecting;
				if (visible && !reduced) {
					play();
				} else {
					clearTimeout(loopTimer);
					loopTimer = undefined;
				}
			},
			{ threshold: 0.3 }
		);
		observer.observe(el);
		return () => {
			disposed = true;
			visible = false;
			observer.disconnect();
			stop();
			stageEl = undefined;
		};
	};

	return { attach, play, stop };
}
