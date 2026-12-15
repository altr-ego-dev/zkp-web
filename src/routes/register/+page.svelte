<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { toast } from 'svelte-sonner';
	import { Button } from '$lib/components/ui/button';
	import AuthLayout from '$lib/components/auth-layout.svelte';
	import PageTitle from '$lib/components/page-title.svelte';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { authService } from '$lib/auth/auth.service';
	import CountrySelect from '$lib/components/country-select.svelte';
	import { ApiError } from '$lib/api/api-client';
	import { getRedirect, gotoRedirect, withRedirect } from '$lib/helpers/redirect.helper';
	import { m } from '$lib/paraglide/messages';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let firstName = $state('');
	let lastName = $state('');
	let country = $state('');
	let email = $state('');
	let password = $state('');
	let confirmPassword = $state('');
	let submitting = $state(false);

	const passwordsMatch = $derived(!confirmPassword || password === confirmPassword);
	const formValid = $derived(
		!!firstName &&
			!!lastName &&
			!!country &&
			!!email &&
			password.length >= 8 &&
			password === confirmPassword
	);

	// Switching to the login form keeps the way back (e.g. to the event page).
	const loginHref = $derived(
		page.url.searchParams.has('redirect')
			? withRedirect(resolve('/login'), getRedirect(page.url))
			: resolve('/login')
	);

	async function register(e: SubmitEvent) {
		e.preventDefault();
		if (!formValid) return;
		submitting = true;
		try {
			await authService.register({ email, password, firstName, lastName, country });
			await gotoRedirect(page.url);
		} catch (err) {
			const description =
				err instanceof ApiError && err.status === 409
					? m.error_email_taken()
					: (err as Error).message;
			toast.error(m.register_failed(), { description });
		} finally {
			submitting = false;
		}
	}
</script>

<PageTitle title={m.register_title()} />

<AuthLayout image={data.image}>
	<div class="grid gap-6">
		<div class="grid gap-1">
			<h1 class="text-3xl font-bold">{m.register_title()}</h1>
			<p class="text-sm text-muted-foreground">{m.register_subtitle()}</p>
		</div>

		<form class="grid gap-4" onsubmit={register}>
			<div class="grid grid-cols-2 gap-4">
				<div class="grid gap-2">
					<Label for="firstName">{m.first_name()}</Label>
					<Input
						id="firstName"
						bind:value={firstName}
						placeholder={m.placeholder_first_name()}
						autocomplete="given-name"
					/>
				</div>
				<div class="grid gap-2">
					<Label for="lastName">{m.last_name()}</Label>
					<Input
						id="lastName"
						bind:value={lastName}
						placeholder={m.placeholder_last_name()}
						autocomplete="family-name"
					/>
				</div>
			</div>

			<div class="grid gap-2">
				<Label for="country">{m.country()}</Label>
				<CountrySelect id="country" bind:value={country} />
			</div>

			<div class="grid gap-2">
				<Label for="email">{m.email()}</Label>
				<Input
					id="email"
					type="email"
					bind:value={email}
					placeholder={m.placeholder_email()}
					autocomplete="email"
				/>
			</div>

			<div class="grid gap-2">
				<Label for="password">{m.password()}</Label>
				<Input id="password" type="password" bind:value={password} autocomplete="new-password" />
				<p class="text-xs text-muted-foreground">{m.register_password_hint()}</p>
			</div>

			<div class="grid gap-2">
				<Label for="confirmPassword">{m.register_confirm_password()}</Label>
				<Input
					id="confirmPassword"
					type="password"
					bind:value={confirmPassword}
					autocomplete="new-password"
				/>
				{#if !passwordsMatch}
					<p class="text-xs text-destructive">{m.register_passwords_mismatch()}</p>
				{/if}
			</div>

			<Button type="submit" class="w-full" disabled={!formValid || submitting}>
				{submitting ? m.register_submitting() : m.register_submit()}
			</Button>
		</form>

		<p class="text-center text-sm text-muted-foreground">
			{m.register_have_account()}
			<Button variant="link" href={loginHref} class="h-auto p-0 text-foreground underline"
				>{m.register_login_link()}</Button
			>
		</p>
	</div>
</AuthLayout>
