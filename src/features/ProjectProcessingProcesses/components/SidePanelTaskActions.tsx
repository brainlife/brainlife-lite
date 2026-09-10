import ArchiveOutputButton from '@/components/ArchiveOutputButton';
import DatasetModal from '@/components/DatasetModal/DatasetModal';
import useModalState from '@/components/DatasetModal/usModalState';
import DownloadOutputButton from '@/components/DownloadOutputButton';
import VisualizeDatatypeButton from '@/components/VisualizeDatatypeButton';
import { ETaskStatus, ITask, ITaskOutput } from '@/models/Instance.model';
import { Button, Stack } from '@mui/material';
import { ChevronDown, Download, Eye } from 'lucide-react';

const actionButtonSx = {
    fontSize: '10px',
    px: 0.5,
    py: 0.25,
    flex: 1,
    minWidth: 0,
};

function SidePanelTaskActions({
    datasetId,
    task,
    output,
    archive,
}: {
    datasetId?: string;
    task?: ITask;
    output?: ITaskOutput;
    archive?: {
        projectId?: string;
        outputId?: string;
        taskId?: string;
        desc?: string;
    };
}) {
    const { open, isOpen, close } = useModalState();
    const isFinished = task?.status === ETaskStatus.FINISHED;

    return (
        <Stack direction="row" spacing={0.5}>
            {datasetId ? (
                <>
                    <DatasetModal open={isOpen} onClose={close} datasetId={datasetId} />
                    <Button onClick={open} variant="outlined" disableElevation size="small" sx={actionButtonSx}>
                        Open Dataset
                    </Button>
                </>
            ) : (
                archive && (
                    <ArchiveOutputButton
                        projectId={archive.projectId}
                        outputId={archive.outputId}
                        taskId={archive.taskId}
                        desc={archive.desc}
                        variant="contained"
                        disableElevation
                        size="small"
                        disabled={!isFinished}
                        sx={actionButtonSx}
                    >
                        Save
                    </ArchiveOutputButton>
                )
            )}
            {output && (
                <>
                    <DownloadOutputButton
                        variant="outlined"
                        disableElevation
                        size="small"
                        disabled={!isFinished}
                        sx={actionButtonSx}
                        taskId={task?._id}
                        output={output}
                    >
                        <Download size={12} style={{ marginRight: '4px' }} />
                        Download
                    </DownloadOutputButton>
                    <VisualizeDatatypeButton
                        openInModal
                        sx={actionButtonSx}
                        variant="outlined"
                        disableElevation
                        size="small"
                        disabled={!isFinished}
                        runConfigs={{
                            task,
                            output,
                        }}
                    >
                        <Eye size={12} style={{ marginRight: '4px' }} />
                        Visualize
                        <ChevronDown size={12} style={{ marginLeft: '4px' }} />
                    </VisualizeDatatypeButton>
                </>
            )}
        </Stack>
    );
}

export default SidePanelTaskActions;
