import { getLocale } from '$lib/paraglide/runtime';
import { m } from '$lib/paraglide/messages';
import { VerificationProtocol } from '$lib/enums/verification-protocol.enum';

// Formatting that follows the current Paraglide locale. Call these at render time, never at
// module load: on the server one module instance serves requests in different locales.

export function formatDate(date: Date): string {
	return date.toLocaleDateString(getLocale());
}

export function formatDateTime(date: Date): string {
	return date.toLocaleString(getLocale());
}

/** Milliseconds with three decimals, e.g. "12.345" (en) or "12,345" (sl). */
export function formatMs(ms: number): string {
	return ms.toLocaleString(getLocale(), { minimumFractionDigits: 3, maximumFractionDigits: 3 });
}

export function protocolLabel(protocol: VerificationProtocol): string {
	switch (protocol) {
		case VerificationProtocol.LEGACY:
			return m.protocol_legacy();
		case VerificationProtocol.SNARK:
			return m.protocol_snark();
		case VerificationProtocol.STARK:
			return m.protocol_stark();
	}
}
