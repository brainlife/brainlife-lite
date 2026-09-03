import { IEmberVersion, IEmberDataset } from '@/models/Ember.model';
import { Box, Chip, Link } from '@mui/material';
import { Calendar, Database, Hash } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { ReactElement } from 'react';

function EMBERPageStatsBar({
    dataset,
    displayVersion,
}: {
    dataset: IEmberDataset;
    displayVersion?: IEmberVersion;
}) {
    const chips: { key: string; label: string; icon: ReactElement; href?: string }[] = [
        { key: 'id', label: `ID: ${dataset.identifier}`, icon: <Hash size={14} /> },
    ];

    if (displayVersion) {
        chips.push({
            key: 'assets',
            label: `Assets: ${displayVersion.asset_count.toLocaleString()} (${prettyBytes(displayVersion.size ?? 0)})`,
            icon: <Database size={14} />,
        });
    }

    if (dataset.created) {
        chips.push({
            key: 'created',
            label: `Created: ${new Date(dataset.created).toLocaleDateString()}`,
            icon: <Calendar size={14} />,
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

export default EMBERPageStatsBar;
