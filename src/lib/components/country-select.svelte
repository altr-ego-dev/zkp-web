<script lang="ts">
	import { tick } from 'svelte';
	import CheckIcon from '@lucide/svelte/icons/check';
	import ChevronsUpDownIcon from '@lucide/svelte/icons/chevrons-up-down';
	import { Button } from '$lib/components/ui/button';
	import * as Command from '$lib/components/ui/command';
	import * as Popover from '$lib/components/ui/popover';
	import { countryName, getCountries } from '$lib/helpers/country.helper';
	import { m } from '$lib/paraglide/messages';
	import { cn } from '$lib/utils';

	// Searchable country picker (shadcn-svelte combobox). `value` is an ISO 3166-1 alpha-2 code.
	let { value = $bindable(''), id }: { value?: string; id?: string } = $props();

	const countries = getCountries();

	let open = $state(false);
	let triggerRef = $state<HTMLButtonElement>(null!);

	function select(code: string) {
		value = code;
		open = false;
		// Return focus to the trigger so keyboard users can continue with the next field.
		tick().then(() => triggerRef.focus());
	}
</script>

<Popover.Root bind:open>
	<Popover.Trigger bind:ref={triggerRef}>
		{#snippet child({ props })}
			<Button
				{...props}
				{id}
				variant="outline"
				role="combobox"
				aria-expanded={open}
				class={cn('w-full justify-between font-normal', !value && 'text-muted-foreground')}
			>
				{value ? countryName(value) : m.country_placeholder()}
				<ChevronsUpDownIcon class="opacity-50" />
			</Button>
		{/snippet}
	</Popover.Trigger>
	<Popover.Content class="w-(--bits-popover-anchor-width) p-0" align="start">
		<Command.Root>
			<Command.Input placeholder={m.country_search()} />
			<Command.List>
				<Command.Empty>{m.country_empty()}</Command.Empty>
				<Command.Group>
					{#each countries as country (country.code)}
						<Command.Item
							value={country.name}
							keywords={[country.code]}
							onSelect={() => select(country.code)}
						>
							<CheckIcon class={cn(value !== country.code && 'text-transparent')} />
							{country.name}
						</Command.Item>
					{/each}
				</Command.Group>
			</Command.List>
		</Command.Root>
	</Popover.Content>
</Popover.Root>
