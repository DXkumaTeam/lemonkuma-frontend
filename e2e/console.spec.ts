import { expect, test } from '@playwright/test';
import { login, USERS } from './helpers';

test('an owner can create, rotate and delete an app', async ({ page }) => {
	await login(page, USERS.owner);

	await page.goto('/console/apps/new');
	await page.getByLabel('名称').fill('控制台冒烟');
	await page.getByRole('combobox').click();
	await page.getByRole('option', { name: 'Confidential' }).click();
	await page.getByLabel('回调地址（每行一个，最多 10 个）').fill('https://app.example/callback');
	await page.getByText('读取资料').click();
	await page.getByRole('button', { name: '创建' }).click();

	await expect(page.getByText('client_secret（只显示这一次）')).toBeVisible();
	const firstSecret = await page.getByTestId('app-secret').textContent();
	expect(firstSecret).toBeTruthy();
	await expect(page).toHaveURL(/\/console\/apps\/[0-9a-f-]+/);

	await page.getByRole('button', { name: '重建 client_secret' }).click();
	await expect(page.getByText('旧 secret 立即失效。')).toBeVisible();
	const secondSecret = await page.getByTestId('app-secret').textContent();
	expect(secondSecret).not.toBe(firstSecret);

	page.on('dialog', (dialog) => dialog.accept());
	await page.getByRole('button', { name: '删除应用' }).click();
	await expect(page).toHaveURL(/\/console/);
	await expect(page.getByText('已删除')).toBeVisible();
});

test('write scopes wait for an admin approval', async ({ page, browser }) => {
	await login(page, USERS.owner);
	await page.goto('/console/apps/new');
	await page.getByLabel('名称').fill('待审应用');
	await page.getByLabel('回调地址（每行一个，最多 10 个）').fill('https://app.example/callback');
	await page.getByText('写入成绩').click();
	await page.getByRole('button', { name: '创建' }).click();
	await expect(page.getByText('含写权限，已提交审核。')).toBeVisible();

	const adminContext = await browser.newContext();
	const adminPage = await adminContext.newPage();
	await login(adminPage, USERS.admin);
	await adminPage.goto('/console');
	await expect(adminPage.getByText('待审应用')).toBeVisible();
	await adminPage.getByRole('button', { name: '通过' }).click();
	await expect(adminPage.getByText('已通过。')).toBeVisible();

	await page.getByRole('button', { name: '保存' }).click();
	await expect(page.getByText('已保存。')).toBeVisible();
	await adminContext.close();
});

test('a stranger cannot open the console without a login', async ({ page }) => {
	await page.goto('/console');
	await expect(page.getByText('请先在右上角填入用户 id 或显示名。')).toBeVisible();
});
