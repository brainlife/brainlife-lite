import { IBossDBCollection } from '@/models/BossDB.model';
import { Box, Chip, Link } from '@mui/material';
import { Calendar, ExternalLink, Hash, Layers } from 'lucide-react';
import { ReactElement } from 'react';

function BossDBPageStatsBar({ collection }: { collection: IBossDBCollection }) {
    const chips: { key: string; label: string; icon: ReactElement; href?: string }[] = [
        { key: 'id', label: `ID: ${collection.id}`, icon: <Hash size={14} /> },
    ];

    if (collection.date) {
        chips.push({
            key: 'created',
            label: `Created: ${new Date(collection.date).toLocaleDateString()}`,
            icon: <Calendar size={14} />,
        });
    }

    if (collection.brainloc) {
        chips.push({
            key: 'brainloc',
            label: `Region: ${collection.brainloc}`,
            icon: <Layers size={14} />,
        });
    }

    if (collection.doi) {
        const doiHref = collection.doi.startsWith('http') ? collection.doi : `https://doi.org/${collection.doi}`;
        chips.push({
            key: 'doi',
            label: `DOI: ${collection.doi}`,
            icon: <ExternalLink size={14} />,
            href: doiHref,
        });
    }

    return (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {chips.map((chip) => {
                const isLink = !!chip.href;
                return (
                    <Chip
                        key={chip.key}
                        size="small"
                        icon={chip.icon}
                        label={chip.label}
                        variant={isLink ? 'filled' : 'outlined'}
                        color={isLink ? 'info' : 'primary'}
                        component={isLink ? Link : 'div'}
                        href={chip.href}
                        target={isLink ? '_blank' : undefined}
                        rel={isLink ? 'noopener noreferrer' : undefined}
                        clickable={isLink}
                        sx={{
                            borderRadius: '14px',
                            py: 0.5,
                            px: 1,
                            height: 'auto',
                        }}
                    />
                );
            })}
        </Box>
    );
}

export default BossDBPageStatsBar;
