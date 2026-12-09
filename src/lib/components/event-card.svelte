<script lang="ts">
	import { resolve } from '$app/paths';
	import CalendarIcon from '@lucide/svelte/icons/calendar';
	import MapPinIcon from '@lucide/svelte/icons/map-pin';
	import * as Card from '$lib/components/ui/card';
	import type { FestivalEvent } from '$lib/data/events';
	import { formatEventDate, formatPrice } from '$lib/helpers/i18n.helper';

	let { event }: { event: FestivalEvent } = $props();
</script>

<a
	href={resolve('/events/[slug]', { slug: event.slug })}
	class="group rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
>
	<Card.Root class="h-full gap-0 overflow-hidden pt-0 transition-shadow group-hover:shadow-md">
		{#if event.imageUrl}
			<!-- The browser picks the file: the 800 px one for a ~320 px card, the 1920 px one only
		     on high-density screens or when the card spans the whole width. -->
			<img
				src={event.imageSmUrl ?? event.imageUrl}
				srcset={event.imageSmUrl ? `${event.imageSmUrl} 800w, ${event.imageUrl} 1920w` : undefined}
				sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"
				alt=""
				loading="lazy"
				class="aspect-video w-full object-cover"
			/>
		{:else}
			<div class="aspect-video w-full bg-muted"></div>
		{/if}
		<Card.Header class="pt-4">
			<Card.Title class="text-lg">{event.name}</Card.Title>
		</Card.Header>
		<Card.Content class="grid gap-1 text-sm text-muted-foreground">
			<p class="flex items-center gap-2">
				<CalendarIcon class="size-4" />{formatEventDate(event.date)}
			</p>
			<p class="flex items-center gap-2"><MapPinIcon class="size-4" />{event.location}</p>
		</Card.Content>
		<Card.Footer class="pt-4">
			<p class="font-semibold">{formatPrice(event.priceEur)}</p>
		</Card.Footer>
	</Card.Root>
</a>
