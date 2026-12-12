import { projectQueries } from '@/domains/project/projectQueries';
import useUpdateProjectById from '@/domains/project/useUpdateProjectById';
import {
    Box,
    Checkbox,
    CircularProgress,
    FormControl,
    FormControlLabel,
    Radio,
    RadioGroup,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { ChangeEvent } from 'react';
import { useParams } from 'react-router-dom';

function EditProjectPermissionsAccessPolicy() {
    const { enqueueSnackbar } = useSnackbar();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
    const { mutate: updateAccessPolicy, isPending: updateAccessPolicyIsPending } = useUpdateProjectById();
    const { mutate: updateListed, isPending: updateListedIsPending } = useUpdateProjectById();

    const access = data?.access;

    const handleSaveAccess = (newVal: 'public' | 'private') => {
        if (!projectId) return;
        updateAccessPolicy(
            {
                _id: projectId,
                access: newVal,
                listed: newVal === 'public',
            },
            {
                onSuccess: (res) => {
                    enqueueSnackbar({
                        variant: 'success',
                        message: `Project access updated. Project access is now ${res.access}`,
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

    const handleSaveListed = (event: ChangeEvent<HTMLInputElement>) => {
        if (!projectId) return;
        const checked = event.target.checked;
        updateListed(
            {
                _id: projectId,
                listed: checked,
            },
            {
                onSuccess: (res) => {
                    enqueueSnackbar({
                        variant: 'success',
                        message: `Project is private ${res.listed ? 'but will be publicly listed' : 'and will not be listed'}`,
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

    if (updateAccessPolicyIsPending) {
        return (
            <Box>
                <Typography variant="body1" gutterBottom>
                    Access
                </Typography>
                <Box>
                    <CircularProgress size={20} />
                </Box>
            </Box>
        );
    }

    return (
        <Box>
            <Typography variant="body1" gutterBottom>
                Access
            </Typography>
            <FormControl>
                <RadioGroup onChange={(e) => handleSaveAccess(e.target.value as 'public' | 'private')} value={access}>
                    <FormControlLabel
                        value="public"
                        control={<Radio />}
                        label={
                            <Box style={{ display: 'flex', flexDirection: 'column' }}>
                                <Typography variant="body2">Public</Typography>
                                <Typography color="grey" variant="caption">
                                    This gives read access to datasets for all users. Only project admins and members
                                    can update datasets.
                                </Typography>
                            </Box>
                        }
                    />
                    <FormControlLabel
                        value="private"
                        control={<Radio />}
                        label={
                            <Box style={{ display: 'flex', flexDirection: 'column' }}>
                                <Typography variant="body2">Private</Typography>
                                <Typography color="grey" variant="caption">
                                    This gives read access to dataset for admins, members, and guests. Only project
                                    admins and members can update datasets.
                                </Typography>
                            </Box>
                        }
                    />
                </RadioGroup>
            </FormControl>
            {access === 'private' && (
                <Box mt={1} pl={1} borderLeft="4px solid lightgray">
                    <Box style={{ display: 'flex', alignItems: 'center' }}>
                        {updateListedIsPending ? (
                            <Box
                                style={{
                                    width: '42px',
                                    height: '42px',
                                    marginRight: '8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <CircularProgress size={16} />
                            </Box>
                        ) : (
                            <Checkbox
                                style={{ marginRight: '8px', height: '42px', width: '42px' }}
                                checked={!!data?.listed}
                                onChange={handleSaveListed}
                            />
                        )}
                        <Box style={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography variant="body2">Publicly list this private project</Typography>
                            <Typography color="grey" variant="caption">
                                This will make the project details (name, description, readme) publicly
                                available/searchable, but will hide all project data.
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            )}
        </Box>
    );
}

export default EditProjectPermissionsAccessPolicy;
