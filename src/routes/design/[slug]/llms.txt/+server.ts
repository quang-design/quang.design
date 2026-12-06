import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getAgentMarkdown } from '$lib/content/design';
import { postLlmsResponse } from '$lib/content/loader';
import { designHref } from '$lib/content/slug';

export const prerender = false;

export const GET: RequestHandler = async ({ params, url }) => {
	const slug = params.slug;
	const href = designHref(slug);
	if (!href) throw error(404, 'Post not found');

	let markdown: string;
	let data: Record<string, unknown>;
	try {
		({ markdown, data } = getAgentMarkdown(slug, url.origin));
	} catch {
		throw error(404, 'Post not found');
	}

	const postUrl = `${url.origin}${href}`;
	return postLlmsResponse({
		slug,
		data,
		markdown,
		about: 'This is a design project from quang.design.',
		postUrl,
		postMdUrl: `${postUrl}/post.md`
	});
};
