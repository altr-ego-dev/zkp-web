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
	import { ApiError } from '$lib/api/api-client';
	import { getRedirect, gotoRedirect, withRedirect } from '$lib/helpers/redirect.helper';
	import { m } from '$lib/paraglide/messages';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let email = $state('');
	let password = $state('');
	let submitting = $state(false);

	const formValid = $derived(!!email && !!password);

	// Switching to the register form keeps the way back (e.g. to the event page).
	const registerHref = $derived(
		page.url.searchParams.has('redirect')
			? withRedirect(resolve('/register'), getRedirect(page.url))
			: resolve('/register')
	);

	async function login(e: SubmitEvent) {
		e.preventDefault();
		if (!formValid) return;
		submitting = true;
		try {
			await authService.login({ email, password });
			await gotoRedirect(page.url);
		} catch (err) {
			const description =
				err instanceof ApiError && err.status === 401
					? m.error_invalid_credentials()
					: (err as Error).message;
			toast.error(m.login_failed(), { description });
		} finally {
			submitting = false;
		}
	}
</script>

<PageTitle title={m.login_title()} />

<AuthLayout image={data.image}>
	<div class="grid gap-6">
		<div class="grid gap-1">
			<h1 class="text-3xl font-bold">{m.login_title()}</h1>
			<p class="text-sm text-muted-foreground">{m.login_subtitle()}</p>
		</div>

		<form class="grid gap-4" onsubmit={login}>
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
				<Input
					id="password"
					type="password"
					bind:value={password}
					autocomplete="current-password"
				/>
			</div>

			<Button type="submit" class="w-full" disabled={!formValid || submitting}>
				{submitting ? m.login_submitting() : m.login_submit()}
			</Button>
		</form>

		<p class="text-center text-sm text-muted-foreground">
			{m.login_no_account()}
			<Button variant="link" href={registerHref} class="h-auto p-0 text-foreground underline"
				>{m.login_register_link()}</Button
			>
		</p>
	</div>
</AuthLayout>
