import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';
import { toTitleCase } from '@gouch/to-title-case';
import matter from 'gray-matter';
import { describe, expect, it } from 'vitest';

function titleCase(value: string) {
	return value
		.split(/(\s[-\u2013\u2014]\s)/)
		.map((part) => (/^\s[-\u2013\u2014]\s$/.test(part) ? part : toTitleCase(part)))
		.join('');
}

function markdownFiles(dir: string): string[] {
	const found: string[] = [];
	for (const name of readdirSync(dir)) {
		const path = join(dir, name);
		if (statSync(path).isDirectory()) found.push(...markdownFiles(path));
		else if (name.endsWith('.md')) found.push(path);
	}
	return found;
}

const files = [...markdownFiles('src/content'), 'src/routes/content.md'];
const headingLine = /^#{1,6}\s+(.+)$/;

function mismatch(path: string, actual: string, expected: string) {
	return `${path} actual ${JSON.stringify(actual)} expected ${JSON.stringify(expected)}`;
}

describe('authored title case', () => {
	it('keeps each post title in title case', () => {
		for (const path of files) {
			if (basename(path) !== 'post.md') continue;
			const title: unknown = matter(readFileSync(path, 'utf8')).data.title;
			expect(typeof title, `${path} actual ${JSON.stringify(title)} expected a string`).toBe(
				'string'
			);
			if (typeof title !== 'string') continue;
			const expected = titleCase(title);
			expect(title, mismatch(path, title, expected)).toBe(expected);
		}
	});

	it('keeps each markdown heading in title case', () => {
		for (const path of files) {
			for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
				const actual = line.match(headingLine)?.[1];
				if (actual === undefined) continue;
				const expected = titleCase(actual);
				expect(actual, mismatch(path, actual, expected)).toBe(expected);
			}
		}
	});
});
