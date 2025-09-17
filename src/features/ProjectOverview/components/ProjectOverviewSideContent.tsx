import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import ConfirmationDialog from '@/components/ConfirmationDialog';
import { projectQueries } from '@/hooks/projectQueries';
import useDeleteProjectById from '@/hooks/useDeleteProjectById';
import useProjectPrivileges from '@/hooks/useProjectPrivileges';
import { Box, Button, Skeleton, Tab, Tabs, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { TrashIcon } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { SyntheticEvent, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

export enum EProjectTab {
    CITATIONS = 'CITATIONS',
    READ_ME = 'READ_ME',
    RELATED_ARTICLES = 'RELATED_ARTICLES',
    COMMENTS = 'COMMENTS',
    EDIT_PROJECT_DETAILS = 'EDIT_PROJECT_DETAILS',
    EDIT_PROJECT_PERMISSIONS = 'EDIT_PROJECT_PERMISSIONS',
}

function ProjectOverviewSideContent({
    currTabIndex,
    onScrollTo,
}: {
    currTabIndex: number;
    onScrollTo: (tab: EProjectTab) => void;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading, isError } = useQuery(projectQueries.detail(projectId));
    const { isAdmin } = useProjectPrivileges(projectId);
    const [confirmationDialogIsOpen, setConfirmationDialogIsOpen] = useState(false);
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { mutate: deleteProject, isPending } = useDeleteProjectById();

    const handleSelectTab = (_event: SyntheticEvent, value: number) => {
        switch (value) {
            case 0:
                onScrollTo(EProjectTab.EDIT_PROJECT_DETAILS);
                return;
            case 1:
                onScrollTo(EProjectTab.EDIT_PROJECT_PERMISSIONS);
                return;
            case 2:
                onScrollTo(EProjectTab.READ_ME);
                return;
            case 3:
                onScrollTo(EProjectTab.CITATIONS);
                return;
            case 4:
                onScrollTo(EProjectTab.RELATED_ARTICLES);
                return;

            default:
                break;
        }
    };

    const handleDeleteProject = (ok: boolean) => {
        if (!ok) {
            setConfirmationDialogIsOpen(false);
            return;
        }

        if (!projectId) return;
        deleteProject(projectId, {
            onSuccess: () => {
                navigate('/projects');
                enqueueSnackbar({
                    variant: 'success',
                    message: 'Project deleted',
                });
                setConfirmationDialogIsOpen(false);
            },
            onError: () => {
                enqueueSnackbar({
                    variant: 'error',
                    message: 'There was an error',
                });
            },
        });
    };

    if (isLoading) {
        return (
            <Box width="240px" minWidth="240px" maxWidth="240px" ml={4}>
                <Skeleton height={40} sx={{ mb: 2 }} />
                <Skeleton height={40} sx={{ mb: 2 }} />
                <Skeleton height={40} sx={{ mb: 2 }} />
            </Box>
        );
    }

    if (isError) {
        return <Typography color="error">There was an error</Typography>;
    }

    return (
        <Box width="240px" minWidth="240px" maxWidth="240px" ml={4}>
            <Box position="sticky" top={14}>
                <Tabs
                    onChange={handleSelectTab}
                    value={currTabIndex}
                    sx={{ borderLeft: '1px solid lightgray' }}
                    orientation="vertical"
                    slotProps={{
                        indicator: { sx: { left: 0 } },
                    }}
                >
                    {isAdmin && (
                        <>
                            <Tab
                                value={0}
                                sx={{ display: 'flex', alignItems: 'flex-start', marginLeft: '1rem' }}
                                label="Edit Details"
                            />
                            <Tab
                                value={1}
                                sx={{ display: 'flex', alignItems: 'flex-start', marginLeft: '1rem' }}
                                label="Edit Permissions"
                            />
                        </>
                    )}
                    <Tab
                        value={2}
                        sx={{ display: 'flex', alignItems: 'flex-start', marginLeft: '1rem' }}
                        label="ReadMe"
                    />
                    <Tab
                        value={3}
                        sx={{ display: 'flex', alignItems: 'flex-start', marginLeft: '1rem' }}
                        label="Citations"
                    />
                    <Tab
                        value={4}
                        sx={{ display: 'flex', alignItems: 'flex-start', marginLeft: '1rem' }}
                        label="Related Articles"
                    />
                </Tabs>

                <Box mt={2}>
                    <Box mb="2">
                        <Typography>Admins</Typography>
                        <Box sx={{ margin: '0.5rem 0' }}>
                            {(data?.admins || []).length === 0 && (
                                <Typography variant="body2" sx={{ fontSize: '12px' }} color="warning">
                                    No admins
                                </Typography>
                            )}
                            {(data?.admins || []).map((adminId) => (
                                <AvatarProfileProjectUser key={adminId} userId={adminId} showUsername={true} />
                            ))}
                        </Box>
                    </Box>
                    <Box mb="2">
                        <Typography>Members</Typography>
                        <Box sx={{ margin: '0.5rem 0' }}>
                            {(data?.members || []).length === 0 && (
                                <Typography variant="body2" sx={{ fontSize: '12px' }} color="warning">
                                    No members
                                </Typography>
                            )}
                            {(data?.members || []).map((memberId) => (
                                <AvatarProfileProjectUser key={memberId} userId={memberId} showUsername={true} />
                            ))}
                        </Box>
                    </Box>
                    <Box>
                        <Typography>Guests</Typography>
                        <Box sx={{ margin: '0.5rem 0' }}>
                            {(data?.guests || []).length === 0 && (
                                <Typography variant="body2" sx={{ fontSize: '12px' }} color="warning">
                                    No guests
                                </Typography>
                            )}
                            {(data?.guests || []).map((guestId) => (
                                <AvatarProfileProjectUser key={guestId} userId={guestId} showUsername={true} />
                            ))}
                        </Box>
                    </Box>
                </Box>

                <Box sx={{ marginTop: '1rem' }}>
                    <ConfirmationDialog
                        isOpen={confirmationDialogIsOpen}
                        onClose={handleDeleteProject}
                        title="Are you sure you want to delete this project?"
                        modalContent="This action cannot be undone."
                        cancelButtonText="Cancel"
                        okButtonText="Delete"
                        isLoading={isPending}
                    />
                    <Button
                        color="error"
                        variant="outlined"
                        size="small"
                        onClick={() => setConfirmationDialogIsOpen(true)}
                    >
                        <TrashIcon size={14} style={{ marginRight: '4px' }} />
                        Delete project
                    </Button>
                </Box>
            </Box>
        </Box>
    );
}

export default ProjectOverviewSideContent;
