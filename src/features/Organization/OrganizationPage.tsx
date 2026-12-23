import { useState } from 'react';
import { Alert, Chip, CircularProgress, Link, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useParams } from 'react-router-dom';
import EntityHeader from '@/ui/Layout/EntityHeader';
import { LevelChip, LevelIcon } from '@/domains/organization/OrganizationLevel';
import OrganizationTrail from '@/domains/organization/OrganizationTrail';
import Page from '@/ui/Layout/Page';
import Tabs from '@/ui/Tabs';
import SignInExpiredAlert from '@/ui/SignInExpiredAlert';
import { useAuth } from '@/app/AuthContext';
import { isPlatformAdmin, redirectToBrainlifeLogin } from '@/app/AuthContext.helpers';
import { scopeText, trailItems } from '@/domains/organization/organizationPath';
import { organizationQueries } from '@/domains/organization/organizationQueries';
import { organizationRole, roleWords } from '@/domains/organization/organizationRoles';
import { IOrganizationProtocols, protocolQueries } from '@/domains/protocol/protocolQueries';
import { isStaleSignInError } from '@/lib/queryRetry';
import OrganizationOverview from './components/OrganizationOverview';
import OrganizationProtocols from './components/OrganizationProtocols';
import OrganizationPipelines from './components/OrganizationPipelines';
import OrganizationResources from './components/OrganizationResources';
import { standardPipelineQueries } from '@/domains/pipeline/standardPipelineQueries';

type OrganizationTab = 'overview' | 'protocols' | 'pipelines' | 'resources';

function OrganizationTabContent({
    tab,
    data,
    onProtocolsOpen,
    userSub,
}: {
    tab: OrganizationTab;
    data: IOrganizationProtocols;
    onProtocolsOpen: () => void;
    userSub: string | undefined;
}) {
    const { organization, protocols } = data;
    if (tab === 'overview') {
        return (
            <OrganizationOverview
                organizationId={organization.id}
                kind={organization.kind}
                protocolCount={protocols.filter((p) => p.scope === organization.kind).length}
                onProtocolsOpen={onProtocolsOpen}
            />
        );
    }
    if (tab === 'resources') {
        // only the organization's administrators reach this tab, and amaretti lets them create its resources
        return (
            <OrganizationResources
                organizationId={organization.id}
                organizationName={organization.name}
                canCreate
                userSub={userSub}
            />
        );
    }
    if (tab === 'pipelines') {
        return <OrganizationPipelines organizationId={organization.id} kind={organization.kind} />;
    }
    return (
        <OrganizationProtocols
            organizationId={organization.id}
            kind={organization.kind}
            canEdit={data.can_edit}
            protocols={protocols}
        />
    );
}

function OrganizationPage() {
    const { organizationId = '' } = useParams<{ organizationId: string }>();
    const [chosenTab, setChosenTab] = useState<OrganizationTab | null>(null);
    const { data, isLoading, error } = useQuery(protocolQueries.byOrganization(organizationId));
    const parentId = data?.organization.parent;
    const parent = useQuery(organizationQueries.detail(parentId));
    const self = useQuery(organizationQueries.detail(organizationId));
    // names of the center and lab from warehouse: a lab's people may not look the center up in auth
    const path = useQuery(organizationQueries.path(organizationId));
    // the overview is for the organization's own administrators (directors) and staff (managers); warehouse refuses everyone else
    const summary = useQuery(organizationQueries.summary(organizationId));
    // directors, managers and members of projects in scope see the standard pipelines; warehouse refuses others
    const pipelines = useQuery(standardPipelineQueries.list(organizationId));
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
    if (
        isStaleSignInError(error) ||
        isStaleSignInError(summary.error) ||
        isStaleSignInError(self.error, true) ||
        isStaleSignInError(parent.error, true)
    ) {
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
    let roleText: string | null = null;
    if (parts.length) roleText = `You: ${parts.join(' · ')}`;
    else if (isPlatformAdmin(auth.payload)) roleText = 'You: platform administrator';
    // only a refusal hides the overview; other errors keep the tab and show them inside it
    const summaryStatus = (summary.error as { response?: { status?: number } } | null)?.response?.status;
    const hasOverview = summaryStatus !== 401 && summaryStatus !== 403;
    const pipelinesStatus = (pipelines.error as { response?: { status?: number } } | null)?.response?.status;
    const hasPipelines = pipelinesStatus !== 401 && pipelinesStatus !== 403;
    // like the classic organization page, the Resources tab is for the organization's administrators (and owner)
    const hasResources = organizationRole(self.data, userId) === 'admin';
    const availableTabs: Record<OrganizationTab, boolean> = {
        overview: hasOverview,
        protocols: true,
        pipelines: hasPipelines,
        resources: hasResources,
    };
    let tab: OrganizationTab = summary.isSuccess ? 'overview' : 'protocols';
    if (chosenTab) tab = availableTabs[chosenTab] ? chosenTab : 'protocols';
    const tabs = [
        ...(hasOverview ? [{ label: 'Overview', value: 'overview' as const }] : []),
        { label: 'Protocols', value: 'protocols' as const },
        ...(hasPipelines ? [{ label: 'Pipelines', value: 'pipelines' as const }] : []),
        ...(hasResources ? [{ label: 'Resources', value: 'resources' as const }] : []),
    ];
    const center = path.data?.find((level) => level.kind === 'center' && level.id !== organization.id);
    const centerName = center?.name ?? parent.data?.name ?? 'its imaging center';
    const labCount = summary.data
        ? summary.data.rows.filter((row) => row.kind === 'lab').length
        : self.data?.children?.length;
    return (
        <Page>
            <Stack spacing={2}>
                {path.data ? <OrganizationTrail items={trailItems(path.data)} /> : null}
                <EntityHeader
                    title={organization.name}
                    titlePrefix={
                        <>
                            <LevelChip kind={organization.kind} />
                            {roleText ? (
                                <Chip size="small" color="primary" variant="outlined" label={roleText} />
                            ) : null}
                        </>
                    }
                >
                    <Stack spacing={0.25}>
                        {organization.parent ? (
                            <Stack direction="row" spacing={0.5} alignItems="center">
                                <Typography variant="body2" color="text.secondary">
                                    Part of
                                </Typography>
                                <LevelIcon kind="center" />
                                {center?.can_open === false ? (
                                    <Typography variant="body2">{centerName}</Typography>
                                ) : (
                                    <Link
                                        component={RouterLink}
                                        to={`/organizations/${organization.parent}`}
                                        variant="body2"
                                    >
                                        {centerName}
                                    </Link>
                                )}
                            </Stack>
                        ) : null}
                        <Typography variant="body2" color="text.secondary">
                            {scopeText(organization.kind, {
                                labs: labCount,
                                projects: summary.data?.totals.projects,
                            })}
                        </Typography>
                    </Stack>
                </EntityHeader>
                <Tabs tabs={tabs} value={tab} onChange={setChosenTab} />
                <OrganizationTabContent
                    tab={tab}
                    data={data}
                    onProtocolsOpen={() => setChosenTab('protocols')}
                    userSub={auth.payload.sub?.toString()}
                />
            </Stack>
        </Page>
    );
}

export default OrganizationPage;
