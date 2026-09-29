import { ICollection } from '@/models/Collection.model';
import { Box, Chip, ChipProps } from '@mui/material';
import { Database, Scale } from 'lucide-react';
import { ReactElement } from 'react';

function CollectionPageStatsBar({ collection }: { collection: ICollection }) {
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
