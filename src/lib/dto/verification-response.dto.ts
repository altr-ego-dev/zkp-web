import type { VerificationFailReason } from '$lib/enums/verification-fail-reason.enum';
import type { VerificationProtocol } from '$lib/enums/verification-protocol.enum';

export interface VerificationResponseDto {
  valid: boolean;
  reason?: VerificationFailReason;
  protocol: VerificationProtocol;
  verificationTimeMs?: number;
  proofSizeBytes?: number;
}
