<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { toast } from 'svelte-sonner';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import CalendarIcon from '@lucide/svelte/icons/calendar';
	import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
	import ClockIcon from '@lucide/svelte/icons/clock';
	import MapPinIcon from '@lucide/svelte/icons/map-pin';
	import ShieldCheckIcon from '@lucide/svelte/icons/shield-check';
	import TicketIcon from '@lucide/svelte/icons/ticket';
	import { Button } from '$lib/components/ui/button';
	import EventCard from '$lib/components/event-card.svelte';
	import PageTitle from '$lib/components/page-title.svelte';
	import { authStore } from '$lib/auth/auth.store.svelte';
	import { getEvents } from '$lib/data/events';
	import {
		formatEventDateLong,
		formatEventDateShort,
		formatEventTime,
		formatPrice
	} from '$lib/helpers/i18n.helper';
	import { withRedirect } from '$lib/helpers/redirect.helper';
	import { m } from '$lib/paraglide/messages';
	import { getLocale } from '$lib/paraglide/runtime';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const event = $derived(data.event);

	// A few other events at the bottom, like a real ticket shop.
	const otherEvents = $derived(
		getEvents()
			.filter((e) => e.slug !== event.slug)
			.slice(0, 3)
	);

	const info = $derived([
		{ icon: CalendarIcon, label: m.event_info_date(), value: formatEventDateLong(event.date) },
		{ icon: ClockIcon, label: m.event_info_time(), value: formatEventTime(event.date) },
		{ icon: MapPinIcon, label: m.event_info_location(), value: event.location },
		{ icon: ShieldCheckIcon, label: m.event_info_age(), value: '18+' }
	]);

	// Login, register and the dashboard send the user back to this event afterwards.
	const registerHref = $derived(withRedirect(resolve('/register'), page.url.pathname));
	const loginHref = $derived(withRedirect(resolve('/login'), page.url.pathname));
	const dashboardHref = $derived(withRedirect(resolve('/dashboard'), page.url.pathname));

	// There is no ticket purchase: the study ends once the age is verified.
	function buyTicket() {
		toast.error(m.event_purchase_unavailable());
	}
</script>

<PageTitle title={event.name} />

<div class="mx-auto grid w-full max-w-5xl gap-10 p-4 py-6 sm:py-8">
	<!-- Hero -->
	<section
		class="relative isolate flex min-h-[20rem] flex-col justify-between overflow-hidden rounded-2xl bg-muted ring-1 ring-border sm:min-h-[26rem]"
	>
		{#if event.imageUrl}
			<img
				src={event.imageUrl}
				srcset={event.imageSmUrl ? `${event.imageSmUrl} 800w, ${event.imageUrl} 1920w` : undefined}
				sizes="(min-width: 1024px) 1024px, 100vw"
				alt=""
				class="absolute inset-0 -z-10 size-full object-cover"
			/>
		{/if}
		<!-- Dark gradient so the white text is readable on any photo, in both themes. -->
		<div
			class="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/35 to-black/20"
		></div>

		<div class="p-4 sm:p-6">
			<a
				href={resolve('/')}
				class="inline-flex items-center gap-2 rounded-full bg-black/40 px-3 py-1.5 text-sm text-white backdrop-blur hover:bg-black/60"
			>
				<ArrowLeftIcon class="size-4" />
				{m.event_back()}
			</a>
		</div>

		<div class="grid gap-3 p-6 text-white sm:p-8">
			<span
				class="w-fit rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground"
			>
				18+
			</span>
			<h1 class="text-4xl font-bold sm:text-5xl">{event.name}</h1>
			<div class="flex flex-wrap gap-x-5 gap-y-1 text-white/85">
				<span class="flex items-center gap-2">
					<CalendarIcon class="size-4" />{formatEventDateShort(event.date)} · {formatEventTime(
						event.date
					)}
				</span>
				<span class="flex items-center gap-2"><MapPinIcon class="size-4" />{event.location}</span>
			</div>
		</div>
	</section>

	<div class="grid gap-8 md:grid-cols-[1fr_20rem] md:items-start">
		<!-- About -->
		<section class="grid gap-6">
			<div class="grid gap-3">
				<h2 class="text-2xl font-bold">{m.event_about()}</h2>
				<p class="text-lg leading-relaxed text-muted-foreground">
					{event.description[getLocale()]}
				</p>
			</div>

			<dl class="grid gap-3 sm:grid-cols-2">
				{#each info as item (item.label)}
					<div class="flex items-start gap-3 rounded-xl bg-card p-4 ring-1 ring-border">
						<span
							class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary"
						>
							<item.icon class="size-4" />
						</span>
						<div class="grid gap-0.5">
							<dt class="text-xs font-medium text-muted-foreground uppercase">{item.label}</dt>
							<dd class="font-medium">{item.value}</dd>
						</div>
					</div>
				{/each}
			</dl>
		</section>

		<!-- Ticket card: stays in view on desktop -->
		<aside class="rounded-2xl bg-card p-5 ring-1 ring-border md:sticky md:top-20">
			<div class="grid gap-4">
				<div class="flex items-center gap-2 text-sm font-medium text-muted-foreground">
					<TicketIcon class="size-4" />
					{m.event_ticket()}
				</div>
				<div class="grid gap-1">
					<p class="font-display text-4xl font-bold">{formatPrice(event.priceEur)}</p>
					<p class="text-sm text-muted-foreground">{m.event_general_admission()}</p>
				</div>
				<hr class="border-border" />

				<!-- Nothing until the stored session is checked, so the wrong button doesn't flash. -->
				{#if authStore.ready}
					{#if !authStore.user}
						<div class="grid gap-2">
							<Button size="lg" class="w-full" href={registerHref}>
								{m.event_register_to_buy()}
							</Button>
							<p class="text-center text-sm text-muted-foreground">
								{m.register_have_account()}
								<Button variant="link" href={loginHref} class="h-auto p-0 text-foreground underline"
									>{m.register_login_link()}</Button
								>
							</p>
						</div>
					{:else if !authStore.user.ageVerified}
						<div class="grid gap-3">
							<p class="text-sm text-muted-foreground">{m.event_verify_age_hint()}</p>
							<Button size="lg" class="w-full" href={dashboardHref}>
								{m.event_verify_age()}
							</Button>
						</div>
					{:else}
						<div class="grid gap-3">
							<p class="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
								<CircleCheckIcon class="size-4" />{m.event_age_verified()}
							</p>
							<Button size="lg" class="w-full" onclick={buyTicket}>{m.event_buy()}</Button>
						</div>
					{/if}
				{/if}

				<p class="text-xs text-muted-foreground">{m.events_adults_only()}</p>
			</div>
		</aside>
	</div>

	<!-- Other events -->
	{#if otherEvents.length}
		<section class="grid gap-5">
			<h2 class="text-2xl font-bold">{m.event_other()}</h2>
			<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
				{#each otherEvents as other (other.slug)}
					<EventCard event={other} />
				{/each}
			</div>
		</section>
	{/if}
</div>
