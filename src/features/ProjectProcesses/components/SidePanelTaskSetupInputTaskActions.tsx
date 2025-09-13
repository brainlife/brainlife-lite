import DatasetModal from '@/components/DatasetModal/DatasetModal';
import useModalState from '@/components/DatasetModal/usModalState';
import DownloadOutputButton from '@/components/DownloadOutputButton';
import VisualizeDatatypeButton from '@/components/VisualizeDatatypeButton';
import { taskQueries } from '@/hooks/taskQueries';
import { ETaskStatus, ITaskOutput } from '@/models/Instance.model';
import { Box, Button } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, Download, Eye } from 'lucide-react';

function SidePanelTaskSetupInputTaskActions({
    datasetId,
    taskId,
    output,
}: {
    datasetId: string | undefined;
    taskId: string | undefined;
    output: ITaskOutput | undefined;
}) {
    const { data: task, isLoading } = useQuery(taskQueries.detail(taskId)); // this should be cached
    const { open, isOpen, close } = useModalState();

    if (isLoading) {
        return <>LOADINGGGGGGG</>;
    }

    return (
        <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
            {datasetId && (
                <>
                    {/* Either a dataset exists which we can then view, or it does not in which case we prompt the user to save */}
                    <DatasetModal open={isOpen} onClose={close} datasetId={datasetId} />
                    <Button
                        onClick={open}
                        variant="outlined"
                        disableElevation
                        sx={{
                            fontSize: '10px',
                            padding: '2px 4px',
                            flex: '1 1 0',
                            maxWidth: '130px',
                            marginRight: '4px',
                        }}
                    >
                        Open Dataset
                    </Button>
                </>
            )}
            {task && output && (
                <>
                    <DownloadOutputButton
                        variant="outlined"
                        disableElevation
                        disabled={task?.status !== ETaskStatus.FINISHED}
                        sx={{
                            fontSize: '10px',
                            width: '100%',
                            padding: '2px 4px',
                            flex: '1 1 0',
                            maxWidth: '130px',
                            marginRight: '4px',
                        }}
                        taskId={taskId}
                        output={output}
                    >
                        <Download size={14} style={{ marginRight: '4px' }} />
                        Download
                    </DownloadOutputButton>
                    <VisualizeDatatypeButton
                        sx={{
                            fontSize: '10px',
                            width: '100%',
                            padding: '2px 4px',
                            flex: '1 1 0',
                            maxWidth: '130px',
                        }}
                        variant="outlined"
                        disableElevation
                        disabled={task?.status !== ETaskStatus.FINISHED}
                        runConfigs={{
                            task: task,
                            output: output,
                        }}
                    >
                        <Eye size={14} style={{ marginRight: '4px' }} />
                        Visualize
                        <ChevronDown size={14} style={{ marginLeft: '4px' }} />
                    </VisualizeDatatypeButton>
                </>
            )}
        </Box>
    );
}

export default SidePanelTaskSetupInputTaskActions;
