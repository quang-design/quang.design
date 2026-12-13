import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CONTENT_SECTIONS, contentDir, contentSlugs, listDirectorySlugs } from './content-slugs';

function collectTsFiles(dir: string, acc: string[] = []) {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) collectTsFiles(full, acc);
		else if (entry.name.endsWith('.ts')) acc.push(full);
	}
	return acc;
}

describe('contentSlugs', () => {
	it('returns sorted directory names, skips files, and keeps dotted folder names', () => {
		const tempDir = mkdtempSync(path.join(os.tmpdir(), 'content-slugs-'));
		try {
			writeFileSync(path.join(tempDir, '.gitkeep'), '');
			mkdirSync(path.join(tempDir, 'zebra'));
			mkdirSync(path.join(tempDir, 'v1.0'));
			mkdirSync(path.join(tempDir, 'alpha'));

			expect(listDirectorySlugs(tempDir)).toEqual(['alpha', 'v1.0', 'zebra']);
			expect(listDirectorySlugs(path.join(tempDir, 'missing'))).toEqual([]);
		} finally {
			rmSync(tempDir, { recursive: true, force: true });
		}
	});

	it('lists sorted slugs with post.md for every content section', () => {
		for (const section of CONTENT_SECTIONS) {
			const slugs = contentSlugs(section);
			expect(slugs.length).toBeGreaterThan(0);
			expect(slugs).toEqual([...slugs].sort());
			for (const slug of slugs) {
				expect(
					existsSync(path.join(contentDir(section), slug, 'post.md')),
					`${section}/${slug} must contain post.md`
				).toBe(true);
			}
		}
	});

	it('keeps direct content-section readdirSync calls centralized in content-slugs.ts', () => {
		const allowed = new Set([
			path.resolve('src/lib/content/content-slugs.ts'),
			path.resolve('src/lib/content/content-slugs.test.ts')
		]);
		const candidates = [...collectTsFiles(path.resolve('src')), path.resolve('vite.config.ts')];
		const offenders = candidates
			.filter((file) => !allowed.has(file))
			.filter((file) => {
				const source = readFileSync(file, 'utf8');
				return (
					source.includes('readdirSync') &&
					(/src\/content\/(?:design|blog|\$)/.test(source) ||
						/walk\(['"]src\/content['"]\)/.test(source))
				);
			})
			.map((file) => path.relative(process.cwd(), file));

		expect(offenders).toEqual([]);
	});
});
