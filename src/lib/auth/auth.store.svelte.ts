import type { UserDto } from '$lib/dto/user.dto';

class AuthStore {
	user = $state<UserDto | null>(null);

	get isAuthenticated() {
		return this.user !== null;
	}

	setUser(user: UserDto | null) {
		this.user = user;
	}
}

export const authStore = new AuthStore();
