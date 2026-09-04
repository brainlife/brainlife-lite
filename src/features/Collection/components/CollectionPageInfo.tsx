import Datatype from '@/components/Datatype';
import DisplayLicenseInfo from '@/components/DisplayLicenseInfo/DisplayLicenseInfo';
import DisplayReadMe from '@/components/Markdown/DisplayReadme';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import useGetDataladCollectionById from '@/hooks/useGetDataladCollectionById';
import {
    Box,
    Chip,
    Link,
    Paper,
    Skeleton,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { PersonStanding, Monitor, ExternalLink } from 'lucide-react';
import { useParams } from 'react-router-dom';

function CollectionPageInfo() {
    const { collectionId } = useParams<{ collectionId: string }>();
    const { data: currentVersion } = useGetDataladCollectionById(collectionId);
    const { data: datatypesMap, isLoading } = useQuery(datatypeQueries.datatypeMap());

    const datatypes = Object.entries(currentVersion?.stats?.datatypes || {}).map(([key, value]) => {
        return {
            datatype: datatypesMap?.get(key)?.datatype,
            count: value,
        };
    });

    const hasAcknowledgements =
        currentVersion?.dataset_description?.Acknowledgements &&
        currentVersion.dataset_description.Acknowledgements.length >= 1 &&
        currentVersion.dataset_description.Acknowledgements[0].length > 0;
    const hasFunding =
        currentVersion?.dataset_description?.Funding &&
        currentVersion.dataset_description.Funding.length >= 1 &&
        currentVersion.dataset_description.Funding[0].length > 0;

    if (isLoading) {
        return (
            <Box>
                <Skeleton variant="rectangular" width="100%" height="75vh" />
            </Box>
        );
    }

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Top Badges */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
                <Chip
                    variant="outlined"
                    icon={<PersonStanding size={16} />}
                    label={`${currentVersion?.stats?.subjects || 0} Subjects`}
                    sx={{
                        height: 32,
                        borderRadius: '16px',
                        fontSize: '0.8125rem',
                        fontWeight: 500,
                        borderColor: 'divider',
                        color: 'text.primary',
                        bgcolor: 'background.paper',
                        '& .MuiChip-icon': {
                            color: 'primary.main',
                            ml: 1,
                            mr: -0.5,
                        },
                        '& .MuiChip-label': {
                            px: 1.5,
                        },
                    }}
                />
                <Chip
                    variant="outlined"
                    icon={<Monitor size={16} />}
                    label={`${currentVersion?.stats?.sessions || 0} Sessions`}
                    sx={{
                        height: 32,
                        borderRadius: '16px',
                        fontSize: '0.8125rem',
                        fontWeight: 500,
                        borderColor: 'divider',
                        color: 'text.primary',
                        bgcolor: 'background.paper',
                        '& .MuiChip-icon': {
                            color: 'primary.main',
                            ml: 1,
                            mr: -0.5,
                        },
                        '& .MuiChip-label': {
                            px: 1.5,
                        },
                    }}
                />
                {currentVersion?.dataset_description?.DatasetDOI && (
                    <Chip
                        variant="outlined"
                        color="primary"
                        icon={<ExternalLink size={16} />}
                        component={Link}
                        target="_blank"
                        href={`https://doi.org/${currentVersion.dataset_description.DatasetDOI.replace(/^doi:/i, '')}`}
                        label={`DOI: ${currentVersion.dataset_description.DatasetDOI.replace(/^doi:/i, '')}`}
                        clickable
                        sx={{
                            height: 32,
                            borderRadius: '16px',
                            fontSize: '0.8125rem',
                            fontWeight: 500,
                            textDecoration: 'none',
                            '& .MuiChip-icon': {
                                ml: 1,
                                mr: -0.5,
                            },
                            '& .MuiChip-label': {
                                px: 1.5,
                            },
                        }}
                    />
                )}
            </Box>

            {/* Datatypes Stats */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mt: 1 }}>
                {datatypes.map(({ datatype, count }) => (
                    <Paper key={datatype?._id} variant="outlined" sx={{ p: 1.5, minWidth: 160, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                        <Datatype
                            supportsGroupAnalysis={datatype?.groupAnalysis || false}
                            name={datatype?.name || ''}
                            datatypeTags={[]}
                            annotations={[]}
                            displayMode="single-line-all"
                        />
                        <Typography variant="caption" color="text.secondary" fontWeight="bold">
                            Count: {count}
                        </Typography>
                    </Paper>
                ))}
            </Box>

            {/* Readme Section */}
            <Box>
                <Typography variant="h6" fontWeight="bold" color="primary.main" sx={{ mb: 1 }}>
                    ReadMe
                </Typography>
                <Paper variant="outlined" sx={{ p: 2 }}>
                    <DisplayReadMe readmeText={currentVersion?.README || ''} />
                </Paper>
            </Box>

            {/* License Section */}
            <Box>
                <Typography variant="h6" fontWeight="bold" color="primary.main" sx={{ mb: 1 }}>
                    License
                </Typography>
                <DisplayLicenseInfo licenseId={currentVersion?.dataset_description?.License} />
            </Box>

            {/* Acknowledgements Section */}
            <Box>
                <Typography variant="h6" fontWeight="bold" color="primary.main" sx={{ mb: 1 }}>
                    Acknowledgements
                </Typography>
                {(currentVersion?.dataset_description?.Acknowledgements || []).map((acknowledgement, index) => (
                    <Typography key={index} variant="body2" color="text.secondary">
                        {acknowledgement}
                    </Typography>
                ))}
                {!hasAcknowledgements && (
                    <Typography variant="body2" color="warning.main">
                        No acknowledgements
                    </Typography>
                )}
            </Box>

            {/* Funding Section */}
            <Box>
                <Typography variant="h6" fontWeight="bold" color="primary.main" sx={{ mb: 1 }}>
                    Funding
                </Typography>
                {(currentVersion?.dataset_description?.Funding || []).map((funding, index) => (
                    <Typography key={index} variant="body2" color="text.secondary">
                        {funding}
                    </Typography>
                ))}
                {!hasFunding && (
                    <Typography variant="body2" color="warning.main">
                        No funding
                    </Typography>
                )}
            </Box>
        </Box>
    );
}

export default CollectionPageInfo;
