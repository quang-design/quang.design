#!/usr/bin/env node
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

function parseArgs(argv) {
	const [command, ...rest] = argv;
	const flags = {};
	for (let i = 0; i < rest.length; i++) {
		const token = rest[i];
		if (!token.startsWith('--')) continue;
		const key = token.slice(2);
		const next = rest[i + 1];
		if (next && !next.startsWith('--')) {
			flags[key] = next;
			i++;
		} else {
			flags[key] = 'true';
		}
	}
	return { command, flags };
}

function assert(condition, message) {
	if (!condition) throw new Error(message);
}

async function launchBrowser() {
	try {
		return await chromium.launch({ channel: 'chrome' });
	} catch {
		return await chromium.launch();
	}
}

async function checkRoute(baseUrl, pathname) {
	const res = await fetch(new URL(pathname, baseUrl), { redirect: 'manual' });
	const body = await res.text();
	return {
		status: res.status,
		contentType: res.headers.get('content-type') || '',
		body
	};
}

async function runDoctor(flags) {
	const baseUrl = flags.url || 'http://127.0.0.1:4179';
	const checks = {};

	if (flags.pid) {
		const pid = Number(flags.pid);
		let alive = false;
		if (Number.isInteger(pid) && pid > 0) {
			try {
				process.kill(pid, 0);
				alive = true;
			} catch {
				alive = false;
			}
		}
		checks.pid = { pid, alive };
	}

	const home = await checkRoute(baseUrl, '/');
	checks.home = {
		status: home.status,
		hasBrand: /quang\.design/i.test(home.body)
	};

	const llms = await checkRoute(baseUrl, '/llms.txt');
	checks.llms = {
		status: llms.status,
		isMarkdown: llms.contentType.includes('text/markdown')
	};

	const redesign = await checkRoute(baseUrl, '/redesign');
	const anhNhi = await checkRoute(baseUrl, '/anh-nhi');
	checks.retiredRoutes = {
		redesign: redesign.status,
		anhNhi: anhNhi.status
	};

	const browser = await launchBrowser();
	const browserVersion = browser.version();
	await browser.close();
	checks.browser = { launchable: true, version: browserVersion };

	const ok =
		(!checks.pid || checks.pid.alive) &&
		checks.home.status === 200 &&
		checks.home.hasBrand &&
		checks.llms.status === 200 &&
		checks.llms.isMarkdown &&
		checks.retiredRoutes.redesign === 404 &&
		checks.retiredRoutes.anhNhi === 404 &&
		checks.browser.launchable;

	const report = { ok, url: baseUrl, checkedAt: new Date().toISOString(), checks };
	console.log(JSON.stringify(report, null, 2));
	if (!ok) process.exit(1);
}

const FEATURES = {
	async 'shell-navigation'(page, baseUrl, outDir) {
		const steps = [];
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto(baseUrl, { waitUntil: 'networkidle' });

		const homeNav = page.locator('#site-index');
		await homeNav.waitFor({ state: 'visible' });
		const activeBefore = await homeNav.locator('a[aria-current="page"]').first().innerText();
		steps.push({ action: 'load-home-desktop', activeBefore });

		await homeNav.getByRole('link', { name: /design/i }).click();
		await page.waitForURL(/\/design$/);

		const doppioRow = page.locator('.shell-canvas').getByRole('link', { name: /doppio/i });
		await doppioRow.hover();
		const readingText = await page.locator('.shell-reading').innerText();
		assert(
			/doppio/i.test(readingText),
			`Expected reading pane preview for Doppio, got: ${readingText}`
		);
		await page.screenshot({ path: path.join(outDir, '01-desktop-hover-preview.png') });
		steps.push({ action: 'hover-design-row-preview', previewSnippet: readingText.slice(0, 120) });

		await doppioRow.click();
		await page.waitForURL(/\/design\/doppio$/);
		const heading = await page.getByRole('heading', { level: 1 }).innerText();
		assert(/doppio/i.test(heading), `Expected Doppio heading, got: ${heading}`);

		const sudaTreeLink = homeNav.getByRole('link', { name: /suda/i });
		await sudaTreeLink.hover();
		const sudaPreview = await page.locator('.shell-reading').innerText();
		assert(
			/suda/i.test(sudaPreview),
			`Expected reading pane preview for Suda from expanded index rail, got: ${sudaPreview}`
		);
		await page.screenshot({ path: path.join(outDir, '02-desktop-doppio.png') });
		steps.push({
			action: 'navigate-doppio-and-hover-expanded-rail',
			url: page.url(),
			heading,
			sudaPreview: sudaPreview.slice(0, 120)
		});

		await page.setViewportSize({ width: 390, height: 844 });
		const openBtn = page.getByRole('button', { name: 'Open menu' });
		await openBtn.click();
		const menuOpen = await page.locator('.shell').getAttribute('data-menu-open');
		assert(menuOpen !== null, 'Expected .shell[data-menu-open] after opening mobile menu');
		await page.screenshot({ path: path.join(outDir, '03-mobile-drawer-open.png') });
		await page.keyboard.press('Escape');
		const menuAfterEsc = await page.locator('.shell').getAttribute('data-menu-open');
		assert(menuAfterEsc === null, 'Expected Escape to close mobile drawer');
		steps.push({ action: 'mobile-drawer-open-and-escape', closed: menuAfterEsc === null });

		return steps;
	},

	async 'theme-and-clock'(page, baseUrl, outDir) {
		const steps = [];
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto(baseUrl, { waitUntil: 'networkidle' });

		const clockLocator = page.locator('.status-time .truncate:not([data-slot="label"])');
		const time1 = (await clockLocator.innerText()).trim();
		assert(/^\d{2}:\d{2}:\d{2}$/.test(time1), `Expected 24h HH:MM:SS clock, got: ${time1}`);
		await page.waitForTimeout(1200);
		const time2 = (await clockLocator.innerText()).trim();
		assert(time1 !== time2, `Expected clock to tick: ${time1} -> ${time2}`);
		steps.push({ action: 'verify-clock-tick', time1, time2 });

		const hadDarkBefore = await page.evaluate(() =>
			document.documentElement.classList.contains('dark')
		);
		await page.screenshot({ path: path.join(outDir, '01-theme-before.png') });

		await page.getByRole('button', { name: 'Toggle theme' }).click();
		await page.waitForFunction(
			(prev) => document.documentElement.classList.contains('dark') !== prev,
			hadDarkBefore,
			{ timeout: 3000 }
		);
		const hadDarkAfter = await page.evaluate(() =>
			document.documentElement.classList.contains('dark')
		);
		assert(hadDarkAfter !== hadDarkBefore, 'Expected Toggle theme to flip dark class');
		await page.screenshot({ path: path.join(outDir, '02-theme-after.png') });

		await page.reload({ waitUntil: 'networkidle' });
		const hadDarkReload = await page.evaluate(() =>
			document.documentElement.classList.contains('dark')
		);
		assert(
			hadDarkReload === hadDarkAfter,
			`Expected theme lock to persist across reload (${hadDarkAfter} vs ${hadDarkReload})`
		);
		steps.push({ action: 'toggle-and-persist-theme', hadDarkBefore, hadDarkAfter, hadDarkReload });

		return steps;
	},

	async 'design-case-studies'(page, baseUrl, outDir) {
		const steps = [];
		await page.setViewportSize({ width: 1440, height: 900 });

		await page.goto(new URL('/design', baseUrl).href, { waitUntil: 'networkidle' });
		const rows = await page.locator('.shell-canvas .stack > *').count();
		assert(rows >= 17, `Expected at least 17 design projects, got ${rows}`);
		steps.push({ action: 'check-design-index', count: rows });

		await page.goto(new URL('/design/powder-therapy', baseUrl).href, { waitUntil: 'networkidle' });
		await page.screenshot({ path: path.join(outDir, '01-split-powder-therapy.png') });
		steps.push({ action: 'view-split-layout', slug: 'powder-therapy' });

		await page.goto(new URL('/design/dream-sweets', baseUrl).href, { waitUntil: 'networkidle' });
		const creditLink = page.getByRole('link', { name: 'Luong Doo' });
		const href = await creditLink.getAttribute('href');
		assert(href === 'https://luongdoo.com', `Unexpected credit href: ${href}`);
		await page.screenshot({ path: path.join(outDir, '02-flat-dream-sweets.png') });
		steps.push({ action: 'view-flat-layout-and-credit', slug: 'dream-sweets', href });

		const postMd = await checkRoute(baseUrl, '/design/dream-sweets/post.md');
		assert(postMd.status === 200, `Expected 200 for post.md, got ${postMd.status}`);
		const expectedPrefix = new URL('/design/posts/dream-sweets/', baseUrl).href;
		assert(
			postMd.body.includes(expectedPrefix),
			`Expected absolute image URLs (${expectedPrefix}) in design post.md`
		);
		steps.push({ action: 'verify-design-post-md', status: postMd.status });

		return steps;
	},

	async 'blog-and-agent-markdown'(page, baseUrl, outDir) {
		const steps = [];
		await page.setViewportSize({ width: 1440, height: 900 });

		await page.goto(new URL('/blog', baseUrl).href, { waitUntil: 'networkidle' });
		const visibleRows = await page.locator('.shell-canvas .stack > *').count();
		assert(visibleRows >= 3, `Expected at least 3 visible blog posts, got ${visibleRows}`);
		await page.screenshot({ path: path.join(outDir, '01-blog-index.png') });
		steps.push({ action: 'check-blog-index', visibleRows });

		await page
			.locator('.shell-canvas')
			.getByRole('link', { name: /dev is strange/i })
			.click();
		await page.waitForURL(/\/blog\/posts\/dev-is-strange$/);
		const heading = await page.getByRole('heading', { level: 1 }).innerText();
		assert(/dev is strange/i.test(heading), `Expected Dev Is Strange heading, got: ${heading}`);
		await page.screenshot({ path: path.join(outDir, '02-blog-post.png') });
		steps.push({ action: 'open-visible-blog-post', url: page.url(), heading });

		const postMd = await checkRoute(baseUrl, '/blog/posts/dev-is-strange/post.md');
		assert(postMd.status === 200, `Expected 200 for blog post.md, got ${postMd.status}`);
		const postLlms = await checkRoute(baseUrl, '/blog/posts/dev-is-strange/llms.txt');
		assert(postLlms.status === 200, `Expected 200 for blog llms.txt, got ${postLlms.status}`);
		steps.push({
			action: 'verify-blog-agent-endpoints',
			postMdStatus: postMd.status,
			postLlmsStatus: postLlms.status
		});

		const unlistedRes = await page.goto(
			new URL('/blog/posts/security-headers-sveltekit', baseUrl).href,
			{ waitUntil: 'networkidle' }
		);
		if (unlistedRes && unlistedRes.status() === 200) {
			const shikiBlock = page.locator('pre.shiki').first();
			await shikiBlock.waitFor({ state: 'visible', timeout: 10_000 });
			const coloredTokens = await shikiBlock.locator('span[style]').count();
			assert(coloredTokens > 5, `Expected Shiki highlighted spans, got ${coloredTokens}`);
			await page.screenshot({ path: path.join(outDir, '03-blog-shiki-code.png') });
			steps.push({ action: 'verify-shiki-highlighting', status: 200, coloredTokens });
		} else {
			steps.push({
				action: 'verify-shiki-highlighting',
				status: unlistedRes?.status() ?? null,
				skipped: true,
				reason:
					'Unlisted post is not crawled during static prerender (vite preview); verify Shiki against vite dev.'
			});
		}

		return steps;
	},

	async 'engineer-tools'(page, baseUrl, outDir) {
		const steps = [];
		await page.setViewportSize({ width: 1440, height: 900 });

		await page.goto(new URL('/engineer/minesweeper', baseUrl).href, { waitUntil: 'networkidle' });
		const firstCell = page.getByRole('button', { name: 'Row 1 column 1, hidden' });
		await firstCell.click();
		await page.getByRole('button', { name: /^Row 1 column 1, (empty|\d+ nearby)$/ }).waitFor();

		const hiddenCell = page.getByRole('button', { name: /, hidden$/ }).first();
		await hiddenCell.waitFor({ state: 'visible' });
		const hiddenLabel = await hiddenCell.getAttribute('aria-label');
		assert(hiddenLabel, 'Expected an accessible label on the remaining hidden cell');
		await hiddenCell.focus();
		await page.keyboard.press('f');
		const flaggedLabel = hiddenLabel.replace(/, hidden$/, ', flagged');
		await page.getByRole('button', { name: flaggedLabel }).waitFor();
		await page.screenshot({ path: path.join(outDir, '01-minesweeper-played.png') });
		steps.push({ action: 'play-minesweeper', firstCellRevealed: true, flaggedLabel });

		await page.goto(new URL('/engineer/animation-vocabulary', baseUrl).href, {
			waitUntil: 'networkidle'
		});
		const heading = await page.getByRole('heading', { level: 1 }).innerText();
		await page.screenshot({ path: path.join(outDir, '02-animation-vocabulary.png') });
		steps.push({ action: 'view-animation-vocabulary', heading });

		return steps;
	}
};

async function runDrive(flags) {
	const baseUrl = flags.url || 'http://127.0.0.1:4179';
	const feature = flags.feature;
	const outDir = flags.out || `/opt/cursor/artifacts/verify-quang-design/${feature || 'run'}`;
	assert(
		feature && Object.hasOwn(FEATURES, feature),
		`Unknown --feature "${feature}". Expected one of: ${Object.keys(FEATURES).join(', ')}`
	);

	mkdirSync(outDir, { recursive: true });
	const browser = await launchBrowser();
	const consoleErrors = [];
	const pageErrors = [];
	try {
		const context = await browser.newContext();
		const page = await context.newPage();
		page.on('console', (msg) => {
			if (msg.type() === 'error') consoleErrors.push(msg.text());
		});
		page.on('pageerror', (err) => pageErrors.push(err.message));

		const steps = await FEATURES[feature](page, baseUrl, outDir);
		assert(pageErrors.length === 0, `Uncaught page errors: ${pageErrors.join('; ')}`);

		const proof = {
			ok: true,
			feature,
			url: baseUrl,
			verifiedAt: new Date().toISOString(),
			outDir,
			steps,
			consoleErrors
		};
		writeFileSync(path.join(outDir, 'proof.json'), JSON.stringify(proof, null, 2));
		console.log(JSON.stringify(proof, null, 2));
	} finally {
		await browser.close();
	}
}

const { command, flags } = parseArgs(process.argv.slice(2));
if (command === 'doctor') {
	await runDoctor(flags);
} else if (command === 'drive') {
	await runDrive(flags);
} else {
	console.error(
		'Usage:\n  verify.mjs doctor --url <url> [--pid <pid>]\n  verify.mjs drive --url <url> --feature <name> --out <dir>'
	);
	process.exit(1);
}
