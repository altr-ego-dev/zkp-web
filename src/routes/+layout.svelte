<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import favicon from '$lib/assets/favicon.svg';
	import { Toaster } from '$lib/components/ui/sonner';
	import { authService } from '$lib/auth/auth.service';
	import SiteHeader from '$lib/components/site-header.svelte';

	let { children } = $props();

	// Restore the user from a stored token after a page refresh.
	onMount(() => {
		authService.loadCurrentUser();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>
<Toaster
	theme="dark"
	class="**:data-description:whitespace-pre-line"
	toastOptions={{ classes: { description: 'text-foreground/80!' } }}
/>

<!-- Salmon glow behind all content (see .page-glow in app.css). -->
<div class="page-glow pointer-events-none fixed inset-0 -z-10" aria-hidden="true">
	<div class="glow-orb glow-orb-a"><div></div></div>
	<div class="glow-orb glow-orb-b"><div></div></div>
</div>

<div class="flex min-h-dvh flex-col">
	<SiteHeader />
	<main class="flex flex-1 flex-col">
		{@render children()}
	</main>
</div>
