import { formatDatatypeToShortName } from '@/utils/Datatype.helpers';
import { Box, Tooltip, Typography, TypographyOwnProps } from '@mui/material';
import { BookCheck, HelpCircle, ShieldCheck, XIcon } from 'lucide-react';
import { useMemo } from 'react';
import { legacyBrainlifeStringToColor } from './DatatypeChakra';
import DatatypeChip from './DatatypeChips';

export interface IDisplayDatatype {
    name: string;
    displayMode: 'single-line-ellipses' | 'single-line-all' | 'multi-line';
    datatypeTags: string[];
    annotations: string[];
    nameTypographyProps?: TypographyOwnProps;
    datatypeTagTypographyProps?: TypographyOwnProps;
    useShortName?: boolean;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    supportsValidation?: boolean;
    supportsGroupAnalysis?: boolean;
    ignored?: boolean;
    optional?: boolean;
    datatypesPass?: string;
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
    ignored = false,
    optional = false,
    datatypesPass = '',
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
                        fontSize: 12,
                        height: 17,
                        padding: 1,
                        margin: 2,
                    },
                    annotationTagStyles: {
                        fontSize: 12,
                        height: 17,
                        padding: 1,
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
                        height: 21,
                        padding: 2,
                        margin: 2,
                    },
                    annotationTagStyles: {
                        fontSize: 14,
                        height: 21,
                        padding: 2,
                        margin: 2,
                    },
                };
            case 'xl':
                return {
                    datatypeStyles: {
                        fontSize: 26,
                        height: 40,
                        padding: 4,
                        margin: 4,
                    },
                    datatypeTagStyles: {
                        fontSize: 24,
                        height: 38,
                        padding: 4,
                        margin: 4,
                    },
                    annotationTagStyles: {
                        fontSize: 24,
                        height: 38,
                        padding: 4,
                        margin: 4,
                    },
                };
            case 'sm':
            default:
                return {
                    datatypeStyles: {
                        fontSize: 10,
                        height: 16,
                        padding: 2,
                        margin: 2,
                    },
                    datatypeTagStyles: {
                        fontSize: 9,
                        height: 13,
                        padding: 1,
                        margin: 2,
                    },
                    annotationTagStyles: {
                        fontSize: 9,
                        height: 13,
                        padding: 0,
                        margin: 2,
                    },
                };
        }
    }, [size]);

    const computedColor = useMemo(() => {
        if (!name || ignored) return '#a9a9a9';

        return legacyBrainlifeStringToColor(name);
    }, [ignored, name]);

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
            <Typography sx={{ wordBreak: 'break-word', display: 'inline-flex' }}>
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
                {ignored && (
                    <Tooltip title="This datatype is not being used" placement="top">
                        <XIcon size={datatypeStyles.fontSize} />
                    </Tooltip>
                )}
                {optional && (
                    <Tooltip title="This datatype is optional" placement="top">
                        <HelpCircle size={datatypeStyles.fontSize} />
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
                <DatatypeChip
                    key={datatypeTag}
                    textContent={datatypeTag}
                    displayMode={displayMode}
                    ignored={ignored}
                    datatypeTagTypographyProps={datatypeTagTypographyProps}
                    variant="filled"
                    datatypeTagStyles={datatypeTagStyles}
                />
            ))}
            {datatypesPass && (
                <DatatypeChip
                    textContent={`+ all ${datatypesPass} tags`}
                    displayMode={displayMode}
                    ignored={ignored}
                    datatypeTagTypographyProps={{ ...datatypeTagTypographyProps, fontWeight: 'bold' }}
                    variant="filled"
                    datatypeTagStyles={datatypeTagStyles}
                />
            )}
            {annotations.map((annotation) => (
                <DatatypeChip
                    key={annotation}
                    textContent={annotation}
                    ignored={ignored}
                    displayMode={displayMode}
                    datatypeTagTypographyProps={datatypeTagTypographyProps}
                    variant="outlined"
                    datatypeTagStyles={annotationTagStyles}
                />
            ))}
        </Box>
    );
}

export default Datatype;
