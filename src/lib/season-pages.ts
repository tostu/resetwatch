/** Per-season pages (`/seasons/[slug]`). Dates come from the season list in resets.ts. */
import { seasonAt, seasonByIndex, type SeasonRef } from './resets';

const WEEK = 7 * 86_400_000;

export interface SeasonPage {
	slug: string;
	/** 0-based index into the season list in resets.ts. */
	index: number;
	/** False while the start date is only an estimate (see CONFIG.seasons in resets.ts). */
	confirmed: boolean;
}

export const SEASON_PAGES: SeasonPage[] = [
	// Archive: past seasons answer "when did season N end" searches.
	{ slug: '2026-season-1', index: 0, confirmed: true },
	{ slug: '2026-season-2', index: 1, confirmed: true },
	{ slug: '2026-season-3', index: 2, confirmed: true },
	{ slug: '2026-season-4', index: 3, confirmed: true },
	{ slug: '2026-season-5', index: 4, confirmed: true },
	{ slug: '2026-season-6', index: 5, confirmed: true },
	{ slug: '2027-season-1', index: 6, confirmed: false }
];

export function seasonPage(slug: string): SeasonPage | undefined {
	return SEASON_PAGES.find((s) => s.slug === slug);
}

/** Slug of the season's page, if it has one. */
export function seasonSlug(ref: SeasonRef): string | undefined {
	return SEASON_PAGES.find((s) => s.index === ref.index)?.slug;
}

export interface SeasonDetail {
	page: SeasonPage;
	season: SeasonRef;
	weeks: number;
	/** The end is the next season's start, so it is only as firm as that date. */
	endConfirmed: boolean;
	/** `Overwatch 2026 Season 6`. */
	name: string;
	prev?: SeasonRef;
	next: SeasonRef;
}

export function seasonDetail(page: SeasonPage): SeasonDetail {
	const season = seasonByIndex(page.index);
	return {
		page,
		season,
		weeks: Math.round((season.end - season.start) / WEEK),
		name: `Overwatch ${season.year} Season ${season.number}`,
		endConfirmed: SEASON_PAGES.find((s) => s.index === page.index + 1)?.confirmed ?? false,
		prev: page.index > 0 ? seasonByIndex(page.index - 1) : undefined,
		next: seasonByIndex(page.index + 1)
	};
}

/** Fixed-zone date for static text, e.g. `Tuesday, December 8, 2026`. */
export function longDate(ts: number, tz: string): string {
	return new Intl.DateTimeFormat('en-US', {
		timeZone: tz,
		weekday: 'long',
		year: 'numeric',
		month: 'long',
		day: 'numeric'
	}).format(new Date(ts));
}

/** `11 AM PT / 2 PM ET`, the way the reset time is usually quoted. */
export function resetClock(ts: number): string {
	const t = (tz: string) =>
		new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' })
			.format(new Date(ts))
			.replace(':00', '');
	return `${t('America/Los_Angeles')} PT / ${t('America/New_York')} ET`;
}

const ET = 'America/New_York';

/** `Dec 8, 2026` in ET, the calendar day the reset falls on in the US. */
export function shortDate(ts: number, withYear = true): string {
	return new Intl.DateTimeFormat('en-US', {
		timeZone: ET,
		month: 'short',
		day: 'numeric',
		...(withYear ? { year: 'numeric' } : {})
	}).format(new Date(ts));
}

/** `Dec 8, 2026`, or `Expected Feb 9, 2027` while the date is an estimate. */
function dated(ts: number, confirmed: boolean): string {
	return confirmed ? shortDate(ts) : `Expected ${shortDate(ts)}`;
}

/**
 * The date goes into the title: searchers want the answer, and the result snippet should give it.
 * Upcoming seasons lead with the start, live ones with the end, past ones with the full range.
 * The year sits in the date, so `Season 1` of 2026 and 2027 stay apart.
 */
/** `Overwatch Season 5 (A Grim Doctrine)`: the season name is what many people search for. */
function withSeasonName(base: string, d: SeasonDetail): string {
	return d.season.title ? `${base} (${d.season.title})` : base;
}

export function seasonTitle(d: SeasonDetail, now = Date.now()): string {
	const short = withSeasonName(`Overwatch Season ${d.season.number}`, d);
	if (d.season.end <= now) {
		const sameYear =
			new Date(d.season.start).getUTCFullYear() === new Date(d.season.end).getUTCFullYear();
		return `${withSeasonName(d.name, d)} Dates: ${shortDate(d.season.start, !sameYear)} – ${shortDate(d.season.end)} | Resetwatch`;
	}
	if (d.season.start <= now) {
		return d.endConfirmed
			? `${short} End Date: ${shortDate(d.season.end)} · Countdown | Resetwatch`
			: `${short} End Date (${dated(d.season.end, false)}) · Countdown | Resetwatch`;
	}
	return d.page.confirmed
		? `${short} Release Date: ${shortDate(d.season.start)} · Countdown | Resetwatch`
		: `${short} Release Date (${dated(d.season.start, false)}) | Resetwatch`;
}

/** True once Blizzard has confirmed the start of the season at this index. */
export function startConfirmed(index: number): boolean {
	return SEASON_PAGES.find((s) => s.index === index)?.confirmed ?? false;
}

/** `/seasons` hub: answers "when is the next season" with the date right in the result. */
export function seasonsHubTitle(now = Date.now()): string {
	const next = seasonByIndex(seasonAt(now).index + 1);
	return `When Is the Next Overwatch Season? Season ${next.number}: ${dated(next.start, startConfirmed(next.index))} | Resetwatch`;
}

export function seasonsHubDescription(now = Date.now()): string {
	const cur = seasonAt(now);
	const next = seasonByIndex(cur.index + 1);
	const verb = startConfirmed(next.index) ? 'starts' : 'is expected to start';
	return `Overwatch Season ${cur.number} ends and Season ${next.number} ${verb} on ${longDate(next.start, ET)} at ${resetClock(next.start)}. Live countdown, week-by-week progress and the next season dates in your local time.`;
}

/**
 * Hand-curated press reports for a season that has no official overview yet. Shown only while the
 * ingest has no Blizzard post for the season; remove the entry once the season is live.
 * Keep every item sourced, and say when something is not confirmed.
 */
export interface PressNote {
	text: string;
	source: { name: string; url: string };
}

export const PRESS_NOTES: Record<string, { asOf: string; notes: PressNote[] }> = {
	'2026-season-6': {
		asOf: '2026-11-26',
		notes: [
			{
				text: 'The December 8 start date comes from the Battle Pass timer shown in the game.',
				source: {
					name: 'Dexerto',
					url: 'https://www.dexerto.com/wikis/overwatch/overwatch-season-6-update/'
				}
			},
			{
				text: 'A new damage hero, reported as Hudson, is expected. Blizzard has not confirmed the hero yet; a reveal around the OWCS World Finals (December 2 to 6) is likely.',
				source: {
					name: 'Dexerto',
					url: 'https://www.dexerto.com/wikis/overwatch/overwatch-season-6-update/'
				}
			},
			{
				text: '6v6 Role Queue (two tanks, two damage, two support) is reported to return as a test for the first four weeks of the season.',
				source: {
					name: 'Dexerto',
					url: 'https://www.dexerto.com/wikis/overwatch/overwatch-season-6-update/'
				}
			},
			{
				text: 'As every season: a new Battle Pass with a Mythic skin, balance changes, and new events.',
				source: {
					name: 'Dexerto',
					url: 'https://www.dexerto.com/wikis/overwatch/overwatch-season-6-update/'
				}
			}
		]
	}
};

export function seasonDescription(d: SeasonDetail, now = Date.now()): string {
	const s = longDate(d.season.start, 'America/New_York');
	const e = longDate(d.season.end, 'America/New_York');
	const named = withSeasonName(d.name, d);
	if (d.season.end <= now) {
		return `When did ${named} end? It ran from ${s} to ${e} (${d.weeks} weeks), start and end at the weekly reset.`;
	}
	const verb = d.page.confirmed ? 'starts' : 'is expected to start';
	const endVerb = d.endConfirmed ? 'ends' : 'ends around';
	return `When does ${named} start? It ${verb} ${s} and ${endVerb} ${e} (${d.weeks} weeks). Live countdown in your local time.`;
}

export function startAnswer(d: SeasonDetail, now = Date.now()): string {
	const when = `${longDate(d.season.start, 'America/New_York')} at ${resetClock(d.season.start)}`;
	if (d.season.start <= now) return `${d.name} started on ${when}, at the weekly reset.`;
	return d.page.confirmed
		? `${d.name} starts on ${when}, at the weekly reset.`
		: `${d.name} is expected to start on ${when}, at the weekly reset. This date is an estimate until Blizzard confirms it.`;
}

export function endAnswer(d: SeasonDetail, now = Date.now()): string {
	const when = `${longDate(d.season.end, 'America/New_York')} at ${resetClock(d.season.end)}`;
	if (d.season.end <= now) {
		return `${d.name} ended on ${when}, when the next season began. It ran ${d.weeks} weeks.`;
	}
	return d.endConfirmed
		? `${d.name} ends on ${when}, when the next season begins. It runs ${d.weeks} weeks.`
		: `${d.name} is expected to end on ${when}, when the next season begins. It runs ${d.weeks} weeks. This date is an estimate until Blizzard confirms the next season.`;
}
