import AutocompleteSelectUsersFromServer from '@/components/AutocompleteSelectUsersFromServer';
import { projectQueries } from '@/hooks/projectQueries';
import { IProject } from '@/models/Project.model';
import { IBrainlifeLiteProfile, userQueries } from '@/hooks/userQueries';
import useUpdateProjectById from '@hooks/useUpdateProjectById';
import { Box, CircularProgress, TableCell, TableRow, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { useParams } from 'react-router-dom';
import EditProjectPermissionsUsersCellAllowed from './EditProjectPermissionsUsersCellAllowed';
import EditProjectPermissionsUsersCellNotAllowed from './EditProjectPermissionsUsersCellNotAllowed';
import EditProjectPermissionsUsersTableRow from './EditProjectPermissionsUsersTableRow';

function EditProjectPermissionsUsersTableRole({
    role,
}: {
    role: keyof Pick<IProject, 'members' | 'admins' | 'guests'>;
}) {
    const {
        data: allUsers,
        isLoading: getAllUsersIsLoading,
        isError: getAllUsersIsError,
    } = useQuery(userQueries.byIds.ids([], true));
    const { enqueueSnackbar } = useSnackbar();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
    const { mutate, isPending } = useUpdateProjectById();

    const handleAddUser = (user: IBrainlifeLiteProfile) => {
        const currentIds = new Set<string>(data?.[role] || []);
        currentIds.add(user.sub?.toString() || '');
        const projectOwner = data?.user_id;
        if (!projectOwner) return;

        // error condition
        if (role === 'admins' && !currentIds.has(projectOwner)) {
            enqueueSnackbar({
                message: 'The project owner cannot be removed as an admin',
                variant: 'error',
            });
            return;
        }

        mutate(
            { _id: projectId, [role]: Array.from(currentIds) },
            {
                onSuccess: () => {
                    enqueueSnackbar({
                        message: `Added user to ${role}`,
                        variant: 'success',
                    });
                },
                onError: () => {
                    enqueueSnackbar({
                        message: `There was an error adding the user to ${role}`,
                        variant: 'error',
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
                            There was an error loading {role}
                        </Typography>
                    </Box>
                </TableCell>
            </TableRow>
        );
    }

    return (
        <>
            <TableRow>
                <TableCell colSpan={7} sx={{ padding: '4px 16px', bgcolor: '#e8e8e8' }}>
                    <Box sx={{ display: 'flex' }}>
                        <Typography
                            variant="body2"
                            style={{
                                textTransform: 'capitalize',
                                display: 'flex',
                                alignItems: 'center',
                                fontWeight: 'bold',
                                marginRight: '1rem',
                                width: '120px',
                            }}
                        >
                            {role}
                        </Typography>
                        <AutocompleteSelectUsersFromServer
                            disabled={getAllUsersIsLoading}
                            isLoading={isPending}
                            onSelectUser={handleAddUser}
                        />
                    </Box>
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell>
                    <Typography variant="caption">Permissions</Typography>
                </TableCell>
                {role === 'admins' ? (
                    <>
                        <EditProjectPermissionsUsersCellAllowed />
                        <EditProjectPermissionsUsersCellAllowed />
                        <EditProjectPermissionsUsersCellAllowed />
                        <EditProjectPermissionsUsersCellAllowed />
                        <EditProjectPermissionsUsersCellAllowed />
                        <EditProjectPermissionsUsersCellAllowed />
                    </>
                ) : role === 'members' ? (
                    <>
                        <EditProjectPermissionsUsersCellAllowed />
                        <EditProjectPermissionsUsersCellNotAllowed />
                        <EditProjectPermissionsUsersCellAllowed />
                        <EditProjectPermissionsUsersCellAllowed />
                        <EditProjectPermissionsUsersCellAllowed />
                        <EditProjectPermissionsUsersCellAllowed />
                    </>
                ) : (
                    // guests
                    <>
                        <EditProjectPermissionsUsersCellAllowed />
                        <EditProjectPermissionsUsersCellNotAllowed />
                        <EditProjectPermissionsUsersCellAllowed />
                        <EditProjectPermissionsUsersCellNotAllowed />
                        <EditProjectPermissionsUsersCellNotAllowed />
                        <EditProjectPermissionsUsersCellNotAllowed />
                    </>
                )}
            </TableRow>
            {getAllUsersIsLoading && (
                <TableRow>
                    <TableCell sx={{ padding: '8px 16px' }}>
                        <CircularProgress size={16} />
                    </TableCell>
                </TableRow>
            )}
            {(data?.[role] || []).map((userId) => {
                const userProfile = allUsers?.profiles.find((profile) => profile.sub?.toString() === userId);
                if (!userId || !userProfile) return null;
                return <EditProjectPermissionsUsersTableRow key={userId} role={role} userProfile={userProfile} />;
            })}
        </>
    );
}

export default EditProjectPermissionsUsersTableRole;
