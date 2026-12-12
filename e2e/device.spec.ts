import { expect, test } from '@playwright/test';
import { createApp, login, USERS } from './helpers';

test('a device code is approved and can be exchanged', async ({ page, request }) => {
	const app = await createApp(request, USERS.owner, {
		deploymentKind: 'Confidential',
		name: '设备测试应用'
	});

	const started = await request.post('/oauth/device_authorization', {
		form: { client_id: app.clientId, client_secret: app.secret!, scope: 'profile.read' }
	});
	expect(started.status()).toBe(200);
	const authorization = (await started.json()) as { user_code: string; device_code: string };

	await login(page, USERS.device);
	await page.goto(`/device?user_code=${authorization.user_code}`);
	await expect(page.getByText('设备测试应用')).toBeVisible();
	await page.getByRole('button', { name: '同意' }).click();
	await expect(page.getByText('已同意')).toBeVisible();

	const token = await request.post('/oauth/token', {
		form: {
			grant_type: 'urn:ietf:params:oauth:grant-type:device_code',
			device_code: authorization.device_code,
			client_id: app.clientId,
			client_secret: app.secret!
		}
	});
	expect(token.status()).toBe(200);
	expect(((await token.json()) as { access_token?: string }).access_token).toBeTruthy();
});

test('an unknown code is reported', async ({ page }) => {
	await page.goto('/device?user_code=NOPE-NOPE');
	await expect(page.getByText('验证码无效。')).toBeVisible();
});
