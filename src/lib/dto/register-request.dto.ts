import type { LegacyBirthdateProof } from '$lib/interfaces/legacy-birthdate-proof';
import type { SnarkBirthdateProof } from '$lib/interfaces/snark-birthdate-proof';
import type { StarkBirthdateProof } from '$lib/interfaces/stark-birthdate-proof';

export interface RegisterRequestDto {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface RegisterLegacyRequestDto extends RegisterRequestDto {
  birthdateProof: LegacyBirthdateProof;
}

export interface RegisterSnarkRequestDto extends RegisterRequestDto {
  birthdateProof: SnarkBirthdateProof;
}

export interface RegisterStarkRequestDto extends RegisterRequestDto {
  birthdateProof: StarkBirthdateProof;
}
