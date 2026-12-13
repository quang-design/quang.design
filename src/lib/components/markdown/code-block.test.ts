import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import CodeBlock, { formatTokenStyle } from './code-block.svelte';

describe('formatTokenStyle', () => {
	it('formats Shiki htmlStyle records into CSS declarations', () => {
		expect(
			formatTokenStyle({
				color: 'light-dark(#AB5959, #C792EA)',
				'--shiki-light': '#AB5959',
				'--shiki-dark': '#C792EA'
			})
		).toBe('color:light-dark(#AB5959, #C792EA);--shiki-light:#AB5959;--shiki-dark:#C792EA');
	});

	it('returns undefined for empty or missing style maps', () => {
		expect(formatTokenStyle({})).toBeUndefined();
		expect(formatTokenStyle(undefined)).toBeUndefined();
	});
});

describe('CodeBlock', () => {
	it('renders inline code when no language class is provided', () => {
		const { body } = render(CodeBlock, { props: { class: 'custom' } });

		expect(body).toContain('<code');
		expect(body).toContain('ink-mark');
		expect(body).not.toContain('<pre');
	});

	it('escapes code text in fenced blocks without raw html injection', () => {
		const { body } = render(CodeBlock, {
			props: { class: 'language-html', text: '<script>alert(1)</script>' }
		});

		expect(body).toContain('<pre');
		expect(body).toContain('&lt;script>alert(1)&lt;/script>');
		expect(body).not.toContain('<script>alert(1)</script>');
	});
});
