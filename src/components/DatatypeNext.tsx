import { formatDatatypeToShortName } from '@/domains/datatype/Datatype.helpers';
import { Box, Divider, Tooltip, Typography } from '@mui/material';
import { BookCheck, HelpCircle, ShieldCheck, XIcon } from 'lucide-react';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { legacyBrainlifeStringToColor } from '@/domains/datatype/Datatype.helpers';
import DatatypeChipNext from './DatatypeChipNext';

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
    fullWidth?: boolean;
    onDeleteDatatypeTag?: (tag: string) => void;
    onDeleteAnnotation?: (annotation: string) => void;
}

export const CHIP_STYLES = {
    sm: { fontSize: 10, padding: 4, margin: 3 },
    md: { fontSize: 10, padding: 5, margin: 4 },
    lg: { fontSize: 13, padding: 6, margin: 5 },
    xl: { fontSize: 15, padding: 7, margin: 6 },
} as const;

export type ChipStyle = (typeof CHIP_STYLES)[keyof typeof CHIP_STYLES];

export const NAME_STYLES = {
    sm: { fontSize: 12, padding: 0 },
    md: { fontSize: 13, padding: 2 },
    lg: { fontSize: 16, padding: 3 },
    xl: { fontSize: 20, padding: 4 },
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
    fullWidth = true,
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
            datatypeTags.push(`+${datatypeTagsPassInputId} datatype tags`);
        }
        return datatypeTags;
    }, [initialDatatypeTags, datatypeTagsPassInputId]);

    const hasDatatypeTags = datatypeTags.length > 0;

    const rootRef = useRef<HTMLDivElement>(null);
    const fixedRef = useRef<HTMLDivElement>(null);
    const measureRef = useRef<HTMLDivElement>(null);

    const [visibleDatatypeTagCount, setVisibleDatatypeTagCount] = useState(datatypeTags.length);
    const [visibleAnnotationCount, setVisibleAnnotationCount] = useState(annotations.length);

    const itemsKey = `${datatypeTags.join('\0')}|${annotations.join('\0')}|${size}|${ignored}|${!!onDeleteDatatypeTag}|${!!onDeleteAnnotation}|${showAnnotationsPrefix}`;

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
            if (availableWidth <= 0) {
                setVisibleDatatypeTagCount(0);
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
                setVisibleDatatypeTagCount(datatypeTags.length);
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

            setVisibleDatatypeTagCount(nextVisibleTagCount);
            setVisibleAnnotationCount(nextVisibleAnnotationCount);
        };

        update();
        const observer = new ResizeObserver(update);
        observer.observe(root);
        return () => observer.disconnect();
    }, [annotations.length, datatypeTags.length, hasAnnotations, itemsKey, showAnnotationsPrefix]);

    const visibleDatatypeTags = datatypeTags.slice(0, visibleDatatypeTagCount);
    const hiddenDatatypeTags = datatypeTags.slice(visibleDatatypeTagCount);
    const visibleAnnotations = annotations.slice(0, visibleAnnotationCount);
    const hiddenAnnotations = annotations.slice(visibleAnnotationCount);
    const hasIcon = supportsValidation || supportsGroupAnalysis || ignored || optional;

    return (
        <Box
            ref={rootRef}
            sx={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                width: fullWidth ? '100%' : 'max-content',
                maxWidth: '100%',
                flexShrink: 1,
                minWidth: 0,
                boxSizing: 'border-box',
                overflow: 'hidden',
            }}
        >
            <Box
                ref={fixedRef}
                sx={{ display: 'flex', alignItems: 'center', flexShrink: 1, minWidth: 0, overflow: 'hidden' }}
            >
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
                    data-datatype-name
                    noWrap
                    title={displayName}
                    variant="body2"
                    sx={{
                        minWidth: 0,
                        fontSize: `${nameStyle.fontSize}px`,
                        padding: `${nameStyle.padding}px`,
                        paddingLeft: '0px',
                        marginLeft: hasIcon ? '4px' : '0px',
                        marginRight: `4px`,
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
                        <DatatypeChipNext tag={tag} chipStyle={chipStyle} ignored={ignored} />
                    </Box>
                ))}
                <Box data-measure-tag-overflow sx={{ display: 'inline-flex' }}>
                    <DatatypeChipNext
                        tag={`+${Math.max(datatypeTags.length, 1)}`}
                        chipStyle={chipStyle}
                        ignored={ignored}
                    />
                </Box>
                {hasAnnotations && (
                    <>
                        {name && (
                            <Box data-measure-chrome sx={{ display: 'inline-flex', alignItems: 'center' }}>
                                <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
                            </Box>
                        )}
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

            {hasDatatypeTags &&
                visibleDatatypeTags.map((tag) => (
                    <DatatypeChipNext
                        onDelete={onDeleteDatatypeTag ? () => onDeleteDatatypeTag(tag) : undefined}
                        key={tag}
                        tag={tag}
                        chipStyle={chipStyle}
                        ignored={ignored}
                    />
                ))}
            {hiddenDatatypeTags.length > 0 && (
                <Tooltip title={hiddenDatatypeTags.join(', ')} placement="top" sx={{ zIndex: 1000 }}>
                    <Box sx={{ display: 'inline-flex' }}>
                        <DatatypeChipNext
                            typographyProps={{ sx: { whiteSpace: 'nowrap' } }}
                            tag={`+${hiddenDatatypeTags.length}`}
                            chipStyle={chipStyle}
                            ignored={ignored}
                        />
                    </Box>
                </Tooltip>
            )}

            {hasAnnotations && (
                <>
                    {name && <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 0.5, flexShrink: 0 }} />}
                    {showAnnotationsPrefix && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                                fontSize: `${chipStyle.fontSize}px`,
                                flexShrink: 0,
                                mx: `${chipStyle.margin}px`,
                            }}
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
