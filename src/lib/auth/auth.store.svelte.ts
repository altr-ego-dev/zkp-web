import type { UserDto } from '$lib/dto/user.dto';

class AuthStore {
	user = $state<UserDto | null>(null);
	/** False until the stored session has been checked, so the UI doesn't flash the logged-out state. */
	ready = $state(false);

	get isAuthenticated() {
		return this.user !== null;
	}

	setUser(user: UserDto | null) {
		this.user = user;
	}
}

export const authStore = new AuthStore();
