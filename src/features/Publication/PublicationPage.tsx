import AppRoutesStyles from '@/AppRoutes.styles';
import { publicationQueries } from '@/hooks/publicationQueries';
import { Alert, Box, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';

function PublicationPage() {
    const { publicationId } = useParams<{ publicationId: string }>();
    const { data: publication, isLoading, isError } = useQuery(publicationQueries.detail(publicationId));

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 6 }}>
            <Stack spacing={3}>
                <Alert severity="info">This publication page is a work in progress.</Alert>

                {isError && (
                    <Alert severity="error">
                        There was an error loading this publication. Please refresh the page or try again later.
                    </Alert>
                )}

                {isLoading && (
                    <>
                        <Skeleton variant="text" width="60%" height={40} />
                        <Skeleton variant="text" width="100%" />
                        <Skeleton variant="text" width="90%" />
                    </>
                )}

                {!isLoading && !isError && !publication && <Alert severity="warning">Publication not found.</Alert>}

                {!isLoading && !isError && publication && (
                    <>
                        <Typography variant="h5" color="primary.main" fontWeight={700}>
                            {publication.name || 'Untitled publication'}
                        </Typography>
                        {publication.desc ? (
                            <Typography
                                variant="body1"
                                color="text.secondary"
                                sx={{ lineHeight: 1.7, whiteSpace: 'pre-wrap' }}
                            >
                                {publication.desc}
                            </Typography>
                        ) : (
                            <Typography variant="body2" color="text.secondary">
                                No description provided.
                            </Typography>
                        )}
                    </>
                )}
            </Stack>
        </Box>
    );
}

export default PublicationPage;
