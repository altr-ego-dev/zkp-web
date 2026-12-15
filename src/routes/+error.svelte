<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Button } from '$lib/components/ui/button';
	import PageTitle from '$lib/components/page-title.svelte';
	import { m } from '$lib/paraglide/messages';
</script>

<PageTitle title={page.status === 404 ? m.error_not_found_title() : m.error_generic_title()} />

<div class="flex flex-1 items-center justify-center p-6">
	<div class="grid max-w-md gap-4 text-center">
		<p class="text-5xl font-semibold text-muted-foreground">{page.status}</p>
		<h1 class="text-2xl font-semibold">
			{page.status === 404 ? m.error_not_found_title() : m.error_generic_title()}
		</h1>
		<p class="text-sm text-muted-foreground">
			{page.status === 404 ? m.error_not_found_text() : m.error_generic_text()}
		</p>
		<Button class="mx-auto w-fit" href={resolve('/')}>{m.error_back_to_events()}</Button>
	</div>
</div>
