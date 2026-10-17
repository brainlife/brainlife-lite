import EntityHeader from '@/components/Layout/EntityHeader';
import { ICollection } from '@/models/Collection.model';
import { Box } from '@mui/material';
import { Globe } from 'lucide-react';
import CollectionPageStatsBar from './CollectionPageStatsBar';

function CollectionPageHeader({ collection }: { collection: ICollection }) {
    const authors = (collection.dataset_description?.Authors || []).filter(Boolean).join(', ');

    return (
        <EntityHeader
            title={collection.dataset_description?.Name || collection.path || 'Untitled'}
            description={authors || 'No authors listed.'}
            avatar={
                <Box sx={{ color: 'primary.main', display: 'flex' }}>
                    <Globe size={40} />
                </Box>
            }
        >
            <CollectionPageStatsBar collection={collection} />
        </EntityHeader>
    );
}

export default CollectionPageHeader;
