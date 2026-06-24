import AvatarApp from '@/components/AvatarApp';
import ExpandableText from '@/components/ExpandableText';
import { IApp } from '@/models/App.model';
import { Box, Chip, Link, Typography } from '@mui/material';
import { GitBranch, Github } from 'lucide-react';

function AppPageHeader({ app }: { app: IApp }) {
    const githubUrl = app.github ? `https://github.com/${app.github}` : undefined;

    return (
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
            <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mr: { xs: 2, md: 3 },
                        borderRadius: 2,
                        overflow: 'hidden',
                        border: '2px solid',
                        bgcolor: 'background.paper',
                        boxShadow: 2,
                    }}
                >
                    <AvatarApp
                        avatar={app.avatar}
                        appId={app._id}
                        alt={app.name}
                        variant="square"
                        sx={{
                            width: { xs: 96, sm: 112, md: 120 },
                            height: { xs: 96, sm: 112, md: 120 },
                        }}
                    />
                </Box>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                        {app.deprecated_by && (
                            <Chip size="small" label="Deprecated" color="error" sx={{ borderRadius: '4px' }} />
                        )}
                        <Typography variant="h5" color="primary" fontWeight="bold">
                            {app.name}
                        </Typography>
                    </Box>
                    {app.github && (
                        <Chip
                            size="small"
                            variant="outlined"
                            component={githubUrl ? Link : 'div'}
                            href={githubUrl}
                            target={githubUrl ? '_blank' : undefined}
                            rel={githubUrl ? 'noopener noreferrer' : undefined}
                            clickable={!!githubUrl}
                            icon={<Github size={14} />}
                            label={
                                <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                                    {app.github}
                                    {app.github_branch && (
                                        <>
                                            <GitBranch size={12} />
                                            {app.github_branch}
                                        </>
                                    )}
                                </Box>
                            }
                            sx={{
                                borderRadius: '4px',
                                mb: 1,
                                padding: 0.5,
                                height: 'auto',
                                maxWidth: '100%',
                                '& .MuiChip-label': {
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    whiteSpace: 'normal',
                                    wordBreak: 'break-all',
                                },
                            }}
                        />
                    )}
                    <ExpandableText variant="body2" color="text.secondary">
                        {app.desc_override || app.desc || 'No description'}
                    </ExpandableText>
                </Box>
        </Box>
    );
}

export default AppPageHeader;
