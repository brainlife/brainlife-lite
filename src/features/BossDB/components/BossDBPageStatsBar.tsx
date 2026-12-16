import { bossDBQueries } from '@/domains/bossDB/bossDBQueries';
import { IBossDBProject } from '@/domains/bossDB/BossDB.model';
import { Box, Chip, ChipProps } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Scale } from 'lucide-react';
import { ReactElement } from 'react';

function BossDBPageStatsBar({ collection }: { collection: IBossDBProject }) {
    const isPublic = collection.public;
    const { data: projectMetadata } = useQuery(bossDBQueries.projectMetadata(collection.id));
    const license = projectMetadata?.attributes.License?.Rights;
    const species = (collection.species ?? [])
        .map((item) => (typeof item === 'string' ? item : JSON.stringify(item)))
        .filter(Boolean)
        .join(', ');
    const chips: {
        key: string;
        label: string;
        icon?: ReactElement;
        color?: ChipProps['color'];
        variant?: ChipProps['variant'];
    }[] = [
        { key: 'id', label: `Identifier: ${collection.id}` },
        {
            key: 'access',
            label: isPublic ? 'Public' : 'Private',
            color: isPublic ? 'success' : 'warning',
            variant: isPublic ? 'outlined' : 'filled',
        },
    ];

    if (species) {
        chips.push({
            key: 'species',
            label: `Species: ${species}`,
        });
    }

    if (license) {
        chips.push({
            key: 'license',
            label: `License: ${license}`,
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

export default BossDBPageStatsBar;
