import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import Button from './button.svelte';

describe('Button', () => {
	it('renders a button element when href is omitted', () => {
		const { body } = render(Button, { props: { type: 'submit', disabled: true } });

		expect(body).toContain('<button');
		expect(body).toContain('type="submit"');
		expect(body).toContain('disabled');
		expect(body).toContain('data-slot="button"');
	});

	it('renders root-relative internal routes without external rel', () => {
		const { body } = render(Button, { props: { href: '/design' } });

		expect(body).toContain('<a');
		expect(body).toContain('href="/design"');
		expect(body).not.toContain('rel="');
	});

	it('renders external http(s) and protocol-relative links with noopener noreferrer external', () => {
		for (const href of ['https://example.com', '//example.com/path']) {
			const { body } = render(Button, { props: { href } });

			expect(body).toContain(`href="${href}"`);
			expect(body).toContain('rel="noopener noreferrer external"');
		}
	});

	it('renders mailto, tel, and fragment links without calling resolve or adding noopener', () => {
		for (const href of ['mailto:hi@quang.design', 'tel:+84123456', '#main-content']) {
			const { body } = render(Button, { props: { href } });

			expect(body).toContain(`href="${href}"`);
			expect(body).toContain('rel="external"');
			expect(body).not.toContain('noopener');
		}
	});

	it('strips href and applies link accessibility attributes when disabled', () => {
		const { body } = render(Button, { props: { href: '/design', disabled: true } });

		expect(body).toContain('<a');
		expect(body).not.toContain('href=');
		expect(body).toContain('aria-disabled="true"');
		expect(body).toContain('role="link"');
		expect(body).toContain('tabindex="-1"');
	});
});
