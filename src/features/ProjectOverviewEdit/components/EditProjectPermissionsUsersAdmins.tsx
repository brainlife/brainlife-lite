import AutocompleteSelectUsersFromServer from '@/components/AutocompleteSelectUsersFromServer';
import useGetUsersById from '@/hooks/useGetUsersById';
import useGetProjectById from '@hooks/useGetProjectById';
import { IBrainlifeLiteProfile } from '@hooks/useGetUserById';
import useProjectPrivileges from '@hooks/useProjectPrivileges';
import useUpdateProjectById from '@hooks/useUpdateProjectById';
import { Box, CircularProgress, IconButton, TableCell, TableRow, Typography } from '@mui/material';
import { Shield, Trash2Icon } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useParams } from 'react-router-dom';
import EditProjectPermissionsUsersCellAllowed from './EditProjectPermissionsUsersCellAllowed';
function EditProjectPermissionsUsersAdmins() {
    const { data: allUsers, isLoading: getAllUsersIsLoading, isError: getAllUsersIsError } = useGetUsersById([], true);
    const { enqueueSnackbar } = useSnackbar();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const { mutate: addAdmin, isPending: addAdminIsPending } = useUpdateProjectById();
    const { mutate: removeAdmin, isPending: removeAdminIsPending } = useUpdateProjectById();

    const handleAddUser = (user: IBrainlifeLiteProfile) => {
        const currentIds = new Set<string>(data?.admins || []);
        currentIds.add(user.sub?.toString() || '');
        const projectOwner = data?.user_id;
        if (!projectOwner) return;

        // error condition
        if (!currentIds.has(projectOwner)) {
            enqueueSnackbar({
                message: 'The project owner cannot be removed as an admin',
                variant: 'error',
            });
            return;
        }

        addAdmin(
            { _id: projectId, admins: Array.from(currentIds) },
            {
                onSuccess: () => {
                    enqueueSnackbar({
                        message: 'Added admin',
                        variant: 'success',
                    });
                },
                onError: () => {
                    enqueueSnackbar({
                        message: 'There was an error updating admins',
                        variant: 'error',
                    });
                },
            }
        );
    };

    const handleRemoveUser = (user: IBrainlifeLiteProfile) => {
        const update = [...(data?.admins || []).filter((id) => id !== user.sub?.toString())];

        // error condition
        if (update.length === 0) {
            enqueueSnackbar({
                message: 'A project must have at least one admin',
                variant: 'error',
            });
            return;
        }

        removeAdmin(
            { _id: projectId, admins: update },
            {
                onSuccess: () => {
                    enqueueSnackbar({
                        message: 'Removed admin',
                        variant: 'success',
                    });
                },
                onError: () => {
                    enqueueSnackbar({
                        variant: 'error',
                        message: 'There was an error removing the admin',
                    });
                },
            }
        );
    };

    if (getAllUsersIsError) {
        return (
            <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                <TableCell colSpan={7} sx={{ padding: '8px 16px' }}>
                    <Box sx={{ display: 'flex' }}>
                        <Typography
                            variant="body1"
                            sx={{ display: 'flex', alignItems: 'center', fontWeight: 'bold', color: 'error.main' }}
                        >
                            There was an error loading admins
                        </Typography>
                    </Box>
                </TableCell>
            </TableRow>
        );
    }

    return (
        <>
            <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                <TableCell colSpan={7} sx={{ padding: '8px 16px' }}>
                    <Box sx={{ display: 'flex' }}>
                        <Typography
                            variant="body1"
                            sx={{ display: 'flex', alignItems: 'center', fontWeight: 'bold', marginRight: '1rem' }}
                        >
                            <Shield style={{ marginRight: '8px' }} />
                            Admin
                        </Typography>
                        <AutocompleteSelectUsersFromServer
                            disabled={getAllUsersIsLoading}
                            isLoading={addAdminIsPending || getAllUsersIsLoading}
                            onSelectUser={handleAddUser}
                        />
                    </Box>
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell>
                    <Typography variant="caption">Permissions</Typography>
                </TableCell>
                <EditProjectPermissionsUsersCellAllowed />
                <EditProjectPermissionsUsersCellAllowed />
                <EditProjectPermissionsUsersCellAllowed />
                <EditProjectPermissionsUsersCellAllowed />
                <EditProjectPermissionsUsersCellAllowed />
                <EditProjectPermissionsUsersCellAllowed />
            </TableRow>
            {(data?.admins || []).map((admin) => {
                const adminProfile = allUsers?.profiles.find((user) => user.sub?.toString() === admin);
                if (!admin || !adminProfile) return null;
                return (
                    <TableRow key={admin}>
                        <TableCell color="black" colSpan={7} sx={{ padding: '4px 16px' }}>
                            <Box display="flex" alignItems="center" justifyContent="space-between">
                                <Typography variant="body2">
                                    {adminProfile?.username}
                                    {' <'}
                                    {adminProfile?.email}
                                    {'>'}
                                </Typography>
                                {removeAdminIsPending ? (
                                    <CircularProgress size={16} />
                                ) : (
                                    <IconButton onClick={() => handleRemoveUser(adminProfile)} sx={{ padding: 0 }}>
                                        <Trash2Icon color="red" size={16} />
                                    </IconButton>
                                )}
                            </Box>
                        </TableCell>
                    </TableRow>
                );
            })}
        </>
    );
}

export default EditProjectPermissionsUsersAdmins;
