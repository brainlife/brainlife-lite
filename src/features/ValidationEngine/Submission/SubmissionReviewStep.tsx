import { Box, Checkbox, FormControlLabel, Stack, Typography } from '@mui/material';
import { entryAlias } from '@/features/ValidationEngine/validationEngine.helpers';
import type { ValidationSubmission } from '@/features/ValidationEngine/hooks/useValidationSubmission';

export default function SubmissionReviewStep({ submission }: { submission: ValidationSubmission }) {
    const { team, description, entries, confirmed, setConfirmed, locked } = submission;
    return (
        <Stack spacing={2}>
            <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: 2 }}>
                <Typography variant="overline" color="text.secondary">
                    Ready to evaluate
                </Typography>
                <Typography variant="h6" fontWeight={700} sx={{ overflowWrap: 'anywhere' }}>
                    {team}
                </Typography>
                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                        my: 1,
                        maxHeight: 120,
                        overflowY: 'auto',
                        overflowWrap: 'anywhere',
                    }}
                >
                    {description}
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                    {entries.length} predictions · {new Set(entries.map((entry) => entryAlias(entry))).size} subjects
                </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary">
                We’ll check your files, run the evaluation, and combine the scores. You can follow every stage here, or
                reopen it from Your evaluations.
            </Typography>
            <FormControlLabel
                control={
                    <Checkbox
                        checked={confirmed}
                        disabled={locked || !entries.length}
                        onChange={(event) => setConfirmed(event.target.checked)}
                    />
                }
                label="I used the assigned anonymous subject labels and kept the original image size, spacing, and alignment. I understand my description and summary scores will be shared on the leaderboard."
            />
            <Typography variant="body2" color="text.secondary">
                We’ll save your uploads and result files in a private team project where you’re an administrator.
                Reference masks and evaluation processing stay in a separate restricted project.
            </Typography>
        </Stack>
    );
}
