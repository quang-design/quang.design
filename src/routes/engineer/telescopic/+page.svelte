<script lang="ts">
	import SeoHead from '$lib/components/shared/seo-head.svelte';
	import { Heading } from '$lib/components/primitives';
	import { pages } from '$lib/seo/copy';
	import EditableText from './editable-text.svelte';
	import { TelescopicState } from './telescopic.svelte';

	const telescopic = new TelescopicState();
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
		<EditableText
			text={telescopic.text}
			editing={telescopic.editing}
			busy={telescopic.isLoading}
			onTextChange={(next) => telescopic.setText(next)}
			onWordClick={(index) => telescopic.expandWord(index)}
			onEditingChange={(next) => telescopic.setEditing(next)}
		/>
	</div>
</div>
