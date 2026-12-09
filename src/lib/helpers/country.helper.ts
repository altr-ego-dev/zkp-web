import countries from 'i18n-iso-countries';
import { getLocale } from '$lib/paraglide/runtime';

// Codes from i18n-iso-countries (the API validates against the same list); names from the
// browser's Intl.DisplayNames in the current locale ("United Kingdom" / "Združeno kraljestvo").
const CODES = Object.keys(countries.getAlpha2Codes());

/** Localized name for an ISO 3166-1 alpha-2 code, e.g. "SI" → "Slovenia" / "Slovenija". */
export function countryName(code: string, locale: string = getLocale()): string {
	return new Intl.DisplayNames([locale], { type: 'region' }).of(code) ?? code;
}

/** All countries as `{ code, name }`, sorted by name in the current locale. */
export function getCountries(): { code: string; name: string }[] {
	const locale = getLocale();
	const displayNames = new Intl.DisplayNames([locale], { type: 'region' });
	return CODES.map((code) => ({ code, name: displayNames.of(code) ?? code })).sort((a, b) =>
		a.name.localeCompare(b.name, locale)
	);
}
