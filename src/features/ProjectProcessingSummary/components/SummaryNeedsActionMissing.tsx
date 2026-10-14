import DatatypeNext from '@/components/DatatypeNext';
import { buildDataPath } from '@/features/ProjectData/contexts/ProjectDataNavigationContext.helpers';
import { useProjectProcessingNavigation } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext';
import {
    NeedsActionItem,
    NeedsActionMissingInput,
} from '@/features/ProjectProcessingSummary/hooks/useProcessingSummaryNeedsAction';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { getId } from '@/utils/common';
import { Box, Button, Chip, Divider, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';

function SummaryNeedsActionMissing({ item }: { item: NeedsActionItem }) {
    const { projectId } = useParams<{ projectId: string }>();
    const { goToPipeline } = useProjectProcessingNavigation();
    const { data: datatypeMap } = useQuery(datatypeQueries.datatypeMap());
    const ruleId = item.rule?._id ?? '';
    const missingInputs: NeedsActionMissingInput[] = item.missingInputs ?? [];
    const navigate = useNavigate();

    return (
        <Box
            sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 0.5,
                overflow: 'hidden',
            }}
        >
            <Box sx={{ px: 2.5, pt: 2.5, pb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Chip size="small" color="warning" label="Missing data" sx={{ color: 'common.white' }} />
                <Typography variant="body1" fontWeight="bold">
                    {item.rule?.app?.name ?? 'Unknown app'}
                </Typography>
            </Box>

            <Box sx={{ px: 2.5, pt: 0, pb: 2.5 }}>
                <Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        {item.affectedGroupCount} subject/session
                        {item.affectedGroupCount === 1 ? '' : 's'} are missing{' '}
                        {missingInputs.length === 1 ? 'the input' : 'the following inputs'}:
                    </Typography>
                    <Stack spacing={1}>
                        {missingInputs.map((input) => {
                            const datatype = datatypeMap?.get(getId(input.datatype) || '')?.datatype;
                            return (
                                <Box key={input.inputId}>
                                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 0.5 }}>
                                        {input.inputId}
                                    </Typography>
                                    <DatatypeNext
                                        name={datatype?.name || input.inputId}
                                        useShortName
                                        size="md"
                                        supportsGroupAnalysis={!!datatype?.groupAnalysis}
                                        supportsValidation={!!datatype?.validator}
                                        datatypeTags={input.datatypeTags}
                                        annotations={[]}
                                    />
                                </Box>
                            );
                        })}
                    </Stack>
                </Stack>
            </Box>

            <Divider />

            <Stack
                direction="row"
                spacing={1}
                justifyContent="flex-end"
                flexWrap="wrap"
                useFlexGap
                sx={{
                    px: 2.5,
                    py: 1.5,
                    gap: 1,
                    bgcolor: 'surfaceMuted',
                }}
            >
                <Button
                    size="small"
                    color="inherit"
                    sx={{ color: 'text.secondary' }}
                    onClick={() => {
                        if (!ruleId) return;
                        goToPipeline({ ruleId, view: 'summary' });
                    }}
                >
                    Open in Pipeline
                </Button>
                <Button
                    size="small"
                    variant="contained"
                    color="warning"
                    sx={{ color: 'common.white' }}
                    disableElevation
                    onClick={() => {
                        if (!projectId) return;
                        const filters: { subject?: string; session?: string } = {};
                        if (item.affectedGroupCount === 1 && item.affectedGroupIds?.[0]) {
                            const [subject, session] = item.affectedGroupIds[0].split('/');
                            if (subject) filters.subject = subject;
                            if (session) filters.session = session;
                        }
                        navigate(buildDataPath(projectId, filters));
                    }}
                >
                    Open in Data
                </Button>
            </Stack>
        </Box>
    );
}

export default SummaryNeedsActionMissing;
