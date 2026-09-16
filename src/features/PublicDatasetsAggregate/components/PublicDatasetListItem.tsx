import Datatype from '@/components/Datatype';
import { Avatar, Box, Chip, Paper, Typography } from '@mui/material';
import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PublicDataset } from '../hooks/useGetPublicDatasets';
import { SOURCE_ICONS } from '../sourceIcons';

const MAX_VISIBLE_DATATYPES = 4;

function formatCreated(created?: string) {
    if (!created) return undefined;
    const date = new Date(created);
    if (Number.isNaN(date.getTime())) return undefined;
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function PublicDatasetListItem({ dataset }: { dataset: PublicDataset }) {
    const navigate = useNavigate();
    const meta = [
        `${dataset.subjects} subjects`,
        `${dataset.sessions} sessions`,
        dataset.metaPrimary,
        formatCreated(dataset.created),
    ]
        .filter(Boolean)
        .join(' · ');
    const visibleDatatypes = dataset.datatypes.slice(0, MAX_VISIBLE_DATATYPES);
    const hiddenDatatypeCount = Math.max(0, dataset.datatypes.length - MAX_VISIBLE_DATATYPES);

    return (
        <Paper
            elevation={0}
            sx={{
                mb: 1,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                overflow: 'hidden',
                cursor: 'pointer',
                transition: 'border-color 0.15s ease, background-color 0.15s ease',
                '&:hover': {
                    borderColor: 'primary.light',
                    bgcolor: 'action.hover',
                },
            }}
            onClick={() => {
                navigate(dataset.href);
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, px: 2, py: 1.5 }}>
                <Box sx={{ mt: 0.25, flexShrink: 0 }}>
                    <Avatar src={SOURCE_ICONS[dataset.source]} alt="" sx={{ width: 56, height: 56 }} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0, mb: 0.5 }}>
                        <Typography variant="subtitle1" fontWeight={600} color="primary.main" noWrap sx={{ flex: 1 }}>
                            {dataset.name}
                        </Typography>
                        <Chip
                            size="small"
                            label={dataset.sourceLabel}
                            color="secondary"
                            sx={{ height: 22, fontSize: '0.7rem', flexShrink: 0 }}
                        />
                    </Box>
                    {dataset.description && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                mb: 0.5,
                            }}
                        >
                            {dataset.description}
                        </Typography>
                    )}
                    {meta && (
                        <Typography variant="caption" color="text.secondary" noWrap display="block">
                            {meta}
                        </Typography>
                    )}
                </Box>
            </Box>

            {dataset.datatypes.length > 0 && (
                <Box
                    sx={{
                        borderTop: '1px solid',
                        borderColor: 'divider',
                        px: 2,
                        py: 1.5,
                        bgcolor: 'grey.50',
                    }}
                >
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}>
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ mr: 0.5, fontSize: '13px', textTransform: 'uppercase', minWidth: 80 }}
                        >
                            Datatypes
                        </Typography>
                        {visibleDatatypes.map((datatype) => (
                            <Datatype
                                key={datatype}
                                name={datatype}
                                datatypeTags={[]}
                                annotations={[]}
                                displayMode="single-line-all"
                                size="md"
                                useShortName
                            />
                        ))}
                        {hiddenDatatypeCount > 0 && (
                            <Typography sx={{ fontSize: '13px' }} variant="caption" color="text.secondary">
                                +{hiddenDatatypeCount} more
                            </Typography>
                        )}
                    </Box>
                </Box>
            )}
        </Paper>
    );
}

const PublicDatasetListItemMemo = memo(PublicDatasetListItem);
export default PublicDatasetListItemMemo;
