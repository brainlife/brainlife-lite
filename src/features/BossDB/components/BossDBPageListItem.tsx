import bossdbLogo from '@/assets/bossdb.png';
import { IBossDBProject } from '@/domains/bossDB/BossDB.model';
import { Avatar, Box, Chip, Paper, Typography } from '@mui/material';
import { Calendar, Database, FileText } from 'lucide-react';
import { memo, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { metadataLabel } from '../BossDB.helpers';

const MAX_VISIBLE_TAGS = 8;

function BossDBPageListItem(collection: IBossDBProject) {
    const { id, name, public: isPublic, date, hero, species, tags, publications, experiments } = collection;
    const navigate = useNavigate();
    const publicationCount = publications?.length ?? 0;
    const experimentCount = experiments?.length ?? 0;

    const tagLabels = useMemo(() => {
        const labels: string[] = [];
        for (const value of [...(species ?? []), ...(tags ?? [])]) {
            const label = metadataLabel(value);
            if (label && !labels.some((existing) => existing.toLowerCase() === label.toLowerCase())) {
                labels.push(label);
            }
        }
        return labels;
    }, [species, tags]);

    const visibleTags = tagLabels.slice(0, MAX_VISIBLE_TAGS);
    const remainingTagCount = tagLabels.length - visibleTags.length;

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
            onClick={() => {
                navigate(`/public-datasets/bossdb/${id}`);
            }}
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
                        flexShrink: 0,
                    }}
                >
                    <Avatar src={hero || bossdbLogo} alt={name || 'BossDB'} sx={{ width: 40, height: 40 }} />
                </Box>

                <Box sx={{ flexGrow: 1, minWidth: 0, mr: 2 }}>
                    <Typography variant="body2" fontWeight="bold" color="primary.main" noWrap>
                        {name}
                    </Typography>
                    <Typography variant="body2">Identifier: {id}</Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', mt: 0.5, gap: 1 }}>
                        <Chip
                            size="small"
                            label={isPublic ? 'Public' : 'Private'}
                            color={isPublic ? 'success' : 'warning'}
                            variant="outlined"
                        />
                        {experimentCount > 0 && (
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                            >
                                <Database size={14} />{' '}
                                {`${experimentCount} experiment${experimentCount === 1 ? '' : 's'}`}
                            </Typography>
                        )}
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
                    {date && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            noWrap
                            sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                        >
                            <Calendar size={12} /> Created: {new Date(date).toLocaleDateString()}
                        </Typography>
                    )}
                    {publicationCount > 0 && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            noWrap
                            sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                        >
                            <FileText size={12} />{' '}
                            {`${publicationCount} publication${publicationCount === 1 ? '' : 's'}`}
                        </Typography>
                    )}
                </Box>
            </Box>

            {visibleTags.length > 0 && (
                <Box
                    sx={{
                        borderTop: '1px solid',
                        borderColor: 'divider',
                        px: 3,
                        py: 1,
                        bgcolor: 'surfaceMuted',
                    }}
                >
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.5 }}>
                        {visibleTags.map((label) => (
                            <Chip
                                key={label}
                                size="small"
                                label={label}
                                variant="outlined"
                                sx={{ borderRadius: '4px' }}
                            />
                        ))}
                        {remainingTagCount > 0 && (
                            <Chip size="small" label={`+${remainingTagCount} more`} variant="outlined" />
                        )}
                    </Box>
                </Box>
            )}
        </Paper>
    );
}

const BossDBPageListItemMemo = memo(BossDBPageListItem);
export default BossDBPageListItemMemo;
