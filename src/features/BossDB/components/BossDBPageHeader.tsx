import EntityHeader from '@/components/Layout/EntityHeader';
import { IBossDBProject } from '@/domains/bossDB/BossDB.model';
import { Avatar } from '@mui/material';
import BossDBPageStatsBar from './BossDBPageStatsBar';

function BossDBPageHeader({ collection }: { collection: IBossDBProject }) {
    return (
        <EntityHeader
            title={collection.name || 'Untitled collection'}
            description={collection.blurb || 'No description provided.'}
            avatar={
                collection.hero ? (
                    <Avatar
                        src={collection.hero}
                        alt={collection.name}
                        variant="square"
                        sx={{ width: '100%', height: '100%' }}
                    />
                ) : (
                    <Avatar
                        variant="square"
                        sx={{ width: '100%', height: '100%', bgcolor: 'primary.main', fontSize: '2rem' }}
                    >
                        {collection.name?.substring(0, 2).toUpperCase() || 'BD'}
                    </Avatar>
                )
            }
        >
            <BossDBPageStatsBar collection={collection} />
        </EntityHeader>
    );
}

export default BossDBPageHeader;
