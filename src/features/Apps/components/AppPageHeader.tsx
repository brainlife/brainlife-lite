import brainlifeMark from '@/assets/brainlife-mark-blue-teal.svg';
import AvatarBrainlife from '@/components/Avatar/AvatarBrainlife';
import EntityHeader from '@/components/Layout/EntityHeader';
import { IApp } from '@/models/App.model';
import { Box, Chip, Link, Stack, Typography } from '@mui/material';
import { GitBranch, Github } from 'lucide-react';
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
                <AvatarBrainlife
                    {...app}
                    avatar={app.avatar || brainlifeMark}
                    avatarProps={{
                        variant: 'square',
                        sx: { width: '100%', height: '100%' },
                        children: (
                            <Box
                                component="img"
                                src={brainlifeMark}
                                alt=""
                                sx={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'contain',
                                    bgcolor: 'background.paper',
                                }}
                            />
                        ),
                    }}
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
