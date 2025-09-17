import UserProjectsSelector from '@/components/UserProjectsSelector';
import useCopyDatasetsToProject from '@/hooks/useCopyDatasetsToProject';
import { IDataset } from '@/models/Dataset.model';
import { IProject } from '@/models/Project.model';
import { Box, Button, Popover, Tooltip, Typography } from '@mui/material';
import { Row } from '@tanstack/react-table';
import { Copy } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

function DataTableFooterActionCopy({ selectedItems }: { selectedItems: Row<IDataset>[] }) {
    const { projectId } = useParams<{ projectId: string }>();
    const { mutate: copyDatasetsToProject, isPending } = useCopyDatasetsToProject();
    const [selectedProject, setSelectedProject] = useState<IProject>();
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

    const handleCopyData = () => {
        if (!selectedProject?._id) return;
        copyDatasetsToProject(
            {
                datasetIds: selectedItems.map((item) => item.original._id as string),
                projectToCopyTo: selectedProject._id,
            },
            {
                onSuccess: () => {
                    enqueueSnackbar('Dataset(s) copied', {
                        variant: 'success',
                    });
                    handleClose();
                },
                onError: () => {
                    enqueueSnackbar('There was an error', {
                        variant: 'error',
                    });
                },
            }
        );
    };

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
        setSelectedProject(undefined);
    };

    return (
        <>
            <Tooltip title="Copy data to project">
                <Button
                    disableElevation
                    onClick={handleClick}
                    size="small"
                    color="primary"
                    variant="contained"
                    startIcon={<Copy size={16} />}
                >
                    Copy ({selectedItems.length})
                </Button>
            </Tooltip>
            <Popover
                open={Boolean(anchorEl)}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'left',
                }}
            >
                <Box sx={{ p: '1rem', maxWidth: 300 }}>
                    <Typography variant="body2" sx={{ mb: '1rem' }}>
                        Choose a project to copy this data to
                    </Typography>
                    <UserProjectsSelector
                        omitProjectFromOptions={projectId}
                        onSelectProject={setSelectedProject}
                        selectedProject={selectedProject}
                    />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2, gap: 1 }}>
                        <Button onClick={handleClose} variant="outlined" color="error" size="small" sx={{ flex: 1 }}>
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            color="primary"
                            size="small"
                            sx={{ flex: 1 }}
                            disabled={isPending || !selectedProject}
                            onClick={handleCopyData}
                        >
                            {isPending ? 'Copying...' : 'Submit'}
                        </Button>
                    </Box>
                </Box>
            </Popover>
        </>
    );
}

export default DataTableFooterActionCopy;
