import useGetProjectById from '@/hooks/useGetProjectById';
import { IBrainlifeLiteProfile } from '@/hooks/useGetUserById';
import useUpdateProjectById from '@/hooks/useUpdateProjectById';
import { Box, CircularProgress, IconButton, TableCell, TableRow, Typography } from '@mui/material';
import { Trash2Icon } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useParams } from 'react-router-dom';

function EditProjectPermissionsUsersAdminsTableRow({ adminProfile }: { adminProfile: IBrainlifeLiteProfile }) {
    const { mutate, isPending } = useUpdateProjectById();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const { enqueueSnackbar } = useSnackbar();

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

        mutate(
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

    return (
        <TableRow>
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
}

export default EditProjectPermissionsUsersAdminsTableRow;
