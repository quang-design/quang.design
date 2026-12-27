import { apiPaths } from '$lib/config/api';

export class TelescopicState {
	text = $state('I made tea.');
	isLoading = $state(false);
	editing = $state(false);

	private expandGen = 0;
	private expandAbort: AbortController | undefined;
	private expandSnapshot = '';

	constructor(initialText = 'I made tea.') {
		this.text = initialText;
	}

	setText(newText: string) {
		this.text = newText;
	}

	setEditing(next: boolean) {
		this.editing = next;
		if (!next) return;
		this.expandGen += 1;
		this.expandAbort?.abort();
		this.expandAbort = undefined;
		if (!this.isLoading) return;
		this.text = this.expandSnapshot;
		this.isLoading = false;
	}

	async expandWord(index: number) {
		if (this.isLoading || this.editing) return;

		const snapshot = this.text;
		const words = snapshot.split(' ');
		if (!words[index]) return;

		const token = ++this.expandGen;
		this.expandAbort?.abort();
		const controller = new AbortController();
		this.expandAbort = controller;
		this.expandSnapshot = snapshot;
		this.isLoading = true;
		words[index] = '<loading>';
		this.text = words.join(' ');

		try {
			const response = await fetch(apiPaths.telescopic, {
				method: 'POST',
				body: JSON.stringify({ context: snapshot, index }),
				headers: {
					'Content-Type': 'application/json'
				},
				signal: controller.signal
			});
			if (token !== this.expandGen || this.editing) return;
			if (!response.ok) throw new Error('expand failed');
			const data = await response.json();
			const sentence = data.content?.[0]?.text;
			if (typeof sentence !== 'string') throw new Error('expand failed');
			if (token !== this.expandGen || this.editing) return;
			this.text = sentence;
		} catch (_error) {
			if (token !== this.expandGen || this.editing) return;
			this.text = snapshot;
		} finally {
			if (token === this.expandGen) {
				this.isLoading = false;
				this.expandAbort = undefined;
			}
		}
	}
}
