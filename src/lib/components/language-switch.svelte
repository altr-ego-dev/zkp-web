<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { m } from '$lib/paraglide/messages';
	import { getLocale, setLocale, type Locale } from '$lib/paraglide/runtime';

	// Each language is named in itself, so it's recognisable whatever the current one is.
	const LANGUAGES: { locale: Locale; label: string }[] = [
		{ locale: 'en', label: 'English' },
		{ locale: 'sl', label: 'Slovenščina' }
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
		>
			{language.label}
		</Button>
	{/each}
</div>
