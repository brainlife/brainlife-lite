import { Alert, Box, Divider, Paper, Stack, Typography } from '@mui/material';
import { ReactNode } from 'react';

function PageSectionList({
    title,
    description,
    action,
    children,
    isEmpty = false,
    errorMessage,
}: {
    title?: string;
    description?: string;
    action?: ReactNode;
    children: ReactNode;
    isEmpty?: boolean;
    errorMessage?: string;
}) {
    const hasHeader = Boolean(title || description || action);

    return (
        <Stack spacing={hasHeader ? 1 : 0} sx={{ minWidth: 0 }}>
            {hasHeader ? (
                <Stack direction="row" spacing={1} useFlexGap alignItems="center" justifyContent="space-between">
                    <Stack sx={{ minWidth: 0 }}>
                        {title ? (
                            <Typography variant="h6" color="primary">
                                {title}
                            </Typography>
                        ) : null}
                        {description ? (
                            <Typography variant="body2" color="text.secondary">
                                {description}
                            </Typography>
                        ) : null}
                    </Stack>
                    {action ? <Box sx={{ flexShrink: 0 }}>{action}</Box> : null}
                </Stack>
            ) : null}
            <Paper elevation={0} sx={{ minWidth: 0, overflow: 'hidden' }}>
                {isEmpty ? (
                    <Alert severity="info">{errorMessage || 'No results'}</Alert>
                ) : (
                    <Stack divider={<Divider sx={{ borderColor: 'divider', opacity: 0.4 }} />}>{children}</Stack>
                )}
            </Paper>
        </Stack>
    );
}

export default PageSectionList;
