<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { tokenStorage } from '$lib/auth/token-storage';

	onMount(() => {
		goto(resolve(tokenStorage.get() ? '/dashboard' : '/login'), { replaceState: true });
	});
</script>

<div class="flex min-h-screen items-center justify-center">
	<p class="text-sm text-muted-foreground">Loading…</p>
</div>
