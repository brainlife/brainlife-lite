import { projectQueries } from '@/domains/project/projectQueries';
import useUpdateProjectById from '@/domains/project/useUpdateProjectById';
import { Alert, Box, Checkbox, CircularProgress, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { ChangeEvent } from 'react';
import { useParams } from 'react-router-dom';

function EditProjectPermissionsParticipantsInfo() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
    const { mutate, isPending } = useUpdateProjectById();
    const { enqueueSnackbar } = useSnackbar();

    const handleUpdatePublishParticipantsInfo = (event: ChangeEvent<HTMLInputElement>) => {
        if (!projectId) return;
        const checked = event.target.checked;
        mutate(
            {
                _id: projectId,
                publishParticipantsInfo: checked,
            },
            {
                onSuccess: (res) => {
                    enqueueSnackbar({
                        variant: 'success',
                        message: res.publishParticipantsInfo
                            ? 'Participants info is set to public, and will be included in publications'
                            : 'Participants info is set to private, and will not be included in publications',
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

    return (
        <Box>
            <Typography variant="body1" gutterBottom>
                Participant Info Permissions
            </Typography>
            <>
                <Box style={{ display: 'flex' }}>
                    {isPending ? (
                        <Box
                            style={{
                                width: '42px',
                                height: '42px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginRight: '8px',
                            }}
                        >
                            <CircularProgress size={14} />
                        </Box>
                    ) : (
                        <Checkbox
                            style={{ marginRight: '8px' }}
                            checked={data?.publishParticipantsInfo}
                            onChange={handleUpdatePublishParticipantsInfo}
                        />
                    )}
                    <Box style={{ display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="body2">Publish participant info</Typography>
                        <Typography color="grey" variant="caption">
                            Checking this option will make participant info in this project public and it will include
                            participant info in publications.
                        </Typography>
                    </Box>
                </Box>
                <Alert
                    severity="warning"
                    sx={{ marginTop: '4px' }}
                    slotProps={{ message: { style: { fontSize: '12px' } } }}
                >
                    Please be sure to only include information authorized by your IRB or consented by your test
                    subjects. <br />
                    <b>Do not include any personal identifiable information.</b>
                </Alert>
            </>
        </Box>
    );
}

export default EditProjectPermissionsParticipantsInfo;
