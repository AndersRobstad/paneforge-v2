import type { PaneState } from "$lib/paneforge.svelte.js";

/**
 * A utility function that calculates the `aria-valuemax`, `aria-valuemin`,
 * and `aria-valuenow` values for a pane based on its layout and constraints.
 */
export function calculateAriaValues({
	layout,
	panesArray,
	pivotIndices,
}: {
	layout: number[];
	panesArray: PaneState[];
	pivotIndices: number[];
}) {
	let currentMinSize = 0;
	let currentMaxSize = 100;
	let totalMinSize = 0;
	let totalMaxSize = 0;

	const firstIndex = pivotIndices[0];

	// A pane's effective min/max sizes also need to account for other pane's sizes.
	for (let i = 0; i < panesArray.length; i++) {
		const {
			collapsible,
			collapsedSize = 0,
			maxSize = 100,
			minSize = 0,
		} = panesArray[i].constraints;
		// The separator can reach the collapsed size on either side of the handle.
		const minimum = collapsible ? Math.min(collapsedSize, minSize) : minSize;

		if (i === firstIndex) {
			currentMinSize = minimum;
			currentMaxSize = maxSize;
		} else {
			totalMinSize += minimum;
			totalMaxSize += maxSize;
		}
	}

	const valueMax = Math.min(currentMaxSize, 100 - totalMinSize);
	const valueMin = Math.max(currentMinSize, 100 - totalMaxSize);

	const valueNow = layout[firstIndex];

	return {
		valueMax,
		valueMin,
		valueNow,
	};
}
