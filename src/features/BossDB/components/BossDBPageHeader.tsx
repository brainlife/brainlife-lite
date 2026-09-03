import ExpandableText from '@/components/ExpandableText';
import { IBossDBCollection } from '@/models/BossDB.model';
import { Avatar, Box, Chip, Typography } from '@mui/material';
import BossDBPageStatsBar from './BossDBPageStatsBar';

function BossDBPageHeader({ collection }: { collection: IBossDBCollection }) {
    const isPublic = collection.public;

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
                <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                    <Chip
                        size="small"
                        label={isPublic ? 'Public' : 'Private'}
                        color={isPublic ? 'success' : 'warning'}
                        variant={isPublic ? 'outlined' : 'filled'}
                        sx={{ borderRadius: '4px' }}
                    />
                    {collection.status && (
                        <Chip
                            size="small"
                            label={`Status: ${collection.status}`}
                            color={collection.status.toLowerCase() === 'complete' ? 'info' : 'default'}
                            variant="outlined"
                            sx={{ borderRadius: '4px' }}
                        />
                    )}
                    {collection.species?.map((sp, idx) => (
                        <Chip
                            key={idx}
                            size="small"
                            label={typeof sp === 'string' ? sp : JSON.stringify(sp)}
                            color="primary"
                            variant="outlined"
                            sx={{ borderRadius: '4px' }}
                        />
                    ))}
                </Box>
                <Typography variant="h5" fontWeight="bold" sx={{ color: 'section.datatypes' }}>
                    {collection.name}
                </Typography>
                <Typography variant="subtitle2" color="primary.main" fontWeight="semibold" sx={{ mt: 0.25 }}>
                    BossDB Collection {collection.id}
                </Typography>
                <ExpandableText variant="body2" color="text.secondary" sx={{ mt: 0.5 }} noOfLines={2}>
                    {collection.blurb || 'No description provided.'}
                </ExpandableText>
                <Box sx={{ mt: 2 }}>
                    <BossDBPageStatsBar collection={collection} />
                </Box>
            </Box>
        </Box>
    );
}

export default BossDBPageHeader;
