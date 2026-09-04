import PageSection from '@/components/PageSection';
import { useAuth } from '@/contexts/AuthContext';
import useTestResource from '@/hooks/useTestResource';
import { IResource } from '@/models/Resource.model';
import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import { AlertTriangle, CheckCircle2, Info, Radar } from 'lucide-react';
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
                <Chip size="small" color="error" label="Failed" icon={<AlertTriangle size={14} />} variant="filled" />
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
            icon={<Info size={20} />}
            accent="resources"
            action={
                canTestResource ? (
                    <Button
                        color="primary"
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
                            m: 0,
                            p: 1.5,
                            bgcolor: 'error.50',
                            borderRadius: 1,
                            maxHeight: 300,
                            overflow: 'auto',
                            whiteSpace: 'pre-wrap',
                            fontFamily: 'monospace',
                            fontSize: '0.8rem',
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
