export function getVisibleItemCount(
    labelWidths: number[],
    availableWidth: number,
    gap: number,
    overflowWidthByHiddenCount: readonly number[]
): number {
    const labelCount = labelWidths.length;
    if (labelCount === 0 || availableWidth <= 0) return 0;

    const widthForVisibleCount = (visibleCount: number) => {
        const hiddenCount = labelCount - visibleCount;
        let width = 0;

        for (let index = 0; index < visibleCount; index += 1) {
            if (index > 0) width += gap;
            width += labelWidths[index];
        }

        if (hiddenCount > 0) {
            if (visibleCount > 0) width += gap;
            width += overflowWidthByHiddenCount[hiddenCount] ?? 0;
        }

        return width;
    };

    for (let visibleCount = labelCount; visibleCount >= 0; visibleCount -= 1) {
        if (widthForVisibleCount(visibleCount) <= availableWidth) return visibleCount;
    }

    return 0;
}
