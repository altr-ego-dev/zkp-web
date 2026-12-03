<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { authStore } from '$lib/auth/auth.store.svelte';
	import { tokenStorage } from '$lib/auth/token-storage';

	let { children } = $props();

	// Client-side guard only: the API enforces auth on every request.
	onMount(() => {
		if (!tokenStorage.get()) goto(resolve('/login'), { replaceState: true });
	});
</script>

{#if authStore.isAuthenticated}
	{@render children()}
{/if}
