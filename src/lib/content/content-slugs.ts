import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

export const CONTENT_SECTIONS = ['design', 'blog'] as const;
export type ContentSection = (typeof CONTENT_SECTIONS)[number];

export function contentDir(section: ContentSection) {
	return path.resolve('src/content', section);
}

export function listDirectorySlugs(dir: string) {
	if (!existsSync(dir)) return [];
	return readdirSync(dir, { withFileTypes: true })
		.filter((entry) => entry.isDirectory())
		.map((entry) => entry.name)
		.sort();
}

export function contentSlugs(section: ContentSection) {
	return listDirectorySlugs(contentDir(section));
}
