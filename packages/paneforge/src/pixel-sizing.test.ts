// @vitest-environment jsdom
import { fireEvent, render } from "@testing-library/svelte";
import { tick } from "svelte";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import PaneGroupTest from "./PaneGroupTest.svelte";
import type { PaneProps } from "$lib/index.js";

const rail = { defaultSize: "84px", minSize: "56px", maxSize: "84px" } satisfies PaneProps;
let width: number;
let measure: () => void;

beforeEach(() => {
	width = 1000;
	// jsdom has no layout. The panes occupy less space than their parent because of the handle.
	vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
		this: HTMLElement
	) {
		return this.hasAttribute("data-pane")
			? new DOMRect(0, 0, width / 2, 250)
			: new DOMRect(0, 0, width + 10, 510);
	});
	vi.stubGlobal(
		"ResizeObserver",
		class {
			constructor(callback: () => void) {
				measure = callback;
			}
			observe() {}
			disconnect() {}
		}
	);
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	vi.useRealTimers();
	localStorage.clear();
});

async function resizeGroup(size: number) {
	width = size;
	measure();
	await tick();
}

it("uses pane space for pixel limits, arrow steps and pointer drags", async () => {
	const onLayoutChange = vi.fn();
	const onResize = vi.fn();
	const { component, getByRole } = render(PaneGroupTest, {
		group: { direction: "horizontal", keyboardResizeBy: "4px", onLayoutChange },
		first: { ...rail, onResize },
	});
	const handle = getByRole("separator");
	const pane = component.getPane();
	expect(pane.getSize()).toBe(8.4);
	await fireEvent.keyDown(handle, { key: "ArrowLeft" });
	expect(onLayoutChange).toHaveBeenLastCalledWith([8, 92]);
	expect(onResize).toHaveBeenLastCalledWith(8, 8.4);
	await fireEvent.mouseDown(handle, { clientX: 80 });
	await fireEvent.mouseMove(document.body, { clientX: 68 });
	await fireEvent.mouseUp(document.body);
	expect(pane.getSize()).toBe(6.8);
	await resizeGroup(2000);
	expect(pane.getSize()).toBe(3.4);
	await fireEvent.keyDown(handle, { key: "Home" });
	expect(pane.getSize()).toBe(2.8);
	await fireEvent.keyDown(handle, { key: "End" });
	expect(pane.getSize()).toBe(4.2);
});

it("uses height in vertical groups and accepts both units in resize()", () => {
	const { component } = render(PaneGroupTest, { group: { direction: "vertical" }, first: rail });
	const pane = component.getPane();
	expect(pane.getSize()).toBe(16.8);
	pane.resize("60px");
	expect(pane.getSize()).toBe(12);
	pane.resize(14);
	expect(pane.getSize()).toBe(14);
});

it("waits for a measurable group and retains its collapsed and expanded pixel sizes", async () => {
	width = 0;
	const onCollapse = vi.fn();
	const onLayoutChange = vi.fn();
	const { component } = render(PaneGroupTest, {
		group: { direction: "horizontal", onLayoutChange },
		first: { ...rail, collapsible: true, collapsedSize: "20px", onCollapse },
	});
	expect(onLayoutChange).not.toHaveBeenCalled();
	await resizeGroup(1000);
	const pane = component.getPane();
	expect(pane.getSize()).toBe(8.4);
	pane.resize("70px");
	pane.collapse();
	expect(pane.getSize()).toBe(2);
	await resizeGroup(0);
	await resizeGroup(2000);
	expect(pane.isCollapsed()).toBe(true);
	expect(pane.getSize()).toBe(1);
	expect(onCollapse).toHaveBeenCalledTimes(1);
	pane.expand();
	expect(pane.getSize()).toBe(3.5);
});

it("restores a saved pixel width in a differently sized group", async () => {
	vi.useFakeTimers();
	const props = { group: { direction: "horizontal", autoSaveId: "rail" }, first: rail } as const;
	const view = render(PaneGroupTest, props);
	view.component.getPane().resize("64px");
	await tick();
	vi.advanceTimersByTime(200);
	view.unmount();
	width = 2000;
	const { component } = render(PaneGroupTest, props);
	expect(component.getPane().getSize()).toBe(3.2);
});

it("keeps numeric defaults proportional and enforces pixel constraints", async () => {
	const { component } = render(PaneGroupTest, {
		group: { direction: "horizontal" },
		first: { defaultSize: 25, minSize: "100px" },
	});
	const pane = component.getPane();
	await resizeGroup(800);
	expect(pane.getSize()).toBe(25);
	await resizeGroup(200);
	expect(pane.getSize()).toBe(50);
});

it("supports pixel resize commands in a percentage-only group without observing it", () => {
	vi.stubGlobal("ResizeObserver", undefined);
	const { component } = render(PaneGroupTest, {
		group: { direction: "horizontal" },
		first: { defaultSize: 25 },
	});
	const pane = component.getPane();
	expect(pane.getSize()).toBe(25);
	pane.resize("100px");
	expect(pane.getSize()).toBe(10);
});

it("reserves the pixel default before distributing explicit percentage defaults", async () => {
	const { component } = render(PaneGroupTest, {
		group: { direction: "horizontal" },
		first: { defaultSize: "80px" },
		second: { defaultSize: 100 },
	});
	const pane = component.getPane();
	expect(pane.getSize()).toBe(8);
	await resizeGroup(1250);
	expect(pane.getSize()).toBe(6.4);
});

it.each(["first", "second"])(
	"includes the %s pane's collapsed size in the separator range",
	async (side) => {
		const panel = {
			collapsible: true,
			collapsedSize: "48px",
			defaultSize: "88px",
			minSize: "88px",
			maxSize: "88px",
		} satisfies PaneProps;
		const first = side === "first";
		const { getByRole } = render(PaneGroupTest, {
			group: { direction: "horizontal" },
			first: first ? panel : {},
			second: first ? {} : panel,
		});
		const handle = getByRole("separator");
		expect(handle.getAttribute("aria-valuemin")).toBe(first ? "5" : "91");
		expect(handle.getAttribute("aria-valuemax")).toBe(first ? "9" : "95");
		await fireEvent.keyDown(handle, { key: first ? "Home" : "End" });
		expect(handle.getAttribute("aria-valuenow")).toBe(first ? "5" : "95");

		await resizeGroup(2000);
		expect(handle.getAttribute("aria-valuemin")).toBe(first ? "2" : "96");
		expect(handle.getAttribute("aria-valuemax")).toBe(first ? "4" : "98");
		expect(handle.getAttribute("aria-valuenow")).toBe(first ? "2" : "98");
	}
);

it("uses zero for an omitted collapsed size in a percentage group", () => {
	const { getByRole } = render(PaneGroupTest, {
		group: { direction: "horizontal" },
		first: { collapsible: true, defaultSize: 30, minSize: 20 },
	});
	expect(getByRole("separator").getAttribute("aria-valuemin")).toBe("0");
});

it.each(["first", "second"])(
	"keeps separator bounds valid when the %s pane's minimum exceeds its maximum",
	async (side) => {
		const panel = { defaultSize: 35, minSize: "400px", maxSize: 55 } satisfies PaneProps;
		const { getByRole } = render(PaneGroupTest, {
			group: { direction: "horizontal" },
			first: side === "first" ? panel : {},
			second: side === "second" ? panel : {},
		});
		const handle = getByRole("separator");
		await resizeGroup(600);
		const locked = side === "first" ? "55" : "45";
		expect(handle.getAttribute("aria-valuemin")).toBe(locked);
		expect(handle.getAttribute("aria-valuemax")).toBe(locked);
		expect(handle.getAttribute("aria-valuenow")).toBe(locked);

		await resizeGroup(1000);
		expect(handle.getAttribute("aria-valuemin")).toBe(side === "first" ? "40" : "45");
		expect(handle.getAttribute("aria-valuemax")).toBe(side === "first" ? "55" : "60");
		await fireEvent.keyDown(handle, { key: side === "first" ? "Home" : "End" });
		expect(handle.getAttribute("aria-valuenow")).toBe(side === "first" ? "40" : "60");
	}
);
