<script lang="ts">
	import { resolve } from '$app/paths';
	import ClockIcon from '@lucide/svelte/icons/clock';
	import MapPinIcon from '@lucide/svelte/icons/map-pin';
	import type { FestivalEvent } from '$lib/data/events';
	import {
		formatEventDateShort,
		formatEventDay,
		formatEventTime,
		formatPrice
	} from '$lib/helpers/i18n.helper';

	let { event }: { event: FestivalEvent } = $props();
	const day = $derived(formatEventDay(event.date));
</script>

<a
	href={resolve('/events/[slug]', { slug: event.slug })}
	class="group flex flex-col overflow-hidden rounded-xl bg-card text-card-foreground ring-1 ring-border transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
>
	<div class="relative aspect-[4/3] overflow-hidden bg-muted">
		{#if event.imageUrl}
			<!-- The browser picks the file: the 800 px one for a ~320 px card, the 1920 px one only
			     on high-density screens or when the card spans the whole width. -->
			<img
				src={event.imageSmUrl ?? event.imageUrl}
				srcset={event.imageSmUrl ? `${event.imageSmUrl} 800w, ${event.imageUrl} 1920w` : undefined}
				sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"
				alt=""
				loading="lazy"
				class="size-full object-cover transition duration-500 group-hover:scale-105"
			/>
		{/if}
		<!-- Date badge -->
		<div
			class="absolute top-3 left-3 flex w-12 flex-col items-center rounded-lg bg-background/90 py-1 leading-none shadow-sm backdrop-blur"
		>
			<span class="font-display text-xl font-bold">{day.day}</span>
			<span class="text-[0.65rem] font-semibold text-muted-foreground uppercase">{day.month}</span>
		</div>
		<span
			class="absolute right-3 bottom-3 rounded-full bg-primary px-2.5 py-1 text-sm font-semibold text-primary-foreground shadow-sm"
		>
			{formatPrice(event.priceEur)}
		</span>
	</div>

	<div class="grid gap-2 p-4">
		<h3
			class="text-lg leading-tight font-semibold group-hover:underline group-hover:underline-offset-4"
		>
			{event.name}
		</h3>
		<div class="grid gap-1 text-sm text-muted-foreground">
			<p class="flex items-center gap-2">
				<ClockIcon class="size-4 shrink-0" />{formatEventDateShort(event.date)} · {formatEventTime(
					event.date
				)}
			</p>
			<p class="flex items-center gap-2">
				<MapPinIcon class="size-4 shrink-0" />{event.location}
			</p>
		</div>
	</div>
</a>
