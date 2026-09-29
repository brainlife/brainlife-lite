import ExpandableText from '@/components/ExpandableText';
import { IBossDBProject } from '@/models/BossDB.model';
import { Avatar, Box, Typography } from '@mui/material';
import BossDBPageStatsBar from './BossDBPageStatsBar';

function BossDBPageHeader({ collection }: { collection: IBossDBProject }) {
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
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    boxShadow: 2,
                    p: 1,
                    flexShrink: 0,
                }}
            >
                {collection.hero ? (
                    <Avatar
                        src={collection.hero}
                        alt={collection.name}
                        sx={{ width: { xs: 72, md: 96 }, height: { xs: 72, md: 96 } }}
                    />
                ) : (
                    <Avatar
                        sx={{
                            width: { xs: 72, md: 96 },
                            height: { xs: 72, md: 96 },
                            bgcolor: 'primary.main',
                            fontSize: '2rem',
                        }}
                    >
                        {collection.name?.substring(0, 2).toUpperCase() || 'BD'}
                    </Avatar>
                )}
            </Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography variant="h5" fontWeight="bold" sx={{ color: 'section.datatypes' }}>
                    {collection.name}
                </Typography>
                <ExpandableText variant="body2" color="text.secondary" noOfLines={2}>
                    {collection.blurb || 'No description provided.'}
                </ExpandableText>
                <Box sx={{ mt: 1 }}>
                    <BossDBPageStatsBar collection={collection} />
                </Box>
            </Box>
        </Box>
    );
}

export default BossDBPageHeader;
