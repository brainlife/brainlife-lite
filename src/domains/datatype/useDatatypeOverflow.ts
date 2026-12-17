import { useLayoutEffect, useRef, useState } from 'react';
import { computeVisibleCounts } from './Datatype.helpers';

interface UseDatatypeOverflowParams {
    datatypeTags: string[];
    annotations: string[];
    size: string;
    ignored: boolean;
    hasDeleteDatatypeTag: boolean;
    hasDeleteAnnotation: boolean;
    showAnnotationsPrefix: boolean;
}

export function useDatatypeOverflow({
    datatypeTags,
    annotations,
    size,
    ignored,
    hasDeleteDatatypeTag,
    hasDeleteAnnotation,
    showAnnotationsPrefix,
}: UseDatatypeOverflowParams) {
    const hasAnnotations = annotations.length > 0;
    const rootRef = useRef<HTMLDivElement>(null);
    const fixedRef = useRef<HTMLDivElement>(null);
    const measureRef = useRef<HTMLDivElement>(null);

    const [visibleDatatypeTagCount, setVisibleDatatypeTagCount] = useState(datatypeTags.length);
    const [visibleAnnotationCount, setVisibleAnnotationCount] = useState(annotations.length);

    const itemsKey = `${datatypeTags.join('\0')}|${annotations.join('\0')}|${size}|${ignored}|${hasDeleteDatatypeTag}|${hasDeleteAnnotation}|${showAnnotationsPrefix}`;

    useLayoutEffect(() => {
        const root = rootRef.current;
        const fixed = fixedRef.current;
        const measure = measureRef.current;
        if (!root || !fixed || !measure) return;

        const update = () => {
            const nameElement = fixed.querySelector<HTMLElement>('[data-datatype-name]');
            const nameOverflow = nameElement ? Math.max(nameElement.scrollWidth - nameElement.clientWidth, 0) : 0;
            const naturalFixedWidth = fixed.offsetWidth + nameOverflow;
            const availableWidth = Math.max(root.clientWidth - Math.min(naturalFixedWidth, root.clientWidth), 0);
            const tagWidths = Array.from(measure.querySelectorAll<HTMLElement>('[data-measure-tag]')).map(
                (node) => node.offsetWidth
            );
            const annotationWidths = Array.from(measure.querySelectorAll<HTMLElement>('[data-measure-annotation]')).map(
                (node) => node.offsetWidth
            );
            const tagOverflowWidth =
                measure.querySelector<HTMLElement>('[data-measure-tag-overflow]')?.offsetWidth ?? 28;
            const annotationOverflowWidth =
                measure.querySelector<HTMLElement>('[data-measure-annotation-overflow]')?.offsetWidth ?? 28;
            const chromeWidth =
                (measure.querySelector<HTMLElement>('[data-measure-chrome]')?.offsetWidth ?? 0) +
                (showAnnotationsPrefix
                    ? measure.querySelector<HTMLElement>('[data-measure-annotations-prefix]')?.offsetWidth ?? 0
                    : 0);

            const { tagCount, annotationCount } = computeVisibleCounts({
                tagTotal: datatypeTags.length,
                annotationTotal: annotations.length,
                availableWidth,
                tagWidths,
                annotationWidths,
                tagOverflowWidth,
                annotationOverflowWidth,
                chromeWidth,
                hasAnnotations,
            });
            setVisibleDatatypeTagCount(tagCount);
            setVisibleAnnotationCount(annotationCount);
        };

        update();
        const observer = new ResizeObserver(update);
        observer.observe(root);
        return () => observer.disconnect();
    }, [annotations.length, datatypeTags.length, hasAnnotations, itemsKey, showAnnotationsPrefix]);

    return { rootRef, fixedRef, measureRef, visibleDatatypeTagCount, visibleAnnotationCount };
}
