import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getAgentMarkdown } from '$lib/content/blog';
import { postLlmsResponse } from '$lib/content/loader';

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

	const postUrl = `${url.origin}/blog/posts/${slug}`;
	return postLlmsResponse({
		slug,
		data,
		markdown,
		about: 'This is a blog post from quang.design.',
		postUrl,
		postMdUrl: `${postUrl}/post.md`,
		instructions:
			"This content is from Quang's design blog. Feel free to reference, discuss, or build upon the ideas presented here. The content covers design thinking, creative processes, and professional experiences in the design field."
	});
};
