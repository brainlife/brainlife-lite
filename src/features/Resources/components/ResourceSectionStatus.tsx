import PageSection from '@/components/Layout/PageSection';
import { useAuth } from '@/contexts/AuthContext';
import useTestResource from '@/hooks/useTestResource';
import { IResource } from '@/models/Resource.model';
import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import { AlertTriangle, CheckCircle2, Radar } from 'lucide-react';
import { formatResourceLastChecked, isResourceAdmin, isResourceOwner } from '../ResourcesPage.helpers';

function ResourceSectionStatus({ resource }: { resource: IResource }) {
    const { auth } = useAuth();
    const userId = auth.payload.sub?.toString();
    const canTestResource = isResourceOwner(resource, userId) || isResourceAdmin(resource, userId);
    const { mutate: testResource, isPending: isTesting } = useTestResource(resource._id);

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
                        disableElevation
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
