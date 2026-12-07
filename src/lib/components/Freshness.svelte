<script lang="ts">
	import { DATA_MODIFIED } from '../seo';

	/**
	 * Visible "last updated" line for pages built from the baked D1 data. Most countdown pages on
	 * the web go stale between seasons; this says when the dates were last refreshed and how.
	 */
	const day = new Intl.DateTimeFormat('en-US', {
		timeZone: 'UTC',
		month: 'long',
		day: 'numeric',
		year: 'numeric'
	}).format(new Date(DATA_MODIFIED));
</script>

<p class="fresh">
	<span class="dot" aria-hidden="true"></span>
	Dates updated <time datetime={DATA_MODIFIED}>{day}</time>. Resetwatch checks the official
	Overwatch news and patch notes at least once a day, more often on patch days.
</p>

<style>
	.fresh {
		margin: 0 0 8px;
		font-size: 14px;
		line-height: 1.5;
		color: var(--text-dim);
	}
	.dot {
		display: inline-block;
		width: 8px;
		height: 8px;
		margin-right: 6px;
		border-radius: 50%;
		background: var(--gold);
		vertical-align: 1px;
	}
</style>
