<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import TicketIcon from '@lucide/svelte/icons/ticket';
	import { Button } from '$lib/components/ui/button';
	import LanguageSwitch from '$lib/components/language-switch.svelte';
	import ThemeToggle from '$lib/components/theme-toggle.svelte';
	import { authService } from '$lib/auth/auth.service';
	import { authStore } from '$lib/auth/auth.store.svelte';
	import { m } from '$lib/paraglide/messages';

	// Highlight the section the user is in: event list and event pages count as "Tickets".
	const inTickets = $derived(page.url.pathname === '/' || page.url.pathname.startsWith('/events/'));
	const inAccount = $derived(page.url.pathname.startsWith('/dashboard'));

	async function logout() {
		await authService.logout();
		await goto(resolve('/'));
	}
</script>

<header class="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur">
	<div class="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-4">
		<div class="flex items-center gap-1 sm:gap-4">
			<a
				href={resolve('/')}
				class="flex items-center gap-2 font-display text-xl font-bold tracking-tight"
			>
				<span
					class="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"
				>
					<TicketIcon class="size-4" />
				</span>
				Bis
			</a>
			<Button
				variant="ghost"
				size="sm"
				href={resolve('/')}
				aria-current={inTickets ? 'page' : undefined}
				class={inTickets ? 'bg-accent text-accent-foreground' : 'text-muted-foreground'}
			>
				{m.nav_tickets()}
			</Button>
		</div>

		<nav class="flex items-center gap-1 sm:gap-2">
			<!-- Hidden until the stored session is checked, so a refresh doesn't flash the wrong links. -->
			{#if authStore.ready}
				{#if authStore.isAuthenticated}
					<Button
						variant="ghost"
						size="sm"
						href={resolve('/dashboard')}
						aria-current={inAccount ? 'page' : undefined}
						class={inAccount ? 'bg-accent text-accent-foreground' : 'text-muted-foreground'}
					>
						{m.header_account()}
					</Button>
					<Button variant="outline" size="sm" onclick={logout}>{m.header_logout()}</Button>
				{:else}
					<Button variant="ghost" size="sm" href={resolve('/login')}>{m.header_login()}</Button>
					<Button size="sm" href={resolve('/register')}>{m.header_register()}</Button>
				{/if}
			{/if}
			<div class="ml-1 flex items-center gap-1 border-l border-border pl-1 sm:ml-2 sm:pl-2">
				<LanguageSwitch />
				<ThemeToggle />
			</div>
		</nav>
	</div>
</header>
