import Datatype from '@/components/Datatype';
import UserProjectsSelector from '@/components/UserProjectsSelector';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { IDataType } from '@/models/App.model';
import { IProject } from '@/models/Project.model';
import { Box, Button, Checkbox, CircularProgress, Popover, Typography } from '@mui/material';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { datasetQueries } from '@/hooks/datasetQueries';
import useGetDataladCollectionById from '@/hooks/useGetDataladCollectionById';
import useCopyCollectionToProject from '@/hooks/useCopyCollectionToProject';
import CollectionsPageCopyButtonNew from './CollectionsPageCopyButtonNew';
import { enqueueSnackbar } from 'notistack';
import { buildDataPath } from '@/features/ProjectData/contexts/ProjectDataNavigationContext.helpers';

function CollectionsPageCopyButton() {
    const { data: datatypesMap, isLoading } = useQuery(datatypeQueries.datatypeMap());
    const { collectionId } = useParams<{ collectionId: string }>();
    const { data: currentVersion } = useGetDataladCollectionById(collectionId);
    const [selectedDatatypes, setSelectedDatatypes] = useState<IDataType[]>([]);
    const [createNewProject, setCreateNewProject] = useState<'new' | 'existing'>('new');
    const [selectedProject, setSelectedProject] = useState<IProject>();
    const { mutate, isPending } = useCopyCollectionToProject();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const isOpen = Boolean(anchorEl);

    const handleOpenPopover = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClosePopover = () => {
        setAnchorEl(null);
        setSelectedDatatypes([]);
        setCreateNewProject('new');
        setSelectedProject(undefined);
    };

    const datatypes = Object.entries(currentVersion?.stats?.datatypes || {}).map(([key, value]) => {
        return {
            datatype: datatypesMap?.get(key)?.datatype,
            count: value,
        };
    });

    const handleSelectDatatype = (datatype: IDataType | undefined) => {
        if (!datatype) return;
        setSelectedDatatypes((prev) => {
            if (prev.some(({ _id }) => _id === datatype._id)) {
                return prev.filter(({ _id }) => _id !== datatype._id);
            } else {
                return [...prev, datatype];
            }
        });
    };

    const handleAddCollectionToProject = (projectId: string | undefined, onClose: () => void) => {
        if (!collectionId || !projectId) return;
        mutate(
            {
                projectId: projectId,
                collectionId: collectionId,
                datatypeIds: selectedDatatypes.map(({ _id }) => _id as string),
            },
            {
                onSuccess: async () => {
                    enqueueSnackbar('Dataset(s) copied', { variant: 'success' });
                    await queryClient.invalidateQueries({
                        queryKey: datasetQueries.project.id(projectId, undefined).queryKey,
                    });
                    navigate(buildDataPath(projectId));
                },
                onError: () => {
                    enqueueSnackbar('There was an error', { variant: 'error' });
                },
                onSettled: () => {
                    onClose();
                },
            }
        );
    };

    return (
        <>
            <Button
                variant="contained"
                color="primary"
                size="small"
                disableElevation
                endIcon={<ChevronDown size={16} />}
                onClick={handleOpenPopover}
                sx={{ minWidth: 120, ml: 2 }}
            >
                Copy
            </Button>

            <Popover
                open={isOpen}
                anchorEl={anchorEl}
                onClose={handleClosePopover}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
                PaperProps={{
                    sx: { p: 2, width: 340, maxWidth: '90vw', maxHeight: '80vh', overflowY: 'auto' },
                }}
            >
                <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1 }}>
                    Copy collection data to project
                </Typography>

                {isLoading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                        <CircularProgress size={24} />
                    </Box>
                ) : (
                    <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                            1. Select the datatypes to copy over
                        </Typography>
                        {datatypes.map(({ datatype, count }, index) => (
                            <Box key={datatype?._id || index} sx={{ display: 'flex', alignItems: 'center' }}>
                                <Checkbox
                                    size="small"
                                    checked={selectedDatatypes.some(({ _id }) => _id === datatype?._id)}
                                    onChange={() => handleSelectDatatype(datatype)}
                                />
                                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                                    <Datatype
                                        name={datatype?.name || ''}
                                        supportsGroupAnalysis={!!datatype?.groupAnalysis}
                                        datatypeTags={[]}
                                        annotations={[]}
                                        displayMode="single-line-all"
                                    />
                                </Box>
                                <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                                    {count}
                                </Typography>
                            </Box>
                        ))}

                        {selectedDatatypes.length > 0 && (
                            <Box sx={{ mt: 2 }}>
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                                    2. Copy data to a new project, or select an existing one
                                </Typography>
                                <Box sx={{ display: 'flex', mb: 1.5 }}>
                                    <Button
                                        size="small"
                                        fullWidth
                                        disableElevation
                                        variant={createNewProject === 'new' ? 'contained' : 'outlined'}
                                        onClick={() => setCreateNewProject('new')}
                                        sx={{ borderTopRightRadius: 0, borderBottomRightRadius: 0 }}
                                    >
                                        New project
                                    </Button>
                                    <Button
                                        size="small"
                                        fullWidth
                                        disableElevation
                                        variant={createNewProject === 'existing' ? 'contained' : 'outlined'}
                                        onClick={() => setCreateNewProject('existing')}
                                        sx={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}
                                    >
                                        Existing project
                                    </Button>
                                </Box>

                                {createNewProject === 'new' ? (
                                    <CollectionsPageCopyButtonNew
                                        onClose={handleClosePopover}
                                        onCreateNewProject={(projectId) =>
                                            handleAddCollectionToProject(projectId, handleClosePopover)
                                        }
                                        collection={currentVersion}
                                    />
                                ) : (
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                        <UserProjectsSelector
                                            omitProjectFromOptions={undefined}
                                            selectedProject={selectedProject}
                                            onSelectProject={setSelectedProject}
                                        />
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mt: 1 }}>
                                            <Button
                                                onClick={handleClosePopover}
                                                variant="outlined"
                                                color="error"
                                                size="small"
                                                sx={{ width: '48%' }}
                                                disableElevation
                                            >
                                                Cancel
                                            </Button>
                                            <Button
                                                variant="contained"
                                                color="primary"
                                                size="small"
                                                sx={{ width: '48%' }}
                                                disableElevation
                                                disabled={isPending || !selectedProject}
                                                onClick={() =>
                                                    handleAddCollectionToProject(
                                                        selectedProject?._id,
                                                        handleClosePopover
                                                    )
                                                }
                                            >
                                                {isPending ? 'Submitting...' : 'Submit'}
                                            </Button>
                                        </Box>
                                    </Box>
                                )}
                            </Box>
                        )}
                    </Box>
                )}
            </Popover>
        </>
    );
}

export default CollectionsPageCopyButton;
