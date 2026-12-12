import { expect, type APIRequestContext, type Page } from '@playwright/test';

export const USERS = {
	owner: '11111111-1111-4111-8111-111111111111',
	admin: '22222222-2222-4222-8222-222222222222',
	user: '33333333-3333-4333-8333-333333333333',
	device: '44444444-4444-4444-8444-444444444444',
	stranger: '55555555-5555-4555-8555-555555555555'
};

export const CALLBACK = 'https://app.example/callback';

/** Sets the placeholder login before any page script runs. */
export async function login(page: Page, userId: string): Promise<void> {
	await page.addInitScript((id) => localStorage.setItem('lemonkuma.user', id), userId);
}

export interface CreatedApp {
	id: string;
	clientId: string;
	secret: string | null;
}

export async function createApp(
	request: APIRequestContext,
	userId: string,
	overrides: Record<string, unknown> = {}
): Promise<CreatedApp> {
	const response = await request.post('/api/apps', {
		headers: { 'X-Kuma-User': userId },
		data: {
			name: `e2e-${Date.now()}`,
			description: 'e2e 应用',
			homepage: '',
			deploymentKind: 'Public',
			redirectUris: [CALLBACK],
			scopes: ['profile.read'],
			...overrides
		}
	});
	expect(response.status()).toBe(201);
	return (await response.json()) as CreatedApp;
}

export function authorizeUrl(clientId: string, scope = 'profile.read'): string {
	const query = new URLSearchParams({
		response_type: 'code',
		client_id: clientId,
		redirect_uri: CALLBACK,
		state: 'st',
		code_challenge: 'challenge',
		code_challenge_method: 'S256',
		scope
	});
	return `/authorize?${query}`;
}

/** Resolves with the callback URL the browser navigates to (the host need not resolve). */
export async function followRedirect(page: Page, click: () => Promise<void>): Promise<URL> {
	const request = page.waitForEvent(
		'request',
		(candidate) => candidate.isNavigationRequest() && candidate.url().startsWith(CALLBACK)
	);
	await click();
	return new URL((await request).url());
}
