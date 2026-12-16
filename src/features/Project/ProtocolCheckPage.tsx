import { Alert, Button, CircularProgress, Stack } from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { Link as RouterLink, useParams } from 'react-router-dom';
import Breadcrumbs from '@/ui/Breadcrumbs';
import DicompareFrame from '@/ui/DicompareFrame';
import Page from '@/ui/Layout/Page';
import SignInExpiredAlert from '@/ui/SignInExpiredAlert';
import { useAuth } from '@/app/AuthContext';
import { isPlatformAdmin, redirectToBrainlifeLogin } from '@/app/AuthContext.helpers';
import { projectQueries } from '@/domains/project/projectQueries';
import useProjectPrivileges from '@/domains/project/useProjectPrivileges';
import { isStaleSignInError } from '@/lib/queryRetry';

/** Checks one session against a visit type's protocol in dicompare, inside the project. */
function ProtocolCheckPage() {
    const { projectId = '', label = '' } = useParams<{ projectId: string; label: string }>();
    const queryClient = useQueryClient();
    const { enqueueSnackbar } = useSnackbar();
    const { data: project, isLoading, isError, error } = useQuery(projectQueries.detail(projectId));
    const { auth } = useAuth();
    const roles = useProjectPrivileges(projectId, auth.payload.sub?.toString());
    const back = `/projects/${projectId}`;

    if (isLoading || roles.isLoading) {
        return (
            <Page>
                <CircularProgress size={24} />
            </Page>
        );
    }
    if (isStaleSignInError(error)) {
        return (
            <Page>
                <SignInExpiredAlert onSignIn={redirectToBrainlifeLogin} />
            </Page>
        );
    }
    if (isError || !project) {
        return (
            <Page>
                <Alert severity="error">There was an error loading this project.</Alert>
            </Page>
        );
    }
    const entry = project.protocols?.find((e) => e.label === label);
    const allowed = roles.isAdmin || roles.isMember || isPlatformAdmin(auth.payload);
    if (!allowed || !entry) {
        return (
            <Page>
                <Stack spacing={2} alignItems="flex-start">
                    <Alert severity="warning">
                        {allowed ? 'This project has no such visit type.' : "You can't check sessions in this project."}
                    </Alert>
                    <Button component={RouterLink} to={back} size="small">
                        Back to the project
                    </Button>
                </Stack>
            </Page>
        );
    }

    return (
        <Page>
            <Stack spacing={1.5}>
                <Breadcrumbs
                    breadcrumbs={[
                        { name: project.name, path: back },
                        { name: 'Protocol and compliance', path: back },
                        { name: label },
                    ]}
                    keepCase
                />
                <DicompareFrame
                    protocolId={entry.protocol}
                    version={entry.version}
                    projectId={projectId}
                    label={entry.label}
                    onReportSaved={(_report, status) => {
                        void queryClient.invalidateQueries({ queryKey: ['compliance', projectId] });
                        enqueueSnackbar(`Report saved: ${status}`, {
                            variant: 'success',
                            action: (
                                <Button component={RouterLink} to={back} size="small" color="inherit">
                                    Back to the project
                                </Button>
                            ),
                        });
                    }}
                />
            </Stack>
        </Page>
    );
}

export default ProtocolCheckPage;
