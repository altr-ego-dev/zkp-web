import countries from 'i18n-iso-countries';

// Codes from i18n-iso-countries (the API validates against the same list); names from the
// browser's Intl.DisplayNames, which are cleaner ("United Kingdom", "South Korea").
const displayNames = new Intl.DisplayNames(['en'], { type: 'region' });

/** English name for an ISO 3166-1 alpha-2 code, e.g. "HR" → "Croatia". */
export function countryName(code: string): string {
	return displayNames.of(code) ?? code;
}

/** All countries as `{ code, name }`, sorted by English name. */
export const COUNTRIES = Object.keys(countries.getAlpha2Codes())
	.map((code) => ({ code, name: countryName(code) }))
	.sort((a, b) => a.name.localeCompare(b.name, 'en'));
