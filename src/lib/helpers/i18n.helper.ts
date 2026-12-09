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

// Events take place in Slovenia: format their times there, so the server and the browser render the
// same text whatever their own time zones are (a mismatch would break hydration).
const EVENT_TIME_ZONE = 'Europe/Ljubljana';

/** Event start, e.g. "Fri, July 16, 2027 at 06:00 PM" (en) or "pet., 16. julij 2027 ob 18:00" (sl). */
export function formatEventDate(iso: string): string {
	return new Date(iso).toLocaleString(getLocale(), {
		weekday: 'short',
		day: 'numeric',
		month: 'long',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
		timeZone: EVENT_TIME_ZONE
	});
}

/** Price in euros, e.g. "€49.00" (en) or "49,00 €" (sl). */
export function formatPrice(eur: number): string {
	return eur.toLocaleString(getLocale(), { style: 'currency', currency: 'EUR' });
}
