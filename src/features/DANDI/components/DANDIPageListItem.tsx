import { Avatar, Box, Chip, Paper, Typography } from '@mui/material';
import { IDandiset } from '@/models/Dandi.model';
import { Database, Calendar } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { memo, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import dandiLogo from '@/assets/dandi.png';

function DANDIPageListItem(dandiset: IDandiset) {
    const { identifier, contact_person, most_recent_published_version, draft_version, created } = dandiset;
    const navigate = useNavigate();
    const displayVersion = most_recent_published_version || draft_version;
    const displayName = displayVersion?.name || `Dataset ${identifier}`;

    const prettyFileSize = useMemo(() => {
        if (!displayVersion?.size) return '';
        return ` (${prettyBytes(displayVersion.size)})`;
    }, [displayVersion?.size]);

    const isPublished = Boolean(most_recent_published_version && most_recent_published_version.status === 'Valid');

    return (
        <Paper
            elevation={0}
            variant="outlined"
            sx={{
                mb: 1,
                borderRadius: 0,
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                    bgcolor: 'action.hover',
                    cursor: 'pointer',
                },
            }}
            onClick={() => {
                navigate(`/public-datasets/dandi/${identifier}`);
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    py: 1.5,
                    px: 3,
                }}
            >
                {/* Avatar / Icon Section */}
                <Box
                    sx={{
                        mr: 3,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        width: 48,
                        height: 48,
                        borderRadius: '50%',
                        bgcolor: 'action.hover',
                        flexShrink: 0,
                    }}
                >
                    <Avatar src={dandiLogo} alt="DANDI Logo" sx={{ width: 40, height: 40 }} />
                </Box>

                {/* Main Content Section */}
                <Box sx={{ flexGrow: 1, minWidth: 0, mr: 2 }}>
                    <Typography variant="subtitle1" fontWeight="bold" color="primary.main" noWrap>
                        {displayName}
                    </Typography>
                    <Typography
                        variant="caption"
                        color="primary.main"
                        fontWeight="medium"
                        display="block"
                        sx={{ mb: 0.5 }}
                    >
                        DANDI Dataset {identifier}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        Contact: {contact_person}
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        <Chip
                            size="small"
                            label={isPublished ? 'Published' : 'Draft'}
                            color={isPublished ? 'success' : 'warning'}
                            variant="outlined"
                        />
                    </Box>
                </Box>

                {/* Meta Information Section */}
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        minWidth: 200,
                        width: 200,
                        ml: 2,
                        flexShrink: 0,
                    }}
                >
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}
                    >
                        <Database size={16} /> {displayVersion?.asset_count || 0} assets{prettyFileSize}
                    </Typography>
                    {created && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                        >
                            <Calendar size={16} /> Created: {new Date(created).toLocaleDateString()}
                        </Typography>
                    )}
                </Box>
            </Box>
        </Paper>
    );
}

const DANDIPageListItemMemo = memo(DANDIPageListItem);
export default DANDIPageListItemMemo;
