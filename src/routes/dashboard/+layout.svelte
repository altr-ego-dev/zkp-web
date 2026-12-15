<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { authStore } from '$lib/auth/auth.store.svelte';
	import { tokenStorage } from '$lib/auth/token-storage';
	import { withRedirect } from '$lib/helpers/redirect.helper';
	import PageTitle from '$lib/components/page-title.svelte';
	import { m } from '$lib/paraglide/messages';

	let { children } = $props();

	// Client-side guard only: the API enforces auth on every request.
	onMount(() => {
		if (!tokenStorage.get()) {
			// eslint-disable-next-line svelte/no-navigation-without-resolve -- resolve() plus a query string
			goto(withRedirect(resolve('/login'), page.url.pathname + page.url.search), {
				replaceState: true
			});
		}
	});
</script>

<!-- Here, not in the page: the page only renders once the user is loaded. -->
<PageTitle title={m.header_account()} />

{#if authStore.isAuthenticated}
	{@render children()}
{/if}
