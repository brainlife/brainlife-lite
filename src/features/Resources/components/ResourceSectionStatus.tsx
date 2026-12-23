import PageSection from '@/ui/Layout/PageSection';
import { useAuth } from '@/app/AuthContext';
import useTestResource from '@/domains/resource/useTestResource';
import { IResource } from '@/domains/resource/Resource.model';
import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import { AlertTriangle, CheckCircle2, Radar } from 'lucide-react';
import { useSnackbar } from 'notistack';
import {
    formatResourceLastChecked,
    getResourceTestErrorToast,
    getResourceTestResultToast,
} from '../ResourcesPage.helpers';
import { isResourceAdmin, isResourceOwner } from '@/domains/resource/Resource.helpers';

function ResourceSectionStatus({ resource }: { resource: IResource }) {
    const { auth } = useAuth();
    const userId = auth.payload.sub?.toString();
    const canTestResource = isResourceOwner(resource, userId) || isResourceAdmin(resource, userId);
    const { enqueueSnackbar } = useSnackbar();
    const { mutate: testResource, isPending: isTesting } = useTestResource(resource._id, {
        onSuccess: (result) => {
            const { message, variant } = getResourceTestResultToast(result);
            enqueueSnackbar(message, { variant });
        },
        onError: (error) => {
            const { message, variant } = getResourceTestErrorToast(error.response?.data?.message);
            enqueueSnackbar(message, { variant });
        },
    });

    const statusChip = (() => {
        if (!resource.active) {
            return <Chip size="small" label="Inactive" variant="filled" />;
        }
        if (resource.status === 'failed') {
            return (
                <Chip size="small" color="error" label="Failed" icon={<AlertTriangle size={12} />} variant="filled" />
            );
        }
        if (resource.status === 'ok') {
            return (
                <Chip size="small" color="success" label="Healthy" icon={<CheckCircle2 size={14} />} variant="filled" />
            );
        }
        return <Chip size="small" label="Unknown" variant="filled" />;
    })();

    return (
        <PageSection
            title="Status"
            action={
                canTestResource ? (
                    <Button
                        color="secondary"
                        variant="outlined"
                        size="small"
                        loading={isTesting}
                        disabled={isTesting}
                        startIcon={<Radar size={16} />}
                        onClick={() => testResource()}
                        title="Test resource connectivity"
                    >
                        Test Resource
                    </Button>
                ) : undefined
            }
        >
            <Stack spacing={1.5}>
                <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                    {statusChip}
                    {resource.status_update && (
                        <Typography variant="body2" color="text.secondary">
                            Tested {formatResourceLastChecked(resource.status_update)}
                        </Typography>
                    )}
                </Box>
                {resource.lastok_date && (
                    <Typography variant="body2" color="text.secondary">
                        Last OK {new Date(resource.lastok_date).toLocaleDateString()}
                    </Typography>
                )}
                {resource.status !== 'ok' && resource.status_msg && (
                    <Typography
                        variant="body2"
                        color="error"
                        component="pre"
                        sx={{
                            fontSize: '0.65rem',
                            m: 0,
                            bgcolor: 'error.light',
                            color: 'primary.contrastText',
                            p: 1,
                            borderRadius: 2,
                            maxHeight: 300,
                            overflow: 'auto',
                            wordBreak: 'break-all',
                            whiteSpace: 'pre-wrap',
                            fontFamily: 'monospace',
                        }}
                    >
                        {resource.status_msg}
                    </Typography>
                )}
            </Stack>
        </PageSection>
    );
}

export default ResourceSectionStatus;
