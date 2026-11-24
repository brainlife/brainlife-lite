import { legacyBrainlifeStringToColor } from '@/components/DatatypeChakra';
import CsvDownloadButton from '@/components/CsvDownloadButton';
import PageSection from '@/components/Layout/PageSection';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { Box, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import prettyBytes from 'pretty-bytes';
import { useMemo } from 'react';
import { summarizeDatatypes } from '../Hub.helpers';
import useDashboardProjects from '../hooks/useDashboardProjects';

const SHOWN = 6;

/** Size per datatype across the user's projects (subjects in parentheses), largest first. */
function CardDatatypes() {
    const { projects, isLoading } = useDashboardProjects();
    const { data: datatypesMap } = useQuery(datatypeQueries.datatypeMap());
    const totals = useMemo(() => summarizeDatatypes(projects), [projects]);
    const nameOf = (id: string) => datatypesMap?.get(id)?.datatype?.name ?? id;
    const shown = totals.slice(0, SHOWN);
    const rest = totals.slice(SHOWN);
    const largest = shown[0]?.size || 1;

    return (
        <PageSection
            title="Your data by datatype"
            action={
                <CsvDownloadButton
                    filename="brainlife-data-by-datatype.csv"
                    header={['datatype', 'datatype_id', 'size_bytes', 'datasets', 'subjects', 'projects']}
                    disabled={isLoading || totals.length === 0}
                    getRows={() =>
                        totals.map((t) => [nameOf(t.datatypeId), t.datatypeId, t.size, t.count, t.subjects, t.projects])
                    }
                />
            }
        >
            <Stack spacing={1}>
                <Typography variant="caption" color="text.secondary">
                    {`Size across your ${projects.length} projects · subjects in parentheses`}
                </Typography>
                {isLoading ? (
                    <Skeleton variant="rounded" height={160} />
                ) : totals.length === 0 ? (
                    <Typography variant="data" color="text.secondary">
                        No datasets in your projects yet.
                    </Typography>
                ) : (
                    <Stack spacing={1}>
                        {shown.map((total) => {
                            const name = nameOf(total.datatypeId);
                            const color = legacyBrainlifeStringToColor(name);
                            return (
                                <Box key={total.datatypeId} sx={{ minWidth: 0 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                                        <Typography variant="data" sx={{ color }} noWrap>
                                            {name}
                                        </Typography>
                                        <Typography
                                            variant="data"
                                            sx={{ flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}
                                        >
                                            {prettyBytes(total.size)} ({total.subjects.toLocaleString()})
                                        </Typography>
                                    </Box>
                                    <Box
                                        sx={{
                                            mt: 0.25,
                                            height: 6,
                                            borderRadius: 1,
                                            bgcolor: color,
                                            opacity: 0.85,
                                            width: `${Math.max(2, (total.size / largest) * 100)}%`,
                                        }}
                                    />
                                </Box>
                            );
                        })}
                        {rest.length > 0 && (
                            <Typography variant="caption" color="text.secondary">
                                + {rest.length} more datatypes · {prettyBytes(rest.reduce((sum, t) => sum + t.size, 0))}
                            </Typography>
                        )}
                    </Stack>
                )}
            </Stack>
        </PageSection>
    );
}

export default CardDatatypes;
