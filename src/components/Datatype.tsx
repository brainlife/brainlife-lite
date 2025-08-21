import { formatDatatypeToShortName } from '@/utils/Datatype.helpers';
import { Box, Tooltip, Typography, TypographyOwnProps } from '@mui/material';
import { BookCheck, ShieldCheck } from 'lucide-react';
import { useMemo } from 'react';
import { legacyBrainlifeStringToColor } from './DatatypeChakra';

export interface IDisplayDatatype {
    name: string;
    displayMode: 'single-line-ellipses' | 'single-line-all' | 'multi-line';
    datatypeTags: string[];
    annotations: string[];
    nameTypographyProps?: TypographyOwnProps;
    datatypeTagTypographyProps?: TypographyOwnProps;
    useShortName?: boolean;
    size?: 'sm' | 'md' | 'lg';
    supportsValidation?: boolean;
    supportsGroupAnalysis?: boolean;
}

function Datatype({
    name,
    datatypeTags,
    annotations,
    useShortName,
    displayMode = 'single-line-ellipses',
    nameTypographyProps,
    datatypeTagTypographyProps,
    size = 'sm',
    supportsValidation = false,
    supportsGroupAnalysis = false,
}: IDisplayDatatype) {
    const { datatypeStyles, datatypeTagStyles, annotationTagStyles } = useMemo(() => {
        switch (size) {
            case 'md':
                return {
                    datatypeStyles: {
                        fontSize: 13,
                        height: 22,
                        padding: 2,
                        margin: 2,
                    },
                    datatypeTagStyles: {
                        fontSize: 11,
                        height: 22,
                        padding: 3,
                        margin: 2,
                    },
                    annotationTagStyles: {
                        fontSize: 11,
                        height: 22,
                        padding: 2,
                        margin: 2,
                    },
                };
            case 'lg':
                return {
                    datatypeStyles: {
                        fontSize: 16,
                        height: 28,
                        padding: 3,
                        margin: 2,
                    },
                    datatypeTagStyles: {
                        fontSize: 14,
                        height: 28,
                        padding: 4,
                        margin: 2,
                    },
                    annotationTagStyles: {
                        fontSize: 14,
                        height: 28,
                        padding: 3,
                        margin: 2,
                    },
                };
            case 'sm':
            default:
                return {
                    datatypeStyles: {
                        fontSize: 10,
                        height: 18,
                        padding: 2,
                        margin: 2,
                    },
                    datatypeTagStyles: {
                        fontSize: 9,
                        height: 18,
                        padding: 2,
                        margin: 2,
                    },
                    annotationTagStyles: {
                        fontSize: 9,
                        height: 18,
                        padding: 1,
                        margin: 2,
                    },
                };
        }
    }, [size]);

    const computedColor = useMemo(() => {
        if (!name) return '#000000';
        return legacyBrainlifeStringToColor(name);
    }, [name]);

    const shortName = useMemo(() => {
        return formatDatatypeToShortName(name);
    }, [name]);

    return (
        <Box
            className={displayMode === 'single-line-ellipses' ? 'line-clamp-1' : ''}
            sx={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: displayMode === 'multi-line' ? 'wrap' : undefined,
            }}
        >
            <Typography sx={{ display: 'flex' }}>
                {supportsValidation && (
                    <Tooltip title="This datatype supports validation" placement="top">
                        <ShieldCheck size={datatypeStyles.fontSize} />
                    </Tooltip>
                )}
                {supportsGroupAnalysis && (
                    <Tooltip title="This datatype supports analysis via jupyter notebooks" placement="top">
                        <BookCheck size={datatypeStyles.fontSize} />
                    </Tooltip>
                )}
            </Typography>
            <Typography
                variant="body2"
                className={displayMode === 'single-line-all' || displayMode === 'multi-line' ? 'line-clamp-1' : ''}
                sx={{
                    wordBreak: 'break-word',
                    display: displayMode === 'single-line-ellipses' ? 'inline' : 'inline-table',
                    fontSize: `${datatypeStyles.fontSize}px`,
                    height: `${datatypeStyles.height}px`,
                    padding: `${datatypeStyles.padding}px`,
                    paddingLeft: 0,
                    marginLeft: 0,
                    boxSizing: 'border-box',
                    margin: `${datatypeStyles.margin}px`,
                    color: computedColor,
                    ...(nameTypographyProps?.sx || {}),
                }}
                {...nameTypographyProps}
            >
                {/* {supportsValidation && <ShieldCheck />} */}
                {useShortName ? shortName : name}
            </Typography>
            {datatypeTags.map((datatypeTag) => (
                <Tooltip
                    key={datatypeTag}
                    title={displayMode === 'single-line-all' ? datatypeTag : undefined}
                    placement="top"
                >
                    <Typography
                        variant="body2"
                        className={
                            displayMode === 'single-line-all' || displayMode === 'multi-line' ? 'line-clamp-1' : ''
                        }
                        sx={{
                            wordBreak: 'break-word',
                            display: 'inline-table',
                            backgroundColor: 'info.main',
                            color: 'white',
                            borderRadius: '4px',
                            boxSizing: 'border-box',
                            height: `${datatypeTagStyles.height}px`,
                            padding: `${datatypeTagStyles.padding}px`,
                            fontSize: `${datatypeTagStyles.fontSize}px`,
                            margin: `${datatypeTagStyles.margin}px`,
                            ...(datatypeTagTypographyProps?.sx || {}),
                        }}
                        {...datatypeTagTypographyProps}
                    >
                        {datatypeTag}
                    </Typography>
                </Tooltip>
            ))}
            {annotations.map((annotation) => (
                <Tooltip
                    key={annotation}
                    title={displayMode === 'single-line-all' ? annotation : undefined}
                    placement="top"
                >
                    <Typography
                        variant="body2"
                        className={
                            displayMode === 'single-line-all' || displayMode === 'multi-line' ? 'line-clamp-1' : ''
                        }
                        sx={{
                            wordBreak: 'break-word',
                            display: 'inline-table',
                            color: 'info.main',
                            borderRadius: '4px',
                            border: '1px solid',
                            borderColor: 'info.main',
                            boxSizing: 'border-box',
                            height: `${annotationTagStyles.height}px`,
                            padding: `${annotationTagStyles.padding}px`,
                            fontSize: `${annotationTagStyles.fontSize}px`,
                            margin: `${annotationTagStyles.margin}px`,
                            ...(datatypeTagTypographyProps?.sx || {}),
                        }}
                        {...datatypeTagTypographyProps}
                    >
                        {annotation}
                    </Typography>
                </Tooltip>
            ))}
        </Box>
    );
}

export default Datatype;
