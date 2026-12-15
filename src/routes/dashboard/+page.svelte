<script lang="ts">
	import { page } from '$app/state';
	import { toast } from 'svelte-sonner';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
	import EyeIcon from '@lucide/svelte/icons/eye';
	import ShieldAlertIcon from '@lucide/svelte/icons/shield-alert';
	import TicketIcon from '@lucide/svelte/icons/ticket';
	import { resolve } from '$app/paths';
	import { getLocalTimeZone, today, type CalendarDate } from '@internationalized/date';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import * as Dialog from '$lib/components/ui/dialog';
	import { Label } from '$lib/components/ui/label';
	import DateOfBirthPicker from '$lib/components/date-of-birth-picker.svelte';
	import ProveAgeModal from '$lib/components/prove-age-modal.svelte';
	import { apiClient } from '$lib/api/api-client';
	import { authService } from '$lib/auth/auth.service';
	import { authStore } from '$lib/auth/auth.store.svelte';
	import { countryName } from '$lib/helpers/country.helper';
	import { formatDate, formatDateTime, protocolLabel } from '$lib/helpers/i18n.helper';
	import { safeRedirectPath } from '$lib/helpers/redirect.helper';
	import { VerificationProtocol } from '$lib/enums/verification-protocol.enum';
	import { m } from '$lib/paraglide/messages';

	// The layout only renders this page once the user is loaded.
	const user = $derived(authStore.user!);
	const initials = $derived(`${user.firstName[0] ?? ''}${user.lastName[0] ?? ''}`.toUpperCase());
	const memberSince = $derived(formatDate(new Date(user.createdAt)));

	let birthdate = $state<CalendarDate | undefined>();
	const isAdult = $derived(
		!!birthdate && birthdate.compare(today(getLocalTimeZone()).subtract({ years: 18 })) <= 0
	);

	// Set when the user came from an event page ("Prove you're of legal age"); checked, so it can
	// only lead to a page of this app.
	const backToEvent = $derived(safeRedirectPath(page.url.searchParams.get('redirect'), '') || null);

	let modalOpen = $state(false);
	// What the server stores about the user's age: hidden by default, shown in a dialog on request.
	let storedOpen = $state(false);
	let deleting = $state(false);

	async function deleteProof() {
		deleting = true;
		try {
			await apiClient.delete('/users/me/proof');
			await authService.loadCurrentUser();
			toast.success(m.dashboard_verification_deleted());
		} catch (e) {
			toast.error(m.dashboard_delete_failed(), { description: (e as Error).message });
		} finally {
			deleting = false;
		}
	}
</script>

<div class="mx-auto grid w-full max-w-5xl gap-6 p-4 py-8">
	{#if backToEvent}
		<Button
			variant="ghost"
			size="sm"
			href={backToEvent}
			class="-ml-2 w-fit text-muted-foreground hover:text-foreground"
		>
			<ArrowLeftIcon />
			{m.dashboard_back_to_event()}
		</Button>
	{/if}

	<!-- Profile header -->
	<div class="flex items-center gap-4">
		<div
			class="flex size-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-salmon font-display text-xl font-semibold text-primary-foreground"
			aria-hidden="true"
		>
			{initials}
		</div>
		<div class="min-w-0">
			<h1 class="text-2xl font-semibold sm:text-3xl">
				{m.dashboard_greeting({ name: user.firstName })}
			</h1>
			<p class="truncate text-sm text-muted-foreground">
				{user.email}
			</p>
		</div>
	</div>

	<!-- Overview -->
	<div class="grid gap-4 sm:grid-cols-2">
		<Card.Root class="gap-1 py-4">
			<Card.Content class="grid gap-1 px-4">
				<p class="text-xs font-medium text-muted-foreground uppercase">
					{m.dashboard_age_label()}
				</p>
				{#if user.ageVerified}
					<p
						class="flex items-center gap-2 font-display text-lg font-semibold text-emerald-600 dark:text-emerald-400"
					>
						<CircleCheckIcon class="size-5" />{m.dashboard_status_verified()}
					</p>
				{:else}
					<p class="flex items-center gap-2 font-display text-lg font-semibold">
						<ShieldAlertIcon class="size-5 text-salmon" />{m.dashboard_status_not_verified()}
					</p>
				{/if}
			</Card.Content>
		</Card.Root>
		<Card.Root class="gap-1 py-4">
			<Card.Content class="grid gap-1 px-4">
				<p class="text-xs font-medium text-muted-foreground uppercase">
					{m.dashboard_tickets_title()}
				</p>
				<p class="font-display text-lg font-semibold">0</p>
			</Card.Content>
		</Card.Root>
	</div>

	<div class="grid gap-6 lg:grid-cols-3 lg:items-start">
		<div class="grid gap-6 lg:col-span-2">
			<!-- Age verification -->
			<Card.Root>
				<Card.Header>
					<div class="flex flex-wrap items-center justify-between gap-2">
						<Card.Title>{m.dashboard_age_title()}</Card.Title>
						{#if user.ageVerified}
							<span
								class="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300"
							>
								{m.dashboard_status_verified()}
							</span>
						{:else}
							<span
								class="rounded-full bg-salmon/25 px-2.5 py-0.5 text-xs font-medium text-foreground"
							>
								{m.dashboard_status_not_verified()}
							</span>
						{/if}
					</div>
					<Card.Description>
						{#if user.ageVerified}
							{m.dashboard_verified_details({
								protocol: user.protocol ? protocolLabel(user.protocol) : '–',
								verifiedAt: user.verifiedAt ? formatDateTime(new Date(user.verifiedAt)) : '–'
							})}
						{:else}
							{m.dashboard_not_verified_description()}
						{/if}
					</Card.Description>
				</Card.Header>

				{#if !user.ageVerified}
					<Card.Content class="grid gap-2">
						<Label>{m.date_of_birth()}</Label>
						<div class="flex flex-wrap items-center gap-3">
							<DateOfBirthPicker bind:value={birthdate} />
							<Button disabled={!isAdult} onclick={() => (modalOpen = true)}>
								{m.dashboard_verify_age()}
							</Button>
						</div>
						{#if birthdate && !isAdult}
							<p class="text-xs text-destructive">{m.dashboard_must_be_adult()}</p>
						{/if}
					</Card.Content>
				{:else}
					<Card.Footer class="flex flex-wrap justify-between gap-2">
						<div class="flex flex-wrap gap-2">
							<Button variant="outline" onclick={() => (storedOpen = true)}>
								<EyeIcon />
								{m.dashboard_show_stored()}
							</Button>
							<Button variant="destructive" disabled={deleting} onclick={deleteProof}>
								{deleting ? m.dashboard_deleting() : m.dashboard_delete_verification()}
							</Button>
						</div>
						{#if backToEvent}
							<Button href={backToEvent}>
								<ArrowLeftIcon />
								{m.dashboard_back_to_event()}
							</Button>
						{/if}
					</Card.Footer>
				{/if}
			</Card.Root>

			<!-- Tickets: there is no purchasing, so this is always the empty state. -->
			<Card.Root>
				<Card.Header>
					<Card.Title>{m.dashboard_tickets_title()}</Card.Title>
				</Card.Header>
				<Card.Content>
					<div
						class="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border px-4 py-8 text-center"
					>
						<TicketIcon class="size-8 text-muted-foreground" />
						<p class="text-sm text-muted-foreground">{m.dashboard_tickets_empty()}</p>
						<Button variant="outline" size="sm" href={resolve('/')}>
							{m.dashboard_browse_events()}
						</Button>
					</div>
				</Card.Content>
			</Card.Root>
		</div>

		<!-- Profile -->
		<Card.Root>
			<Card.Header>
				<Card.Title>{m.dashboard_profile_title()}</Card.Title>
			</Card.Header>
			<Card.Content>
				<dl class="grid gap-3 text-sm">
					<div class="grid gap-0.5">
						<dt class="text-muted-foreground">{m.name()}</dt>
						<dd class="font-medium">{user.firstName} {user.lastName}</dd>
					</div>
					<div class="grid gap-0.5">
						<dt class="text-muted-foreground">{m.email()}</dt>
						<dd class="font-medium break-all">{user.email}</dd>
					</div>
					<div class="grid gap-0.5">
						<dt class="text-muted-foreground">{m.country()}</dt>
						<dd class="font-medium">{countryName(user.country)}</dd>
					</div>
					<div class="grid gap-0.5">
						<dt class="text-muted-foreground">{m.dashboard_member_since_label()}</dt>
						<dd class="font-medium">{memberSince}</dd>
					</div>
				</dl>
			</Card.Content>
		</Card.Root>
	</div>
</div>

{#if user.ageVerified}
	<Dialog.Root bind:open={storedOpen}>
		<Dialog.Content class="flex max-h-[calc(100dvh-2rem)] flex-col sm:max-w-2xl">
			<Dialog.Header>
				<Dialog.Title>{m.dashboard_stored_title()}</Dialog.Title>
				<Dialog.Description>
					{user.protocol ? protocolLabel(user.protocol) : '–'}
					{#if user.protocol && user.protocol !== VerificationProtocol.LEGACY}
						· {m.dashboard_zk_note()}
					{/if}
				</Dialog.Description>
			</Dialog.Header>
			<pre
				class="min-h-0 flex-1 overflow-auto rounded-md bg-muted p-3 text-xs break-all whitespace-pre-wrap">{JSON.stringify(
					user.proof,
					null,
					2
				)}</pre>
		</Dialog.Content>
	</Dialog.Root>
{/if}

{#if birthdate}
	<ProveAgeModal
		bind:open={modalOpen}
		{birthdate}
		onSuccess={() => authService.loadCurrentUser()}
	/>
{/if}
