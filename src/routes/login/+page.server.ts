import { randomAuthImage } from '$lib/data/auth-images';
import type { PageServerLoad } from './$types';

// Server-only load: its result is sent to the browser, so both render the same random photo.
// (A universal +page.ts load would run again in the browser and pick a different one.)
export const load: PageServerLoad = () => ({ image: randomAuthImage() });
