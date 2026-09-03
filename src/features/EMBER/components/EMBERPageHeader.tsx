import ExpandableText from '@/components/ExpandableText';
import { IEmberVersion, IEmberDataset } from '@/models/Ember.model';
import { Box, Chip, Typography } from '@mui/material';
import { Star } from 'lucide-react';
import emberLogo from '../img/ember-logo-BRFrWvat.png';
import EMBERPageStatsBar from './EMBERPageStatsBar';

function EMBERPageHeader({
    dataset,
    displayVersion,
}: {
    dataset: IEmberDataset;
    displayVersion?: IEmberVersion;
}) {
    const isOpen = dataset.embargo_status === 'OPEN';

    return (
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mr: { xs: 2, md: 3 },
                    borderRadius: 2,
                    overflow: 'hidden',
                    border: '2px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    boxShadow: 2,
                    p: 1,
                    flexShrink: 0,
                }}
            >
                <Box
                    component="img"
                    src={emberLogo}
                    alt="EMBER"
                    sx={{ width: { xs: 72, md: 96 }, height: { xs: 72, md: 96 }, objectFit: 'contain' }}
                />
            </Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                    <Chip
                        size="small"
                        label={isOpen ? 'Open Access' : dataset.embargo_status}
                        color={isOpen ? 'success' : 'warning'}
                        variant={isOpen ? 'outlined' : 'filled'}
                        sx={{ borderRadius: '4px' }}
                    />
                    {dataset.most_recent_published_version && (
                        <Chip
                            size="small"
                            label={`Published: v${dataset.most_recent_published_version.version}`}
                            color="info"
                            variant="outlined"
                            sx={{ borderRadius: '4px' }}
                        />
                    )}
                    {dataset.draft_version && (
                        <Chip size="small" label="Draft Available" color="warning" sx={{ borderRadius: '4px' }} />
                    )}
                    {dataset.star_count > 0 && (
                        <Chip
                            size="small"
                            icon={<Star size={14} />}
                            label={`${dataset.star_count} stars`}
                            variant="outlined"
                            sx={{ borderRadius: '4px' }}
                        />
                    )}
                    {dataset.is_starred && (
                        <Chip
                            size="small"
                            label="Starred"
                            color="warning"
                            variant="outlined"
                            sx={{ borderRadius: '4px' }}
                        />
                    )}
                </Box>
                <Typography variant="h5" fontWeight="bold" sx={{ color: 'section.datatypes' }}>
                    EMBER Dataset {dataset.identifier}
                </Typography>
                <ExpandableText variant="body2" color="text.secondary" sx={{ mt: 0.5 }} noOfLines={2}>
                    {displayVersion?.name || 'No name'}
                </ExpandableText>
                <Box sx={{ mt: 2 }}>
                    <EMBERPageStatsBar dataset={dataset} displayVersion={displayVersion} />
                </Box>
            </Box>
        </Box>
    );
}

export default EMBERPageHeader;
