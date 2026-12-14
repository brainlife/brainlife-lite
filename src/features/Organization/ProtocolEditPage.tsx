import { Alert, Button, CircularProgress, Stack } from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { Link as RouterLink, useParams } from 'react-router-dom';
import Breadcrumbs from '@/components/Breadcrumbs';
import DicompareFrame from '@/components/DicompareFrame';
import Page from '@/components/Layout/Page';
import { organizationQueries } from '@/domains/organization/organizationQueries';
import { protocolQueries } from '@/domains/protocol/protocolQueries';
import { editBreadcrumbs } from './ProtocolEditPage.helpers';

/** Builds a protocol in dicompare, inside the organization it belongs to. */
function ProtocolEditPage() {
    const { organizationId = '', protocolId = '' } = useParams<{ organizationId: string; protocolId: string }>();
    const queryClient = useQueryClient();
    const { enqueueSnackbar } = useSnackbar();
    const protocol = useQuery(protocolQueries.detail(protocolId));
    const organization = useQuery(protocolQueries.byOrganization(organizationId));
    const parentId = organization.data?.organization.parent;
    const parent = useQuery(organizationQueries.detail(parentId));
    const back = `/organizations/${organizationId}`;

    if (protocol.isLoading || organization.isLoading) {
        return (
            <Page>
                <CircularProgress size={24} />
            </Page>
        );
    }
    if (protocol.isError || organization.isError) {
        return (
            <Page>
                <Alert severity="error">There was an error loading this protocol.</Alert>
            </Page>
        );
    }
    if (!protocol.data?.can_edit) {
        return (
            <Page>
                <Stack spacing={2} alignItems="flex-start">
                    <Alert severity="warning">You can't edit this protocol.</Alert>
                    <Button component={RouterLink} to={back} size="small">
                        Back to Protocols
                    </Button>
                </Stack>
            </Page>
        );
    }

    return (
        <Page>
            <Stack spacing={1.5}>
                <Breadcrumbs
                    breadcrumbs={editBreadcrumbs({
                        organization: organization.data?.organization,
                        parent: parentId ? { id: parentId, name: parent.data?.name } : null,
                        protocol: protocol.data,
                    })}
                />
                <Button component={RouterLink} to={back} size="small" sx={{ alignSelf: 'flex-start' }}>
                    Back to Protocols
                </Button>
                <DicompareFrame
                    protocolId={protocolId}
                    onSaved={(version) => {
                        void queryClient.invalidateQueries({ queryKey: protocolQueries.all() });
                        enqueueSnackbar(`Saved as version ${version}`, { variant: 'success' });
                    }}
                />
            </Stack>
        </Page>
    );
}

export default ProtocolEditPage;
