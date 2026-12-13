<script lang="ts">
	import Landing from '#lib/dartwork/object-site/site/pages/Landing.svelte';
	import { afterNavigate } from '$app/navigation';
	import { PIECES, type Pieces } from '#lib/dartwork/object-site/media.js';

	// The query is read in the browser: the page is written out ahead of time, without one.
	let pieces = $state<Pieces>('now');
	afterNavigate(() => {
		const asked = new URLSearchParams(location.search).get('pieces');
		pieces = PIECES.find((p) => p === asked) ?? 'now';
	});
</script>

<Landing {pieces} />
