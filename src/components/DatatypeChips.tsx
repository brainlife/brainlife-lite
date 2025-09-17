import { Tooltip, Typography, TypographyOwnProps } from '@mui/material';
import { XIcon } from 'lucide-react';

function DatatypeChip({
    textContent,
    displayMode,
    datatypeTagTypographyProps,
    variant,
    datatypeTagStyles,
    onDelete,
    deleteIconSize,
    ignored = false,
}: {
    textContent: string;
    displayMode: 'single-line-all' | 'single-line-ellipses' | 'multi-line';
    datatypeTagTypographyProps?: TypographyOwnProps;
    variant: 'filled' | 'outlined';
    datatypeTagStyles: {
        height: number;
        padding: number;
        fontSize: number;
        margin: number;
    };
    deleteIconSize?: number;
    ignored?: boolean;
    onDelete?: (dataTerm: string) => void;
}) {
    return (
        <Tooltip title={displayMode === 'single-line-all' ? textContent : undefined} placement="top">
            <Typography
                variant="body2"
                className={displayMode === 'single-line-all' || displayMode === 'multi-line' ? 'line-clamp-1' : ''}
                sx={{
                    wordBreak: 'break-word',
                    display: displayMode === 'single-line-ellipses' ? 'inline-flex' : 'inline-table',
                    backgroundColor:
                        ignored && variant === 'filled' ? 'gray' : variant === 'filled' ? 'info.main' : undefined,
                    color: ignored && variant !== 'filled' ? 'gray' : variant === 'filled' ? 'white' : 'info.main',
                    borderRadius: '4px',
                    boxSizing: 'border-box',
                    border: variant === 'filled' ? undefined : '1px solid',
                    borderColor: ignored ? 'gray' : variant === 'filled' ? undefined : 'info.main',
                    height: `${datatypeTagStyles.height}px`,
                    padding: `${datatypeTagStyles.padding}px ${datatypeTagStyles.padding + 3}px`,
                    fontSize: `${datatypeTagStyles.fontSize}px`,
                    margin: `${datatypeTagStyles.margin}px`,
                    lineHeight: 'normal',
                    ...(datatypeTagTypographyProps?.sx || {}),
                }}
                {...datatypeTagTypographyProps}
            >
                {textContent}
                {onDelete && (
                    <XIcon
                        size={deleteIconSize ?? datatypeTagStyles.fontSize}
                        style={{ marginLeft: '4px', cursor: 'pointer', verticalAlign: 'middle' }}
                        color="lightgray"
                        onClick={() => onDelete(textContent)}
                    />
                )}
            </Typography>
        </Tooltip>
    );
}

export default DatatypeChip;
