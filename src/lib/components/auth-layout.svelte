<script lang="ts">
	import type { Snippet } from 'svelte';
	import { m } from '$lib/paraglide/messages';

	// Shared by login and register: the form in a card, and a festival photo beside it on wide screens.
	// `image` is an event photo from /static (the 800 px file is enough for the half-width panel).
	let { image, children }: { image: string; children: Snippet } = $props();
</script>

<div class="mx-auto grid w-full max-w-5xl flex-1 items-center gap-8 p-4 py-8 lg:grid-cols-2">
	<div class="mx-auto w-full max-w-md rounded-2xl bg-card p-6 ring-1 ring-border sm:p-8">
		{@render children()}
	</div>

	<div
		class="relative isolate hidden h-full min-h-[34rem] items-end overflow-hidden rounded-2xl ring-1 ring-border lg:flex"
	>
		<img src={image} alt="" class="absolute inset-0 -z-10 size-full object-cover" />
		<!-- Dark gradient so the white text is readable on any photo, in both themes. -->
		<div
			class="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/30 to-transparent"
		></div>
		<div class="grid gap-2 p-8 text-white">
			<h2 class="text-3xl leading-tight font-bold">{m.auth_side_title()}</h2>
			<p class="text-white/80">{m.auth_side_text()}</p>
		</div>
	</div>
</div>
