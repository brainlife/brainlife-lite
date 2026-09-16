import { IBossDBCollection } from '@/models/BossDB.model';
import { Avatar, Box, Chip, Paper, Typography } from '@mui/material';
import { memo, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Database, FileText } from 'lucide-react';

interface BossDBPageListItemProps extends IBossDBCollection {}

function BossDBPageListItem(props: BossDBPageListItemProps) {
    const { id, name, public: isPublic, date, hero, species, blurb, tags, publications, dataTypes } = props;
    const navigate = useNavigate();

    // Flatten species and tags into unified metadata items
    const metadataItems = useMemo(() => {
        const items: { label: string; type: 'species' | 'tag' }[] = [];

        species.forEach((s) => {
            const label = typeof s === 'string' ? s : JSON.stringify(s);
            if (label && !items.some((i) => i.label.toLowerCase() === label.toLowerCase())) {
                items.push({ label, type: 'species' });
            }
        });

        tags.forEach((t) => {
            const label = typeof t === 'string' ? t : JSON.stringify(t);
            if (label && !items.some((i) => i.label.toLowerCase() === label.toLowerCase())) {
                items.push({ label, type: 'tag' });
            }
        });

        return items;
    }, [species, tags]);

    const displayedMetadata = metadataItems.slice(0, 1);
    const remainingCount = metadataItems.length - displayedMetadata.length;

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
                navigate(`/public-datasets/bossdb/${id}`);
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
                {/* Hero/Avatar Section */}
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
                    {hero ? (
                        <Avatar src={hero} sx={{ width: 44, height: 44 }} />
                    ) : (
                        <Avatar sx={{ width: 44, height: 44, bgcolor: 'primary.main', fontSize: '1rem' }}>
                            {name?.substring(0, 2).toUpperCase() || 'BD'}
                        </Avatar>
                    )}
                </Box>

                {/* Main Content Section */}
                <Box sx={{ flexGrow: 1, minWidth: 0, mr: 2 }}>
                    <Typography variant="subtitle1" fontWeight="bold" color="primary.main" noWrap>
                        {name}
                    </Typography>
                    <Typography
                        variant="caption"
                        color="primary.main"
                        fontWeight="medium"
                        display="block"
                        sx={{ mb: 0.5 }}
                    >
                        BossDB Collection {id}
                    </Typography>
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
                        {blurb}
                    </Typography>

                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        <Chip
                            size="small"
                            label={isPublic ? 'Public' : 'Private'}
                            color={isPublic ? 'success' : 'warning'}
                            variant="outlined"
                        />
                        {displayedMetadata.map((item, index) => (
                            <Chip
                                key={index}
                                size="small"
                                label={item.label}
                                color={item.type === 'species' ? 'primary' : 'secondary'}
                                variant="outlined"
                            />
                        ))}
                        {remainingCount > 0 && (
                            <Chip size="small" label={`+${remainingCount} more`} variant="outlined" />
                        )}
                    </Box>
                </Box>

                {/* Meta Information Section */}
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
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}
                    >
                        <Calendar size={16} /> Created: {new Date(date).toLocaleDateString()}
                    </Typography>

                    {publications.length > 0 && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}
                        >
                            <FileText size={16} /> {publications.length} publication{publications.length > 1 ? 's' : ''}
                        </Typography>
                    )}

                    {dataTypes.length > 0 && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}
                        >
                            <Database size={16} /> {dataTypes.length} data type{dataTypes.length > 1 ? 's' : ''}
                        </Typography>
                    )}
                </Box>
            </Box>
        </Paper>
    );
}

const BossDBPageListItemMemo = memo(BossDBPageListItem);
export default BossDBPageListItemMemo;
