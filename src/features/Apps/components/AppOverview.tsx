import OverviewLayout from '@/ui/Layout/OverviewLayout';
import PageSection from '@/ui/Layout/PageSection';
import Markdown from '@/ui/Markdown/Markdown';
import { IApp } from '@/domains/app/App.model';
import { appQueries } from '@/domains/app/appQueries';
import { readmeToMarkdown } from '../AppReadme.helpers';
import { Link, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import AppExamples from './AppExamples';
import AppIODiagram from '@/composites/AppIODiagram';
import AppPageHeader from './AppPageHeader';
import AppSidebar from './AppSidebar';

function AppReadme({ app, readme, isLoading }: { app: IApp; readme: string | null | undefined; isLoading: boolean }) {
    if (isLoading) return <Skeleton variant="rounded" height={200} />;
    if (readme) {
        return (
            <Markdown
                markdown={readmeToMarkdown(
                    readme,
                    app.github ? { github: app.github, branch: app.github_branch || 'master' } : undefined
                )}
            />
        );
    }

    const githubReadmeUrl = app.github ? `https://github.com/${app.github}#readme` : undefined;
    return (
        <Typography variant="body2" color="text.secondary">
            No readme available.
            {githubReadmeUrl && (
                <>
                    {' '}
                    <Link href={githubReadmeUrl} target="_blank" rel="noopener noreferrer">
                        View on GitHub
                    </Link>
                </>
            )}
        </Typography>
    );
}

function AppOverview() {
    const { appId } = useParams<{ appId: string }>();
    const { data: app } = useQuery(appQueries.detail(appId));
    const { data: readme, isLoading: isReadmeLoading } = useQuery(appQueries.readme(app ?? undefined));

    if (!app) return null;

    return (
        <OverviewLayout
            header={<AppPageHeader app={app} />}
            banner={
                <PageSection title="">
                    <AppIODiagram app={app} />
                </PageSection>
            }
            main={
                <>
                    <PageSection title="About">
                        <AppReadme app={app} readme={readme} isLoading={isReadmeLoading} />
                    </PageSection>

                    <PageSection title="Example Workflows">
                        <AppExamples app={app} />
                    </PageSection>
                </>
            }
            sidebar={<AppSidebar app={app} />}
        />
    );
}

export default AppOverview;
