import { Box, InputLabel } from '@mui/material';
import FormInput from '../FormInput';
import { IDatasetDetail } from '@/hooks/datasetQueries';
import useUpdateDatasetById from '@/hooks/useUpdateDatasetById';
import { useParams } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { IJSONObject } from '../JSONEditor';

function DatasetModalDetailsSubject({
    onUpdateSubject,
    subject,
    dataset,
    meta,
}: {
    meta?: IJSONObject;
    onUpdateSubject: (subject: string | null) => void;
    subject: string | null;
    dataset: IDatasetDetail | undefined;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { mutate, isError, isPending } = useUpdateDatasetById();
    const { enqueueSnackbar } = useSnackbar();

    const handleSave = () => {
        if (!projectId || !dataset?._id) return;

        mutate(
            {
                dataset: {
                    _id: dataset?._id,
                    meta: { ...(meta || {}), subject: subject || '' },
                },
                projectId: projectId,
            },
            {
                onSuccess: () => {
                    enqueueSnackbar('Updated metadata', {
                        variant: 'success',
                    });
                },
                onError: () => {
                    enqueueSnackbar('There was an error', {
                        variant: 'error',
                    });
                },
            }
        );
    };

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', width: '49%' }}>
            <InputLabel sx={{ marginBottom: '4px', fontSize: '12px' }}>Subject</InputLabel>
            <FormInput
                value={subject ?? ''}
                placeholder="subject"
                onSave={handleSave}
                isError={isError}
                isLoading={isPending}
                onChange={(event) => onUpdateSubject(event.target.value)}
                onCancel={() => onUpdateSubject(dataset?.meta?.subject ?? null)}
                disabled={subject === (dataset?.meta?.subject ?? null)}
            />
        </Box>
    );
}

export default DatasetModalDetailsSubject;
