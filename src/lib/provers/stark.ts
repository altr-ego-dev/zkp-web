import type { CalendarDate } from '@internationalized/date';

export async function generateStarkProof(birthdate: CalendarDate) {
  const response = await fetch('/stark/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      birthdate: {
        year: birthdate.year,
        month: birthdate.month,
        day: birthdate.day,
      },
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message ?? 'Failed to generate STARK proof');
  }

  return response.json();
}
