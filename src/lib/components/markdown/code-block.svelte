<script lang="ts" module>
	import type { ThemedToken } from 'shiki';

	export function formatTokenStyle(style: ThemedToken['htmlStyle']) {
		if (!style) return undefined;
		const value = Object.entries(style)
			.map(([prop, val]) => `${prop}:${val}`)
			.join(';');
		return value || undefined;
	}
</script>

<script lang="ts">
	import type { BundledLanguage } from 'shiki';
	import { cn } from '$lib/utils';
	import type { Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';

	let {
		class: c,
		children,
		text,
		...rest
	}: {
		class?: ClassValue;
		children?: Snippet;
		text?: string;
	} = $props();

	const lineBreak = '\n';

	let highlightedLines = $state<ThemedToken[][]>([]);
	let codeElement: HTMLElement | undefined = $state();

	const isBlock = $derived(c ? /language-\w+/.test(String(c)) : false);

	const lang = $derived.by(() => {
		const langMatch = c ? String(c).match(/language-(\w+)/) : null;
		return langMatch ? langMatch[1] : 'plaintext';
	});

	$effect(() => {
		if (!codeElement || !isBlock) return;
		const codeText = codeElement.textContent || '';
		if (!codeText || !lang) return;

		let cancelled = false;
		(async () => {
			try {
				const { codeToTokens } = await import('shiki');
				const { tokens } = await codeToTokens(codeText, {
					lang: lang as BundledLanguage,
					themes: {
						light: 'vitesse-light',
						dark: 'night-owl'
					},
					defaultColor: 'light-dark()'
				});
				if (!cancelled) highlightedLines = tokens;
			} catch {
				if (!cancelled) highlightedLines = [];
			}
		})();
		return () => {
			cancelled = true;
		};
	});
</script>

{#if !isBlock}
	<code class={cn('ink-mark px-1 text-base', c)} {...rest}>
		{@render children?.()}
	</code>
{:else}
	{#if highlightedLines.length}
		<div class="ink-code p-3 [&_code]:block [&_pre]:m-0 [&_pre]:p-0 [&_span]:!filter-none">
			<pre class="shiki"><code
					>{#each highlightedLines as line, i (i)}<span class="line"
							>{#each line as token, j (j)}<span style={formatTokenStyle(token.htmlStyle)}
									>{token.content}</span
								>{/each}</span
						>{#if i < highlightedLines.length - 1}{lineBreak}{/if}{/each}</code
				></pre>
		</div>
	{/if}
	<pre
		{...rest}
		class={['ink-code w-full p-3 text-base', highlightedLines.length > 0 && 'hidden']}><code
			bind:this={codeElement}>{text || ''}{@render children?.()}</code
		></pre>
{/if}
