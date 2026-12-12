import { expect, test } from '@playwright/test';
import { authorizeUrl, CALLBACK, createApp, followRedirect, login, USERS } from './helpers';

test('consent shows the app and approves into the callback', async ({ page, request }) => {
	const app = await createApp(request, USERS.owner, { name: '同意测试应用' });
	await login(page, USERS.user);

	await page.goto(authorizeUrl(app.clientId));
	await expect(page.getByText('同意测试应用')).toBeVisible();
	await expect(page.getByText('读取资料')).toBeVisible();

	const redirect = await followRedirect(page, () =>
		page.getByRole('button', { name: '同意' }).click()
	);
	expect(redirect.origin + redirect.pathname).toBe(CALLBACK);
	expect(redirect.searchParams.get('code')).toBeTruthy();
	expect(redirect.searchParams.get('state')).toBe('st');
});

test('consent can be denied', async ({ page, request }) => {
	const app = await createApp(request, USERS.owner);
	await login(page, USERS.user);

	await page.goto(authorizeUrl(app.clientId));
	const redirect = await followRedirect(page, () =>
		page.getByRole('button', { name: '拒绝' }).click()
	);

	expect(redirect.searchParams.get('error')).toBe('access_denied');
	expect(redirect.searchParams.get('state')).toBe('st');
});

test('an unregistered redirect is reported in place', async ({ request }) => {
	const response = await request.get(
		'/api/authorize?response_type=code&client_id=missing&redirect_uri=https%3A%2F%2Fevil.example'
	);
	expect(response.status()).toBe(400);
	expect(((await response.json()) as { error?: string }).error).toBeTruthy();
});
