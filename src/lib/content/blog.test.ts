import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getAllPosts, getPost } from './blog';

const beautySvg = 'src/content/blog/the-beauty-of-function/the-beauty-of-function.svg';
const beautyAvif = 'src/content/blog/the-beauty-of-function/the-beauty-of-function.avif';

describe('getAllPosts', () => {
	it('omits unlisted security-headers-sveltekit while keeping other blog posts', () => {
		const slugs = getAllPosts().map((post) => post.slug);

		expect(slugs).not.toContain('security-headers-sveltekit');
		expect(slugs).toEqual(expect.arrayContaining(['dev-is-strange', 'this-design-look-sad']));
	});
});

describe('getPost', () => {
	it('still loads an unlisted post by slug', () => {
		const post = getPost('security-headers-sveltekit');
		expect(post.meta.title).toContain('security headers');
		expect(post.md.length).toBeGreaterThan(0);
	});

	it('uses the line 12 svg, with no plate, for the beauty of function thumbnail', () => {
		const post = getPost('the-beauty-of-function');
		const image =
			'![Beijing Subway Line 12 icon by TONY LU, public domain, via Wikimedia Commons](/blog/posts/the-beauty-of-function/the-beauty-of-function.svg)';

		expect(post.meta.thumbnail).toBe(
			'/blog/posts/the-beauty-of-function/the-beauty-of-function.svg'
		);
		expect(post.md.trimStart().startsWith(image)).toBe(true);
		expect(existsSync(beautySvg)).toBe(true);
		expect(existsSync(beautyAvif)).toBe(false);
		expect(readFileSync(beautySvg, 'utf8')).not.toMatch(/<rect[\s>]/);
	});
});
