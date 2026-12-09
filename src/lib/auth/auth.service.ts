import { apiClient } from '$lib/api/api-client';
import { tokenStorage } from '$lib/auth/token-storage';
import { authStore } from '$lib/auth/auth.store.svelte';
import type { AuthResponseDto, LoginRequestDto, RegisterRequestDto } from '$lib/dto/auth.dto';
import type { UserDto } from '$lib/dto/user.dto';

export const authService = {
	async register(dto: RegisterRequestDto) {
		const { token, user } = await apiClient.post<AuthResponseDto>('/auth/register', dto);
		tokenStorage.set(token);
		authStore.setUser(user);
	},

	async login(dto: LoginRequestDto) {
		const { token, user } = await apiClient.post<AuthResponseDto>('/auth/login', dto);
		tokenStorage.set(token);
		authStore.setUser(user);
	},

	async logout() {
		try {
			await apiClient.post('/auth/logout');
		} catch {
			// Stateless JWT: logging out is best-effort on the server.
		}
		tokenStorage.clear();
		authStore.setUser(null);
	},

	async loadCurrentUser() {
		try {
			if (!tokenStorage.get()) {
				authStore.setUser(null);
				return;
			}
			authStore.setUser(await apiClient.get<UserDto>('/users/me'));
		} catch {
			tokenStorage.clear();
			authStore.setUser(null);
		} finally {
			authStore.ready = true;
		}
	}
};
