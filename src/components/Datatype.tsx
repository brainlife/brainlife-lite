import { formatDatatypeToShortName } from '@/utils/Datatype.helpers';
import { Box, Tooltip, Typography, TypographyOwnProps } from '@mui/material';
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
}

function Datatype({
    name,
    datatypeTags,
    annotations,
    useShortName,
    displayMode = 'single-line-ellipses',
    nameTypographyProps,
    datatypeTagTypographyProps,
}: IDisplayDatatype) {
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
            <Typography
                variant="body2"
                className={displayMode === 'single-line-all' || displayMode === 'multi-line' ? 'line-clamp-1' : ''}
                sx={{
                    wordBreak: 'break-word',
                    display: displayMode === 'single-line-ellipses' ? 'inline' : 'inline-table',
                    fontSize: '10px',
                    height: '12px',
                    padding: '2px',
                    margin: '2px',
                    lineHeight: 'normal',
                    color: computedColor,
                    ...(nameTypographyProps?.sx || {}),
                }}
                {...nameTypographyProps}
            >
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
                            height: '11px',
                            padding: '2px',
                            lineHeight: 'normal',
                            fontSize: '9px',
                            margin: '2px',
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
                            borderRadius: '4px',
                            border: '1px solid',
                            borderColor: 'info.main',
                            color: 'info.main',
                            height: '11px',
                            padding: '2px',
                            lineHeight: 'normal',
                            fontSize: '9px',
                            margin: '2px',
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
