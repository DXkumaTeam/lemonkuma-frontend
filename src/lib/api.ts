/** Typed client for the Lemonkuma JSON API (docs/frontend-contract.md in lemonkuma-prober). */

export type DeploymentKind = 'Public' | 'Confidential';
export type ReviewState = 'Pending' | 'Approved' | 'Rejected';

export interface AppRecord {
	id: string;
	clientId: string;
	name: string;
	description: string | null;
	homepage: string | null;
	deploymentKind: DeploymentKind;
	reviewState: ReviewState;
	scopes: string[];
	redirectUris: string[];
	secret: string | null;
	notice: string | null;
}

export interface AppList {
	owned: AppRecord[];
	pending: AppRecord[];
	admin: boolean;
	notice: string | null;
}

export interface AppInput {
	name: string;
	description: string;
	homepage: string;
	deploymentKind: DeploymentKind;
	redirectUris: string[];
	scopes: string[];
}

export interface ConsentDescription {
	app: { name: string; description: string | null };
	user: { displayName: string | null };
	redirectUri: string;
	state: string | null;
	scope: string[];
}

export interface ConsentDecision {
	responseType: string;
	clientId: string;
	redirectUri: string;
	state: string | null;
	codeChallenge: string | null;
	nonce: string | null;
	scope: string;
	decision: 'approve' | 'deny';
	granted: string[];
	externalId?: string;
	bindingLabel?: string;
}

export interface DeviceDescription {
	userCode: string;
	scope: string[];
	appName: string | null;
}

export class ApiError extends Error {
	constructor(
		readonly status: number,
		message: string,
		readonly description?: string
	) {
		super(message);
	}
}

const USER_KEY = 'lemonkuma.user';

/** Placeholder login: the id/name is kept locally and sent as the header the backend reads. */
export function currentUser(): string | null {
	try {
		return localStorage.getItem(USER_KEY);
	} catch {
		return null;
	}
}

export function setCurrentUser(value: string): void {
	try {
		if (value) {
			localStorage.setItem(USER_KEY, value);
		} else {
			localStorage.removeItem(USER_KEY);
		}
	} catch {
		// Private mode without storage still works until reload.
	}
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
	const headers = new Headers(init.headers);
	const user = currentUser();
	if (user) {
		headers.set('X-Kuma-User', user);
	}
	if (init.body) {
		headers.set('Content-Type', 'application/json');
	}
	headers.set('Accept', 'application/json');

	const response = await fetch(path, { ...init, headers, credentials: 'same-origin' });
	if (response.status === 204) {
		return undefined as T;
	}
	const body = (await response.json().catch(() => ({}))) as {
		error?: string;
		description?: string;
	};
	if (!response.ok) {
		throw new ApiError(response.status, body.error ?? `HTTP ${response.status}`, body.description);
	}
	return body as T;
}

export const api = {
	describeAuthorize: (query: URLSearchParams) =>
		request<ConsentDescription>(`/api/authorize?${query}`),
	decideAuthorize: (body: ConsentDecision) =>
		request<{ redirect: string }>('/api/authorize', {
			method: 'POST',
			body: JSON.stringify(body)
		}),

	describeDevice: (userCode: string) =>
		request<DeviceDescription>(`/api/device?user_code=${encodeURIComponent(userCode)}`),
	decideDevice: (userCode: string, decision: 'approve' | 'deny', granted: string[]) =>
		request<{ message: string; state: string }>('/api/device', {
			method: 'POST',
			body: JSON.stringify({ userCode, decision, granted })
		}),

	listApps: (notice?: string) =>
		request<AppList>(`/api/apps${notice ? `?notice=${encodeURIComponent(notice)}` : ''}`),
	newApp: () => request<{ scopes: string[]; deploymentKinds: DeploymentKind[] }>('/api/apps/new'),
	getApp: (id: string) => request<AppRecord>(`/api/apps/${id}`),
	createApp: (input: AppInput) =>
		request<AppRecord>('/api/apps', { method: 'POST', body: JSON.stringify(input) }),
	updateApp: (id: string, input: AppInput) =>
		request<AppRecord>(`/api/apps/${id}`, { method: 'POST', body: JSON.stringify(input) }),
	rotateSecret: (id: string) => request<AppRecord>(`/api/apps/${id}/secret`, { method: 'POST' }),
	deleteApp: (id: string) =>
		request<{ notice: string }>(`/api/apps/${id}/delete`, { method: 'POST' }),
	review: (id: string, decision: 'approve' | 'reject') =>
		request<{ notice: string }>(`/api/apps/${id}/review`, {
			method: 'POST',
			body: JSON.stringify({ decision })
		})
};
