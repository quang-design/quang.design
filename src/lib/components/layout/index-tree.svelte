<script lang="ts">
	import { resolve } from '$app/paths';
	import { getContext } from 'svelte';
	import { cn } from '$lib/utils';
	import ArrowUpRightIcon from '@lucide/svelte/icons/arrow-up-right';
	import { MicroLabel, KeySlot, Count } from '$lib/components/primitives';
	import { PREVIEW_KEY, type PreviewState } from '$lib/preview.svelte';
	import type { TreeGroup } from '$lib/config/tree';

	let {
		groups,
		active,
		class: className
	}: { groups: TreeGroup[]; active?: string; class?: string } = $props();

	const preview = getContext<PreviewState | undefined>(PREVIEW_KEY);
</script>

{#snippet rowBody(row: TreeGroup['rows'][number])}
	<KeySlot code={row.code} />
	<span class="ink-row grow truncate">{row.label}</span>
	{#if row.count !== undefined}
		<Count value={row.count} />
	{/if}
	{#if row.external}
		<span
			class="hair-l flex size-[var(--grid)] shrink-0 items-center justify-center"
			aria-hidden="true"
		>
			<ArrowUpRightIcon class="size-3" />
		</span>
	{/if}
{/snippet}

<nav id="site-index" class={cn('flex flex-col', className)}>
	{#each groups as group (group.label)}
		<div class="flex flex-col">
			<MicroLabel class="px-[var(--grid)]">{group.label}</MicroLabel>
			<div class="stack stack-flush flex flex-col">
				{#each group.rows as row (row.code)}
					{@const rowClass = cn(
						'ink-invert flex h-[var(--grid)] items-center',
						row.nested ? 'pl-[calc(var(--grid)*2)]' : 'pl-[var(--grid)]',
						row.external ? 'pr-0' : 'pr-[var(--grid)]',
						active === row.code && 'ink-active'
					)}
					{#if row.external}
						<a
							href={row.href}
							target="_blank"
							rel="noopener noreferrer external"
							class={rowClass}
							onmouseenter={() => row.preview && preview?.setHover(row.preview)}
							onmouseleave={() => preview?.clearHover()}
							onfocus={() => row.preview && preview?.setHover(row.preview)}
							onblur={() => preview?.clearHover()}
						>
							{@render rowBody(row)}
						</a>
					{:else}
						<a
							href={resolve(row.href as '/')}
							aria-current={active === row.code ? 'page' : undefined}
							class={rowClass}
							onmouseenter={() => row.preview && preview?.setHover(row.preview)}
							onmouseleave={() => preview?.clearHover()}
							onfocus={() => row.preview && preview?.setHover(row.preview)}
							onblur={() => preview?.clearHover()}
						>
							{@render rowBody(row)}
						</a>
					{/if}
				{/each}
			</div>
		</div>
	{/each}
</nav>
