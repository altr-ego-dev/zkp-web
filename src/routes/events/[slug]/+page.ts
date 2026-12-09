import { error } from '@sveltejs/kit';
import { getEventBySlug } from '$lib/data/events';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const event = getEventBySlug(params.slug);
	if (!event) error(404, 'Event not found');
	return { event };
};
