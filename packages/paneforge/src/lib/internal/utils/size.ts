import type { PaneSize } from "../../components/types.js";
import type { PaneState } from "../../paneforge.svelte.js";
import type { Direction } from "../types.js";
import { PRECISION } from "../constants.js";
import { areNumbersAlmostEqual } from "./compare.js";

export function percentage(size: PaneSize, available: number): number;
export function percentage(size: PaneSize | undefined, available: number): number | undefined;
export function percentage(size: PaneSize | undefined, available: number) {
	if (typeof size !== "string") return size;
	const pixels = Number(size.slice(0, -2));
	if (!size.endsWith("px") || !Number.isFinite(pixels) || pixels < 0) {
		throw new RangeError(`Invalid pane size: ${size}`);
	}
	if (!available) return 0;
	return Number(Math.min(100, (pixels / available) * 100).toFixed(PRECISION));
}

// Measuring the panes themselves excludes separators, gaps and group padding.
// Round the sum once so subpixel flex rounding doesn't feed back into layout.
export function measurePanes(panes: PaneState[], direction: Direction) {
	const axis = direction === "horizontal" ? "width" : "height";
	return Math.round(
		panes.reduce((total, pane) => {
			return total + (pane.opts.ref.current?.getBoundingClientRect()[axis] ?? 0);
		}, 0)
	);
}

/** Retain user-adjusted pixel widths and share the rest in the previous proportions. */
export function reflowLayout(
	layout: number[],
	panes: PaneState[],
	from: number,
	to: number,
	expandToSizes: Map<string, number>
) {
	const next = layout.map((size) => Math.max(0, size));
	const flexible: number[] = [];
	let remaining = 100;
	let weight = 0;
	for (const [index, pane] of panes.entries()) {
		const { defaultSize, collapsedSize = 0, collapsible } = pane.declaredConstraints;
		const size = next[index];
		const id = pane.opts.id.current;
		const expanded = expandToSizes.get(id);
		const fixed = typeof defaultSize === "string";
		if (fixed && expanded !== undefined) expandToSizes.set(id, (expanded * from) / to);

		if (collapsible && areNumbersAlmostEqual(size, percentage(collapsedSize, from))) {
			next[index] = percentage(collapsedSize, to);
		} else if (fixed) {
			next[index] = (size * from) / to;
		} else {
			flexible.push(index);
			weight += size;
			continue;
		}
		remaining -= next[index];
	}

	for (const index of flexible) {
		const share = weight > 0 ? next[index] / weight : 1 / flexible.length;
		next[index] = Math.max(0, remaining) * share;
	}
	return next;
}
