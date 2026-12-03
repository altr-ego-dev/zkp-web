<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import favicon from '$lib/assets/favicon.svg';
	import { Toaster } from '$lib/components/ui/sonner';
	import { authService } from '$lib/auth/auth.service';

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
