import { openNeuroSizesQuery, openNeuroSnapshotKey } from '@/features/PublicDatasetsAggregate/openNeuroSizes.queries';
import { PublicCatalogCacheReadyContext } from '@/features/PublicDatasetsAggregate/publicDatasetCache';
import { useQuery } from '@tanstack/react-query';
import { useContext } from 'react';
import prettyBytes from 'pretty-bytes';
import { ICollection } from '@/models/Collection.model';
import { Box, Chip, ChipProps } from '@mui/material';
import { Database, Scale } from 'lucide-react';
import { ReactElement } from 'react';

function CollectionPageStatsBar({ collection }: { collection: ICollection }) {
    const cacheReady = useContext(PublicCatalogCacheReadyContext);
    const snapshotKey = openNeuroSnapshotKey(collection);
    // Observe the catalog cache without ever replacing it with a single-dataset result.
    const catalog = useQuery({ ...openNeuroSizesQuery([]), enabled: false });
    const cachedSize = snapshotKey ? catalog.data?.[snapshotKey] : undefined;
    const snapshot = useQuery({
        ...openNeuroSizesQuery([collection]),
        queryKey: ['openneuro', 'snapshot-size', snapshotKey ?? ''],
        enabled: cacheReady && !!snapshotKey && cachedSize === undefined && !catalog.isFetching,
    });
    const size = cachedSize ?? (snapshotKey ? snapshot.data?.[snapshotKey] : undefined);
    const chips: {
        key: string;
        label: string;
        icon?: ReactElement;
        color?: ChipProps['color'];
        variant?: ChipProps['variant'];
    }[] = [
        {
            key: 'subjects',
            label: `${collection.stats?.subjects || 0} subjects`,
            icon: <Database size={14} />,
        },
        {
            key: 'sessions',
            label: `${collection.stats?.sessions || 0} sessions`,
        },
    ];

    if (size !== undefined) {
        chips.push({ key: 'size', label: `Size: ${prettyBytes(size)}` });
    }

    if (collection.version) {
        chips.unshift({ key: 'version', label: `Version ${collection.version}` });
    }

    if (collection.dataset_description?.License) {
        chips.push({
            key: 'license',
            label: `License: ${collection.dataset_description.License}`,
            icon: <Scale size={14} />,
        });
    }

    return (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {chips.map((chip) => (
                <Chip
                    key={chip.key}
                    size="small"
                    icon={chip.icon}
                    label={chip.label}
                    variant={chip.variant ?? 'outlined'}
                    color={chip.color ?? 'primary'}
                    sx={{
                        borderRadius: '14px',
                        py: 0.2,
                        px: 0.5,
                        height: 'auto',
                    }}
                />
            ))}
        </Box>
    );
}

export default CollectionPageStatsBar;
