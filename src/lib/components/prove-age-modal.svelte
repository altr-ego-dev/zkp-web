<script lang="ts">
	import { toast } from 'svelte-sonner';
	import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
	import EyeOffIcon from '@lucide/svelte/icons/eye-off';
	import SendIcon from '@lucide/svelte/icons/send';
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

	// Plain-language line above the exact payload: what the server will receive.
	const sendSummary = $derived(
		!hideBirthdate
			? m.modal_send_birthdate()
			: !zkProtocol
				? m.modal_send_choose_method()
				: !payload
					? m.modal_send_create_first()
					: m.modal_send_proof()
	);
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
					? m.modal_result_data_size({ bytes: result.proofSizeBytes.toLocaleString(getLocale()) })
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
		<Dialog.Content class="flex h-[42rem] max-h-[calc(100dvh-2rem)] flex-col sm:max-w-3xl sm:p-6">
			<Dialog.Header>
				<Dialog.Title>{m.modal_title()}</Dialog.Title>
				<Dialog.Description>{m.modal_context()}</Dialog.Description>
			</Dialog.Header>

			<!-- Fixed modal height: the body takes the remaining space, so showing step 2 doesn't resize
			     the modal. -->
			<div class="flex min-h-0 flex-1 gap-6 py-2">
				<!-- p-1: the scroll container clips at its edge, so the rings (outlines) of the table and the
				     method cards need a little room inside it. -->
				<div class="grid min-w-0 flex-1 content-start gap-6 overflow-y-auto p-1">
					<!-- Step 1: data -->
					<section class="grid gap-3">
						<!-- Number and heading on one line; the hint below, flush with the left edge. -->
						<div class="grid gap-1.5">
							<div class="flex items-center gap-3">
								<span
									class="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
									>1</span
								>
								<h3 class="font-semibold">{m.modal_data_heading()}</h3>
							</div>
							<p class="text-sm text-muted-foreground">{m.modal_data_hint()}</p>
						</div>
						<table class="w-full overflow-hidden rounded-lg text-sm ring-1 ring-border">
							<thead class="bg-muted/50 text-xs text-muted-foreground">
								<tr>
									<th class="w-14 px-3 py-2 text-left font-medium">{m.modal_column_hide()}</th>
									<th class="px-3 py-2 text-left font-medium">{m.modal_column_data()}</th>
									<th class="px-3 py-2 text-left font-medium">{m.modal_column_value()}</th>
								</tr>
							</thead>
							<tbody>
								{#each fields as field (field.id)}
									<tr
										class="border-t border-border {field.id === 'birthdate' ? 'bg-primary/10' : ''}"
									>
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
											<Label
												for="hide-{field.id}"
												class={field.id === 'birthdate'
													? 'font-medium'
													: 'font-normal text-muted-foreground'}
											>
												{field.label}
											</Label>
										</td>
										<td class="px-3 py-2 break-all">
											{#if field.id === 'birthdate' && hideBirthdate}
												<span class="flex items-center gap-1.5 text-muted-foreground">
													<EyeOffIcon class="size-3.5" />{m.modal_hidden()}
												</span>
											{:else}
												{field.value}
											{/if}
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</section>

					<!-- Step 2: only when the date of birth is hidden -->
					{#if hideBirthdate}
						<section class="grid gap-3">
							<!-- Number and heading on one line; the hint below, flush with the left edge. -->
							<div class="grid gap-1.5">
								<div class="flex items-center gap-3">
									<span
										class="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
										>2</span
									>
									<h3 class="font-semibold">{m.modal_protocol()}</h3>
								</div>
								<p class="text-sm text-muted-foreground">{m.modal_method_hint()}</p>
							</div>
							<!-- Both methods look and read the same: the UX must not favour either. -->
							<RadioGroup.Root
								value={zkProtocol}
								onValueChange={(value) => (zkProtocol = value as VerificationProtocol)}
								class="grid grid-cols-2 gap-3"
							>
								{#each ZK_PROTOCOLS as value (value)}
									<Label
										for="protocol-{value}"
										class="flex cursor-pointer items-center gap-3 rounded-lg p-3 font-medium ring-1 ring-border hover:bg-accent/40 {zkProtocol ===
										value
											? 'ring-2 ring-primary'
											: ''}"
									>
										<RadioGroup.Item {value} id="protocol-{value}" />
										{protocolLabel(value)}
									</Label>
								{/each}
							</RadioGroup.Root>
							{#if payload}
								<p class="flex items-center gap-2 text-sm text-emerald-400">
									<CircleCheckIcon class="size-4" />{m.modal_proof_ready()}
								</p>
							{:else}
								<Button
									variant="outline"
									disabled={!canGenerateProof || generatingProof}
									onclick={generateProof}
									class="w-fit"
								>
									{generatingProof ? m.modal_generating() : m.modal_generate()}
								</Button>
							{/if}
						</section>
					{/if}
				</div>

				<!-- What the server will receive: a plain sentence, then the exact payload. -->
				<aside
					class="flex w-64 min-w-64 flex-col gap-3 rounded-lg bg-muted/40 p-4 ring-1 ring-border"
				>
					<h3 class="flex items-center gap-2 font-semibold">
						<SendIcon class="size-4" />{m.modal_payload_title()}
					</h3>
					<p class="text-sm">{sendSummary}</p>
					{#if payload}
						<pre
							class="min-h-0 flex-1 overflow-auto rounded-md bg-background/60 p-3 text-xs break-all whitespace-pre-wrap">{JSON.stringify(
								payload,
								null,
								2
							)}</pre>
					{/if}
				</aside>
			</div>

			<Dialog.Footer>
				<Button size="lg" disabled={!canSubmit} onclick={submitProof} class="w-full">
					{submitting
						? m.modal_submitting()
						: hideBirthdate
							? m.modal_submit_proof()
							: m.modal_submit_birthdate()}
				</Button>
			</Dialog.Footer>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
