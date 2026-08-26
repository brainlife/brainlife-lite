import { ITask } from '@/models/Instance.model';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    CircularProgress,
    Skeleton,
    Typography,
} from '@mui/material';
import SidePanelTaskResultOutput from './SidePanelTaskResultOutput';
import { useMemo } from 'react';
import Product from '@/components/Product';
import useGetProductByTaskId from '@/hooks/useGetProductByTaskId';
import { ChevronDown } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { taskQueries } from '@/hooks/taskQueries';
import { getSecondaryTasksForAppTask } from '@/utils/Task.helpers';

function SidePanelTaskResults({ appTask }: { appTask: ITask }) {
    const outputs = useMemo(() => {
        return appTask.config?._outputs || [];
    }, [appTask.config?._outputs]);

    const { data, isLoading, isError } = useGetProductByTaskId(appTask._id);
    // Amaretti overwrites top-level `$or` with access control, so secondaries are filtered client-side.
    const { data: instanceTasks, isLoading: getSecondaryTasksIsLoading } = useQuery(
        taskQueries.byInstanceId.allTasks(appTask.instance_id)
    );
    const secondaryTasks = useMemo(
        () => (instanceTasks ? getSecondaryTasksForAppTask(appTask, instanceTasks) : []),
        [appTask, instanceTasks]
    );

    if (getSecondaryTasksIsLoading) {
        return (
            <>
                <Skeleton width="100%" height="60px" />
                <Skeleton width="100%" height="60px" />
                <Skeleton width="100%" height="60px" />
            </>
        );
    }

    return (
        <Box>
            <Box sx={{ marginBottom: '1rem' }}>
                {isLoading ? (
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            border: '1px solid #ccc',
                            padding: '0.5rem',
                            borderRadius: '4px',
                        }}
                    >
                        <CircularProgress color="primary" size={20} />
                    </Box>
                ) : isError ? (
                    <Typography color="error" variant="body2">
                        There was an error retrieving the result for this app
                    </Typography>
                ) : data ? (
                    <Accordion
                        slotProps={{ transition: { unmountOnExit: true } }}
                        disableGutters
                        defaultExpanded
                        sx={{ minHeight: '0px', marginBottom: '1rem' }}
                        variant="outlined"
                    >
                        <AccordionSummary expandIcon={<ChevronDown />} sx={{ minHeight: '0px' }}>
                            {appTask.name} Result
                        </AccordionSummary>
                        <AccordionDetails sx={{ border: 'none' }}>
                            <Box sx={{ width: '100%' }}>
                                <Product product={data} />
                            </Box>
                        </AccordionDetails>
                    </Accordion>
                ) : null}
            </Box>

            {outputs.map((output) => (
                <Box sx={{ marginBottom: '1rem' }} key={output.id}>
                    <SidePanelTaskResultOutput secondaryTasks={secondaryTasks} output={output} appTask={appTask} />
                </Box>
            ))}
        </Box>
    );
}

export default SidePanelTaskResults;
