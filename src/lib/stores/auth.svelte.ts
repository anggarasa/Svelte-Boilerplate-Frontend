import { browser } from '$app/env';
import { configureApiClient } from '../api/client';

const TOKEN_KEY = 'auth_token';

/**
 * Minimal token holder wired into the API client.
 * Replace `login()` with a real call to your backend's auth endpoint.
 */
class AuthStore {
	token = $state<string | null>(browser ? localStorage.getItem(TOKEN_KEY) : null);
	isAuthenticated = $derived(!!this.token);

	setToken(token: string | null) {
		this.token = token;
		if (!browser) return;
		if (token) localStorage.setItem(TOKEN_KEY, token);
		else localStorage.removeItem(TOKEN_KEY);
	}

	logout() {
		this.setToken(null);
	}
}

export const auth = new AuthStore();

/** Connect the store to the API client (Authorization header + 401 handling). */
export function setupAuth(onUnauthorized?: () => void) {
	configureApiClient({
		getToken: () => auth.token,
		onUnauthorized: () => {
			auth.logout();
			onUnauthorized?.();
		}
	});
}
