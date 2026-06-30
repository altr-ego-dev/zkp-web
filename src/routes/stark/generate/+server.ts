import { json, error } from '@sveltejs/kit';
import { instantiateScript } from '@guildofweavers/genstark';
import { AGE_VERIFIER_SOURCE, buildProverParams } from '@altr-ego-dev/zkp-artifacts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request }) => {
  const { birthdate } = await request.json();

  const now = new Date();
  const currentDate = {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };

  let params;
  try {
    params = buildProverParams(birthdate, currentDate);
  } catch {
    error(400, 'Person does not meet minimum age requirement');
  }

  const stark = instantiateScript(Buffer.from(AGE_VERIFIER_SOURCE));
  const proof = stark.prove(params.assertions, params.inputs);
  const serialized = stark.serialize(proof);

  return json({
    proof: serialized.toString('base64'),
    currentDay: currentDate.day,
    currentMonth: currentDate.month,
    currentYear: currentDate.year
  });
};
