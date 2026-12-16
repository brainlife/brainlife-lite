import ArchiveOutputButton from './ArchiveOutputButton';
import DatasetModal from '@/composites/DatasetModal/DatasetModal';
import useModalState from '@/lib/useModalState';
import DownloadOutputButton from './DownloadOutputButton';
import VisualizeDatatypeButton from '@/domains/datasetViewer/VisualizeDatatypeButton';
import { ETaskStatus } from '@/domains/task/Task.model';
import { ITask, ITaskOutput } from '@/domains/instance/Instance.model';
import { Button, Stack } from '@mui/material';
import { ChevronDown, Download, Eye } from 'lucide-react';

const actionButtonSx = {
    typography: 'body2',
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
    userId,
    token,
    refreshJwt,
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
    userId: string | undefined;
    token: string | undefined;
    refreshJwt: () => Promise<unknown>;
}) {
    const { open, isOpen, close } = useModalState();
    const isFinished = task?.status === ETaskStatus.FINISHED;

    return (
        <Stack direction="row" spacing={0.5}>
            {datasetId ? (
                <>
                    <DatasetModal
                        open={isOpen}
                        onClose={close}
                        datasetId={datasetId}
                        userId={userId}
                        token={token}
                        refreshJwt={refreshJwt}
                    />
                    <Button onClick={open} variant="outlined" size="small" sx={actionButtonSx}>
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
                        size="small"
                        disabled={!isFinished}
                        sx={actionButtonSx}
                        taskId={task?._id}
                        output={output}
                        token={token}
                    >
                        <Download size={12} style={{ marginRight: '4px' }} />
                        Download
                    </DownloadOutputButton>
                    <VisualizeDatatypeButton
                        openInModal
                        sx={actionButtonSx}
                        variant="outlined"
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
