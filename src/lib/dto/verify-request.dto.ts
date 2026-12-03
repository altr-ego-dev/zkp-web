import type { LegacyBirthdateProof } from '$lib/interfaces/legacy-birthdate-proof';
import type { SnarkBirthdateProof } from '$lib/interfaces/snark-birthdate-proof';
import type { StarkBirthdateProof } from '$lib/interfaces/stark-birthdate-proof';

/** Client-measured proof generation time. The API logs it; it isn't stored. */
interface ClientTiming {
	generationTimeMs?: number;
}

// The body is the generated proof as-is. Send nothing else: the API rejects unknown fields.
export type VerifyLegacyRequestDto = LegacyBirthdateProof & ClientTiming;
export type VerifySnarkRequestDto = SnarkBirthdateProof & ClientTiming;
export type VerifyStarkRequestDto = StarkBirthdateProof & ClientTiming;
