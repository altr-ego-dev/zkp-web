<script lang="ts">
	import { resolve } from '$app/paths';
	import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
	import CalendarIcon from '@lucide/svelte/icons/calendar';
	import MapPinIcon from '@lucide/svelte/icons/map-pin';
	import { buttonVariants } from '$lib/components/ui/button';
	import EventCard from '$lib/components/event-card.svelte';
	import PageTitle from '$lib/components/page-title.svelte';
	import { getEvents } from '$lib/data/events';
	import { formatEventDate, formatPrice } from '$lib/helpers/i18n.helper';
	import { m } from '$lib/paraglide/messages';

	// Soonest event as the featured banner, the rest in the grid.
	const [featured, ...rest] = getEvents();
</script>

<PageTitle />

<div class="mx-auto grid w-full max-w-5xl gap-10 p-4 py-8 sm:py-12">
	<!-- Intro -->
	<section class="grid max-w-2xl gap-4">
		<p class="flex items-center gap-2 text-sm text-muted-foreground">
			<span class="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">
				18+
			</span>
			{m.events_adults_only()}
		</p>
		<h1 class="text-4xl leading-[1.05] font-bold sm:text-5xl">{m.home_title()}</h1>
		<p class="text-lg text-muted-foreground">{m.home_subtitle()}</p>
	</section>

	<!-- Featured: the next event -->
	{#if featured}
		<a
			href={resolve('/events/[slug]', { slug: featured.slug })}
			class="group relative isolate flex min-h-[22rem] items-end overflow-hidden rounded-2xl bg-muted ring-1 ring-border focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:min-h-[26rem]"
		>
			{#if featured.imageUrl}
				<img
					src={featured.imageUrl}
					srcset={featured.imageSmUrl
						? `${featured.imageSmUrl} 800w, ${featured.imageUrl} 1920w`
						: undefined}
					sizes="(min-width: 1024px) 1024px, 100vw"
					alt=""
					class="absolute inset-0 -z-10 size-full object-cover transition duration-700 group-hover:scale-105"
				/>
			{/if}
			<!-- Dark gradient so the white text is readable on any photo, in both themes. -->
			<div
				class="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/40 to-transparent"
			></div>

			<div class="grid w-full gap-3 p-6 text-white sm:p-8">
				<span class="text-xs font-semibold tracking-widest text-primary uppercase">
					{m.home_next_event()}
				</span>
				<h2 class="text-3xl font-bold sm:text-4xl">{featured.name}</h2>
				<div class="flex flex-wrap gap-x-5 gap-y-1 text-sm text-white/85">
					<span class="flex items-center gap-2">
						<CalendarIcon class="size-4" />{formatEventDate(featured.date)}
					</span>
					<span class="flex items-center gap-2"
						><MapPinIcon class="size-4" />{featured.location}</span
					>
				</div>
				<div class="mt-2 flex flex-wrap items-center gap-4">
					<span class="font-display text-2xl font-bold">{formatPrice(featured.priceEur)}</span>
					<!-- Looks like a button; the whole banner is the link (no button inside a link). -->
					<span class={buttonVariants()}>
						{m.home_view_event()}
						<ArrowRightIcon />
					</span>
				</div>
			</div>
		</a>
	{/if}

	<!-- All other events -->
	<section class="grid gap-5">
		<h2 class="text-2xl font-bold">{m.home_more_events()}</h2>
		<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
			{#each rest as event (event.slug)}
				<EventCard {event} />
			{/each}
		</div>
	</section>
</div>
