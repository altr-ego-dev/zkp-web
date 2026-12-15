<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import TicketIcon from '@lucide/svelte/icons/ticket';
	import { Button } from '$lib/components/ui/button';
	import LanguageSwitch from '$lib/components/language-switch.svelte';
	import ThemeToggle from '$lib/components/theme-toggle.svelte';
	import { authService } from '$lib/auth/auth.service';
	import { authStore } from '$lib/auth/auth.store.svelte';
	import { m } from '$lib/paraglide/messages';

	async function logout() {
		await authService.logout();
		await goto(resolve('/'));
	}
</script>

<header class="border-b border-border">
	<div class="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
		<a href={resolve('/')} class="flex items-center gap-2 text-lg font-semibold tracking-tight">
			<TicketIcon class="size-5" />
			Bis
		</a>

		<nav class="flex items-center gap-2">
			<!-- Hidden until the stored session is checked, so a refresh doesn't flash the wrong links. -->
			{#if authStore.ready}
				{#if authStore.isAuthenticated}
					<Button variant="ghost" size="sm" href={resolve('/dashboard')}
						>{m.header_account()}</Button
					>
					<Button variant="outline" size="sm" onclick={logout}>{m.header_logout()}</Button>
				{:else}
					<Button variant="ghost" size="sm" href={resolve('/login')}>{m.header_login()}</Button>
					<Button size="sm" href={resolve('/register')}>{m.header_register()}</Button>
				{/if}
			{/if}
			<div class="ml-2 flex items-center gap-1 border-l border-border pl-2">
				<LanguageSwitch />
				<ThemeToggle />
			</div>
		</nav>
	</div>
</header>
