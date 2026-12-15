<script lang="ts">
	import {
		Pane,
		PaneGroup,
		PaneResizer,
		type PaneAPI,
		type PaneProps,
		type PaneGroupProps,
	} from "$lib/index.js";

	let { group, first, second }: { group: PaneGroupProps; first: PaneProps; second?: PaneProps } =
		$props();
	let pane: PaneAPI;
	export function getPane() {
		return pane;
	}
</script>

<PaneGroup {...group}>
	<Pane bind:this={pane} id="first" {...first} />
	<PaneResizer />
	<Pane {...second} />
</PaneGroup>
