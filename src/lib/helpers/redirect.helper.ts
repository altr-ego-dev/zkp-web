import { goto } from '$app/navigation';

// `?redirect=` sends the user back to where they were after logging in, registering or proving
// their age. The value comes from the URL, so anyone can craft a link with it: only paths inside
// this app are followed, never another site (an "open redirect").

const REDIRECT_PARAM = 'redirect';

// Never send the user back to a login/register form they have just completed.
const AUTH_PATHS = ['/login', '/register'];

// Any fixed origin works: it only serves to detect values that leave the current site.
const BASE = 'http://app.invalid';

/**
 * The redirect path if it's safe, otherwise `fallback`. Safe means a path inside this app:
 * it starts with a single "/" (not "//" or "/\", which browsers read as another site), it
 * stays on the same origin once parsed, and it isn't a login or register page.
 */
export function safeRedirectPath(value: string | null | undefined, fallback = '/'): string {
	if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
		return fallback;
	}
	let url: URL;
	try {
		url = new URL(value, BASE);
	} catch {
		return fallback;
	}
	// Also catches tricks the URL parser normalises, e.g. "/\t/evil.com" → "//evil.com".
	if (url.origin !== BASE) return fallback;
	if (AUTH_PATHS.some((p) => url.pathname === p || url.pathname.startsWith(`${p}/`))) {
		return fallback;
	}
	return url.pathname + url.search + url.hash;
}

/** The redirect target in `url`'s query, checked with `safeRedirectPath`. */
export function getRedirect(url: URL, fallback = '/'): string {
	return safeRedirectPath(url.searchParams.get(REDIRECT_PARAM), fallback);
}

/** `href` with `?redirect=<target>` added, e.g. withRedirect('/login', '/events/x'). */
export function withRedirect(href: string, target: string): string {
	return `${href}?${new URLSearchParams({ [REDIRECT_PARAM]: target })}`;
}

/** Navigate to the redirect target in `url`'s query, or to `fallback`. */
export function gotoRedirect(url: URL, fallback = '/') {
	// The target is checked by safeRedirectPath. It can't go through resolve(), which only accepts
	// route ids known at build time; the app has no base path, so the plain path is correct.
	// eslint-disable-next-line svelte/no-navigation-without-resolve
	return goto(getRedirect(url, fallback));
}
