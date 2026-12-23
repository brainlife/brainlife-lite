import ExpandableText from '@/ui/ExpandableText';
import { Box, Paper, Stack, Typography, type SxProps, type Theme } from '@mui/material';
import { ReactNode } from 'react';
import { toSxArray } from '@/ui/sx.helpers';

function EntityHeader({
    title,
    description,
    avatar,
    titlePrefix,
    action,
    children,
    sx,
}: {
    title: ReactNode;
    description?: string;
    avatar?: ReactNode;
    titlePrefix?: ReactNode;
    action?: ReactNode;
    children?: ReactNode;
    sx?: SxProps<Theme>;
}) {
    const titleContent =
        typeof title === 'string' ? (
            <Typography variant="h5" color="primary.main">
                {title}
            </Typography>
        ) : (
            title
        );

    return (
        <Paper elevation={0} sx={[{ minWidth: 0, p: 2 }, ...toSxArray(sx)]}>
            <Stack direction="row" spacing={2} useFlexGap alignItems="flex-start">
                {avatar ? (
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            overflow: 'hidden',
                            width: { xs: 80, md: 104 },
                            height: { xs: 80, md: 104 },
                            borderRadius: 2,
                        }}
                    >
                        {avatar}
                    </Box>
                ) : null}
                <Stack spacing={1} useFlexGap sx={{ minWidth: 0, flex: 1 }}>
                    <Stack direction="row" spacing={1} useFlexGap alignItems="center" flexWrap="wrap">
                        {titlePrefix}
                        {titleContent}
                    </Stack>
                    {description ? (
                        <ExpandableText variant="body2" color="text.secondary" noOfLines={2}>
                            {description}
                        </ExpandableText>
                    ) : null}
                    {children}
                </Stack>
                {action ? <Box sx={{ flexShrink: 0 }}>{action}</Box> : null}
            </Stack>
        </Paper>
    );
}

export default EntityHeader;
