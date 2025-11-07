import { Box, CircularProgress, Typography } from '@mui/material';
import { WorkflowIcon } from 'lucide-react';
import useAutomationStatus from '../hooks/useAutomationStatus';
import DashboardCard from './Card';
import CardAutomationsListItem from './CardAutomationsListItem';

function CardAutomations() {
    const { data, isLoading, isError } = useAutomationStatus();

    return (
        <DashboardCard title="Automation Status" titleIcon={<WorkflowIcon size={20} />}>
            <Box
                sx={{
                    my: 2,
                    overflowY: 'auto',
                    px: 2,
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
                            <CardAutomationsListItem key={status.ruleId} status={status} />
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
        </DashboardCard>
    );
}

export default CardAutomations;
