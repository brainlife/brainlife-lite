export interface OverflowItemSize {
    width: number;
    height: number;
}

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

export function getVisibleWrappedItemCount(
    items: readonly OverflowItemSize[],
    availableWidth: number,
    availableHeight: number,
    columnGap: number,
    rowGap: number,
    overflowSizeByHiddenCount: readonly OverflowItemSize[],
    maxLines = Number.POSITIVE_INFINITY
): number {
    if (items.length === 0 || availableWidth <= 0 || availableHeight <= 0 || maxLines <= 0) return 0;

    const layoutFits = (visibleCount: number) => {
        const pieces = items.slice(0, visibleCount);
        const hiddenCount = items.length - visibleCount;
        if (hiddenCount > 0) {
            pieces.push(overflowSizeByHiddenCount[hiddenCount] ?? { width: 0, height: 0 });
        }

        const lines: OverflowItemSize[] = [];
        pieces.forEach((piece) => {
            const currentLine = lines[lines.length - 1];
            const fitsOnCurrentLine =
                currentLine != null &&
                (currentLine.width === 0 || currentLine.width + columnGap + piece.width <= availableWidth);
            if (currentLine && fitsOnCurrentLine) {
                currentLine.width += (currentLine.width > 0 ? columnGap : 0) + piece.width;
                currentLine.height = Math.max(currentLine.height, piece.height);
                return;
            }
            lines.push({ width: piece.width, height: piece.height });
        });

        if (lines.length > maxLines) return false;
        const totalHeight =
            lines.reduce((height, line) => height + line.height, 0) + rowGap * Math.max(0, lines.length - 1);
        return totalHeight <= availableHeight;
    };

    for (let visibleCount = items.length; visibleCount >= 0; visibleCount -= 1) {
        if (layoutFits(visibleCount)) return visibleCount;
    }

    return 0;
}
