<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { ModeWatcher } from 'mode-watcher';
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
<!-- Light/dark: follows the system until the user picks one with the header toggle (stored). -->
<ModeWatcher />
<Toaster
	class="**:data-description:whitespace-pre-line"
	toastOptions={{ classes: { description: 'text-foreground/80!' } }}
/>

<div class="flex min-h-dvh flex-col">
	<SiteHeader />
	<main class="flex flex-1 flex-col">
		{@render children()}
	</main>
</div>
