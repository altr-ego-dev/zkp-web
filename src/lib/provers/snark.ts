import * as snarkjs from 'snarkjs';
import wasmUrl from '@altr-ego-dev/zkp-artifacts/snark/wasm?url';
import zkeyUrl from '@altr-ego-dev/zkp-artifacts/snark/zkey?url';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import type { CalendarDate } from '@internationalized/date';

export async function generateSnarkProof(birthdate: CalendarDate) {
  const birth = dayjs(new Date(birthdate.year, birthdate.month - 1, birthdate.day));
  const now = dayjs();

  const input = {
    birthYear: birth.year(),
    birthMonth: birth.month() + 1,
    birthDay: birth.date(),
    currentYear: now.year(),
    currentMonth: now.month() + 1,
    currentDay: now.date(),
  };
  let result;

  try {
    result = await snarkjs.groth16.fullProve(input, wasmUrl, zkeyUrl);
  } catch (e) {
    console.error('Proof generation failed:', e);
  }

  return result;
}