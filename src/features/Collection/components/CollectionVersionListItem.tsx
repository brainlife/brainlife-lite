import { useCollectionNavigation } from '@/features/Collections/contexts/CollectionNavigationContext';
import { Chip, Paper, Typography } from '@mui/material';

function CollectionVersionListItem({
    collectionId,
    version,
    isCurrent,
}: {
    collectionId: string;
    version: string;
    isCurrent: boolean;
}) {
    const { goToVersion } = useCollectionNavigation();

    return (
        <Paper
            elevation={0}
            onClick={() => {
                if (!isCurrent) goToVersion(collectionId);
            }}
            sx={{
                border: '1px solid',
                borderColor: isCurrent ? 'primary.main' : 'divider',
                borderRadius: 1.5,
                p: 1.5,
                cursor: isCurrent ? 'default' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                '&:hover': isCurrent ? undefined : { bgcolor: 'action.hover' },
            }}
        >
            <Typography variant="subtitle2" fontWeight={700}>
                {version}
            </Typography>
            {isCurrent && <Chip size="small" label="Current" color="info" />}
        </Paper>
    );
}

export default CollectionVersionListItem;
