import brainlifeLogo from '@/assets/logo.svg';
import openneuroLogo from '@/assets/openneuro.png';
import EntityHeader from '@/components/Layout/EntityHeader';
import { ICollection } from '@/domains/collection/Collection.model';
import { Box } from '@mui/material';
import CollectionPageStatsBar from './CollectionPageStatsBar';

function CollectionPageHeader({ collection }: { collection: ICollection }) {
    const isOpenNeuro = collection.path.startsWith('OpenNeuro/');
    const authors = (collection.dataset_description?.Authors || []).filter(Boolean).join(', ');

    return (
        <EntityHeader
            title={collection.dataset_description?.Name || collection.path || 'Untitled'}
            description={authors || 'No authors listed.'}
            avatar={
                <Box
                    component="img"
                    src={isOpenNeuro ? openneuroLogo : brainlifeLogo}
                    alt={isOpenNeuro ? 'OpenNeuro' : 'Dataset Library'}
                    sx={{ width: '100%', height: '100%', objectFit: 'contain', p: 1, bgcolor: 'white' }}
                />
            }
        >
            <CollectionPageStatsBar collection={collection} />
        </EntityHeader>
    );
}

export default CollectionPageHeader;
