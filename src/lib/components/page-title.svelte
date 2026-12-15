<script lang="ts">
	// Every page renders this once: Svelte sets document.title on mount but doesn't restore it on
	// unmount, so a page without its own title would keep the previous page's.
	let { title }: { title?: string } = $props();
</script>

<svelte:head>
	<title>{title ? `${title} · Bis` : 'Bis'}</title>
</svelte:head>
