import { useState } from 'react';
import { Alert, Chip, CircularProgress, Link, Stack } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useParams } from 'react-router-dom';
import EntityHeader from '@/components/Layout/EntityHeader';
import Page from '@/components/Layout/Page';
import Tabs from '@/components/Tabs';
import { protocolQueries } from '@/domains/protocol/protocolQueries';
import OrganizationProtocols from './components/OrganizationProtocols';

const tabs = [{ label: 'Protocols', value: 'protocols' as const }];

function OrganizationPage() {
    const { organizationId = '' } = useParams<{ organizationId: string }>();
    const [tab, setTab] = useState<'protocols'>('protocols');
    const { data, isLoading, error } = useQuery(protocolQueries.byOrganization(organizationId));
    const status = (error as { response?: { status?: number } } | null)?.response?.status;

    if (isLoading) {
        return (
            <Page>
                <CircularProgress size={24} />
            </Page>
        );
    }
    if (status === 401 || status === 403) {
        return (
            <Page>
                <Alert severity="warning">You don't have access to this organization's protocols.</Alert>
            </Page>
        );
    }
    if (error || !data) {
        return (
            <Page>
                <Alert severity="error">There was an error loading this organization.</Alert>
            </Page>
        );
    }

    const { organization } = data;
    return (
        <Page>
            <Stack spacing={2}>
                <EntityHeader title={organization.name} titlePrefix={<Chip size="small" label={organization.kind} />}>
                    {organization.parent ? (
                        <Link component={RouterLink} to={`/organizations/${organization.parent}`} variant="body2">
                            Parent organization
                        </Link>
                    ) : null}
                </EntityHeader>
                <Tabs tabs={tabs} value={tab} onChange={setTab} />
                <OrganizationProtocols
                    organizationId={organization.id}
                    kind={organization.kind}
                    canEdit={data.can_edit}
                    protocols={data.protocols}
                />
            </Stack>
        </Page>
    );
}

export default OrganizationPage;
