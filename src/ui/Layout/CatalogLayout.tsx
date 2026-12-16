import { Alert, Box, Stack, Typography } from '@mui/material';
import { ReactNode } from 'react';
import Page from './Page';
import PageSection from './PageSection';
import { lineClampSx } from '@/ui/sx.helpers';

function CatalogLayout({
    title,
    description,
    action,
    error,
    empty,
    filters,
    extras,
    countLabel,
    children,
}: {
    title?: ReactNode;
    description?: ReactNode;
    action?: ReactNode;
    error?: ReactNode;
    empty?: ReactNode;
    filters?: ReactNode;
    extras?: ReactNode;
    countLabel?: string;
    children?: ReactNode;
}) {
    const showCatalog = error == null && empty == null;

    return (
        <Page
            title={title}
            description={
                // one line on every catalog page, so the filters start at the same height (full text on hover)
                description == null ? undefined : (
                    <Typography
                        sx={lineClampSx(1)}
                        variant="body1"
                        component="div"
                        color="text.secondary"
                        title={typeof description === 'string' ? description : undefined}
                    >
                        {description}
                    </Typography>
                )
            }
            action={action}
        >
            {error != null ? <Alert severity="error">{error}</Alert> : null}
            {error == null && empty != null ? <Typography color="warning">{empty}</Typography> : null}
            {showCatalog ? (
                <Stack spacing={1} sx={{ minWidth: 0, width: '100%' }}>
                    {filters ? <PageSection>{filters}</PageSection> : null}
                    {extras}
                    {countLabel ? (
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                                {countLabel}
                            </Typography>
                        </Box>
                    ) : null}
                    {children}
                </Stack>
            ) : null}
        </Page>
    );
}

export default CatalogLayout;
