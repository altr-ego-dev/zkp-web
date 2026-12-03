<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { toast } from 'svelte-sonner';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { authService } from '$lib/auth/auth.service';
	import CountrySelect from '$lib/components/country-select.svelte';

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

	async function register(e: SubmitEvent) {
		e.preventDefault();
		if (!formValid) return;
		submitting = true;
		try {
			await authService.register({ email, password, firstName, lastName, country });
			await goto(resolve('/dashboard'));
		} catch (err) {
			toast.error('Registration failed', { description: (err as Error).message });
		} finally {
			submitting = false;
		}
	}
</script>

<div class="flex min-h-screen items-center justify-center p-6">
	<div class="grid w-full max-w-md gap-6">
		<div class="grid gap-1">
			<h1 class="text-2xl font-semibold">Create an account</h1>
			<p class="text-sm text-muted-foreground">Fill in your details to register.</p>
		</div>

		<form class="grid gap-4" onsubmit={register}>
			<div class="grid grid-cols-2 gap-4">
				<div class="grid gap-2">
					<Label for="firstName">First name</Label>
					<Input
						id="firstName"
						bind:value={firstName}
						placeholder="Jane"
						autocomplete="given-name"
					/>
				</div>
				<div class="grid gap-2">
					<Label for="lastName">Last name</Label>
					<Input id="lastName" bind:value={lastName} placeholder="Doe" autocomplete="family-name" />
				</div>
			</div>

			<div class="grid gap-2">
				<Label for="country">Country</Label>
				<CountrySelect id="country" bind:value={country} />
			</div>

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
				<Input id="password" type="password" bind:value={password} autocomplete="new-password" />
				<p class="text-xs text-muted-foreground">At least 8 characters.</p>
			</div>

			<div class="grid gap-2">
				<Label for="confirmPassword">Confirm password</Label>
				<Input
					id="confirmPassword"
					type="password"
					bind:value={confirmPassword}
					autocomplete="new-password"
				/>
				{#if !passwordsMatch}
					<p class="text-xs text-destructive">Passwords don't match.</p>
				{/if}
			</div>

			<Button type="submit" class="w-full" disabled={!formValid || submitting}>
				{submitting ? 'Creating account…' : 'Create account'}
			</Button>
		</form>

		<p class="text-center text-sm text-muted-foreground">
			Already have an account? <a href={resolve('/login')} class="underline underline-offset-4"
				>Log in</a
			>
		</p>
	</div>
</div>
