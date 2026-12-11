import BrandAvatar from '@/components/BrandAvatar';
import EntityHeader from '@/components/Layout/EntityHeader';
import { IApp } from '@/domains/app/App.model';
import { Chip, Link, Stack, Typography } from '@mui/material';
import { Cog, GitBranch, Github } from 'lucide-react';
import AppStatsBar from './AppStatsBar';

function AppPageHeader({ app }: { app: IApp }) {
    const githubUrl = app.github ? `https://github.com/${app.github}` : undefined;

    return (
        <EntityHeader
            title={
                <>
                    {app.removed && <Chip size="small" label="Removed" color="warning" />}
                    {app.deprecated_by && <Chip size="small" label="Deprecated" color="secondary" />}
                    <Typography variant="h5" color={app.removed ? 'warning.dark' : 'primary.main'}>
                        {app.name || 'Untitled app'}
                    </Typography>
                </>
            }
            description={app.desc_override || app.desc || 'No description'}
            avatar={
                <BrandAvatar
                    avatar={app.avatar}
                    alt={app.name ?? ''}
                    badge={Cog}
                    iconSize={40}
                    sx={{ width: '100%', height: '100%' }}
                />
            }
        >
            {app.github && (
                <Stack direction="row" spacing={0.5} useFlexGap alignItems="center" flexWrap="wrap">
                    <Stack
                        direction="row"
                        spacing={0.5}
                        useFlexGap
                        alignItems="center"
                        sx={{ color: 'text.secondary' }}
                    >
                        <Github size={14} />
                        <Typography
                            variant="data"
                            component={Link}
                            href={githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            color="inherit"
                            sx={{ wordBreak: 'break-all' }}
                        >
                            {app.github}
                        </Typography>
                    </Stack>
                    {app.github_branch && (
                        <Stack
                            direction="row"
                            spacing={0.5}
                            useFlexGap
                            alignItems="center"
                            sx={{ color: 'text.secondary' }}
                        >
                            <GitBranch size={12} />
                            <Typography variant="data" color="inherit">
                                {app.github_branch}
                            </Typography>
                        </Stack>
                    )}
                </Stack>
            )}
            <AppStatsBar app={app} />
        </EntityHeader>
    );
}

export default AppPageHeader;
