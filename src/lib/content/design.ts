import { createSection, type PostMetadata } from './loader';

export type { PostMetadata };

const modules = import.meta.glob('/src/content/design/*/post.md', {
	query: '?raw',
	import: 'default',
	eager: true
}) as Record<string, string>;

export const { getAllPosts, getPost, getPostMatter, getAgentMarkdown } = createSection(
	'design',
	'/design/posts',
	modules
);
