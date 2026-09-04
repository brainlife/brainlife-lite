import { Box, Chip, Paper, Typography } from '@mui/material';
import { ICollection } from '@/models/Collection.model';
import { Database, Calendar, LibraryBig } from 'lucide-react';
import { memo, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

function CollectionsPageListItem(collection: ICollection) {
    const { _id, dataset_description, path, stats, create_date, version } = collection;
    const navigate = useNavigate();

    const displayName = dataset_description?.Name || path || `Collection ${_id}`;
    const authors = dataset_description?.Authors?.join(', ');

    const datatypesList = useMemo(() => {
        if (!stats?.datatypes) return [];
        return Object.keys(stats.datatypes);
    }, [stats?.datatypes]);

    const displayedDatatypes = datatypesList.slice(0, 2);
    const remainingDatatypesCount = datatypesList.length - displayedDatatypes.length;

    return (
        <Paper
            elevation={0}
            variant="outlined"
            sx={{
                mb: 1,
                borderRadius: 0,
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                    bgcolor: 'action.hover',
                    cursor: 'pointer',
                },
            }}
            onClick={() => {
                navigate(`/public-datasets/library/${_id}`);
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    py: 1.5,
                    px: 3,
                }}
            >
                {/* Icon Box */}
                <Box
                    sx={{
                        mr: 3,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        width: 48,
                        height: 48,
                        borderRadius: '50%',
                        bgcolor: 'action.hover',
                        flexShrink: 0,
                    }}
                >
                    <LibraryBig size={28} color="#0288d1" />
                </Box>

                {/* Middle Column */}
                <Box sx={{ flexGrow: 1, minWidth: 0, mr: 2 }}>
                    <Typography variant="subtitle1" fontWeight="bold" color="primary.main" noWrap>
                        {displayName}
                    </Typography>
                    <Typography variant="caption" color="primary.main" fontWeight="medium" display="block" sx={{ mb: 0.5 }}>
                        Collection {path || _id} {version && `(v${version})`}
                    </Typography>
                    {authors && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                mb: 1,
                            }}
                        >
                            Authors: {authors}
                        </Typography>
                    )}
                    {displayedDatatypes.length > 0 && (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                            {displayedDatatypes.map((dt) => (
                                <Chip key={dt} label={dt} size="small" color="info" variant="outlined" />
                            ))}
                            {remainingDatatypesCount > 0 && (
                                <Chip label={`+${remainingDatatypesCount} more`} size="small" variant="outlined" />
                            )}
                        </Box>
                    )}
                </Box>

                {/* Right Meta Column */}
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        minWidth: 200,
                        width: 200,
                        ml: 2,
                        flexShrink: 0,
                    }}
                >
                    <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
                        <Database size={16} /> {stats?.subjects || 0} subjects ({stats?.sessions || 0} sessions)
                    </Typography>
                    {create_date && (
                        <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Calendar size={16} /> Created: {new Date(create_date).toLocaleDateString()}
                        </Typography>
                    )}
                </Box>
            </Box>
        </Paper>
    );
}

const MemoizedCollectionsPageListItem = memo(CollectionsPageListItem);
export default MemoizedCollectionsPageListItem;
