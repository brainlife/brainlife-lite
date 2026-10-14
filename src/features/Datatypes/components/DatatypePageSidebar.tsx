import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import PageSection from '@/components/PageSection';
import {
    getSampleDatasetLabel,
    getSampleDatasetPath,
    getVisualizerLabel,
} from '@/features/Datatypes/DatatypePage.helpers';
import DatatypeUploadHints from '@/features/Datatypes/components/DatatypeUploadHints';
import { datasetQueries } from '@/hooks/datasetQueries';
import { IDataType } from '@/models/App.model';
import { Box, Link, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Database, Eye, Users } from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';

function DatatypePageSidebar({ datatype }: { datatype: IDataType }) {
    const maintainerIds = [...new Set(datatype.admins ?? [])].filter(Boolean);
    const visualizers = datatype.uis ?? [];
    const sampleIds = (datatype.samples ?? []).filter(Boolean);
    const {
        data: sampleDatasets,
        isLoading: samplesLoading,
        isError: samplesError,
    } = useQuery(datasetQueries.byIds.ids(sampleIds));
    const samplesById = new Map((sampleDatasets ?? []).map((dataset) => [dataset._id, dataset]));

    return (
        <Stack spacing={4}>
            <PageSection title="Maintainers" icon={<Users size={20} />} accent="datatypes">
                {maintainerIds.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                        No maintainers listed
                    </Typography>
                ) : (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {maintainerIds.map((userId) => (
                            <AvatarProfileProjectUser key={userId} userId={userId} displayName="default" />
                        ))}
                    </Box>
                )}
            </PageSection>

            <PageSection title="Visualizers" icon={<Eye size={20} />} accent="datatypes">
                {visualizers.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                        No visualizers listed
                    </Typography>
                ) : (
                    <Stack spacing={1.25}>
                        {visualizers.map((ui, index) => {
                            const label = getVisualizerLabel(ui);
                            const description = typeof ui === 'string' ? undefined : ui.desc;
                            const avatar = typeof ui === 'string' ? undefined : ui.avatar;
                            return (
                                <Box
                                    key={typeof ui === 'string' ? ui : ui._id || `${label}-${index}`}
                                    sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}
                                >
                                    {avatar && (
                                        <Box
                                            component="img"
                                            src={avatar}
                                            alt={label}
                                            sx={{
                                                width: 50,
                                                borderRadius: 1,
                                                flexShrink: 0,
                                            }}
                                        />
                                    )}
                                    <Box sx={{ minWidth: 0 }}>
                                        <Typography variant="body2" fontWeight={600}>
                                            {label}
                                        </Typography>
                                        {description && (
                                            <Typography variant="body2" color="text.secondary">
                                                {description}
                                            </Typography>
                                        )}
                                    </Box>
                                </Box>
                            );
                        })}
                    </Stack>
                )}
            </PageSection>

            <PageSection title="Samples" icon={<Database size={20} />} accent="datatypes">
                {sampleIds.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                        No sample datasets
                    </Typography>
                ) : samplesLoading ? (
                    <Skeleton variant="rectangular" height={80} sx={{ borderRadius: 1 }} />
                ) : (
                    <Stack spacing={1}>
                        {samplesError && (
                            <Typography variant="body2" color="error">
                                Sample datasets could not be loaded.
                            </Typography>
                        )}
                        {sampleIds.map((sampleId) => {
                            const dataset = samplesById.get(sampleId);
                            const label = getSampleDatasetLabel(dataset, sampleId);
                            const path = getSampleDatasetPath(dataset);
                            return path ? (
                                <Link key={sampleId} component={RouterLink} to={path} variant="body2">
                                    {label}
                                </Link>
                            ) : (
                                <Typography key={sampleId} variant="body2">
                                    {label}
                                </Typography>
                            );
                        })}
                    </Stack>
                )}
            </PageSection>

            <DatatypeUploadHints datatype={datatype} />
        </Stack>
    );
}

export default DatatypePageSidebar;
