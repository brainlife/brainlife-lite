import { IDandiVersion, IDandiVersionDetails, IDandiset } from '@/models/Dandi.model';
import { Box, Chip, Link } from '@mui/material';
import { Calendar, Database, ExternalLink, Scale } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { ReactElement } from 'react';

function DANDIPageStatsBar({
    dandiset,
    displayVersion,
    versionDetails,
}: {
    dandiset: IDandiset;
    displayVersion?: IDandiVersion;
    versionDetails?: IDandiVersionDetails;
}) {
    const chips: { key: string; label: string; icon: ReactElement | undefined; href?: string }[] = [
        { key: 'id', label: `Identifier: ${dandiset.identifier}`, icon: undefined },
    ];

    if (displayVersion) {
        chips.push({
            key: 'assets',
            label: `Assets: ${displayVersion.asset_count.toLocaleString()} (${prettyBytes(displayVersion.size ?? 0)})`,
            icon: <Database size={14} />,
        });
    }

    if (dandiset.created) {
        chips.push({
            key: 'created',
            label: `Created: ${new Date(dandiset.created).toLocaleDateString()}`,
            icon: <Calendar size={14} />,
        });
    }

    if (versionDetails?.doi) {
        chips.push({
            key: 'doi',
            label: `DOI: ${versionDetails.doi}`,
            icon: <ExternalLink size={14} />,
            href: `https://doi.org/${versionDetails.doi}`,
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
                            py: 0.2,
                            px: 0.5,
                            height: 'auto',
                        }}
                    />
                );
            })}
        </Box>
    );
}

export default DANDIPageStatsBar;
