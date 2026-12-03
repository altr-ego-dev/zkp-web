export enum VerificationFailReason {
	INVALID_PROOF = 'invalid_proof',
	INVALID_OUTPUT = 'invalid_output',
	/** The date the proof was made against is not today (±1 day). */
	INVALID_DATE = 'invalid_date'
}
