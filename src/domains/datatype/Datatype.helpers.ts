export function countFullyFittingItems(itemWidths: number[], availableWidth: number, overflowWidth: number): number {
    let usedWidth = 0;
    for (let index = 0; index < itemWidths.length; index += 1) {
        const hasMore = index < itemWidths.length - 1;
        const reservedOverflow = hasMore ? overflowWidth : 0;
        if (usedWidth + itemWidths[index] + reservedOverflow > availableWidth) {
            return index;
        }
        usedWidth += itemWidths[index];
    }
    return itemWidths.length;
}

interface VisibleCountInput {
    tagTotal: number;
    annotationTotal: number;
    availableWidth: number;
    tagWidths: number[];
    annotationWidths: number[];
    tagOverflowWidth: number;
    annotationOverflowWidth: number;
    chromeWidth: number;
    hasAnnotations: boolean;
}

export function computeVisibleCounts({
    tagTotal,
    annotationTotal,
    availableWidth,
    tagWidths,
    annotationWidths,
    tagOverflowWidth,
    annotationOverflowWidth,
    chromeWidth,
    hasAnnotations,
}: VisibleCountInput) {
    if (availableWidth <= 0) return { tagCount: 0, annotationCount: 0 };

    const tagsNaturalWidth = tagWidths.reduce((sum, width) => sum + width, 0);
    const annotationsNaturalWidth = annotationWidths.reduce((sum, width) => sum + width, 0);
    const totalNaturalWidth = tagsNaturalWidth + (hasAnnotations ? chromeWidth + annotationsNaturalWidth : 0);

    // Everything fits — don't minify.
    if (totalNaturalWidth <= availableWidth) {
        return { tagCount: tagTotal, annotationCount: annotationTotal };
    }

    // Tags get first claim on the full width; annotations use whatever is leftover (may all collapse to +N).
    const tagCount = countFullyFittingItems(tagWidths, availableWidth, tagOverflowWidth);
    const usedTagWidth =
        tagWidths.slice(0, tagCount).reduce((sum, width) => sum + width, 0) +
        (tagCount < tagWidths.length ? tagOverflowWidth : 0);
    const widthForAnnotations = hasAnnotations ? Math.max(availableWidth - usedTagWidth - chromeWidth, 0) : 0;
    const annotationCount = hasAnnotations
        ? countFullyFittingItems(annotationWidths, widthForAnnotations, annotationOverflowWidth)
        : 0;
    return { tagCount, annotationCount };
}
