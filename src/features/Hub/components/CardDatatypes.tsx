import { legacyBrainlifeStringToColor } from '@/utils/Datatype.helpers';
import PageSection from '@/components/Layout/PageSection';
import { Box, Skeleton, Stack, Typography } from '@mui/material';
import prettyBytes from 'pretty-bytes';
import useDashboardDatatypes from '../hooks/useDashboardDatatypes';
import useDashboardProjects, { type DashboardScope } from '../hooks/useDashboardProjects';

const SHOWN = 6;

/**
 * Size per datatype across the user's projects, or one project with `scope`
 * (subjects in parentheses), largest first.
 */
function CardDatatypes({
    scope,
    title = 'Your data by datatype',
    emptyText = 'No datasets in your projects yet.',
}: {
    scope?: DashboardScope;
    title?: string;
    emptyText?: string;
}) {
    const { projects } = useDashboardProjects(scope);
    const { totals, nameOf, isLoading } = useDashboardDatatypes(scope);
    const shown = totals.slice(0, SHOWN);
    const rest = totals.slice(SHOWN);
    const largest = shown[0]?.size || 1;

    return (
        <PageSection title={title}>
            <Stack spacing={1}>
                <Typography variant="caption" color="text.secondary">
                    {scope
                        ? 'Size in this project · subjects in parentheses'
                        : `Size across your ${projects.length} projects · subjects in parentheses`}
                </Typography>
                {isLoading ? (
                    <Skeleton variant="rounded" height={160} />
                ) : totals.length === 0 ? (
                    <Typography variant="data" color="text.secondary">
                        {emptyText}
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
