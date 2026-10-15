import { ICollection } from '@/models/Collection.model';
import { Box, Typography } from '@mui/material';
import openneuroLogo from '@/assets/openneuro.png';
import brainlifeLogo from '@/assets/logo.svg';
import CollectionPageStatsBar from './CollectionPageStatsBar';

function CollectionPageHeader({ collection }: { collection: ICollection }) {
    const isOpenNeuro = collection.path.startsWith('OpenNeuro/');
    const authors = (collection.dataset_description?.Authors || []).filter(Boolean).join(', ');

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
                    color: 'primary.main',
                    width: { xs: 88, md: 112 },
                    height: { xs: 88, md: 112 },
                    flexShrink: 0,
                }}
            >
                <Box
                    component="img"
                    src={isOpenNeuro ? openneuroLogo : brainlifeLogo}
                    alt={isOpenNeuro ? 'OpenNeuro' : 'Dataset Library'}
                    sx={{ width: '100%', height: '100%', objectFit: 'contain', p: 1, bgcolor: 'white' }}
                />
            </Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography variant="h5" fontWeight="bold" sx={{ color: 'section.datatypes' }}>
                    {collection.dataset_description?.Name || collection.path || 'Untitled'}
                </Typography>
                <Typography variant="body2" color="text.secondary" className="line-clamp-2">
                    {authors || 'No authors listed.'}
                </Typography>
                <Box sx={{ mt: 1 }}>
                    <CollectionPageStatsBar collection={collection} />
                </Box>
            </Box>
        </Box>
    );
}

export default CollectionPageHeader;
