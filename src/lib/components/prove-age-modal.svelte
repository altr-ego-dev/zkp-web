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
	import { getLocale } from '$lib/paraglide/runtime';
	import { generateSnarkProof } from '$lib/provers/snark';
	import { generateStarkProof } from '$lib/provers/stark';
	import { VerificationProtocol } from '$lib/enums/verification-protocol.enum';
	import { formatDate, formatMs, protocolLabel } from '$lib/helpers/i18n.helper';
	import { m } from '$lib/paraglide/messages';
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
			label: m.name(),
			value: `${authStore.user?.firstName} ${authStore.user?.lastName}`
		},
		{ id: 'email', label: m.email(), value: authStore.user?.email },
		{
			id: 'birthdate',
			label: m.date_of_birth(),
			value: formatDate(birthdate.toDate(getLocalTimeZone()))
		},
		{
			id: 'country',
			label: m.country(),
			value: authStore.user ? countryName(authStore.user.country) : ''
		}
	]);

	const FAIL_MESSAGES: Record<VerificationFailReason, () => string> = {
		[VerificationFailReason.INVALID_PROOF]: m.modal_fail_invalid_proof,
		[VerificationFailReason.INVALID_OUTPUT]: m.modal_fail_invalid_output,
		[VerificationFailReason.INVALID_DATE]: m.modal_fail_invalid_date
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
			if (!proof) throw new Error(m.modal_generation_failed());
			generated = { key, payload: { ...proof, generationTimeMs } };
		} catch (e) {
			toast.error((e as Error).message ?? m.modal_generation_failed());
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
				m.modal_result_protocol({ protocol: protocolLabel(result.protocol) }),
				payload.generationTimeMs != null
					? m.modal_result_generation_time({ ms: formatMs(payload.generationTimeMs) })
					: null,
				result.verificationTimeMs != null
					? m.modal_result_verification_time({ ms: formatMs(result.verificationTimeMs) })
					: null,
				result.proofSizeBytes != null
					? m.modal_result_proof_size({ bytes: result.proofSizeBytes.toLocaleString(getLocale()) })
					: null
			]
				.filter(Boolean)
				.join('\n');

			if (!result.valid) {
				const reason = result.reason
					? FAIL_MESSAGES[result.reason]()
					: m.modal_verification_failed();
				toast.error(reason, { description });
				return;
			}

			toast.success(m.modal_success(), { description });
			open = false;
			onSuccess();
		} catch (e) {
			toast.error(m.modal_submit_failed(), { description: (e as Error).message });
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
				<Dialog.Title>{m.modal_title()}</Dialog.Title>
				<Dialog.Description class="grid gap-1">
					<span class="font-medium text-foreground">{m.modal_context()}</span>
					<span>{m.modal_description()}</span>
				</Dialog.Description>
			</Dialog.Header>

			<!-- Fixed modal height: the body takes the remaining space, so showing the protocol choice
			     doesn't resize the modal. -->
			<div class="flex min-h-0 flex-1 gap-6 py-4">
				<div class="grid min-w-0 flex-1 content-start gap-4 overflow-y-auto">
					<div class="grid gap-2">
						<div class="grid gap-0.5">
							<Label>{m.modal_data_heading()}</Label>
							<p class="text-xs text-muted-foreground">
								{m.modal_data_hint()}
							</p>
						</div>
						<table class="w-full overflow-hidden rounded-md text-sm ring-1 ring-border">
							<thead class="bg-muted/50 text-xs text-muted-foreground">
								<tr>
									<th class="w-12 px-3 py-2 text-left font-medium">{m.modal_column_hide()}</th>
									<th class="px-3 py-2 text-left font-medium">{m.modal_column_data()}</th>
									<th class="px-3 py-2 text-left font-medium">{m.modal_column_value()}</th>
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
							<Label>{m.modal_protocol()}</Label>
							<RadioGroup.Root
								value={zkProtocol}
								onValueChange={(value) => (zkProtocol = value as VerificationProtocol)}
							>
								{#each ZK_PROTOCOLS as value (value)}
									<div class="flex items-center gap-2">
										<RadioGroup.Item {value} id="protocol-{value}" />
										<Label for="protocol-{value}" class="font-normal">{protocolLabel(value)}</Label>
									</div>
								{/each}
							</RadioGroup.Root>
						</div>
					{/if}
				</div>

				<div class="w-px shrink-0 bg-border"></div>
				<div class="flex w-64 min-w-64 flex-col gap-2">
					<Label>{m.modal_payload_title()}</Label>
					<pre
						class="min-h-0 flex-1 overflow-auto rounded-md bg-muted p-3 text-xs break-all whitespace-pre-wrap">{#if payload}{JSON.stringify(
								payload,
								null,
								2
							)}{:else if !zkProtocol}{m.modal_payload_choose_protocol()}{:else}{m.modal_payload_generate_first()}{/if}</pre>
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
					{generatingProof ? m.modal_generating() : m.modal_generate()}
				</Button>
				<Button disabled={!canSubmit} onclick={submitProof} class="w-full">
					{submitting ? m.modal_submitting() : m.modal_submit()}
				</Button>
			</Dialog.Footer>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
