<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { toast } from 'svelte-sonner';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { authService } from '$lib/auth/auth.service';
	import { ApiError } from '$lib/api/api-client';
	import { m } from '$lib/paraglide/messages';

	let email = $state('');
	let password = $state('');
	let submitting = $state(false);

	const formValid = $derived(!!email && !!password);

	async function login(e: SubmitEvent) {
		e.preventDefault();
		if (!formValid) return;
		submitting = true;
		try {
			await authService.login({ email, password });
			await goto(resolve('/dashboard'));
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

<div class="flex min-h-screen items-center justify-center p-6">
	<div class="grid w-full max-w-md gap-6">
		<div class="grid gap-1">
			<h1 class="text-2xl font-semibold">{m.login_title()}</h1>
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
			<a href={resolve('/register')} class="underline underline-offset-4"
				>{m.login_register_link()}</a
			>
		</p>
	</div>
</div>
