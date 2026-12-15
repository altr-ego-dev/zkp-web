<script lang="ts">
	import EventCard from '$lib/components/event-card.svelte';
	import PageTitle from '$lib/components/page-title.svelte';
	import { getEvents } from '$lib/data/events';
	import { m } from '$lib/paraglide/messages';

	const events = getEvents();
</script>

<PageTitle />

<div class="mx-auto grid w-full max-w-5xl gap-6 p-4 py-8">
	<div class="grid gap-1">
		<h1 class="text-2xl font-semibold">{m.events_title()}</h1>
		<p class="text-sm text-muted-foreground">{m.events_adults_only()}</p>
	</div>

	<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
		{#each events as event (event.slug)}
			<EventCard {event} />
		{/each}
	</div>
</div>
