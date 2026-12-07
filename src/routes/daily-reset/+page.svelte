<script lang="ts">
	import { resolve } from '$app/paths';
	import { clock } from '../../lib/now.svelte';
	import { CONFIG, coarse, formatLocal, nextOccurrence } from '../../lib/resets';
	import { breadcrumbJsonLd, jsonLdScript } from '../../lib/seo';
	import { displayZone } from '../../lib/timezone.svelte';
	import PageHero from '#lib/components/PageHero.svelte';

	const TITLE = 'Overwatch Daily Reset Time: Why There Is No Fixed Time | Resetwatch';
	const DESCRIPTION =
		'There is no global Overwatch daily reset time: your daily challenges run on their own timer. Where to find it, and the weekly reset (Tue 2 PM ET / 11 AM PT) that is the same for everyone.';

	/** Visible on the page and emitted as FAQPage JSON-LD: keep both in sync via this list. */
	const FAQ = [
		{
			q: 'What time is the Overwatch daily reset?',
			a: 'There is no single daily reset time in Overwatch. Your daily challenges have their own timer, so the time differs from player to player. The timer on the challenges screen in the game shows when yours refresh.'
		},
		{
			q: 'Why do some sites give a fixed daily reset time?',
			a: 'Blizzard has not published a fixed daily reset time, so any single hour you read is a guess or comes from one player’s timer. The timer in your own challenges screen is the only exact source.'
		},
		{
			q: 'What resets at the same time for everyone?',
			a: 'The weekly reset, every Tuesday at 11 AM Pacific / 2 PM Eastern. Weekly challenges, the shop rotation, new seasons, events and patches all go live then.'
		}
	];

	$effect(() => clock.start());

	const next = $derived(nextOccurrence(CONFIG.weekly, clock.now));
</script>

<svelte:head>
	<title>{TITLE}</title>
	<meta name="description" content={DESCRIPTION} />
	<meta property="og:title" content={TITLE} />
	<meta property="og:description" content={DESCRIPTION} />
	<meta name="twitter:title" content={TITLE} />
	<meta name="twitter:description" content={DESCRIPTION} />
	{@html jsonLdScript({
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: FAQ.map((f) => ({
			'@type': 'Question',
			name: f.q,
			acceptedAnswer: { '@type': 'Answer', text: f.a }
		}))
	})}
	{@html jsonLdScript(
		breadcrumbJsonLd([
			{ name: 'Overwatch Weekly Reset', path: '/' },
			{ name: 'Daily challenge reset', path: '/daily-reset' }
		])
	)}
</svelte:head>

<div class="wrap page">
	<PageHero
		tone="teal"
		glyph="question"
		eyebrow="DAILY CHALLENGES"
		title="DAILY RESET"
		subtitle="IT'S DIFFERENT FOR EVERY PLAYER"
	/>

	<div class="doc">
		<section class="answer">
			<h2 class="sr-only">{FAQ[0].q}</h2>
			<p class="lead">
				<strong>There is no single Overwatch daily reset time.</strong> Your daily challenges have their
				own timer, so the time differs from player to player.
			</p>
			<p>
				That is why Resetwatch shows no daily countdown: it would be wrong for most people. The
				accurate source is your own game.
			</p>
		</section>

		<section>
			<h2>Where do I find my daily challenge timer?</h2>
			<p>
				Open the challenges screen in Overwatch. The timer next to your daily challenges shows how
				long until your own daily challenges are replaced.
			</p>
		</section>

		<section>
			<h2>{FAQ[1].q}</h2>
			<p>{FAQ[1].a}</p>
		</section>

		<section>
			<h2>{FAQ[2].q}</h2>
			<p>
				The weekly reset is the same for every player: <strong
					>every Tuesday at 2 PM ET / 11 AM PT</strong
				>. Weekly challenges, the <a href={resolve('/shop-reset')}>shop rotation</a>, new seasons,
				events and patches all go live then.
			</p>
			<p>
				Next weekly reset in your time zone:
				<strong
					><time datetime={new Date(next).toISOString()}
						>{formatLocal(next, undefined, displayZone.zone)}</time
					></strong
				>
				({coarse(next - clock.now).toLowerCase()} from now).
				<a href={resolve('/reset-time')}>See it by time zone</a>
				or watch the <a href={resolve('/')}>live countdown</a>.
			</p>
		</section>

		<section>
			<nav class="links" aria-label="Related pages">
				<a href={resolve('/')}>Live countdown</a>
				<a href={resolve('/shop-reset')}>Shop reset</a>
				<a href={resolve('/reset-time')}>Reset time by zone</a>
				<a href={resolve('/faq')}>FAQ</a>
			</nav>
		</section>
	</div>
</div>

<style>
	.page {
		padding-block: 24px 48px;
		padding-inline: 16px;
	}
</style>
