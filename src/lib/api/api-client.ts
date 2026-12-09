import { PUBLIC_API_URL } from '$env/static/public';
import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { tokenStorage } from '$lib/auth/token-storage';
import { authStore } from '$lib/auth/auth.store.svelte';
import { withRedirect } from '$lib/helpers/redirect.helper';
import { m } from '$lib/paraglide/messages';

/** An error response from the API, with its HTTP status so callers can show their own message. */
export class ApiError extends Error {
	constructor(
		readonly status: number,
		message: string
	) {
		super(message);
		this.name = 'ApiError';
	}
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
	const token = tokenStorage.get();
	const headers = new Headers(init.headers);
	headers.set('Content-Type', 'application/json');
	if (token) headers.set('Authorization', `Bearer ${token}`);

	const res = await fetch(`${PUBLIC_API_URL}${path}`, { ...init, headers });

	// A 401 on a request that carried a token means the session is gone. Without a token
	// (e.g. a failed login) it is an ordinary error and is handled below.
	if (res.status === 401 && token) {
		tokenStorage.clear();
		authStore.setUser(null);
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- resolve() plus a query string
		await goto(withRedirect(resolve('/login'), location.pathname + location.search));
		throw new ApiError(401, m.error_session_expired());
	}

	if (!res.ok) {
		const body = await res.json().catch(() => ({}));
		const message = Array.isArray(body.message) ? body.message.join('\n') : body.message;
		throw new ApiError(res.status, message ?? m.error_request_failed({ status: res.status }));
	}

	if (res.status === 204) return undefined as T;
	return res.json();
}

export const apiClient = {
	get: <T>(path: string) => request<T>(path),
	post: <T>(path: string, body?: unknown) =>
		request<T>(path, { method: 'POST', body: JSON.stringify(body ?? {}) }),
	delete: <T>(path: string) => request<T>(path, { method: 'DELETE' })
};
