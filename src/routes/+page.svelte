<script lang="ts">
  import { PUBLIC_API_URL } from '$env/static/public';
  import { Button } from '$lib/components/ui/button';
  import * as Dialog from '$lib/components/ui/dialog';
  import { Checkbox } from '$lib/components/ui/checkbox';
  import { Input } from '$lib/components/ui/input';
  import { Label } from '$lib/components/ui/label';
  import * as RadioGroup from '$lib/components/ui/radio-group';
  import DateOfBirthPicker from '$lib/components/ui/date-of-birth-picker/date-of-birth-picker.svelte';
  import { VerificationProtocol } from '$lib/enums/verification-protocol.enum';
  import { generateSnarkProof } from '$lib/provers/snark';
  import { generateStarkProof } from '$lib/provers/stark';
  import { today, getLocalTimeZone } from '@internationalized/date';
  import type { CalendarDate } from '@internationalized/date';
  import { toast } from 'svelte-sonner';
  import type { RegisterLegacyRequestDto, RegisterSnarkRequestDto, RegisterStarkRequestDto } from '$lib/dto/register-request.dto';
  import type { RegisterResponseDto } from '$lib/dto/register-response.dto';
  import { VerificationFailReason } from '$lib/enums/verification-fail-reason.enum';

  let firstName = $state('');
  let lastName = $state('');
  let birthdate: CalendarDate = $state(today(getLocalTimeZone()));
  let email = $state('');
  let password = $state('');
  let confirmPassword = $state('');

  let modalOpen = $state(false);
  let protocol = $state<VerificationProtocol>(VerificationProtocol.LEGACY);
  let hideBirthdate = $state(false);
  let proof: any = $state(null);
  let generatingProof = $state(false);

  const isZkp = $derived(
    protocol === VerificationProtocol.SNARK || protocol === VerificationProtocol.STARK
  );
  const canGenerateProof = $derived(isZkp && hideBirthdate && !proof);
  const canVerifyAndRegister = $derived(
    protocol === VerificationProtocol.LEGACY || (isZkp && !!proof)
  );

  function openModal() {
    const threshold = today(getLocalTimeZone()).subtract({ years: 18 });
    if (birthdate.compare(threshold) > 0) {
      toast.error('You must be at least 18 years old to register.');
      return;
    }
    protocol = VerificationProtocol.LEGACY;
    hideBirthdate = false;
    proof = null;
    modalOpen = true;
  }

  function onProtocolChange(value: string) {
    protocol = value as VerificationProtocol;
    proof = null;
    if (!isZkp) {
      hideBirthdate = false;
    }
  }

  function onHideBirthdateChange(checked: boolean | 'indeterminate') {
    hideBirthdate = checked === true;
    proof = null;
  }

  async function generateProof() {
    generatingProof = true;
    try {
      if (protocol === VerificationProtocol.SNARK) {
        proof = await generateSnarkProof(birthdate);
      } else if (protocol === VerificationProtocol.STARK) {
        proof = await generateStarkProof(birthdate);
      }
    } catch (e: any) {
      toast.error(e?.message ?? 'Failed to generate proof');
    } finally {
      generatingProof = false;
    }
  }

  async function verifyAndRegister() {
    const url = `${PUBLIC_API_URL}/register/${protocol}`;
    const body: RegisterLegacyRequestDto | RegisterSnarkRequestDto | RegisterStarkRequestDto =
      protocol === VerificationProtocol.LEGACY
        ? { firstName, lastName, email, password, birthdateProof: { birthYear: birthdate.year, birthMonth: birthdate.month, birthDay: birthdate.day } }
        : { firstName, lastName, email, password, birthdateProof: proof };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const result: RegisterResponseDto = await response.json();
    const description = [
      `Protocol: ${result.protocol.toUpperCase()}`,
      result.verificationTimeMs != null ? `Verification time: ${result.verificationTimeMs.toFixed(3)} ms` : null,
      result.proofSizeBytes != null ? `Proof size: ${result.proofSizeBytes} b` : null,
    ].filter(Boolean).join('\n');

    if (!result.valid) {
      const reason = result.reason === VerificationFailReason.INVALID_OUTPUT ? 'birthdate' : 'proof';
      toast.error(`Verification failed: ${reason} is invalid.`, { description });
      return;
    }

    if (!result.registered) {
      toast.error('Registration failed.', { description });
      return;
    }

    toast.success('Registered successfully.', { description });
    modalOpen = false;
  }

  const formValid = $derived(
    !!firstName && !!lastName && !!birthdate && !!email && !!password && password === confirmPassword
  );
</script>

<div class="min-h-screen flex items-center justify-center p-6">
  <div class="w-full max-w-md grid gap-6">
    <div class="grid gap-1">
      <h1 class="text-2xl font-semibold">Create an account</h1>
      <p class="text-sm text-muted-foreground">Fill in your details to register.</p>
    </div>

    <form class="grid gap-4" onsubmit={(e) => { e.preventDefault(); if (formValid) openModal(); }}>
      <div class="grid grid-cols-2 gap-4">
        <div class="grid gap-2">
          <Label for="firstName">First name</Label>
          <Input id="firstName" name="given-name" bind:value={firstName} placeholder="Jane" autocomplete="given-name" />
        </div>
        <div class="grid gap-2">
          <Label for="lastName">Last name</Label>
          <Input id="lastName" name="family-name" bind:value={lastName} placeholder="Doe" autocomplete="family-name" />
        </div>
      </div>

      <div class="grid gap-2">
        <Label for="dob">Date of birth</Label>
        <DateOfBirthPicker bind:value={birthdate} />
      </div>

      <div class="grid gap-2">
        <Label for="email">Email</Label>
        <Input id="email" name="email" type="email" bind:value={email} placeholder="jane@example.com" autocomplete="email" />
      </div>

      <div class="grid gap-2">
        <Label for="password">Password</Label>
        <Input id="password" name="new-password" type="password" bind:value={password} autocomplete="new-password" />
      </div>

      <div class="grid gap-2">
        <Label for="confirmPassword">Confirm password</Label>
        <Input id="confirmPassword" name="confirm-password" type="password" bind:value={confirmPassword} autocomplete="new-password" />
      </div>

      <Button type="submit" class="w-full" disabled={!formValid}>
        Continue
      </Button>
    </form>
  </div>
</div>

<Dialog.Root bind:open={modalOpen}>
  <Dialog.Portal>
    <Dialog.Overlay />
    <Dialog.Content class="sm:max-w-2xl">
      <Dialog.Header>
        <Dialog.Title>Privacy options</Dialog.Title>
        <Dialog.Description>
          Choose which data to share publicly. You may hide your date of birth using a zero-knowledge proof.
        </Dialog.Description>
      </Dialog.Header>

      <div class="flex gap-6 py-4">
        <!-- Left: field list + protocol -->
        <div class="grid gap-4 flex-1 min-w-0">
          <!-- Field list -->
          <div class="grid gap-2">
            {#each [
              { label: 'First name', value: firstName, enabled: false },
              { label: 'Last name', value: lastName, enabled: false },
              { label: 'Date of birth', value: `${birthdate.year}-${String(birthdate.month).padStart(2, '0')}-${String(birthdate.day).padStart(2, '0')}`, enabled: isZkp, checked: hideBirthdate, onchange: onHideBirthdateChange },
              { label: 'Email', value: email, enabled: false },
            ] as field}
              <div class="flex items-center gap-3">
                <Checkbox
                  id={field.label}
                  checked={field.checked ?? false}
                  disabled={!field.enabled}
                  onCheckedChange={field.onchange}
                />
                <div class="flex flex-1 items-center justify-between gap-2">
                  <Label for={field.label} class="font-normal text-muted-foreground">{field.label}</Label>
                  <span class="text-sm">{field.value}</span>
                </div>
              </div>
            {/each}
          </div>

          <!-- Protocol selection -->
          <div class="grid gap-2">
            <Label>Verification protocol</Label>
            <RadioGroup.Root value={protocol} onValueChange={onProtocolChange}>
              <div class="flex items-center gap-2">
                <RadioGroup.Item value={VerificationProtocol.LEGACY} id="modal-legacy" />
                <Label for="modal-legacy" class="font-normal">Legacy</Label>
              </div>
              <div class="flex items-center gap-2">
                <RadioGroup.Item value={VerificationProtocol.SNARK} id="modal-snark" />
                <Label for="modal-snark" class="font-normal">zk-SNARK</Label>
              </div>
              <div class="flex items-center gap-2">
                <RadioGroup.Item value={VerificationProtocol.STARK} id="modal-stark" />
                <Label for="modal-stark" class="font-normal">zk-STARK</Label>
              </div>
            </RadioGroup.Root>
          </div>
        </div>

        <!-- Right: proof panel -->
        <div class="w-px bg-border shrink-0"></div>
        <div class="grid gap-2 w-64 min-w-64 content-start">
          <Label>What we'll send</Label>
          <pre class="h-64 rounded-md bg-muted p-3 text-xs overflow-auto whitespace-pre-wrap break-all">{#if protocol === VerificationProtocol.LEGACY}
{JSON.stringify({ birthYear: birthdate.year, birthMonth: birthdate.month, birthDay: birthdate.day }, null, 2)}
{:else if proof}
{JSON.stringify(proof, null, 2)}
{:else}
Generate a proof to see what will be sent.
{/if}</pre>
        </div>
      </div>

      <Dialog.Footer class="flex-col gap-2 sm:flex-col">
        <Button
          variant="outline"
          disabled={!canGenerateProof || generatingProof}
          onclick={generateProof}
          class="w-full"
        >
          {generatingProof ? 'Generating…' : 'Generate proof of legal age'}
        </Button>
        <Button
          disabled={!canVerifyAndRegister}
          onclick={verifyAndRegister}
          class="w-full"
        >
          Verify and register
        </Button>
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
