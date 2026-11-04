import AvatarBrainlife from '@/components/Avatar/AvatarBrainlife';
import CopyButton from '@/components/CopyButton/CopyButton';
import CopyButtonCitation from '@/components/CopyButton/CopyButtonCitation';
import ProjectOverviewAccordionItemCitationsList from '@/features/ProjectOverview/components/ProjectOverviewAccordionItemCitationsList';
import { projectQueries } from '@/hooks/projectQueries';
import { resourceQueries } from '@/hooks/resourceQueries';
import { IApp } from '@/models/App.model';
import { Avatar, Stack } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Cloud } from 'lucide-react';
import { useParams } from 'react-router-dom';

function CitationsApps() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
    const apps = (data?.stats?.apps || [])
        .map(({ app }) => app)
        .filter((app): app is IApp => typeof app === 'object' && !!app?._id);

    return (
        <ProjectOverviewAccordionItemCitationsList
            title="Apps"
            emptyLabel="No apps have been used yet"
            items={apps.map((app) => ({
                key: app._id,
                name: app.name || 'Untitled app',
                href: `/apps/${app._id}`,
                avatar: (
                    <AvatarBrainlife
                        {...app}
                        avatarProps={{
                            sx: { width: 36, height: 36 },
                            variant: 'rounded',
                        }}
                    />
                ),
                desc: app.desc,
                copyAction: <CopyButtonCitation doi={app.doi} />,
            }))}
        />
    );
}

function CitationsResources() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const resourceIds = (project?.stats?.resources || []).map((resource) => resource.resource_id || '').filter(Boolean);
    const { data: resourceData, isLoading, isError } = useQuery(resourceQueries.resource.byIds(resourceIds));
    const resources = resourceData?.resources || [];

    return (
        <ProjectOverviewAccordionItemCitationsList
            title="Resources"
            emptyLabel="No resources have been used yet"
            isLoading={isLoading}
            isError={isError}
            errorLabel="There was an error loading resources"
            items={resources.map((resource) => ({
                key: resource._id,
                name: resource.name || 'Untitled resource',
                href: `/resources/${resource._id}`,
                avatar: (
                    <Avatar
                        variant="rounded"
                        src={resource.avatar || undefined}
                        sx={[
                            {
                                width: 36,
                                height: 36,
                                bgcolor: 'secondary.light',
                                color: 'primary.main',
                            },
                            (theme) => theme.applyStyles('dark', { color: 'secondary.contrastText' }),
                        ]}
                    >
                        <Cloud size={16} />
                    </Avatar>
                ),
                desc: resource.citation,
                copyAction: <CopyButton tooltip="Copy citation" textToCopy={resource.citation || ''} size="small" />,
            }))}
        />
    );
}

function ProjectOverviewAccordionItemCitations() {
    return (
        <Stack spacing={2}>
            <CitationsApps />
            <CitationsResources />
        </Stack>
    );
}

export default ProjectOverviewAccordionItemCitations;
