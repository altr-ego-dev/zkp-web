<script lang="ts">
	import { toast } from 'svelte-sonner';
	import { getLocalTimeZone, type CalendarDate } from '@internationalized/date';
	import { Button } from '$lib/components/ui/button';
	import * as Dialog from '$lib/components/ui/dialog';
	import { Checkbox } from '$lib/components/ui/checkbox';
	import { Label } from '$lib/components/ui/label';
	import * as RadioGroup from '$lib/components/ui/radio-group';
	import { apiClient } from '$lib/api/api-client';
	import { authStore } from '$lib/auth/auth.store.svelte';
	import { countryName } from '$lib/helpers/country.helper';
	import { generateSnarkProof } from '$lib/provers/snark';
	import { generateStarkProof } from '$lib/provers/stark';
	import { PROTOCOL_LABELS, VerificationProtocol } from '$lib/enums/verification-protocol.enum';
	import { VerificationFailReason } from '$lib/enums/verification-fail-reason.enum';
	import type { VerificationResponseDto } from '$lib/dto/verification-response.dto';
	import type {
		VerifyLegacyRequestDto,
		VerifySnarkRequestDto,
		VerifyStarkRequestDto
	} from '$lib/dto/verify-request.dto';

	type VerifyRequestDto = VerifyLegacyRequestDto | VerifySnarkRequestDto | VerifyStarkRequestDto;

	// The birthdate is picked (and checked to be 18+) on the dashboard before the modal opens.
	let {
		open = $bindable(false),
		birthdate,
		onSuccess
	}: { open?: boolean; birthdate: CalendarDate; onSuccess: () => void } = $props();

	const ZK_PROTOCOLS = [VerificationProtocol.SNARK, VerificationProtocol.STARK];

	// Unchecked: the birthdate is sent as-is (legacy). Checked: it is hidden behind a ZK proof.
	let hideBirthdate = $state(false);
	let zkProtocol = $state<VerificationProtocol | undefined>();
	const protocol = $derived(hideBirthdate ? zkProtocol : VerificationProtocol.LEGACY);

	let generatingProof = $state(false);
	let submitting = $state(false);

	// A generated ZK proof only counts for the birthdate and protocol it was made for.
	let generated = $state<{ key: string; payload: VerifyRequestDto } | null>(null);
	const proofKey = $derived(`${protocol ?? ''}:${birthdate.toString()}`);

	const legacyPayload = $derived.by((): VerifyLegacyRequestDto => {
		const start = performance.now();
		const proof = {
			birthYear: birthdate.year,
			birthMonth: birthdate.month,
			birthDay: birthdate.day
		};
		return { ...proof, generationTimeMs: performance.now() - start };
	});

	// Exactly what will be sent to the API, shown to the participant before submitting.
	const payload = $derived<VerifyRequestDto | null>(
		!hideBirthdate
			? legacyPayload
			: generated && generated.key === proofKey
				? generated.payload
				: null
	);

	const canGenerateProof = $derived(hideBirthdate && !!zkProtocol && !payload);
	const canSubmit = $derived(!!payload && !submitting);

	const fields = $derived([
		{
			id: 'name',
			label: 'Name',
			value: `${authStore.user?.firstName} ${authStore.user?.lastName}`
		},
		{ id: 'email', label: 'Email', value: authStore.user?.email },
		{
			id: 'birthdate',
			label: 'Date of birth',
			value: birthdate.toDate(getLocalTimeZone()).toLocaleDateString()
		},
		{
			id: 'country',
			label: 'Country',
			value: authStore.user ? countryName(authStore.user.country) : ''
		}
	]);

	const FAIL_MESSAGES: Record<VerificationFailReason, string> = {
		[VerificationFailReason.INVALID_PROOF]: 'The proof is invalid.',
		[VerificationFailReason.INVALID_OUTPUT]: 'The proof does not show you are 18 or older.',
		[VerificationFailReason.INVALID_DATE]: 'The proof is out of date. Generate a new one.'
	};

	// Reset every time the modal opens.
	$effect(() => {
		if (open) {
			hideBirthdate = false;
			zkProtocol = undefined;
			generated = null;
		}
	});

	async function generateProof() {
		if (!zkProtocol) return;
		const key = proofKey;
		generatingProof = true;
		try {
			const start = performance.now();
			const proof =
				zkProtocol === VerificationProtocol.SNARK
					? await generateSnarkProof(birthdate)
					: await generateStarkProof(birthdate);
			const generationTimeMs = performance.now() - start;
			if (!proof) throw new Error('Proof generation failed.');
			generated = { key, payload: { ...proof, generationTimeMs } };
		} catch (e) {
			toast.error((e as Error).message ?? 'Failed to generate proof.');
		} finally {
			generatingProof = false;
		}
	}

	async function submitProof() {
		if (!payload || !protocol) return;
		submitting = true;
		try {
			const result = await apiClient.post<VerificationResponseDto>(`/verify/${protocol}`, payload);
			const description = [
				`Protocol: ${PROTOCOL_LABELS[result.protocol]}`,
				payload.generationTimeMs != null
					? `Generation time: ${payload.generationTimeMs.toFixed(3)} ms`
					: null,
				result.verificationTimeMs != null
					? `Verification time: ${result.verificationTimeMs.toFixed(3)} ms`
					: null,
				result.proofSizeBytes != null ? `Proof size: ${result.proofSizeBytes} B` : null
			]
				.filter(Boolean)
				.join('\n');

			if (!result.valid) {
				const reason = result.reason ? FAIL_MESSAGES[result.reason] : 'Verification failed.';
				toast.error(reason, { description });
				return;
			}

			toast.success('Your age is proven.', { description });
			open = false;
			onSuccess();
		} catch (e) {
			toast.error('Submitting the proof failed', { description: (e as Error).message });
		} finally {
			submitting = false;
		}
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Portal>
		<Dialog.Overlay />
		<Dialog.Content class="flex h-[36rem] max-h-[calc(100dvh-2rem)] flex-col sm:max-w-2xl">
			<Dialog.Header>
				<Dialog.Title>Prove your age</Dialog.Title>
				<Dialog.Description>
					Choose which data to hide. If you hide your date of birth, a zero-knowledge proof shows
					you are 18 or older without revealing it.
				</Dialog.Description>
			</Dialog.Header>

			<!-- Fixed modal height: the body takes the remaining space, so showing the protocol choice
			     doesn't resize the modal. -->
			<div class="flex min-h-0 flex-1 gap-6 py-4">
				<div class="grid min-w-0 flex-1 content-start gap-4 overflow-y-auto">
					<div class="grid gap-2">
						<div class="grid gap-0.5">
							<Label>Your data: tick what you want to hide</Label>
							<p class="text-xs text-muted-foreground">
								Name, email and country are needed for your account and can't be hidden.
							</p>
						</div>
						<table class="w-full overflow-hidden rounded-md text-sm ring-1 ring-border">
							<thead class="bg-muted/50 text-xs text-muted-foreground">
								<tr>
									<th class="w-12 px-3 py-2 text-left font-medium">Hide</th>
									<th class="px-3 py-2 text-left font-medium">Data</th>
									<th class="px-3 py-2 text-left font-medium">Value</th>
								</tr>
							</thead>
							<tbody>
								{#each fields as field (field.id)}
									<tr class="border-t border-border">
										<td class="px-3 py-2 align-middle">
											{#if field.id === 'birthdate'}
												<Checkbox
													id="hide-{field.id}"
													bind:checked={hideBirthdate}
													class="border-foreground/60"
												/>
											{:else}
												<Checkbox
													id="hide-{field.id}"
													checked={false}
													disabled
													class="border-muted-foreground/40 bg-muted-foreground/25 disabled:opacity-100 dark:bg-muted-foreground/25"
												/>
											{/if}
										</td>
										<td class="px-3 py-2">
											<Label for="hide-{field.id}" class="font-normal text-muted-foreground">
												{field.label}
											</Label>
										</td>
										<td class="px-3 py-2 break-all">{field.value}</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>

					{#if hideBirthdate}
						<div class="grid gap-2">
							<Label>Verification protocol</Label>
							<RadioGroup.Root
								value={zkProtocol}
								onValueChange={(value) => (zkProtocol = value as VerificationProtocol)}
							>
								{#each ZK_PROTOCOLS as value (value)}
									<div class="flex items-center gap-2">
										<RadioGroup.Item {value} id="protocol-{value}" />
										<Label for="protocol-{value}" class="font-normal"
											>{PROTOCOL_LABELS[value]}</Label
										>
									</div>
								{/each}
							</RadioGroup.Root>
						</div>
					{/if}
				</div>

				<div class="w-px shrink-0 bg-border"></div>
				<div class="flex w-64 min-w-64 flex-col gap-2">
					<Label>What we'll send</Label>
					<pre
						class="min-h-0 flex-1 overflow-auto rounded-md bg-muted p-3 text-xs break-all whitespace-pre-wrap">{#if payload}{JSON.stringify(
								payload,
								null,
								2
							)}{:else if !zkProtocol}Choose a protocol.{:else}Generate a proof to see what will be sent.{/if}</pre>
				</div>
			</div>

			<Dialog.Footer class="flex-col gap-2 sm:flex-col">
				<!-- Hidden but still taking its space, so the footer doesn't jump when it appears. -->
				<Button
					variant="outline"
					disabled={!canGenerateProof || generatingProof}
					onclick={generateProof}
					class="w-full {hideBirthdate ? '' : 'invisible'}"
					aria-hidden={!hideBirthdate}
				>
					{generatingProof ? 'Generating…' : 'Generate proof of legal age'}
				</Button>
				<Button disabled={!canSubmit} onclick={submitProof} class="w-full">
					{submitting ? 'Submitting…' : 'Submit proof'}
				</Button>
			</Dialog.Footer>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
