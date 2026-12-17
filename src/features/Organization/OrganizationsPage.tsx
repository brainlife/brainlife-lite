import { ReactNode } from 'react';
import { Alert, Chip, CircularProgress, Link, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';
import EntityHeader from '@/ui/Layout/EntityHeader';
import { LevelIcon } from '@/domains/organization/OrganizationLevel';
import Page from '@/ui/Layout/Page';
import SignInExpiredAlert from '@/ui/SignInExpiredAlert';
import { useAuth } from '@/app/AuthContext';
import { isPlatformAdmin, redirectToBrainlifeLogin } from '@/app/AuthContext.helpers';
import { IOrganization, organizationQueries } from '@/domains/organization/organizationQueries';
import { organizationRole, roleLabel } from '@/domains/organization/organizationRoles';
import { isStaleSignInError } from '@/lib/queryRetry';
import { organizationTree } from './OrganizationsPage.helpers';

function OrganizationRow({ org, indent = false }: { org: IOrganization; indent?: boolean }) {
    const { auth } = useAuth();
    const userId = auth.payload.id === undefined ? undefined : String(auth.payload.id);
    const role = roleLabel(org.kind, organizationRole(org, userId), isPlatformAdmin(auth.payload));
    return (
        <Stack direction="row" spacing={1} alignItems="center" sx={{ pl: indent ? 3 : 0 }}>
            <LevelIcon kind={org.kind} />
            <Link component={RouterLink} to={`/organizations/${org._id}`} variant="body2">
                {org.name}
            </Link>
            {role ? <Chip size="small" color="primary" variant="outlined" label={role} /> : null}
        </Stack>
    );
}

function OrganizationGroup({ title, children }: { title: string; children: ReactNode }) {
    return (
        <Stack spacing={0.5} component="section" aria-label={title}>
            <Typography variant="subtitle1" color="primary.main">
                {title}
            </Typography>
            {children}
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
        const { centers, labs } = organizationTree(data);
        body = (
            <Stack spacing={2}>
                {centers.length ? (
                    <OrganizationGroup title="Imaging centers and their labs">
                        {centers.map(({ center, labs: centerLabs }) => (
                            <Stack key={center._id} spacing={0.5}>
                                <OrganizationRow org={center} />
                                {centerLabs.map((lab) => (
                                    <OrganizationRow key={lab._id} org={lab} indent />
                                ))}
                            </Stack>
                        ))}
                    </OrganizationGroup>
                ) : null}
                {labs.length ? (
                    <OrganizationGroup title="Labs">
                        {labs.map((lab) => (
                            <OrganizationRow key={lab._id} org={lab} />
                        ))}
                    </OrganizationGroup>
                ) : null}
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
