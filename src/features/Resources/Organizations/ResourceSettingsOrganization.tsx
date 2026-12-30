import EditFormSection from '@/ui/Layout/EditFormSection';
import PageSection from '@/ui/Layout/PageSection';
import { useAuth } from '@/app/AuthContext';
import { LevelIcon } from '@/domains/organization/OrganizationLevel';
import { organizationQueries } from '@/domains/organization/organizationQueries';
import { organizationRole } from '@/domains/organization/organizationRoles';
import { Alert, FormLabel, Link, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { Link as RouterLink } from 'react-router-dom';

/**
 * The organization that owns the resource, read-only as on the classic organization resource page. Amaretti refuses
 * to save an organization's resource for anyone but the organization's administrators, so others are told first.
 */
function ResourceSettingsOrganization({ organizationId }: { organizationId: string }) {
    const { auth } = useAuth();
    const { data: organization, error, isLoading } = useQuery(organizationQueries.detail(organizationId));
    const userId = auth.payload.id === undefined ? undefined : String(auth.payload.id);
    const status = isAxiosError(error) ? error.response?.status : undefined;
    const isRefused = status === 401 || status === 403;
    const cannotSave = isRefused || (!!organization && organizationRole(organization, userId) !== 'admin');

    let organizationName = <Typography variant="body2">Loading…</Typography>;
    if (organization) {
        organizationName = (
            <Stack direction="row" spacing={0.5} alignItems="center">
                <LevelIcon kind={organization.kind} />
                <Link component={RouterLink} to={`/organizations/${organization._id}`} variant="body2">
                    {organization.name}
                </Link>
            </Stack>
        );
    } else if (!isLoading) {
        organizationName = (
            <Typography variant="body2" color="text.secondary">
                You are not a member of this organization, so its name is not shown.
            </Typography>
        );
    }

    return (
        <EditFormSection
            title="Organization"
            description="Organization that owns this resource. It cannot be changed."
            showDivider={false}
        >
            <PageSection layout="dualColumn">
                <FormLabel>Organization</FormLabel>
                <Stack spacing={1}>
                    {organizationName}
                    {cannotSave && (
                        <Alert severity="warning">
                            Only the organization&apos;s directors can save changes to this resource. brainlife will
                            refuse changes from anyone else.
                        </Alert>
                    )}
                </Stack>
            </PageSection>
        </EditFormSection>
    );
}

export default ResourceSettingsOrganization;
