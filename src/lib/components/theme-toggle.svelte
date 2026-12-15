<script lang="ts">
	import MoonIcon from '@lucide/svelte/icons/moon';
	import SunIcon from '@lucide/svelte/icons/sun';
	import { toggleMode } from 'mode-watcher';
	import { Button } from '$lib/components/ui/button';
	import { m } from '$lib/paraglide/messages';
</script>

<!-- Icons switch with CSS (the .dark class), so the server-rendered HTML is right in both themes. -->
<Button variant="ghost" size="icon-sm" onclick={toggleMode} aria-label={m.theme_toggle()}>
	<SunIcon class="hidden dark:block" />
	<MoonIcon class="dark:hidden" />
</Button>
