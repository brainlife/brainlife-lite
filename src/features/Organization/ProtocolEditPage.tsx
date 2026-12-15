import { Alert, Button, CircularProgress, Stack } from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { Link as RouterLink, Navigate, useParams } from 'react-router-dom';
import Breadcrumbs from '@/ui/Breadcrumbs';
import OrganizationTrail from '@/domains/organization/OrganizationTrail';
import { trailItems } from '@/domains/organization/organizationPath';
import DicompareFrame from '@/ui/DicompareFrame';
import Page from '@/ui/Layout/Page';
import SignInExpiredAlert from '@/ui/SignInExpiredAlert';
import { redirectToBrainlifeLogin } from '@/app/AuthContext.helpers';
import { organizationQueries } from '@/domains/organization/organizationQueries';
import { projectQueries } from '@/domains/project/projectQueries';
import { protocolQueries } from '@/domains/protocol/protocolQueries';
import { isStaleSignInError } from '@/lib/queryRetry';
import {
    editBreadcrumbs,
    projectEditBreadcrumbs,
    protocolEditPath,
    protocolTrailTail,
} from './ProtocolEditPage.helpers';

/** Builds a protocol in dicompare, inside the organization or project that owns it. */
function ProtocolEditPage() {
    const { organizationId = '', projectId = '', protocolId = '' } = useParams();
    const queryClient = useQueryClient();
    const { enqueueSnackbar } = useSnackbar();
    const protocol = useQuery(protocolQueries.detail(protocolId));
    const organization = useQuery(protocolQueries.byOrganization(organizationId));
    const parentId = organization.data?.organization.parent;
    const parent = useQuery(organizationQueries.detail(parentId));
    const path = useQuery(organizationQueries.path(organizationId));
    const project = useQuery(projectQueries.detail(projectId));
    const inProject = !!projectId;
    const back = inProject ? `/projects/${projectId}/settings?section=protocols` : `/organizations/${organizationId}`;
    const container = inProject ? project : organization;

    if (protocol.isLoading || container.isLoading) {
        return (
            <Page>
                <CircularProgress size={24} />
            </Page>
        );
    }
    if (
        isStaleSignInError(protocol.error) ||
        isStaleSignInError(container.error) ||
        isStaleSignInError(parent.error, true)
    ) {
        return (
            <Page>
                <SignInExpiredAlert onSignIn={redirectToBrainlifeLogin} />
            </Page>
        );
    }
    if (protocol.isError || container.isError || !protocol.data) {
        return (
            <Page>
                <Alert severity="error">There was an error loading this protocol.</Alert>
            </Page>
        );
    }
    const { owner } = protocol.data;
    if (
        owner.id !== (inProject ? projectId : organizationId) ||
        owner.kind !== (inProject ? 'project' : 'organization')
    ) {
        // the link names another owner than the protocol has: go to the right place
        return <Navigate replace to={protocolEditPath(owner, protocolId)} />;
    }
    if (!protocol.data.can_edit) {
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

    const breadcrumbs =
        inProject && project.data
            ? projectEditBreadcrumbs({ project: { id: projectId, name: project.data.name }, protocol: protocol.data })
            : editBreadcrumbs({
                  organization: organization.data?.organization,
                  parent: parentId ? { id: parentId, name: parent.data?.name } : null,
                  protocol: protocol.data,
              });

    return (
        <Page>
            <Stack spacing={1.5}>
                {!inProject && path.data ? (
                    <OrganizationTrail
                        items={trailItems(path.data, { tail: protocolTrailTail(organizationId, protocol.data) })}
                    />
                ) : (
                    <Breadcrumbs breadcrumbs={breadcrumbs} keepCase />
                )}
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
