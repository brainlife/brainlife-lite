import { legacyBrainlifeStringToColor } from '@/domains/datatype/Datatype.helpers';
import { CHIP_STYLES } from '@/domains/datatype/DatatypeNext';
import DatatypeOutlineChip from '@/domains/datatype/DatatypeOutlineChip';
import PageSectionListItem from '@/components/Layout/PageSectionListItem';
import { formatDatatypeToShortName } from '@/domains/datatype/Datatype.helpers';
import { Box, Chip, Link, Stack, Tooltip, Typography } from '@mui/material';
import { ReactNode, memo } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { PublicDataset } from '../hooks/useGetPublicDatasets';
import { rememberDatasetSearch } from '../publicDatasetNavigation';
import { SOURCE_ICONS } from '../sourceIcons';

const MAX_VISIBLE_DATATYPES = 8;
const MAX_VISIBLE_TERMS = 4;

const aboveRowLinkSx = {
    position: 'relative',
    zIndex: 1,
} as const;

const sideTagSx = {
    ...aboveRowLinkSx,
    height: 20,
    maxWidth: 140,
    borderRadius: '6px',
    typography: 'caption',
    color: 'text.secondary',
    borderColor: 'divider',
    bgcolor: 'background.paper',
    '& .MuiChip-label': {
        px: 0.7,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
} as const;

function formatCreated(created?: string) {
    if (!created) return undefined;
    const date = new Date(created);
    if (Number.isNaN(date.getTime())) return undefined;
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function termSide(dataset: PublicDataset, keywords: string[] | undefined) {
    if (dataset.source === 'dandi' || dataset.source === 'ember') {
        return { label: 'Keywords', values: keywords ?? dataset.keywords ?? [] };
    }
    if (dataset.source === 'bossdb') {
        return { label: 'Tags', values: dataset.tags ?? [] };
    }
    return { label: undefined, values: [] as string[] };
}

function PublicDatasetListItem({ dataset, keywords }: { dataset: PublicDataset; keywords?: string[] }) {
    const location = useLocation();
    const rememberSearch = () => rememberDatasetSearch(dataset.href, location.pathname + location.search);
    const meta = [
        dataset.caption,
        dataset.subjects == null
            ? undefined
            : `${dataset.subjects.toLocaleString()} ${dataset.subjects === 1 ? 'subject' : 'subjects'}`,
        dataset.sessions == null
            ? undefined
            : `${dataset.sessions.toLocaleString()} ${dataset.sessions === 1 ? 'session' : 'sessions'}`,
        dataset.metaPrimary,
        formatCreated(dataset.created),
    ].filter(Boolean);
    const terms = termSide(dataset, keywords);
    const visibleDatatypes = dataset.datatypes.slice(0, MAX_VISIBLE_DATATYPES);
    const hiddenDatatypes = dataset.datatypes.slice(MAX_VISIBLE_DATATYPES);
    const visibleTerms = terms.values.slice(0, MAX_VISIBLE_TERMS);
    const hiddenTerms = terms.values.slice(MAX_VISIBLE_TERMS);

    return (
        <PageSectionListItem sx={{ position: 'relative', '&:hover': { bgcolor: 'surfaceMuted' } }}>
            <Box
                component="article"
                sx={{ display: 'flex', alignItems: 'stretch', flexDirection: { xs: 'column', md: 'row' }, minWidth: 0 }}
            >
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, flex: 1, minWidth: 0 }}>
                    <Box
                        component="img"
                        src={SOURCE_ICONS[dataset.source]}
                        alt=""
                        sx={{ width: 40, height: 40, borderRadius: 1, objectFit: 'contain', flexShrink: 0 }}
                    />
                    <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
                        <Link
                            component={RouterLink}
                            to={dataset.href}
                            variant="body1"
                            underline="none"
                            onClick={rememberSearch}
                            onAuxClick={rememberSearch}
                            onContextMenu={rememberSearch}
                            sx={{
                                minWidth: 0,
                                wordBreak: 'break-word',
                                '&::after': { content: '""', position: 'absolute', inset: 0 },
                            }}
                        >
                            {dataset.name}
                        </Link>
                        {dataset.description && (
                            <Typography variant="body2" color="text.secondary" className="line-clamp-1">
                                {dataset.description}
                            </Typography>
                        )}
                        {meta.length > 0 && (
                            <Typography variant="caption" color="text.secondary">
                                {meta.join(' · ')}
                            </Typography>
                        )}
                    </Stack>
                </Box>
                <SideCell label={dataset.datatypes.length > 0 ? 'Datatypes' : undefined}>
                    {visibleDatatypes.map((datatype) => (
                        <Box key={datatype} sx={aboveRowLinkSx}>
                            <DatatypeOutlineChip
                                label={formatDatatypeToShortName(datatype)}
                                color={legacyBrainlifeStringToColor(datatype)}
                                title={datatype}
                                chipStyle={CHIP_STYLES.sm}
                            />
                        </Box>
                    ))}
                    {hiddenDatatypes.length > 0 && (
                        <Tooltip title={hiddenDatatypes.join(', ')}>
                            <Chip label={`+${hiddenDatatypes.length}`} size="small" variant="outlined" sx={sideTagSx} />
                        </Tooltip>
                    )}
                </SideCell>
                <SideCell label={terms.values.length > 0 ? terms.label : undefined}>
                    {visibleTerms.map((term) => (
                        <Chip key={term} label={term} size="small" variant="outlined" title={term} sx={sideTagSx} />
                    ))}
                    {hiddenTerms.length > 0 && (
                        <Tooltip title={hiddenTerms.join(', ')}>
                            <Chip label={`+${hiddenTerms.length}`} size="small" variant="outlined" sx={sideTagSx} />
                        </Tooltip>
                    )}
                </SideCell>
            </Box>
        </PageSectionListItem>
    );
}

function SideCell({ label, children }: { label?: string; children: ReactNode }) {
    return (
        <Box
            sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignContent: 'center',
                alignItems: 'center',
                alignSelf: 'stretch',
                gap: 0.4,
                pb: 0.5,
                pl: { xs: 6.5, md: 1 },
                pr: { md: 1 },
                width: { xs: '100%', md: 150, lg: 180 },
                flexShrink: 0,
                overflow: 'hidden',
            }}
        >
            {label && (
                <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                        display: { xs: 'inline', md: 'none' },
                        typography: 'caption',
                        textTransform: 'uppercase',
                        minWidth: 64,
                    }}
                >
                    {label}
                </Typography>
            )}
            {children}
        </Box>
    );
}

const PublicDatasetListItemMemo = memo(PublicDatasetListItem);
export default PublicDatasetListItemMemo;
