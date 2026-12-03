import type { UserDto } from '$lib/dto/user.dto';

export interface RegisterRequestDto {
	email: string;
	password: string;
	firstName: string;
	lastName: string;
	/** ISO 3166-1 alpha-2 code, e.g. "HR". */
	country: string;
}

export interface LoginRequestDto {
	email: string;
	password: string;
}

export interface AuthResponseDto {
	token: string;
	user: UserDto;
}
