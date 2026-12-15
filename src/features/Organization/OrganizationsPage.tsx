import { Alert, Chip, CircularProgress, Link, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';
import EntityHeader from '@/ui/Layout/EntityHeader';
import Page from '@/ui/Layout/Page';
import SignInExpiredAlert from '@/ui/SignInExpiredAlert';
import { useAuth } from '@/app/AuthContext';
import { isPlatformAdmin, redirectToBrainlifeLogin } from '@/app/AuthContext.helpers';
import { IOrganization, organizationQueries } from '@/domains/organization/organizationQueries';
import { organizationRole, roleLabel } from '@/domains/organization/organizationRoles';
import { isStaleSignInError } from '@/lib/queryRetry';
import { groupOrganizations } from './OrganizationsPage.helpers';

function OrganizationGroup({ title, organizations }: { title: string; organizations: IOrganization[] }) {
    const { auth } = useAuth();
    const userId = auth.payload.id === undefined ? undefined : String(auth.payload.id);
    if (organizations.length === 0) return null;
    return (
        <Stack spacing={0.5} component="section" aria-label={title}>
            <Typography variant="subtitle1" color="primary.main">
                {title}
            </Typography>
            {organizations.map((org) => {
                const role = roleLabel(org.kind, organizationRole(org, userId), isPlatformAdmin(auth.payload));
                return (
                    <Stack key={org._id} direction="row" spacing={1} alignItems="center">
                        <Link component={RouterLink} to={`/organizations/${org._id}`} variant="body2">
                            {org.name}
                        </Link>
                        {role ? <Chip size="small" color="primary" variant="outlined" label={role} /> : null}
                    </Stack>
                );
            })}
        </Stack>
    );
}

function OrganizationsPage() {
    const { data, isLoading, error } = useQuery(organizationQueries.list());

    let body;
    if (isLoading) body = <CircularProgress size={24} />;
    else if (isStaleSignInError(error, true)) body = <SignInExpiredAlert onSignIn={redirectToBrainlifeLogin} />;
    else if (error || !data) body = <Alert severity="error">There was an error loading your organizations.</Alert>;
    else if (data.length === 0) {
        body = <Alert severity="info">You are not a member of any center or lab yet.</Alert>;
    } else {
        const { centers, labs } = groupOrganizations(data);
        body = (
            <Stack spacing={2}>
                <OrganizationGroup title="Centers" organizations={centers} />
                <OrganizationGroup title="Labs" organizations={labs} />
            </Stack>
        );
    }

    return (
        <Page>
            <Stack spacing={2}>
                <EntityHeader title="Organizations" />
                {body}
            </Stack>
        </Page>
    );
}

export default OrganizationsPage;
