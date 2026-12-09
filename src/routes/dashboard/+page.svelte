<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { toast } from 'svelte-sonner';
	import { CalendarDate, getLocalTimeZone, today } from '@internationalized/date';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import { Label } from '$lib/components/ui/label';
	import DateOfBirthPicker from '$lib/components/ui/date-of-birth-picker/date-of-birth-picker.svelte';
	import ProveAgeModal from '$lib/components/prove-age-modal.svelte';
	import { apiClient } from '$lib/api/api-client';
	import { authService } from '$lib/auth/auth.service';
	import { authStore } from '$lib/auth/auth.store.svelte';
	import { formatDateTime, protocolLabel } from '$lib/helpers/i18n.helper';
	import { m } from '$lib/paraglide/messages';

	// The layout only renders this page once the user is loaded.
	const user = $derived(authStore.user!);

	// TODO: testing default, remove before the study (start with no date selected).
	const DEFAULT_BIRTHDATE = new CalendarDate(1989, 7, 21);

	let birthdate = $state<CalendarDate | undefined>(DEFAULT_BIRTHDATE);
	const isAdult = $derived(
		!!birthdate && birthdate.compare(today(getLocalTimeZone()).subtract({ years: 18 })) <= 0
	);

	let modalOpen = $state(false);
	let deleting = $state(false);

	async function logout() {
		await authService.logout();
		await goto(resolve('/login'));
	}

	async function deleteProof() {
		deleting = true;
		try {
			await apiClient.delete('/users/me/proof');
			await authService.loadCurrentUser();
			toast.success(m.dashboard_proof_deleted());
		} catch (e) {
			toast.error(m.dashboard_delete_failed(), { description: (e as Error).message });
		} finally {
			deleting = false;
		}
	}
</script>

<div class="mx-auto grid max-w-2xl gap-6 p-6">
	<header class="flex items-center justify-between gap-4">
		<div>
			<h1 class="text-2xl font-semibold">
				{m.dashboard_greeting({ name: `${user.firstName} ${user.lastName}` })}
			</h1>
			<p class="text-sm text-muted-foreground">{user.email}</p>
		</div>
		<Button variant="outline" onclick={logout}>{m.dashboard_logout()}</Button>
	</header>

	{#if !user.ageVerified}
		<Card.Root>
			<Card.Header>
				<Card.Title>{m.dashboard_not_proven_title()}</Card.Title>
				<Card.Description>{m.dashboard_not_proven_description()}</Card.Description>
			</Card.Header>
			<Card.Content class="grid gap-2">
				<Label>{m.date_of_birth()}</Label>
				<div class="flex flex-wrap items-center gap-3">
					<DateOfBirthPicker bind:value={birthdate} />
					<Button disabled={!isAdult} onclick={() => (modalOpen = true)}>
						{m.dashboard_prove_age()}
					</Button>
				</div>
				{#if birthdate && !isAdult}
					<p class="text-xs text-destructive">{m.dashboard_must_be_adult()}</p>
				{/if}
			</Card.Content>
		</Card.Root>
	{:else}
		<Card.Root>
			<Card.Header>
				<Card.Title>{m.dashboard_proven_title()}</Card.Title>
				<Card.Description>
					{m.dashboard_proven_details({
						protocol: user.protocol ? protocolLabel(user.protocol) : '–',
						verifiedAt: user.verifiedAt ? formatDateTime(new Date(user.verifiedAt)) : '–'
					})}
				</Card.Description>
			</Card.Header>
			<Card.Content class="grid gap-2">
				<p class="text-sm font-medium">{m.dashboard_stored_title()}</p>
				<pre
					class="max-h-80 overflow-auto rounded-md bg-muted p-3 text-xs break-all whitespace-pre-wrap">{JSON.stringify(
						user.proof,
						null,
						2
					)}</pre>
			</Card.Content>
			<Card.Footer>
				<Button variant="destructive" disabled={deleting} onclick={deleteProof}>
					{deleting ? m.dashboard_deleting() : m.dashboard_delete_proof()}
				</Button>
			</Card.Footer>
		</Card.Root>
	{/if}
</div>

{#if birthdate}
	<ProveAgeModal
		bind:open={modalOpen}
		{birthdate}
		onSuccess={() => authService.loadCurrentUser()}
	/>
{/if}
