<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { toast } from 'svelte-sonner';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import CalendarIcon from '@lucide/svelte/icons/calendar';
	import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
	import MapPinIcon from '@lucide/svelte/icons/map-pin';
	import { Button } from '$lib/components/ui/button';
	import PageTitle from '$lib/components/page-title.svelte';
	import * as Card from '$lib/components/ui/card';
	import { authStore } from '$lib/auth/auth.store.svelte';
	import { formatEventDate, formatPrice } from '$lib/helpers/i18n.helper';
	import { withRedirect } from '$lib/helpers/redirect.helper';
	import { m } from '$lib/paraglide/messages';
	import { getLocale } from '$lib/paraglide/runtime';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const event = $derived(data.event);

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

<div class="mx-auto grid w-full max-w-5xl gap-6 p-4 py-8">
	<a
		href={resolve('/')}
		class="flex w-fit items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
	>
		<ArrowLeftIcon class="size-4" />
		{m.event_back()}
	</a>

	{#if event.imageUrl}
		<img
			src={event.imageUrl}
			alt=""
			class="aspect-video w-full rounded-xl object-cover sm:aspect-[21/9]"
		/>
	{/if}

	<div class="grid gap-6 md:grid-cols-[1fr_20rem] md:items-start">
		<div class="grid gap-3">
			<h1 class="text-3xl font-semibold tracking-tight">{event.name}</h1>
			<p class="leading-relaxed text-muted-foreground">{event.description[getLocale()]}</p>
		</div>

		<Card.Root>
			<Card.Content class="grid gap-4">
				<div class="grid gap-2 text-sm">
					<p class="flex items-center gap-2">
						<CalendarIcon class="size-4 text-muted-foreground" />{formatEventDate(event.date)}
					</p>
					<p class="flex items-center gap-2">
						<MapPinIcon class="size-4 text-muted-foreground" />{event.location}
					</p>
				</div>
				<p class="text-2xl font-semibold">{formatPrice(event.priceEur)}</p>
				<p class="text-xs text-muted-foreground">{m.events_adults_only()}</p>

				<!-- Nothing until the stored session is checked, so the wrong button doesn't flash. -->
				{#if authStore.ready}
					{#if !authStore.user}
						<div class="grid gap-2">
							<Button class="w-full" href={registerHref}>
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
						<div class="grid gap-2">
							<p class="text-sm text-muted-foreground">{m.event_verify_age_hint()}</p>
							<Button class="w-full" href={dashboardHref}>
								{m.event_verify_age()}
							</Button>
						</div>
					{:else}
						<div class="grid gap-2">
							<p class="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
								<CircleCheckIcon class="size-4" />{m.event_age_verified()}
							</p>
							<Button class="w-full" onclick={buyTicket}>{m.event_buy()}</Button>
						</div>
					{/if}
				{/if}
			</Card.Content>
		</Card.Root>
	</div>
</div>
