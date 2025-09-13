import LoadingButton from '@/components/LoadingButton';
import useUpdatePipelineGroupById from '@/hooks/useUpdatePipelineGroupById';
import { IProjectPipeline, IProjectPipelinePlayground } from '@/models/Pipeline.model';
import { Box, Button, FormControl, FormHelperText, OutlinedInput } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

function EditPlaygroundName({
    playground,
    pipeline,
}: {
    playground: IProjectPipelinePlayground | undefined;
    pipeline: IProjectPipeline;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { enqueueSnackbar } = useSnackbar();
    const { mutate: updatePipelineGroup, isPending: updateIsPending } = useUpdatePipelineGroupById();
    const [newName, setNewName] = useState('');

    useEffect(() => {
        if (!playground?.name) return;
        setNewName(playground.name);
    }, [playground?.name]);

    const handleSave = () => {
        if (
            !pipeline ||
            !pipeline.playgroundConfig?.playgrounds ||
            pipeline.playgroundConfig.playgrounds.length === 0 ||
            !playground
        )
            return;
        if (!projectId) return;

        const updatedPlayground: IProjectPipelinePlayground = {
            ...playground,
            name: newName,
        };

        updatePipelineGroup(
            {
                projectId,
                playground: updatedPlayground,
                pipeline,
            },
            {
                onSuccess: () => {
                    enqueueSnackbar({
                        variant: 'success',
                        message: 'Playground name updated',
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
        <Box style={{ display: 'flex' }}>
            <FormControl error={playground?.name === ''} fullWidth>
                <OutlinedInput
                    size="small"
                    sx={{ zIndex: 9, backgroundColor: 'background.paper' }}
                    placeholder="playground name"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    endAdornment={
                        <>
                            <LoadingButton
                                disableElevation
                                disabled={(playground?.name || '') === newName}
                                onClick={handleSave}
                                color="info"
                                size="small"
                                isLoading={updateIsPending}
                            >
                                Save
                            </LoadingButton>
                            <Button
                                onClick={() => setNewName(playground?.name || '')}
                                disabled={(playground?.name || '') === newName}
                                size="small"
                                color="error"
                            >
                                Cancel
                            </Button>
                        </>
                    }
                />
                {playground?.name === '' && <FormHelperText>Playground name is required</FormHelperText>}
            </FormControl>
        </Box>
    );
}

export default EditPlaygroundName;
