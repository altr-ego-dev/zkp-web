<script lang="ts">
	import { PUBLIC_API_URL } from '$env/static/public';
  import { Button } from '$lib/components/ui/button';
  import * as Card from '$lib/components/ui/card';
  import { Label } from '$lib/components/ui/label';
  import * as RadioGroup from '$lib/components/ui/radio-group';
	import { VerificationProtocol } from '$lib/enums/verification-protocol.enum';
	import { generateSnarkProof } from '$lib/provers/snark';
  import DateOfBirthPicker from '$lib/components/ui/date-of-birth-picker/date-of-birth-picker.svelte';
  import { CalendarDate } from '@internationalized/date';
  import { today, getLocalTimeZone } from '@internationalized/date';
  import { toast } from 'svelte-sonner';
	import type { VerificationResponseDto } from '$lib/dto/verification-response.dto';
	import { VerificationFailReason } from '$lib/enums/verification-fail-reason.enum';

  let birthdate: CalendarDate = today(getLocalTimeZone());
  let protocol = VerificationProtocol.LEGACY;
  let proof: any;

  async function generateProof() {
    if (protocol === VerificationProtocol.LEGACY) {
      proof = {
        birthYear: birthdate?.year,
        birthMonth: birthdate?.month,
        birthDay: birthdate?.day
      };
      return;
    }

    if (protocol === VerificationProtocol.SNARK) {
      const result = await generateSnarkProof(birthdate);
      proof = result;
      return;
    }

    if (protocol === VerificationProtocol.STARK) {
      toast.error("Not implemented yet");
      return;
    }
  }

  async function verifyProof() {
    if (protocol === VerificationProtocol.STARK) {
      toast.error("Not implemented yet");
      return;
    }

    const url = `${PUBLIC_API_URL}/verify/${protocol}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(proof),
    });

    const message: VerificationResponseDto = await response.json();
    const description = `Protocol: ${message.protocol.toUpperCase()}\nVerification time: ${message?.verificationTimeMs?.toFixed(3)} ms\nProof size: ${message.proofSizeBytes} b`;

    if (message.valid) {
      toast.success(
        `Proof verification successful.`,
        { description }
      );
      return;
    }

    if (!message.valid) {
      const reason = message.reason === VerificationFailReason.INVALID_OUTPUT ? 'birthdate' : 'proof';
      toast.error(
        `Proof verification unsuccessful: ${reason} is invalid.`,
        { description }
      );
      return;
    }
  }
</script>

<div class="grid grid-cols-2 gap-6 p-6 min-h-screen place-content-center max-w-4xl mx-auto">
  <Card.Root>
    <Card.Header>
      <Card.Title>Age Verification</Card.Title>
      <Card.Description>
        Prove you meet the minimum age requirement without revealing your birthdate.
      </Card.Description>
    </Card.Header>
    <Card.Content>
      <div class="grid gap-4">
        <div class="grid gap-2">
          <Label for="birthdate">Date of Birth</Label>
          <DateOfBirthPicker bind:value={birthdate} />
        </div>
        <div class="grid gap-2">
          <Label>Verification Protocol</Label>
          <RadioGroup.Root bind:value={protocol}>
            <div class="flex items-center gap-2">
              <RadioGroup.Item value={VerificationProtocol.LEGACY} id="legacy" />
              <Label for="legacy" class="font-normal">Legacy</Label>
            </div>
            <div class="flex items-center gap-2">
              <RadioGroup.Item value={VerificationProtocol.SNARK} id="snark" />
              <Label for="snark" class="font-normal">zk-SNARK</Label>
            </div>
            <div class="flex items-center gap-2">
              <RadioGroup.Item value={VerificationProtocol.STARK} id="stark" />
              <Label for="stark" class="font-normal">zk-STARK</Label>
            </div>
          </RadioGroup.Root>
        </div>
      </div>
    </Card.Content>
    <Card.Footer>
      <Button class="w-full" disabled={!birthdate} onclick={generateProof}>
        Generate Proof
      </Button>
    </Card.Footer>
  </Card.Root>

  <Card.Root>
    <Card.Header>
      <Card.Title>Proof Result</Card.Title>
      <Card.Description>
        Generated proof data will appear here.
      </Card.Description>
    </Card.Header>
    <Card.Content class="flex-1">
      <pre
        class="max-h-42 rounded-md bg-muted p-4 text-sm overflow-auto whitespace-pre-wrap break-all"
      >{JSON.stringify(proof, null, 2) || 'No proof generated yet.'}</pre>
    </Card.Content>
    {#if proof}
      <Card.Footer>
        <Button class="w-full" variant="outline" onclick={verifyProof}>
          Verify Proof
        </Button>
      </Card.Footer>
    {/if}
  </Card.Root>
</div>