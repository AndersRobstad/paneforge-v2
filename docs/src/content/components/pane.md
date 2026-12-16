---
title: Pane
description: An individual pane within a pane group.
section: Components
---

<script>
	import { PropField, Collapsible } from '@svecodocs/kit';
</script>

The `Pane` component is used to create an individual pane within a `PaneGroup`.

## Sizing

A number such as `25` means 25% of the space available to panes. Use a string such as `"84px"` for pixels. The exported `PaneSize` type accepts both forms.

```svelte
<PaneGroup direction="horizontal" keyboardResizeBy="4px">
	<Pane defaultSize="84px" minSize="56px" maxSize="84px">Navigation</Pane>
	<PaneResizer />
	<Pane>Content</Pane>
</PaneGroup>
```

A pane with a pixel default keeps its current width or height when the group resizes, including after a drag or a saved layout restore. Leave a pane without a default to fill the remaining space. A percentage default with pixel bounds stays proportional within those bounds. Handles and gaps are excluded from the available space.

When the minimum exceeds the maximum, the maximum wins. With `minSize="400px"` and `maxSize={55}`, a pane takes 330px when the available space is 600px. When the available space grows to 1000px, you can resize the pane from 400px to 550px.

## Props

<PropField name="collapsedSize" type="PaneSize">
The size of the pane when it is in a collapsed state in percent or pixels.
</PropField>

<PropField name="collapsible" type="boolean">
Whether the pane can be collapsed.
</PropField>

<PropField name="defaultSize" type="PaneSize">
The default size of the pane in percent or pixels.
</PropField>

<PropField name="maxSize" type="PaneSize" default="100">
The maximum size of the pane in percent or pixels.
</PropField>

<PropField name="minSize" type="PaneSize" default="0">
The minimum size of the pane in percent or pixels.
</PropField>

<PropField name="order" type="number">
The order of the pane in the group. Useful for maintaining order when conditionally rendering panes.
</PropField>

<PropField name="onCollapse" type="() => void">
A callback that is called when the pane is collapsed.
</PropField>

<PropField name="onExpand" type="() => void">
A callback that is called when the pane is expanded.
</PropField>

<PropField name="onResize" type="(size: number, prevSize: number | undefined) => void">
Reports the current and previous sizes as percentages, even for panes sized in pixels.
</PropField>

<PropField name="ref" type="HTMLElement | null">

The underlying DOM element of the pane group. You can `bind` to this prop to get a reference to the element.

</PropField>

<PropField name="this" type="typeof Pane">

Imperative API for the pane group. `bind` to this prop to get access to methods for controlling the pane group.

<Collapsible title="methods">
	<PropField name="collapse" type="() => void">
		Collapse the pane to its minimum size.
	</PropField>
	<PropField name="expand" type="() => void">
		Expand the pane to its previous size.
	</PropField>
	<PropField name="getId" type="() => string">
		Gets the ID of the pane.
	</PropField>
	<PropField name="getSize" type="() => number">
		Gets the size of the pane as a percentage.
	</PropField>
	<PropField name="isCollapsed" type="() => boolean">
		Checks if the pane is collapsed.
	</PropField>
	<PropField name="isExpanded" type="() => boolean">
		Checks if the pane is expanded.
	</PropField>
	<PropField name="resize" type="(size: PaneSize) => void">
		Resize the pane to a percentage or pixel length, for example `pane.resize("72px")`.
	</PropField>
</Collapsible>
</PropField>

## Data Attributes

The following data attributes are available for the `Pane` component:

```ts
export type PaneAttributes = {
	/** Applied to every pane element. */
	"data-pane": "";
	/** The ID of the pane. */
	"data-pane-id": string;
	/** The ID of the pane's group. */
	"data-pane-group-id": string;
};
```
