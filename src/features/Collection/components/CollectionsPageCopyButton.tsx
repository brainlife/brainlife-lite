import { useAuth } from '@/app/AuthContext';
import CopyToProjectForm from '@/domains/project/CopyToProjectForm';
import DatatypeNext from '@/domains/datatype/DatatypeNext';
import { useCollectionNavigation } from '@/features/Collection/contexts/CollectionNavigationContext';
import { buildDataPath } from '@/domains/dataset/Dataset.helpers';
import { datasetQueries } from '@/domains/dataset/datasetQueries';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import useCopyCollectionToProject from '@/domains/collection/useCopyCollectionToProject';
import useCreateProject from '@/domains/project/useCreateProject';
import useGetDataladCollectionById from '@/domains/collection/useGetDataladCollectionById';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { IProject } from '@/domains/project/Project.model';
import { Box, Button, Checkbox, CircularProgress, Popover, Typography } from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronDown } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function CollectionsPageCopyButton() {
    const { data: datatypesMap, isLoading } = useQuery(datatypeQueries.datatypeMap());
    const { collectionId } = useCollectionNavigation();
    const { data: currentVersion } = useGetDataladCollectionById(collectionId);
    const [selectedDatatypes, setSelectedDatatypes] = useState<IDataType[]>([]);
    const { mutateAsync: copyCollection, isPending: copyIsPending } = useCopyCollectionToProject();
    const { auth, refreshJwt } = useAuth();
    const { mutateAsync: createProject, isPending: createIsPending } = useCreateProject({
        userId: auth.payload.sub?.toString(),
        refreshJwt,
    });
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const isOpen = Boolean(anchorEl);
    const isPending = copyIsPending || createIsPending;

    const handleOpenPopover = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClosePopover = () => {
        if (isPending) return;
        setAnchorEl(null);
        setSelectedDatatypes([]);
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

    const copySelectedDatatypes = async (projectId: string) => {
        if (!collectionId) return;
        await copyCollection({
            projectId,
            collectionId,
            datatypeIds: selectedDatatypes.map(({ _id }) => _id as string),
        });
        enqueueSnackbar('Dataset(s) copied', { variant: 'success' });
        await queryClient.invalidateQueries({
            queryKey: datasetQueries.project.id(projectId, undefined).queryKey,
        });
        setAnchorEl(null);
        setSelectedDatatypes([]);
        navigate(buildDataPath(projectId));
    };

    const handleCopyToNewProject = async ({ name, desc }: { name: string; desc: string }) => {
        try {
            const project = await createProject({ name, desc });
            await copySelectedDatatypes(project._id);
        } catch {
            enqueueSnackbar('There was an error', { variant: 'error' });
        }
    };

    const handleCopyToExistingProject = async (project: IProject) => {
        try {
            await copySelectedDatatypes(project._id);
        } catch {
            enqueueSnackbar('There was an error', { variant: 'error' });
        }
    };

    return (
        <>
            <Button
                variant="contained"
                color="primary"
                size="small"
                endIcon={<ChevronDown size={16} />}
                onClick={handleOpenPopover}
                sx={{ minWidth: 120, flexShrink: 0 }}
            >
                Copy to project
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
                    Copy data to project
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
                                    <DatatypeNext
                                        name={datatype?.name || ''}
                                        supportsGroupAnalysis={!!datatype?.groupAnalysis}
                                    />
                                </Box>
                                <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                                    {count}
                                </Typography>
                            </Box>
                        ))}

                        {selectedDatatypes.length > 0 && (
                            <Box sx={{ mt: 2 }}>
                                <CopyToProjectForm
                                    userId={auth.payload.sub?.toString()}
                                    pending={isPending}
                                    defaultMode="new"
                                    defaultDescription={`Imported from ${currentVersion?.path}`}
                                    title={
                                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                            2. Copy data to a new project, or select an existing one
                                        </Typography>
                                    }
                                    onCancel={handleClosePopover}
                                    onCopyToNewProject={handleCopyToNewProject}
                                    onCopyToExistingProject={handleCopyToExistingProject}
                                />
                            </Box>
                        )}
                    </Box>
                )}
            </Popover>
        </>
    );
}

export default CollectionsPageCopyButton;
