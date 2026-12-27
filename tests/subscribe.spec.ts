import { expect, test, type Page } from '@playwright/test';

async function holdSubscribe(page: Page, status: number, body: unknown) {
	let release: () => void = () => {};
	const held = new Promise<void>((resolve) => {
		release = resolve;
	});

	await page.route('**/api/subscribe', async (route) => {
		await held;
		await route.fulfill({
			status,
			contentType: 'application/json',
			body: JSON.stringify(body)
		});
	});

	return () => release();
}

test('late subscribe success keeps an email typed after submit', async ({ page }) => {
	const release = await holdSubscribe(page, 200, { success: true });
	await page.goto('/', { waitUntil: 'networkidle' });

	const email = page.locator('#subscribe-email');
	const button = page.getByRole('button', { name: 'Subscribe' });

	await email.fill('first@example.com');
	await button.click();
	await expect(page.getByRole('button', { name: 'Capturing...' })).toBeDisabled();
	await expect(email).toBeEditable();

	await email.fill('second@example.com');
	release();

	await expect(page.getByText('Email captured. Thank you!')).toBeVisible();
	await expect(email).toHaveValue('second@example.com');
	await expect(page.getByRole('button', { name: 'Subscribe' })).toBeEnabled();
});

test('subscribe success clears the submitted email', async ({ page }) => {
	const release = await holdSubscribe(page, 200, { success: true });
	await page.goto('/', { waitUntil: 'networkidle' });

	const email = page.locator('#subscribe-email');
	await email.fill('first@example.com');
	await page.getByRole('button', { name: 'Subscribe' }).click();
	release();

	await expect(page.getByText('Email captured. Thank you!')).toBeVisible();
	await expect(email).toHaveValue('');
});

test('subscribe failure keeps the email and re-enables the button', async ({ page }) => {
	const release = await holdSubscribe(page, 500, { message: 'nope' });
	await page.goto('/', { waitUntil: 'networkidle' });

	const email = page.locator('#subscribe-email');
	await email.fill('first@example.com');
	await page.getByRole('button', { name: 'Subscribe' }).click();
	release();

	await expect(page.getByText('Subscription failed: nope')).toBeVisible();
	await expect(email).toHaveValue('first@example.com');
	await expect(page.getByRole('button', { name: 'Subscribe' })).toBeEnabled();
});
