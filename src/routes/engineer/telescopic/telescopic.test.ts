import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import EditableText from './editable-text.svelte';
import { TelescopicState } from './telescopic.svelte';

function deferred<T>() {
	let resolve: (value: T) => void = () => {};
	let reject: (reason?: unknown) => void = () => {};
	const promise = new Promise<T>((res, rej) => {
		resolve = res;
		reject = rej;
	});
	return { promise, resolve, reject };
}

afterEach(() => {
	vi.unstubAllGlobals();
});

describe('TelescopicState', () => {
	it('aborts in-flight expansion and restores the snapshot when entering edit mode', async () => {
		const pending = deferred<Response>();
		let capturedSignal: AbortSignal | undefined;
		vi.stubGlobal(
			'fetch',
			vi.fn((_url: string, init?: RequestInit) => {
				capturedSignal = init?.signal ?? undefined;
				return pending.promise;
			})
		);

		const state = new TelescopicState('I made tea.');
		const expanding = state.expandWord(1);

		expect(state.isLoading).toBe(true);
		expect(state.text).toBe('I <loading> tea.');

		state.setEditing(true);

		expect(capturedSignal?.aborted).toBe(true);
		expect(state.isLoading).toBe(false);
		expect(state.text).toBe('I made tea.');

		pending.resolve(Response.json({ content: [{ text: 'I slowly made tea.' }] }));
		await expanding;

		expect(state.text).toBe('I made tea.');
	});

	it('does not clobber user edits when a late expansion response resolves after Done', async () => {
		const pending = deferred<Response>();
		vi.stubGlobal(
			'fetch',
			vi.fn(() => pending.promise)
		);

		const state = new TelescopicState('I made tea.');
		const expanding = state.expandWord(1);

		state.setEditing(true);
		state.setText('I brewed coffee.');
		state.setEditing(false);

		pending.resolve(Response.json({ content: [{ text: 'I slowly made tea.' }] }));
		await expanding;

		expect(state.text).toBe('I brewed coffee.');
		expect(state.isLoading).toBe(false);
	});

	it('does not revert user edits when a late expansion request rejects after Done', async () => {
		const pending = deferred<Response>();
		vi.stubGlobal(
			'fetch',
			vi.fn(() => pending.promise)
		);

		const state = new TelescopicState('I made tea.');
		const expanding = state.expandWord(1);

		state.setEditing(true);
		state.setText('I brewed coffee.');
		state.setEditing(false);

		pending.reject(new Error('network failure'));
		await expanding;

		expect(state.text).toBe('I brewed coffee.');
		expect(state.isLoading).toBe(false);
	});

	it('ignores word expansion while editing', async () => {
		const fetchMock = vi.fn();
		vi.stubGlobal('fetch', fetchMock);

		const state = new TelescopicState('I made tea.');
		state.setEditing(true);
		await state.expandWord(1);

		expect(fetchMock).not.toHaveBeenCalled();
		expect(state.text).toBe('I made tea.');
	});

	it('applies expansion on success and restores snapshot on failure when not editing', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(() => Promise.resolve(Response.json({ content: [{ text: 'I slowly made tea.' }] })))
		);

		const state = new TelescopicState('I made tea.');
		await state.expandWord(1);
		expect(state.text).toBe('I slowly made tea.');
		expect(state.isLoading).toBe(false);

		vi.stubGlobal(
			'fetch',
			vi.fn(() => Promise.resolve(new Response('fail', { status: 500 })))
		);
		await state.expandWord(0);
		expect(state.text).toBe('I slowly made tea.');
		expect(state.isLoading).toBe(false);
	});
});

describe('EditableText', () => {
	it('renders clickable word buttons when not editing', () => {
		const { body } = render(EditableText, {
			props: {
				text: 'I made tea.',
				editing: false,
				onTextChange: () => {},
				onWordClick: () => {},
				onEditingChange: () => {}
			}
		});

		expect(body).toContain('Edit');
		expect(body).toContain('made');
		expect(body).not.toContain('contenteditable="true"');
	});

	it('renders a contenteditable textbox when editing', () => {
		const { body } = render(EditableText, {
			props: {
				text: 'I made tea.',
				editing: true,
				busy: false,
				onTextChange: () => {},
				onWordClick: () => {},
				onEditingChange: () => {}
			}
		});

		expect(body).toContain('Done');
		expect(body).toContain('contenteditable="true"');
		expect(body).toContain('aria-busy="false"');
	});
});
