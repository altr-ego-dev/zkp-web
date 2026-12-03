const KEY = 'zkp:token';

// The `typeof localStorage` guard is for SSR: there is no localStorage on the server.
export const tokenStorage = {
	get: (): string | null =>
		typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY),
	set: (token: string) => localStorage.setItem(KEY, token),
	clear: () => localStorage.removeItem(KEY)
};
