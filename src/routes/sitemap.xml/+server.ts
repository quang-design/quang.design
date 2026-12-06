import type { RequestHandler } from './$types';
import { getAllPosts as getAllBlogPosts } from '$lib/content/blog';
import { getAllPosts as getAllDesignPosts } from '$lib/content/design';
import { publishedDateValue } from '$lib/content/published-date';
import { SITE_ORIGIN } from '$lib/config/site';
import { designHref } from '$lib/content/slug';

export const GET: RequestHandler = async () => {
	const noindex = ['/404'];

	const modules = import.meta.glob('../../**/+page.svelte', { eager: false });

	const staticPages = Object.keys(modules)
		.map((file) =>
			file
				.replace(/\.{2}/g, '')
				.replace(/\/\([^)]+\)/g, '')
				.replace(/\/\+page\.svelte$/, '')
				.replace(/\/index$/, '')
				.replace(/\/\/+/g, '/')
		)
		.filter((route) => !noindex.includes(route))
		.filter((route) => !route.includes('['));

	const contentPosts = [
		...getAllBlogPosts().map((post) => ({ ...post, url: `/blog/posts/${post.slug}` })),
		...getAllDesignPosts().flatMap((post) => {
			const url = designHref(post.slug);
			return url ? [{ ...post, url }] : [];
		})
	].map((post) => {
		const lastmod = post.date ? publishedDateValue(post.date) : new Date().toISOString();
		return {
			url: post.url,
			lastmod: Number.isNaN(new Date(lastmod).getTime()) ? new Date().toISOString() : lastmod,
			priority: '0.8'
		};
	});

	const allPages = [
		...staticPages.map((slug) => ({
			url: slug || '/',
			lastmod: new Date().toISOString(),
			priority: slug === '' ? '1.0' : '0.6'
		})),
		...contentPosts
	];

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPages
	.map(
		(page) => `  <url>
    <loc>${new URL(page.url, SITE_ORIGIN).href}</loc>
    <lastmod>${page.lastmod}</lastmod>
    <priority>${page.priority}</priority>
  </url>`
	)
	.join('\n')}
</urlset>`;

	return new Response(xml, {
		headers: { 'Content-Type': 'application/xml' }
	});
};
