import { formatDatatypeToShortName, legacyBrainlifeStringToColor } from './datatypeDisplay';
import { Box, Divider, Tooltip, Typography } from '@mui/material';
import { BookCheck, HelpCircle, ShieldCheck, XIcon } from 'lucide-react';
import { useMemo } from 'react';
import DatatypeChip from './DatatypeChip';
import DatatypeMeasure from './DatatypeMeasure';
import { useDatatypeOverflow } from './useDatatypeOverflow';

export interface DatatypeProps {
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

function Datatype({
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
}: DatatypeProps) {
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

    const { rootRef, fixedRef, measureRef, visibleDatatypeTagCount, visibleAnnotationCount } = useDatatypeOverflow({
        datatypeTags,
        annotations,
        size,
        ignored,
        hasDeleteDatatypeTag: !!onDeleteDatatypeTag,
        hasDeleteAnnotation: !!onDeleteAnnotation,
        showAnnotationsPrefix,
    });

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

            <DatatypeMeasure
                measureRef={measureRef}
                name={name}
                datatypeTags={datatypeTags}
                annotations={annotations}
                chipStyle={chipStyle}
                ignored={ignored}
                showAnnotationsPrefix={showAnnotationsPrefix}
                hasDeleteAnnotation={!!onDeleteAnnotation}
            />

            {hasDatatypeTags &&
                visibleDatatypeTags.map((tag) => (
                    <DatatypeChip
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
                        <DatatypeChip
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

export default Datatype;
