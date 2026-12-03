export enum VerificationProtocol {
	SNARK = 'snark',
	STARK = 'stark',
	LEGACY = 'legacy'
}

export const PROTOCOL_LABELS: Record<VerificationProtocol, string> = {
	[VerificationProtocol.LEGACY]: 'Legacy',
	[VerificationProtocol.SNARK]: 'zk-SNARK',
	[VerificationProtocol.STARK]: 'zk-STARK'
};
