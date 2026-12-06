import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getAgentMarkdown } from '$lib/content/design';
import { postMarkdownResponse } from '$lib/content/loader';

export const prerender = false;

export const GET: RequestHandler = async ({ params, url }) => {
	const slug = params.slug;

	let markdown: string;
	let data: Record<string, unknown>;
	try {
		({ markdown, data } = getAgentMarkdown(slug, url.origin));
	} catch {
		throw error(404, 'Post not found');
	}

	return postMarkdownResponse(slug, data, markdown);
};
