import { defineConfig, type UserConfig } from 'vite';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { viteStaticCopy, type Target } from 'vite-plugin-static-copy';
import path from 'node:path';
import { contentSlugs, type ContentSection } from './src/lib/content/content-slugs';

function buildAssetCopyTargets(section: ContentSection, urlPrefix: string): Target[] {
	return contentSlugs(section).map((slug) => ({
		src: `src/content/${section}/${slug}/**/*.*`,
		dest: `${urlPrefix}/${slug}`,
		transform: {
			encoding: 'buffer' as const,
			handler: (content: Buffer, filename: string) => {
				if (filename.endsWith(`${path.sep}post.md`)) return null;
				return content;
			}
		}
	}));
}

const assetCopyTargets: Target[] = [
	...buildAssetCopyTargets('blog', 'blog/posts'),
	...buildAssetCopyTargets('design', 'design/posts')
];

const staticCopyPlugins = viteStaticCopy({
	targets: assetCopyTargets,
	watch: {
		reloadPageOnChange: true
	}
});

const config: UserConfig & {
	test?: {
		include: string[];
	};
} = {
	plugins: [sveltekit(), tailwindcss(), ...staticCopyPlugins],

	test: {
		include: ['src/**/*.{test,spec}.{js,ts}']
	}
};

export default defineConfig(config);
