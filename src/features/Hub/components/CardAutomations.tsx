import PageSection from '@/components/PageSection';
import { Box, CircularProgress, Typography } from '@mui/material';

import useAutomationStatus from '../hooks/useAutomationStatus';
import CardAutomationsListItem from './CardAutomationsListItem';

function CardAutomations() {
    const { data, isLoading, isError } = useAutomationStatus();

    return (
        <PageSection title="Automation Status" accent="projects">
            <Box
                sx={{
                    overflowY: 'auto',
                    flex: 1,
                    minHeight: 0,
                }}
                className="sleek-scrollbar"
            >
                {isLoading && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                        <CircularProgress />
                    </Box>
                )}

                {isError && (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                        <Typography color="error">Error loading automation status</Typography>
                    </Box>
                )}

                {!isLoading && !isError && data && (
                    <>
                        {data.map((status) => (
                            <CardAutomationsListItem key={status.id} status={status} />
                        ))}
                        {data.length === 0 && (
                            <Box sx={{ textAlign: 'center', py: 4 }}>
                                <Typography variant="body2" color="text.secondary">
                                    No automation rules found
                                </Typography>
                            </Box>
                        )}
                    </>
                )}
            </Box>
        </PageSection>
    );
}

export default CardAutomations;
