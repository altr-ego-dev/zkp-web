import type { VerificationResponseDto } from '$lib/dto/verification-response.dto';

export interface RegisterResponseDto extends VerificationResponseDto {
  registered: boolean;
}
