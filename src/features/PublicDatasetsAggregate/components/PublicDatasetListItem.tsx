import { Avatar, Box, Chip, Link, Paper, Stack, Tooltip, Typography } from '@mui/material';
import { ArrowUpRight } from 'lucide-react';
import { memo } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { PublicDataset } from '../hooks/useGetPublicDatasets';
import { SOURCE_ICONS } from '../sourceIcons';

import { rememberDatasetSearch } from '../publicDatasetNavigation';

const MAX_VISIBLE_TERMS = 4;

function formatCreated(created?: string) {
    if (!created) return undefined;
    const date = new Date(created);
    if (Number.isNaN(date.getTime())) return undefined;
    return `Created ${date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}`;
}

function PublicDatasetListItem({ dataset }: { dataset: PublicDataset }) {
    const location = useLocation();
    const rememberSearch = () => rememberDatasetSearch(dataset.href, location.pathname + location.search);
    const meta = [
        dataset.subjects == null
            ? undefined
            : `${dataset.subjects.toLocaleString()} ${dataset.subjects === 1 ? 'subject' : 'subjects'}`,
        dataset.sessions == null
            ? undefined
            : `${dataset.sessions.toLocaleString()} ${dataset.sessions === 1 ? 'session' : 'sessions'}`,
        dataset.metaPrimary,
        formatCreated(dataset.created),
    ].filter(Boolean);

    return (
        <Paper
            component="article"
            variant="outlined"
            sx={{
                position: 'relative',
                borderRadius: 2,
                p: { xs: 2, md: 2.5 },
                transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                '&:hover, &:focus-within': {
                    borderColor: 'primary.light',
                    boxShadow: '0 3px 14px rgba(45,55,72,0.07)',
                },
            }}
        >
            <Stack direction="row" spacing={2} alignItems="flex-start">
                <Avatar
                    src={SOURCE_ICONS[dataset.source]}
                    alt=""
                    variant="rounded"
                    sx={{
                        width: 44,
                        height: 44,
                        bgcolor: 'grey.50',
                        '& img': { objectFit: 'contain' },
                        display: { xs: 'none', sm: 'flex' },
                    }}
                />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Stack direction="row" useFlexGap flexWrap="wrap" spacing={1} alignItems="center" sx={{ mb: 0.75 }}>
                        <Chip
                            size="small"
                            label={dataset.sourceLabel}
                            sx={{ height: 22, fontSize: 11, fontWeight: 600, bgcolor: 'secondary.main' }}
                        />
                        <Typography variant="caption" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
                            {dataset.caption}
                        </Typography>
                    </Stack>
                    <Typography
                        component="h2"
                        variant="subtitle1"
                        fontWeight={600}
                        sx={{ lineHeight: 1.45, mb: 0.75, overflowWrap: 'anywhere' }}
                    >
                        <Link
                            component={RouterLink}
                            to={dataset.href}
                            onClick={rememberSearch}
                            onAuxClick={rememberSearch}
                            onContextMenu={rememberSearch}
                            underline="hover"
                            sx={{
                                '&::after': { content: '""', position: 'absolute', inset: 0, borderRadius: 2 },
                                '&:focus-visible': { outline: 'none' },
                                '&:focus-visible::after': {
                                    outline: '2px solid',
                                    outlineColor: 'primary.main',
                                    outlineOffset: 3,
                                },
                            }}
                        >
                            {dataset.name}
                        </Link>
                    </Typography>
                    {dataset.description && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                overflowWrap: 'anywhere',
                                mb: 1,
                            }}
                        >
                            {dataset.description}
                        </Typography>
                    )}
                    {meta.length > 0 && (
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                            {meta.join(' · ')}
                        </Typography>
                    )}
                    {[
                        { label: 'Datatypes', values: dataset.datatypes },
                        { label: 'Tags', values: dataset.tags ?? [] },
                    ]
                        .filter(({ values }) => values.length > 0)
                        .map(({ label, values }) => (
                            <Stack
                                key={label}
                                direction="row"
                                useFlexGap
                                flexWrap="wrap"
                                spacing={0.75}
                                alignItems="center"
                                sx={{ mt: 1.5 }}
                            >
                                <Typography variant="caption" color="text.secondary" sx={{ mr: 0.5 }}>
                                    {label}
                                </Typography>
                                {values.slice(0, MAX_VISIBLE_TERMS).map((datatype) => (
                                    <Chip
                                        key={datatype}
                                        size="small"
                                        variant="outlined"
                                        label={datatype}
                                        sx={{ fontSize: 11, height: 23, maxWidth: '100%' }}
                                    />
                                ))}
                                {values.length > MAX_VISIBLE_TERMS && (
                                    <Tooltip title={values.slice(MAX_VISIBLE_TERMS).join(', ')}>
                                        <Typography
                                            tabIndex={0}
                                            variant="caption"
                                            sx={{ position: 'relative', zIndex: 1 }}
                                        >
                                            +{values.length - MAX_VISIBLE_TERMS} more
                                        </Typography>
                                    </Tooltip>
                                )}
                            </Stack>
                        ))}
                </Box>
                <Box sx={{ color: 'text.secondary', pt: 0.5, flexShrink: 0 }}>
                    <ArrowUpRight size={19} aria-hidden="true" />
                </Box>
            </Stack>
        </Paper>
    );
}

const PublicDatasetListItemMemo = memo(PublicDatasetListItem);
export default PublicDatasetListItemMemo;
