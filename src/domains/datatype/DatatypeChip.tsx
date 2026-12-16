import { Box, BoxProps, IconButton, Typography, TypographyProps } from '@mui/material';
import { XIcon } from 'lucide-react';
import { lineClampSx } from '@/ui/sx.helpers';

function DatatypeChip({
    tag,
    chipStyle,
    ignored,
    typographyProps,
    boxProps,
    onDelete,
}: {
    tag: string;
    chipStyle: { fontSize: number; padding: number; margin: number };
    ignored: boolean;
    typographyProps?: TypographyProps;
    boxProps?: BoxProps;
    onDelete?: () => void;
}) {
    return (
        <Box
            {...boxProps}
            sx={{
                bgcolor: ignored ? 'action.disabledBackground' : 'datatypeTag.bg',
                color: ignored ? 'text.disabled' : 'datatypeTag.fg',
                px: `${chipStyle.padding}px`,
                lineHeight: 'normal',
                borderRadius: '4px',
                marginRight: `${chipStyle.margin}px`,
                ...boxProps?.sx,
            }}
        >
            <Typography
                {...typographyProps}
                variant="caption"
                component="span"
                sx={{
                    fontSize: `${chipStyle.fontSize}px`,
                    wordBreak: 'break-word',
                    ...typographyProps?.sx,
                    ...lineClampSx(1),
                }}
            >
                {tag}
                {onDelete && (
                    <IconButton
                        onClick={onDelete}
                        size="small"
                        sx={{
                            p: `0px 0px 0px ${chipStyle.padding}px`,
                            m: 0,
                            color: 'inherit',
                            ':hover': {
                                color: 'text.primary',
                            },
                        }}
                    >
                        <XIcon size={chipStyle.fontSize} />
                    </IconButton>
                )}
            </Typography>
        </Box>
    );
}

export default DatatypeChip;
