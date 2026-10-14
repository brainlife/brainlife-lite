import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import { IApp } from '@/models/App.model';
import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
import { GitBranch, Github, LayoutGrid } from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';

const avatarSx = {
    width: 88,
    height: 88,
    borderRadius: 1,
    flexShrink: 0,
} as const;

function AppsPageListItem({ app }: { app: IApp }) {
    const description = app.desc_override || app.desc;
    const userIds = [...new Set(app.admins ?? [])].filter(Boolean);
    const tags = (app.tags ?? []).slice(0, 3);

    return (
        <Paper
            component={RouterLink}
            to={`/apps/${app._id}`}
            elevation={0}
            sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                textDecoration: 'none',
                color: 'inherit',
                transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                '&:hover': {
                    borderColor: 'section.apps',
                    boxShadow: 1,
                },
            }}
        >
            <Stack direction="row" spacing={2} alignItems="flex-start" sx={{ p: { xs: 2, md: 2.5 } }}>
                {app.avatar ? (
                    <Box component="img" src={app.avatar} alt={app.name} sx={{ ...avatarSx, objectFit: 'cover' }} />
                ) : (
                    <Box
                        sx={{
                            ...avatarSx,
                            bgcolor: 'secondary.light',
                            color: 'section.apps',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <LayoutGrid size={36} strokeWidth={1.75} />
                    </Box>
                )}

                <Stack spacing={0.75} sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
                        <Typography
                            variant="h6"
                            color="section.apps"
                            fontWeight={600}
                            sx={{ fontSize: '1.05rem', lineHeight: 1.3, wordBreak: 'break-word' }}
                        >
                            {app.name}
                        </Typography>
                        {app.removed && <Chip size="small" label="Removed" color="warning" variant="filled" />}
                        {app.deprecated_by && <Chip size="small" label="Deprecated" color="error" variant="filled" />}
                    </Box>

                    {(app.github || app.github_branch) && (
                        <Stack direction="row" alignItems="center" spacing={0.75} sx={{ color: 'text.secondary' }}>
                            {app.github && (
                                <>
                                    <Github size={14} />
                                    <Typography variant="body2" noWrap title={app.github}>
                                        {app.github}
                                    </Typography>
                                </>
                            )}
                            {app.github_branch && (
                                <>
                                    <GitBranch size={14} />
                                    <Typography variant="body2" noWrap>
                                        {app.github_branch}
                                    </Typography>
                                </>
                            )}
                        </Stack>
                    )}

                    {description && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                                lineHeight: 1.6,
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                            }}
                        >
                            {description}
                        </Typography>
                    )}

                    {userIds.length > 0 && (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.75 }}>
                            {userIds.map((userId) => (
                                <AvatarProfileProjectUser
                                    key={userId}
                                    userId={userId}
                                    variant="dense"
                                    displayName="fullname"
                                />
                            ))}
                        </Box>
                    )}
                </Stack>
            </Stack>

            {tags.length > 0 && (
                <Box
                    sx={{
                        borderTop: '1px solid',
                        borderColor: 'divider',
                        px: { xs: 2, md: 2.5 },
                        py: 1.5,
                        bgcolor: 'surfaceMuted',
                    }}
                >
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.5 }}>
                        {tags.map((tag) => (
                            <Chip key={tag} size="small" label={tag} variant="outlined" sx={{ borderRadius: '4px' }} />
                        ))}
                    </Box>
                </Box>
            )}
        </Paper>
    );
}

export default AppsPageListItem;
