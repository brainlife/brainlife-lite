import { formatDatatypeToShortName } from '@/utils/Datatype.helpers';
import { Box, Chip, Divider, Tooltip, Typography } from '@mui/material';
import { BookCheck, HelpCircle, ShieldCheck, XIcon } from 'lucide-react';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { legacyBrainlifeStringToColor } from './DatatypeChakra';
import DatatypeChip from './DatatypeChips';

export interface IDatatypeNext {
    name: string;
    datatypeTags?: string[];
    annotations?: string[];
    useShortName?: boolean;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    supportsValidation?: boolean;
    supportsGroupAnalysis?: boolean;
    ignored?: boolean;
    optional?: boolean;
    datatypeTagsPassInputId?: string;
    onDeleteDatatypeTag?: (tag: string) => void;
    onDeleteAnnotation?: (annotation: string) => void;
}

const CHIP_STYLES = {
    sm: { fontSize: 9, height: 13, padding: 1, margin: 2 },
    md: { fontSize: 12, height: 17, padding: 1, margin: 2 },
    lg: { fontSize: 14, height: 21, padding: 2, margin: 2 },
    xl: { fontSize: 24, height: 38, padding: 4, margin: 4 },
} as const;

const NAME_STYLES = {
    sm: { fontSize: 10, height: 16, padding: 2, margin: 2 },
    md: { fontSize: 13, height: 22, padding: 2, margin: 2 },
    lg: { fontSize: 16, height: 28, padding: 3, margin: 2 },
    xl: { fontSize: 26, height: 40, padding: 4, margin: 4 },
} as const;

function countFullyFittingItems(itemWidths: number[], availableWidth: number, overflowWidth: number): number {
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

function DatatypeNext({
    name,
    datatypeTags: initialDatatypeTags = [],
    annotations = [],
    useShortName = false,
    size = 'sm',
    supportsValidation = false,
    supportsGroupAnalysis = false,
    ignored = false,
    optional = false,
    datatypeTagsPassInputId = undefined,
    onDeleteDatatypeTag,
    onDeleteAnnotation,
}: IDatatypeNext) {
    const nameStyle = NAME_STYLES[size];
    const chipStyle = CHIP_STYLES[size];
    const displayName = useShortName ? formatDatatypeToShortName(name) : name;
    const nameColor = !name || ignored ? '#a9a9a9' : legacyBrainlifeStringToColor(name);
    const iconSize = nameStyle.fontSize;
    const showAnnotationsPrefix = size === 'lg' || size === 'xl';
    const hasAnnotations = annotations.length > 0;

    const datatypeTags = useMemo(() => {
        const datatypeTags = [...initialDatatypeTags];
        if (datatypeTagsPassInputId) {
            datatypeTags.push(`+${datatypeTagsPassInputId} Datatype Tags`);
        }
        return datatypeTags;
    }, [initialDatatypeTags, datatypeTagsPassInputId]);

    const hasTags = datatypeTags.length > 0;

    const rootRef = useRef<HTMLDivElement>(null);
    const fixedRef = useRef<HTMLDivElement>(null);
    const measureRef = useRef<HTMLDivElement>(null);

    const [visibleTagCount, setVisibleTagCount] = useState(datatypeTags.length);
    const [visibleAnnotationCount, setVisibleAnnotationCount] = useState(annotations.length);

    const itemsKey = `${datatypeTags.join('\0')}|${annotations.join('\0')}|${size}|${ignored}|${!!onDeleteDatatypeTag}|${!!onDeleteAnnotation}|${showAnnotationsPrefix}`;

    useLayoutEffect(() => {
        const root = rootRef.current;
        const fixed = fixedRef.current;
        const measure = measureRef.current;
        if (!root || !fixed || !measure) return;

        const update = () => {
            const availableWidth = Math.max(root.clientWidth - fixed.offsetWidth, 0);
            if (availableWidth <= 0) {
                setVisibleTagCount(0);
                setVisibleAnnotationCount(0);
                return;
            }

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

            const tagsNaturalWidth = tagWidths.reduce((sum, width) => sum + width, 0);
            const annotationsNaturalWidth = annotationWidths.reduce((sum, width) => sum + width, 0);
            const totalNaturalWidth = tagsNaturalWidth + (hasAnnotations ? chromeWidth + annotationsNaturalWidth : 0);

            // Everything fits — don't minify.
            if (totalNaturalWidth <= availableWidth) {
                setVisibleTagCount(datatypeTags.length);
                setVisibleAnnotationCount(annotations.length);
                return;
            }

            // Tags get first claim on the full width; annotations use whatever is leftover (may all collapse to +N).
            const nextVisibleTagCount = countFullyFittingItems(tagWidths, availableWidth, tagOverflowWidth);
            const usedTagWidth =
                tagWidths.slice(0, nextVisibleTagCount).reduce((sum, width) => sum + width, 0) +
                (nextVisibleTagCount < tagWidths.length ? tagOverflowWidth : 0);
            const widthForAnnotations = hasAnnotations ? Math.max(availableWidth - usedTagWidth - chromeWidth, 0) : 0;
            const nextVisibleAnnotationCount = hasAnnotations
                ? countFullyFittingItems(annotationWidths, widthForAnnotations, annotationOverflowWidth)
                : 0;

            setVisibleTagCount(nextVisibleTagCount);
            setVisibleAnnotationCount(nextVisibleAnnotationCount);
        };

        update();
        const observer = new ResizeObserver(update);
        observer.observe(root);
        return () => observer.disconnect();
    }, [annotations.length, datatypeTags.length, hasAnnotations, itemsKey, showAnnotationsPrefix]);

    const visibleTags = datatypeTags.slice(0, visibleTagCount);
    const hiddenTags = datatypeTags.slice(visibleTagCount);
    const visibleAnnotations = annotations.slice(0, visibleAnnotationCount);
    const hiddenAnnotations = annotations.slice(visibleAnnotationCount);

    return (
        <Box
            ref={rootRef}
            sx={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                width: '100%',
                maxWidth: '100%',
                minWidth: 0,
                overflow: 'hidden',
                gap: 0.5,
            }}
        >
            <Box ref={fixedRef} sx={{ display: 'flex', alignItems: 'center', flexShrink: 0, gap: 0.25 }}>
                {supportsValidation && (
                    <Tooltip title="This datatype supports validation" placement="top">
                        <ShieldCheck size={iconSize} />
                    </Tooltip>
                )}
                {supportsGroupAnalysis && (
                    <Tooltip title="This datatype supports analysis via jupyter notebooks" placement="top">
                        <BookCheck size={iconSize} />
                    </Tooltip>
                )}
                {ignored && (
                    <Tooltip title="This datatype is not being used" placement="top">
                        <XIcon size={iconSize} />
                    </Tooltip>
                )}
                {optional && (
                    <Tooltip title="This datatype is optional" placement="top">
                        <HelpCircle size={iconSize} />
                    </Tooltip>
                )}
                <Typography
                    variant="body2"
                    sx={{
                        fontSize: `${nameStyle.fontSize}px`,
                        height: `${nameStyle.height}px`,
                        padding: `${nameStyle.padding}px`,
                        paddingLeft: 0,
                        margin: `${nameStyle.margin}px`,
                        marginLeft: 0,
                        boxSizing: 'border-box',
                        color: nameColor,
                    }}
                >
                    {displayName}
                </Typography>
            </Box>

            {/* Natural-width measure of the trailing content (tags + annotations) */}
            <Box
                ref={measureRef}
                aria-hidden
                sx={{
                    position: 'absolute',
                    visibility: 'hidden',
                    pointerEvents: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    whiteSpace: 'nowrap',
                }}
            >
                {datatypeTags.map((tag) => (
                    <Box key={tag} data-measure-tag sx={{ display: 'inline-flex' }}>
                        <DatatypeChip
                            textContent={tag}
                            displayMode="single-line-ellipses"
                            ignored={ignored}
                            variant="filled"
                            datatypeTagStyles={chipStyle}
                            onDelete={onDeleteDatatypeTag}
                        />
                    </Box>
                ))}
                <Box data-measure-tag-overflow sx={{ display: 'inline-flex' }}>
                    <DatatypeChip
                        textContent={`+${Math.max(datatypeTags.length, 1)}`}
                        displayMode="single-line-ellipses"
                        ignored={ignored}
                        variant="filled"
                        datatypeTagStyles={chipStyle}
                    />
                </Box>
                {hasAnnotations && (
                    <>
                        <Box data-measure-chrome sx={{ display: 'inline-flex', alignItems: 'center' }}>
                            <Divider orientation="vertical" flexItem sx={{ mx: 0.5, minHeight: nameStyle.height }} />
                        </Box>
                        {showAnnotationsPrefix && (
                            <Typography
                                data-measure-annotations-prefix
                                variant="body2"
                                sx={{ fontSize: `${chipStyle.fontSize}px`, mr: 0.5 }}
                            >
                                Annotations:
                            </Typography>
                        )}
                        {annotations.map((annotation, index) => (
                            <Box
                                key={annotation}
                                data-measure-annotation
                                sx={{ display: 'inline-flex', alignItems: 'center' }}
                            >
                                {index > 0 && (
                                    <Typography component="span" sx={{ fontSize: `${chipStyle.fontSize}px`, mx: 0.5 }}>
                                        ·
                                    </Typography>
                                )}
                                <Typography
                                    variant="body2"
                                    sx={{
                                        fontSize: `${chipStyle.fontSize}px`,
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: 0.25,
                                    }}
                                >
                                    {annotation}
                                    {onDeleteAnnotation && <XIcon size={chipStyle.fontSize} />}
                                </Typography>
                            </Box>
                        ))}
                        <Typography
                            data-measure-annotation-overflow
                            variant="body2"
                            sx={{ fontSize: `${chipStyle.fontSize}px`, ml: 0.5 }}
                        >
                            +{Math.max(annotations.length, 1)}
                        </Typography>
                    </>
                )}
            </Box>

            {hasTags &&
                visibleTags.map((tag) => (
                    <DatatypeChip
                        key={tag}
                        textContent={tag}
                        displayMode="single-line-ellipses"
                        ignored={ignored}
                        variant="filled"
                        datatypeTagStyles={chipStyle}
                        onDelete={onDeleteDatatypeTag}
                    />
                ))}
            {hiddenTags.length > 0 && (
                <Tooltip title={hiddenTags.join(', ')} placement="top">
                    <Box component="span" sx={{ flexShrink: 0 }}>
                        <Chip
                            label={`+${hiddenTags.length}`}
                            size="small"
                            sx={{
                                fontSize: `${chipStyle.fontSize}px`,
                                height: `${chipStyle.height}px`,
                                padding: `0px`,
                                margin: `${chipStyle.margin}px`,
                                marginLeft: 0,
                                backgroundColor: 'info.main',
                                color: 'white',
                                borderRadius: '4px',
                            }}
                        />
                    </Box>
                </Tooltip>
            )}

            {hasAnnotations && (
                <>
                    <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 0.5, flexShrink: 0 }} />
                    {showAnnotationsPrefix && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ fontSize: `${chipStyle.fontSize}px`, flexShrink: 0 }}
                        >
                            Annotations:
                        </Typography>
                    )}
                    {visibleAnnotations.map((annotation, index) => (
                        <Box key={annotation} sx={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>
                            {index > 0 && (
                                <Typography
                                    component="span"
                                    color="text.disabled"
                                    sx={{ fontSize: `${chipStyle.fontSize}px`, mx: 0.5 }}
                                >
                                    ·
                                </Typography>
                            )}
                            <Typography
                                variant="body2"
                                color={ignored ? 'text.disabled' : 'text.primary'}
                                sx={{
                                    fontSize: `${chipStyle.fontSize}px`,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 0.25,
                                }}
                            >
                                {annotation}
                                {onDeleteAnnotation && (
                                    <XIcon
                                        size={chipStyle.fontSize}
                                        style={{ cursor: 'pointer' }}
                                        onClick={() => onDeleteAnnotation(annotation)}
                                    />
                                )}
                            </Typography>
                        </Box>
                    ))}
                    {hiddenAnnotations.length > 0 && (
                        <Tooltip title={hiddenAnnotations.join(', ')} placement="top">
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{
                                    fontSize: `${chipStyle.fontSize}px`,
                                    ml: 0.5,
                                    flexShrink: 0,
                                    cursor: 'default',
                                }}
                            >
                                +{hiddenAnnotations.length}
                            </Typography>
                        </Tooltip>
                    )}
                </>
            )}
        </Box>
    );
}

export default DatatypeNext;
