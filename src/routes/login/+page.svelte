<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { toast } from 'svelte-sonner';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { authService } from '$lib/auth/auth.service';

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
			toast.error('Login failed', { description: (err as Error).message });
		} finally {
			submitting = false;
		}
	}
</script>

<div class="flex min-h-screen items-center justify-center p-6">
	<div class="grid w-full max-w-md gap-6">
		<div class="grid gap-1">
			<h1 class="text-2xl font-semibold">Log in</h1>
			<p class="text-sm text-muted-foreground">Welcome back.</p>
		</div>

		<form class="grid gap-4" onsubmit={login}>
			<div class="grid gap-2">
				<Label for="email">Email</Label>
				<Input
					id="email"
					type="email"
					bind:value={email}
					placeholder="jane@example.com"
					autocomplete="email"
				/>
			</div>

			<div class="grid gap-2">
				<Label for="password">Password</Label>
				<Input
					id="password"
					type="password"
					bind:value={password}
					autocomplete="current-password"
				/>
			</div>

			<Button type="submit" class="w-full" disabled={!formValid || submitting}>
				{submitting ? 'Logging in…' : 'Log in'}
			</Button>
		</form>

		<p class="text-center text-sm text-muted-foreground">
			No account yet? <a href={resolve('/register')} class="underline underline-offset-4"
				>Register</a
			>
		</p>
	</div>
</div>
