import LoadingButton from '@/components/LoadingButton';
import { projectQueries } from '@/hooks/projectQueries';
import { brainlifeDataUserAgreement } from '@assets/consents/brainlifeDataUserAgreement';
import EditProjectPermissionsAgreement from '@features/ProjectOverviewEdit/components/EditProjectPermissionsAgreement';
import useUpdateProjectById from '@hooks/useUpdateProjectById';
import { Box, ButtonGroup, Menu, MenuItem, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

function EditProjectPermissionsAgreements() {
    const { enqueueSnackbar } = useSnackbar();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
    const { mutate: addAgreement, isPending: addAgreementIsPending } = useUpdateProjectById();
    const { mutate: addBrainlifeAgreement, isPending: addBrainlifeAgreementIsPending } = useUpdateProjectById();
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const open = Boolean(anchorEl);

    const agreements = data?.agreements || [];

    const handleAddAgreement = () => {
        if (!projectId) return;
        const updatedAgreements = [{ agreement: '', _id: undefined }, ...agreements];

        addAgreement(
            {
                _id: projectId,
                agreements: updatedAgreements,
            },
            {
                onSuccess: () => {
                    enqueueSnackbar({
                        variant: 'success',
                        message: 'Added new agreement',
                    });
                },
                onError: () => {
                    enqueueSnackbar({
                        variant: 'error',
                        message: 'There was an error',
                    });
                },
            }
        );
    };

    const handleAddBrainlifeDataUserAgreement = () => {
        if (!projectId) return;

        const updatedAgreements = [{ agreement: brainlifeDataUserAgreement, _id: undefined }, ...agreements];
        addBrainlifeAgreement(
            {
                _id: projectId,
                agreements: updatedAgreements,
            },
            {
                onSuccess: () => {
                    enqueueSnackbar({
                        message: 'Added new agreement',
                        variant: 'success',
                    });
                },
                onError: () => {
                    enqueueSnackbar({
                        message: 'There was an error',
                        variant: 'error',
                    });
                },
            }
        );
    };

    return (
        <Box>
            <Box mb="4" display="flex" justifyContent="space-between">
                <Typography variant="body1" gutterBottom>
                    Project Description
                </Typography>
                <ButtonGroup size="small">
                    <LoadingButton
                        sx={{ width: '164px' }}
                        isLoading={addAgreementIsPending}
                        onClick={handleAddAgreement}
                    >
                        Add new agreement
                    </LoadingButton>
                    <LoadingButton
                        isLoading={addBrainlifeAgreementIsPending}
                        onClick={(event) => setAnchorEl(event.currentTarget)}
                        size="small"
                    >
                        <ChevronDown />
                    </LoadingButton>
                </ButtonGroup>
                <Menu open={open} anchorEl={anchorEl} onClose={() => setAnchorEl(null)}>
                    <MenuItem sx={{ fontSize: '14px' }} onClick={handleAddBrainlifeDataUserAgreement}>
                        Add Brainlife Data User Agreement - Template
                    </MenuItem>
                </Menu>
            </Box>
            <Box>
                {agreements.length === 0 && <Typography color="warning">No agreements</Typography>}
                {agreements.map((agreement) => (
                    <EditProjectPermissionsAgreement key={agreement._id} {...agreement} />
                ))}
            </Box>
        </Box>
    );
}

export default EditProjectPermissionsAgreements;
