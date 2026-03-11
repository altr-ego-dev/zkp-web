<script lang="ts">
	import { PUBLIC_API_URL } from '$env/static/public';
  import { Button } from '$lib/components/ui/button';
  import * as Card from '$lib/components/ui/card';
  import { Input } from '$lib/components/ui/input';
  import { Label } from '$lib/components/ui/label';
  import * as RadioGroup from '$lib/components/ui/radio-group';
	import { VerificationProtocol } from '$lib/enums/verification-protocol.enum';

  let birthdate = '1996-06-23';
  let protocol = VerificationProtocol.LEGACY;
  let proof = '';

  function generateProof() {
    // TODO: wire up actual proof generation
    proof = JSON.stringify({ protocol, birthdate, placeholder: 'proof-data' }, null, 2);
  }

  export async function verifyProof() {
    const url = `${PUBLIC_API_URL}/verification/${protocol}/verify`;
    console.log("url:", url);
    console.log("proof:", proof);

    /* const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(proof),
    });
    return response.json(); */
  }
</script>

<div class="flex items-start justify-center gap-6 p-6 min-h-screen pt-[25vh]">
  <Card.Root class="w-full max-w-md">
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
          <Input id="birthdate" type="date" bind:value={birthdate} />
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

  <Card.Root class="w-full max-w-md flex flex-col">
    <Card.Header>
      <Card.Title>Proof Result</Card.Title>
      <Card.Description>
        Generated proof data will appear here.
      </Card.Description>
    </Card.Header>
    <Card.Content class="flex-1">
      <pre class="h-full rounded-md bg-muted p-4 text-sm overflow-auto whitespace-pre-wrap break-all">
        {proof || 'No proof generated yet.'}
      </pre>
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