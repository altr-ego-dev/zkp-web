import type { VerificationProtocol } from '$lib/enums/verification-protocol.enum';

/** The user as the API returns it (camelCase, no password hash). */
export interface UserDto {
	id: string;
	email: string;
	firstName: string;
	lastName: string;
	/** ISO 3166-1 alpha-2 code, e.g. "HR". */
	country: string;
	ageVerified: boolean;
	protocol: VerificationProtocol | null;
	proof: unknown;
	verifiedAt: string | null;
	createdAt: string;
}
