<script lang="ts">
	import SeoHead from '$lib/components/shared/seo-head.svelte';
	import { Heading } from '$lib/components/primitives';
	import { pages } from '$lib/seo/copy';
	import { apiPaths } from '$lib/config/api';
	import EditableText from './editable-text.svelte';

	let isLoading = $state(false);
	let editing = false;

	let text = $state('I made tea.');
	let expandGen = 0;
	let expandAbort: AbortController | undefined;
	let expandSnapshot = '';

	const onTextChange = (newText: string) => {
		text = newText;
	};

	const onEditingChange = (next: boolean) => {
		editing = next;
		if (!next) return;
		expandGen += 1;
		expandAbort?.abort();
		expandAbort = undefined;
		if (!isLoading) return;
		text = expandSnapshot;
		isLoading = false;
	};

	const onWordClick = async (index: number) => {
		if (isLoading || editing) return;

		const snapshot = text;
		const words = snapshot.split(' ');
		if (!words[index]) return;

		const token = ++expandGen;
		expandAbort?.abort();
		expandAbort = new AbortController();
		expandSnapshot = snapshot;
		isLoading = true;
		words[index] = '<loading>';
		text = words.join(' ');

		try {
			const response = await fetch(apiPaths.telescopic, {
				method: 'POST',
				body: JSON.stringify({ context: snapshot, index }),
				headers: {
					'Content-Type': 'application/json'
				},
				signal: expandAbort.signal
			});
			if (token !== expandGen || editing) return;
			if (!response.ok) throw new Error('expand failed');
			const data = await response.json();
			const sentence = data.content?.[0]?.text;
			if (typeof sentence !== 'string') throw new Error('expand failed');
			if (token !== expandGen || editing) return;
			text = sentence;
		} catch (_error) {
			if (token !== expandGen || editing) return;
			text = snapshot;
		} finally {
			if (token === expandGen) {
				isLoading = false;
				expandAbort = undefined;
			}
		}
	};
</script>

<SeoHead
	title={pages.telescopic.title}
	description={pages.telescopic.description}
	canonical="https://quang.design/engineer/telescopic"
/>

<div class="canvas-split">
	<Heading level={1} class="ink-h1 uppercase sm:col-start-1" text="Welcome to AI Telescopic Text" />
	<div class="ink-read space-y-[var(--grid)] sm:col-start-1">
		<p>
			Inspired by <a href="https://www.telescopictext.org">Telescopic Text</a>, this tool uses AI to
			progressively expand simple sentences into more detailed narratives.
		</p>
		<p>
			Click on <span class="underline underline-offset-4">underlined</span> words to see them expand into
			richer descriptions, transforming basic statements into vivid, detailed passages.
		</p>
	</div>
	<div class="min-w-0 sm:col-start-2 sm:row-start-2">
		<EditableText {text} {onTextChange} {onWordClick} {onEditingChange} busy={isLoading} />
	</div>
</div>
