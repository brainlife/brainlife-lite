import { useState } from 'react';
import { Alert, Chip, CircularProgress, Link, Stack } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useParams } from 'react-router-dom';
import EntityHeader from '@/ui/Layout/EntityHeader';
import Page from '@/ui/Layout/Page';
import Tabs from '@/ui/Tabs';
import SignInExpiredAlert from '@/ui/SignInExpiredAlert';
import { useAuth } from '@/app/AuthContext';
import { isPlatformAdmin, redirectToBrainlifeLogin } from '@/app/AuthContext.helpers';
import { organizationQueries } from '@/domains/organization/organizationQueries';
import { organizationRole, roleWords } from '@/domains/organization/organizationRoles';
import { protocolQueries } from '@/domains/protocol/protocolQueries';
import { isStaleSignInError } from '@/lib/queryRetry';
import OrganizationProtocols from './components/OrganizationProtocols';

const tabs = [{ label: 'Protocols', value: 'protocols' as const }];

function OrganizationPage() {
    const { organizationId = '' } = useParams<{ organizationId: string }>();
    const [tab, setTab] = useState<'protocols'>('protocols');
    const { data, isLoading, error } = useQuery(protocolQueries.byOrganization(organizationId));
    const parentId = data?.organization.parent;
    const parent = useQuery(organizationQueries.detail(parentId));
    const self = useQuery(organizationQueries.detail(organizationId));
    const { auth } = useAuth();
    const userId = auth.payload.id === undefined ? undefined : String(auth.payload.id);
    const status = (error as { response?: { status?: number } } | null)?.response?.status;

    if (isLoading) {
        return (
            <Page>
                <CircularProgress size={24} />
            </Page>
        );
    }
    if (isStaleSignInError(error) || isStaleSignInError(self.error, true) || isStaleSignInError(parent.error, true)) {
        return (
            <Page>
                <SignInExpiredAlert onSignIn={redirectToBrainlifeLogin} />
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
    const centerRole = roleWords('center', organizationRole(parent.data, userId));
    const labRole = roleWords(organization.kind, organizationRole(self.data, userId));
    // a center administrator can open a lab page while the lab lookup is refused: keep the parts that exist
    const parts = [labRole, organization.kind === 'lab' ? centerRole : null].filter(Boolean);
    const roleText = parts.length
        ? `You: ${parts.join(' · ')}`
        : isPlatformAdmin(auth.payload)
          ? 'You: platform administrator'
          : null;
    return (
        <Page>
            <Stack spacing={2}>
                <EntityHeader
                    title={organization.name}
                    titlePrefix={
                        <>
                            <Chip size="small" label={organization.kind} />
                            {roleText ? (
                                <Chip size="small" color="primary" variant="outlined" label={roleText} />
                            ) : null}
                        </>
                    }
                >
                    {organization.parent ? (
                        <Link component={RouterLink} to={`/organizations/${organization.parent}`} variant="body2">
                            {parent.data?.name ?? 'Parent organization'}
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
