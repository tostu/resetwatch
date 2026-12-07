import { describe, expect, it } from 'vitest';
import {
	seasonDetail,
	seasonPage,
	seasonTitle,
	seasonsHubDescription,
	seasonsHubTitle,
	shortDate
} from './season-pages';
import { eventTitle, eventsHubDescription, type EventPage } from './event-pages';

const NOV_26 = Date.parse('2026-11-26T12:00:00Z');
const JAN_1 = Date.parse('2027-01-01T12:00:00Z');
const MAR_1 = Date.parse('2027-03-01T12:00:00Z');
const d6 = () => seasonDetail(seasonPage('2026-season-6')!);
const d5 = () => seasonDetail(seasonPage('2026-season-5')!);

describe('shortDate', () => {
	it('uses the ET calendar day of the reset', () => {
		// 19:00 UTC Tuesday reset is still Tuesday in New York.
		expect(shortDate(Date.parse('2026-12-08T19:00:00Z'))).toBe('Dec 8, 2026');
		expect(shortDate(Date.parse('2026-12-08T19:00:00Z'), false)).toBe('Dec 8');
	});
});

describe('seasonTitle', () => {
	it('puts the confirmed start date into an upcoming season title', () => {
		expect(seasonTitle(d6(), NOV_26)).toBe(
			'Overwatch Season 6 Release Date: Dec 8, 2026 · Countdown | Resetwatch'
		);
	});

	it('marks an estimated end date of a live season as expected', () => {
		expect(seasonTitle(d6(), JAN_1)).toBe(
			'Overwatch Season 6 End Date (Expected Feb 9, 2027) · Countdown | Resetwatch'
		);
	});

	it('gives a confirmed end date of a live season plainly, with the season name', () => {
		expect(seasonTitle(d5(), NOV_26)).toBe(
			'Overwatch Season 5 (A Grim Doctrine) End Date: Dec 8, 2026 · Countdown | Resetwatch'
		);
	});

	it('shows the full range for a past season, with both years when they differ', () => {
		expect(seasonTitle(d5(), MAR_1)).toBe(
			'Overwatch 2026 Season 5 (A Grim Doctrine) Dates: Oct 6 – Dec 8, 2026 | Resetwatch'
		);
		expect(seasonTitle(d6(), MAR_1)).toBe(
			'Overwatch 2026 Season 6 Dates: Dec 8, 2026 – Feb 9, 2027 | Resetwatch'
		);
	});
});

describe('seasons hub', () => {
	it('answers "when is the next season" in the title', () => {
		expect(seasonsHubTitle(NOV_26)).toBe(
			'When Is the Next Overwatch Season? Season 6: Dec 8, 2026 | Resetwatch'
		);
		expect(seasonsHubTitle(JAN_1)).toBe(
			'When Is the Next Overwatch Season? Season 1: Expected Feb 9, 2027 | Resetwatch'
		);
	});

	it('names both seasons and the start in the description', () => {
		const desc = seasonsHubDescription(NOV_26);
		expect(desc).toContain('Season 5 ends and Season 6 starts on Tuesday, December 8, 2026');
		expect(desc).toContain('11 AM PT / 2 PM ET');
		expect(seasonsHubDescription(JAN_1)).toContain('is expected to start');
	});
});

describe('event titles and hub description', () => {
	const ev = (name: string, start: string | undefined, end: string): EventPage => ({
		slug: name.toLowerCase(),
		name,
		startsAt: start ? Date.parse(start) : undefined,
		endsAt: Date.parse(end)
	});
	const drives = ev('Drives', '2026-12-03T19:00:00Z', '2026-12-07T19:00:00Z');
	const reign = ev('Taking Reign', '2026-11-03T19:00:00Z', '2026-12-08T19:00:00Z');

	it('leads with the start date before an event begins, the end date after', () => {
		expect(eventTitle(drives, NOV_26)).toBe(
			'Overwatch Drives Start Date: Dec 3, 2026 · Countdown | Resetwatch'
		);
		expect(eventTitle(reign, NOV_26)).toBe(
			'Overwatch Taking Reign End Date: Dec 8, 2026 · Countdown | Resetwatch'
		);
	});

	it('does not double the brand when the event name has it', () => {
		const collab = ev('Overwatch x EVE Protocol', '2026-11-17T19:00:00Z', '2026-12-08T19:00:00Z');
		expect(eventTitle(collab, NOV_26)).toBe(
			'Overwatch x EVE Protocol End Date: Dec 8, 2026 · Countdown | Resetwatch'
		);
	});

	it('lists live events, soonest end first, and falls back when nothing is live', () => {
		expect(eventsHubDescription([drives, reign], NOV_26, 'fallback')).toBe(
			'Live now in Overwatch: Taking Reign (ends Dec 8). Countdowns for every current and upcoming event and season, in your local time.'
		);
		expect(eventsHubDescription([drives], NOV_26, 'fallback')).toBe('fallback');
	});
});
