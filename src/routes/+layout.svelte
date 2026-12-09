<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import favicon from '$lib/assets/favicon.svg';
	import { Toaster } from '$lib/components/ui/sonner';
	import { authService } from '$lib/auth/auth.service';
	import LanguageSwitch from '$lib/components/language-switch.svelte';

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
	class="**:data-description:whitespace-pre-line"
	toastOptions={{ classes: { description: 'text-foreground/80!' } }}
/>

{@render children()}

<div class="fixed right-3 bottom-3 z-40 rounded-md bg-background/80 backdrop-blur">
	<LanguageSwitch />
</div>
