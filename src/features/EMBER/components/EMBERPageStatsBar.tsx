import { IDandiVersionDetails, IDandiset } from '@/domains/dandi/Dandi.model';
import { Box, Chip, ChipProps } from '@mui/material';
import { Scale, Star } from 'lucide-react';
import { ReactElement } from 'react';

function EMBERPageStatsBar({
    dandiset,
    versionDetails,
}: {
    dandiset: IDandiset;
    versionDetails?: IDandiVersionDetails;
}) {
    const isOpen = dandiset.embargo_status === 'OPEN';
    const isPublished = Boolean(
        dandiset.most_recent_published_version && dandiset.most_recent_published_version.status === 'Valid'
    );

    const chips: {
        key: string;
        label: string;
        icon?: ReactElement;
        color?: ChipProps['color'];
        variant?: ChipProps['variant'];
    }[] = [
        { key: 'id', label: `Identifier: ${dandiset.identifier}` },
        {
            key: 'access',
            label: isOpen ? 'Open Access' : dandiset.embargo_status,
            color: isOpen ? 'success' : 'warning',
            variant: isOpen ? 'outlined' : 'filled',
        },
    ];

    if (dandiset.most_recent_published_version) {
        chips.push({
            key: 'published',
            label: `Published: v${dandiset.most_recent_published_version.version}`,
            color: 'info',
        });
    } else if (!isPublished) {
        chips.push({
            key: 'draft',
            label: 'Draft',
            color: 'warning',
        });
    }

    if (dandiset.star_count > 0) {
        chips.push({
            key: 'stars',
            label: `${dandiset.star_count} stars`,
            icon: <Star size={14} />,
        });
    }

    if (dandiset.is_starred) {
        chips.push({
            key: 'starred',
            label: 'Starred',
            color: 'warning',
        });
    }

    if (versionDetails?.license && versionDetails.license.length > 0) {
        chips.push({
            key: 'license',
            label: `License: ${versionDetails.license[0].replace('spdx:', '')}`,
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

export default EMBERPageStatsBar;
