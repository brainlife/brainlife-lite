import AvatarProfileList from '@/domains/user/AvatarProfileList';
import PageSection from '@/ui/Layout/PageSection';
import {
    getSampleDatasetLabel,
    getSampleDatasetPath,
    getVisualizerLabel,
} from '@/features/Datatypes/DatatypePage.helpers';
import DatatypeStandardsGovernance from '@/features/Datatypes/components/DatatypeStandardsGovernance';
import DatatypeUploadHints from '@/features/Datatypes/components/DatatypeUploadHints';
import { datasetQueries, IDatasetWithDatatypeAndUIs } from '@/domains/dataset/datasetQueries';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { Box, Link, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';

import { Link as RouterLink } from 'react-router-dom';

function SampleDatasets({
    sampleIds,
    datasets,
    isLoading,
    isError,
}: {
    sampleIds: string[];
    datasets: IDatasetWithDatatypeAndUIs[] | undefined;
    isLoading: boolean;
    isError: boolean;
}) {
    if (sampleIds.length === 0) {
        return (
            <Typography variant="body2" color="text.secondary">
                No sample datasets
            </Typography>
        );
    }
    if (isLoading) return <Skeleton variant="rectangular" height={80} sx={{ borderRadius: 1 }} />;

    const samplesById = new Map((datasets ?? []).map((dataset) => [dataset._id, dataset]));
    return (
        <Stack spacing={1}>
            {isError && (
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
    );
}

function DatatypePageSidebar({ datatype }: { datatype: IDataType }) {
    const maintainerIds = [...new Set(datatype.admins ?? [])].filter(Boolean);
    const visualizers = datatype.uis ?? [];
    const sampleIds = (datatype.samples ?? []).filter(Boolean);
    const {
        data: sampleDatasets,
        isLoading: samplesLoading,
        isError: samplesError,
    } = useQuery(datasetQueries.byIds.ids(sampleIds));

    return (
        <Stack spacing={2}>
            <DatatypeStandardsGovernance datatype={datatype} />

            <PageSection title="Maintainers">
                {maintainerIds.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                        No maintainers listed
                    </Typography>
                ) : (
                    <AvatarProfileList userIds={maintainerIds} displayName="default" />
                )}
            </PageSection>

            <PageSection title="Visualizers">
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

            <PageSection title="Sample Data">
                <SampleDatasets
                    sampleIds={sampleIds}
                    datasets={sampleDatasets}
                    isLoading={samplesLoading}
                    isError={samplesError}
                />
            </PageSection>

            <DatatypeUploadHints datatype={datatype} />
        </Stack>
    );
}

export default DatatypePageSidebar;
