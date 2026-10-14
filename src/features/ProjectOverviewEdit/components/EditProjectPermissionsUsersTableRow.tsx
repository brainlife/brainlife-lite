import { projectQueries } from '@/hooks/projectQueries';
import { IBrainlifeLiteProfile } from '@/hooks/userQueries';
import useUpdateProjectById from '@/hooks/useUpdateProjectById';
import { IProject } from '@/models/Project.model';
import { Box, CircularProgress, IconButton, TableCell, TableRow, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Trash2Icon } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useParams } from 'react-router-dom';

function EditProjectPermissionsUsersTableRow({
    userProfile,
    role,
}: {
    userProfile: IBrainlifeLiteProfile;
    role: keyof Pick<IProject, 'members' | 'admins' | 'guests'>;
}) {
    const { mutate, isPending } = useUpdateProjectById();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
    const { enqueueSnackbar } = useSnackbar();

    const handleRemoveUser = (user: IBrainlifeLiteProfile) => {
        const projectOwner = data?.user_id;
        if (!projectOwner) return;

        const currentIds = new Set<string>(data[role] || []);

        currentIds.delete(user.sub?.toString() || '');

        // error condition for admins
        if (role === 'admins' && !currentIds.has(projectOwner)) {
            enqueueSnackbar({
                message: 'The project owner cannot be removed as an admin',
                variant: 'error',
            });
            return;
        }

        // error condition for admins
        if (role === 'admins' && currentIds.size === 0) {
            enqueueSnackbar({
                message: 'A project must have at least one admin',
                variant: 'error',
            });
            return;
        }

        mutate(
            { _id: projectId, [role]: Array.from(currentIds) },
            {
                onSuccess: () => {
                    enqueueSnackbar({
                        message: `Removed user from ${role}`,
                        variant: 'success',
                    });
                },
                onError: () => {
                    enqueueSnackbar({
                        variant: 'error',
                        message: `There was an error removing the user from ${role}`,
                    });
                },
            }
        );
    };

    return (
        <TableRow sx={{ bgcolor: 'background.paper' }}>
            <TableCell color="black" colSpan={7} sx={{ padding: '4px 16px' }}>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Typography variant="body2">
                        {userProfile?.username}
                        {' <'}
                        {userProfile?.email}
                        {'>'}
                    </Typography>
                    {isPending ? (
                        <CircularProgress size={16} />
                    ) : (
                        <IconButton onClick={() => handleRemoveUser(userProfile)} sx={{ padding: '4px' }}>
                            <Trash2Icon color="red" size={14} />
                        </IconButton>
                    )}
                </Box>
            </TableCell>
        </TableRow>
    );
}

export default EditProjectPermissionsUsersTableRow;
