import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createAnimationPlayback, type AnimeInstance, type AnimeRuntime } from './playback';

function deferred() {
	let resolve: () => void = () => {};
	const promise = new Promise<void>((res) => {
		resolve = res;
	});
	return { promise, resolve };
}

function makeStage() {
	const descendants = [{ id: 'child' }];
	return {
		innerHTML: '',
		querySelectorAll: vi.fn(() => descendants)
	} as unknown as HTMLElement;
}

class FakeIntersectionObserver {
	static instances: FakeIntersectionObserver[] = [];

	observed: Element[] = [];
	disconnected = false;
	private callback: IntersectionObserverCallback;

	constructor(callback: IntersectionObserverCallback) {
		this.callback = callback;
		FakeIntersectionObserver.instances.push(this);
	}

	observe(target: Element) {
		this.observed.push(target);
	}

	disconnect() {
		this.disconnected = true;
	}

	trigger(isIntersecting: boolean) {
		this.callback(
			[{ isIntersecting } as IntersectionObserverEntry],
			this as unknown as IntersectionObserver
		);
	}
}

function stubBrowser(reducedMotion = false) {
	FakeIntersectionObserver.instances = [];
	vi.stubGlobal('window', {
		matchMedia: vi.fn(() => ({ matches: reducedMotion }))
	});
	vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
}

beforeEach(() => {
	vi.useFakeTimers();
	stubBrowser(false);
});

afterEach(() => {
	vi.useRealTimers();
	vi.unstubAllGlobals();
});

describe('createAnimationPlayback', () => {
	it('disposes active animation cleanup, anime targets, and observer on detach', () => {
		const runtime: AnimeRuntime = {
			running: [],
			remove: vi.fn()
		};
		const animCleanup = vi.fn();
		const animate = vi.fn(() => {
			runtime.running.push({ finished: deferred().promise });
			return animCleanup;
		});

		const playback = createAnimationPlayback(() => animate, runtime);
		const stage = makeStage();
		const detach = playback.attach(stage);
		const observer = FakeIntersectionObserver.instances[0];

		observer.trigger(true);
		expect(animate).toHaveBeenCalledTimes(1);

		detach?.();

		expect(observer.disconnected).toBe(true);
		expect(animCleanup).toHaveBeenCalledTimes(1);
		expect(runtime.remove).toHaveBeenCalledWith(stage);
	});

	it('does not restart the loop when finished resolves after detach', async () => {
		const first = deferred();
		const running: AnimeInstance[] = [];
		const runtime: AnimeRuntime = {
			running,
			remove: vi.fn()
		};
		const animate = vi.fn(() => {
			running.push({ finished: first.promise });
		});

		const playback = createAnimationPlayback(() => animate, runtime);
		const stage = makeStage();
		const detach = playback.attach(stage);
		const observer = FakeIntersectionObserver.instances[0];

		observer.trigger(true);
		expect(animate).toHaveBeenCalledTimes(1);

		detach?.();

		first.resolve();
		await Promise.resolve();
		await Promise.resolve();
		vi.advanceTimersByTime(5000);

		expect(animate).toHaveBeenCalledTimes(1);
	});

	it('ignores observer callbacks and manual play calls after detach', () => {
		const runtime: AnimeRuntime = {
			running: [],
			remove: vi.fn()
		};
		const animate = vi.fn();

		const playback = createAnimationPlayback(() => animate, runtime);
		const stage = makeStage();
		const detach = playback.attach(stage);
		const observer = FakeIntersectionObserver.instances[0];

		observer.trigger(true);
		expect(animate).toHaveBeenCalledTimes(1);

		detach?.();

		observer.trigger(true);
		playback.play();
		expect(animate).toHaveBeenCalledTimes(1);
	});

	it('ignores stale finished promises after detach and re-attach', async () => {
		const first = deferred();
		const second = deferred();
		const runs = [first, second];
		const running: AnimeInstance[] = [];
		const runtime: AnimeRuntime = {
			running,
			remove: vi.fn()
		};
		const animate = vi.fn(() => {
			const next = runs.shift() ?? deferred();
			running.push({ finished: next.promise });
		});

		const playback = createAnimationPlayback(() => animate, runtime);
		const stageA = makeStage();
		const detachA = playback.attach(stageA);
		FakeIntersectionObserver.instances[0].trigger(true);
		expect(animate).toHaveBeenCalledTimes(1);

		detachA?.();

		const stageB = makeStage();
		const detachB = playback.attach(stageB);
		FakeIntersectionObserver.instances[1].trigger(true);
		expect(animate).toHaveBeenCalledTimes(2);

		first.resolve();
		await Promise.resolve();
		await Promise.resolve();
		vi.advanceTimersByTime(2000);

		expect(animate).toHaveBeenCalledTimes(2);
		detachB?.();
	});

	it('does not auto-play when prefers-reduced-motion is enabled', () => {
		stubBrowser(true);
		const runtime: AnimeRuntime = {
			running: [],
			remove: vi.fn()
		};
		const animate = vi.fn();

		const playback = createAnimationPlayback(() => animate, runtime);
		const detach = playback.attach(makeStage());
		FakeIntersectionObserver.instances[0].trigger(true);

		expect(animate).not.toHaveBeenCalled();
		detach?.();
	});
});
