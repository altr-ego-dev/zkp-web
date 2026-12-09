import type { Locale } from '$lib/paraglide/runtime';
import eventsJson from './events.json';

/** A fictional 18+ festival event. All events are static: there is no events API. */
export interface FestivalEvent {
	slug: string;
	name: string;
	/** ISO 8601 with offset, e.g. "2027-07-16T18:00:00+02:00". */
	date: string;
	/** A real Slovenian city; venues are fictional and not named. */
	location: string;
	priceEur: number;
	description: Record<Locale, string>;
	/** Large photo (1920 px wide, event page), local asset in /static: "/images/events/<slug>.webp". */
	imageUrl?: string;
	/** Small photo (800 px wide, event cards): "/images/events/<slug>-sm.webp". */
	imageSmUrl?: string;
}

const EVENTS: FestivalEvent[] = (eventsJson satisfies FestivalEvent[]).toSorted((a, b) =>
	a.date.localeCompare(b.date)
);

/** All events, soonest first. */
export function getEvents(): FestivalEvent[] {
	return EVENTS;
}

export function getEventBySlug(slug: string): FestivalEvent | undefined {
	return EVENTS.find((event) => event.slug === slug);
}
