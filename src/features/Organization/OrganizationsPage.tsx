import { Alert, CircularProgress, Link, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';
import EntityHeader from '@/components/Layout/EntityHeader';
import Page from '@/components/Layout/Page';
import SignInExpiredAlert from '@/components/SignInExpiredAlert';
import { IOrganization, organizationQueries } from '@/domains/organization/organizationQueries';
import { isStaleSignInError } from '@/lib/helper';
import { groupOrganizations } from './OrganizationsPage.helpers';

function OrganizationGroup({ title, organizations }: { title: string; organizations: IOrganization[] }) {
    if (organizations.length === 0) return null;
    return (
        <Stack spacing={0.5} component="section" aria-label={title}>
            <Typography variant="subtitle1" color="primary.main">
                {title}
            </Typography>
            {organizations.map((org) => (
                <Link key={org._id} component={RouterLink} to={`/organizations/${org._id}`} variant="body2">
                    {org.name}
                </Link>
            ))}
        </Stack>
    );
}

function OrganizationsPage() {
    const { data, isLoading, error } = useQuery(organizationQueries.list());

    let body;
    if (isLoading) body = <CircularProgress size={24} />;
    else if (isStaleSignInError(error)) body = <SignInExpiredAlert />;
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
