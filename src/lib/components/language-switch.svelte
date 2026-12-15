<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { m } from '$lib/paraglide/messages';
	import { getLocale, setLocale, type Locale } from '$lib/paraglide/runtime';

	// Shown as codes (no flags: Windows doesn't render flag emoji, and a flag is a country, not a
	// language). The full name, in the language itself, is the tooltip and the accessible name.
	const LANGUAGES: { locale: Locale; label: string; short: string }[] = [
		{ locale: 'en', label: 'English', short: 'EN' },
		{ locale: 'sl', label: 'Slovenščina', short: 'SL' }
	];

	const current = getLocale();
</script>

<div class="flex items-center gap-1" role="group" aria-label={m.language()}>
	{#each LANGUAGES as language (language.locale)}
		<Button
			size="sm"
			variant={language.locale === current ? 'secondary' : 'ghost'}
			aria-pressed={language.locale === current}
			onclick={() => setLocale(language.locale)}
			aria-label={language.label}
			title={language.label}
			class="px-2 font-semibold"
		>
			{language.short}
		</Button>
	{/each}
</div>
