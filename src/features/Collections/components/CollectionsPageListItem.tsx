import Datatype from '@/domains/datatype/Datatype';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { ICollection } from '@/domains/collection/Collection.model';
import { Box, Chip, Paper, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Calendar, Database, Globe } from 'lucide-react';
import { memo, useMemo } from 'react';
import { useCollectionsNavigation } from '../contexts/CollectionsNavigationContext';
import { lineClampSx } from '@/ui/sx.helpers';

function CollectionsPageListItem(collection: ICollection) {
    const { _id, dataset_description, path, stats, create_date, version } = collection;
    const { openCollection } = useCollectionsNavigation();
    const { data: datatypesMap } = useQuery(datatypeQueries.datatypeMap());

    const displayName = dataset_description?.Name || path || `Collection ${_id}`;
    const authors = dataset_description?.Authors?.filter(Boolean).join(', ');

    const datatypes = useMemo(() => {
        const items: IDataType[] = [];
        const seen = new Set<string>();
        for (const datatypeId of Object.keys(stats?.datatypes || {})) {
            const datatype = datatypesMap?.get(datatypeId)?.datatype;
            const name = datatype?.name;
            if (!datatype || !name || seen.has(name.toLowerCase())) continue;
            seen.add(name.toLowerCase());
            items.push(datatype);
        }
        return items;
    }, [datatypesMap, stats?.datatypes]);
    const subjectCount = stats?.subjects || 0;
    const sessionCount = stats?.sessions || 0;

    return (
        <Paper
            elevation={0}
            variant="outlined"
            sx={{
                mb: 1,
                borderRadius: 0,
                overflow: 'hidden',
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                    bgcolor: 'action.hover',
                    cursor: 'pointer',
                },
            }}
            onClick={() => openCollection(_id)}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'stretch',
                    py: 1.5,
                    px: 3,
                }}
            >
                <Box
                    sx={{
                        mr: 3,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        alignSelf: 'center',
                        width: 48,
                        height: 48,
                        borderRadius: '50%',
                        bgcolor: 'action.hover',
                        color: 'primary.main',
                        flexShrink: 0,
                    }}
                >
                    <Globe size={24} />
                </Box>

                <Box sx={{ flexGrow: 1, minWidth: 0, mr: 2 }}>
                    <Typography variant="body2" fontWeight="bold" color="primary.main" noWrap>
                        {displayName}
                    </Typography>
                    {authors && (
                        <Typography sx={lineClampSx(2)} variant="body2" color="text.secondary">
                            {authors}
                        </Typography>
                    )}
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', mt: 0.5, gap: 1 }}>
                        {version && <Chip size="small" label={`v${version}`} variant="outlined" />}
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                        >
                            <Database size={14} /> {subjectCount} subjects ({sessionCount} sessions)
                        </Typography>
                    </Box>
                </Box>

                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        flexShrink: 0,
                        ml: 2,
                        gap: 0.5,
                    }}
                >
                    {create_date && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            noWrap
                            sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                        >
                            <Calendar size={12} /> Created: {new Date(create_date).toLocaleDateString()}
                        </Typography>
                    )}
                </Box>
            </Box>

            {datatypes.length > 0 && (
                <Box
                    sx={{
                        borderTop: '1px solid',
                        borderColor: 'divider',
                        px: 3,
                        py: 1,
                        bgcolor: 'surfaceMuted',
                    }}
                >
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'row',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            columnGap: 2,
                            rowGap: 0.5,
                        }}
                    >
                        {datatypes.map((datatype) => (
                            <Box
                                key={datatype._id || datatype.name}
                                sx={{
                                    maxWidth: '100%',
                                    minWidth: 0,
                                    '& > .MuiBox-root': { width: 'max-content', maxWidth: '100%' },
                                }}
                            >
                                <Datatype
                                    name={datatype.name || ''}
                                    useShortName
                                    supportsGroupAnalysis={!!datatype.groupAnalysis}
                                    supportsValidation={!!datatype.validator}
                                    datatypeTags={[]}
                                    annotations={[]}
                                />
                            </Box>
                        ))}
                    </Box>
                </Box>
            )}
        </Paper>
    );
}

const CollectionsPageListItemMemo = memo(CollectionsPageListItem);
export default CollectionsPageListItemMemo;
