import { useRef } from 'react';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Alert,
    Box,
    Button,
    IconButton,
    LinearProgress,
    Paper,
    Stack,
    Typography,
} from '@mui/material';
import { ChevronDown, Upload, X } from 'lucide-react';
import { EngineConfig, engineError, filenameIssue } from '@/domains/validation/validationEngine';
import SubmissionGuide from './SubmissionGuide';
import { entryAlias } from '@/features/ValidationEngine/validationEngine.helpers';
import type { ValidationSubmission } from '@/features/ValidationEngine/hooks/useValidationSubmission';

type Props = {
    submission: ValidationSubmission;
    config?: EngineConfig;
};

export default function SubmissionFilesStep({ submission, config }: Props) {
    const { team, maskType, locked, addFiles, removeEntry, review, entries, duplicateNames, duplicateComparisons } =
        submission;
    const fileInput = useRef<HTMLInputElement>(null);
    const folderInput = useRef<HTMLInputElement>(null);
    return (
        <Stack spacing={2}>
            <Stack direction="row" spacing={2} alignItems="center">
                <Typography variant="subtitle2">Predictions for {team}</Typography>
            </Stack>
            {!maskType && (
                <Alert severity="warning">Mask uploads are not available right now. Please try again later.</Alert>
            )}
            <SubmissionGuide aliases={config?.anonymousSubjects || []} />
            {!!config?.requiredFiles?.length && (
                <Accordion
                    disableGutters
                    elevation={0}
                    sx={{
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 2,
                        '&::before': { display: 'none' },
                    }}
                >
                    <AccordionSummary expandIcon={<ChevronDown size={16} />}>
                        <Typography variant="body2">
                            Required filenames · {config.requiredFiles.length} images
                        </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Box
                            component="ul"
                            sx={{
                                m: 0,
                                pl: 2,
                                maxHeight: 160,
                                overflowY: 'auto',
                                fontFamily: 'monospace',
                                fontSize: '.75rem',
                                overflowWrap: 'anywhere',
                            }}
                        >
                            {config.requiredFiles.map((file) => (
                                <li key={file.path}>{file.path}</li>
                            ))}
                        </Box>
                    </AccordionDetails>
                </Accordion>
            )}

            <Box
                sx={{
                    border: '1px dashed',
                    borderColor: 'divider',
                    borderRadius: 2,
                    p: 2,
                    textAlign: 'center',
                }}
            >
                <Upload size={24} />
                <Typography sx={{ my: 1 }}>Upload NIfTI masks (.nii.gz) from your computer.</Typography>
                <Stack direction="row" justifyContent="center" spacing={1}>
                    <Button
                        variant="outlined"
                        disabled={locked || !maskType}
                        onClick={() => fileInput.current?.click()}
                    >
                        Choose file
                    </Button>
                    <Button
                        variant="outlined"
                        disabled={locked || !maskType}
                        onClick={() => folderInput.current?.click()}
                    >
                        Choose folder
                    </Button>
                </Stack>
                <input
                    ref={fileInput}
                    type="file"
                    hidden
                    accept=".nii.gz"
                    onChange={(event) => addFiles(event.target.files)}
                />
                <input
                    ref={folderInput}
                    type="file"
                    hidden
                    multiple
                    {...{ webkitdirectory: '', directory: '' }}
                    onChange={(event) => addFiles(event.target.files)}
                />
            </Box>
            {review.error && <Alert severity="error">{engineError(review.error)}</Alert>}
            {review.isFetching && <LinearProgress />}
            {review.data?.message && <Alert severity="warning">{review.data.message}</Alert>}
            {!!entries.length && (
                <Typography fontWeight={700}>
                    Review {entries.length} {entries.length === 1 ? 'file' : 'files'}
                </Typography>
            )}
            <Box sx={{ maxHeight: 260, overflowY: 'auto' }}>
                <Stack spacing={0}>
                    {entries.map((entry) => {
                        const issue = filenameIssue(entry.source.filename);
                        const checked = review.data?.results.find(
                            (result) => result.filename === entry.source.filename
                        );
                        return (
                            <Paper
                                key={entry.key}
                                variant="outlined"
                                sx={{
                                    py: 1.5,
                                    px: 1,
                                    border: 0,
                                    borderBottom: '1px solid',
                                    borderColor: 'divider',
                                    borderRadius: 0,
                                    boxShadow: 'none',
                                }}
                            >
                                <Stack spacing={1.5}>
                                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                                        <Typography fontWeight={600} sx={{ overflowWrap: 'anywhere', minWidth: 0 }}>
                                            {entry.source.filename}
                                        </Typography>
                                        <IconButton
                                            disabled={locked}
                                            aria-label={`Remove ${entry.source.filename}`}
                                            onClick={() => removeEntry(entry.key)}
                                        >
                                            <X size={16} />
                                        </IconButton>
                                    </Stack>
                                    {issue && <Alert severity="error">{issue}</Alert>}
                                    {duplicateNames.has(entry.key) && (
                                        <Alert severity="error">
                                            This filename appears more than once. Rename or remove the duplicate.
                                        </Alert>
                                    )}
                                    {!issue && checked && !review.isFetching && (
                                        <Typography
                                            variant="caption"
                                            color={checked.valid ? 'success.main' : 'error.main'}
                                        >
                                            {checked.valid
                                                ? `sub-${entryAlias(entry)} · Filename checked`
                                                : checked.message}
                                        </Typography>
                                    )}
                                </Stack>
                            </Paper>
                        );
                    })}
                </Stack>
            </Box>
            {duplicateComparisons && (
                <Alert severity="error">
                    Two files describe the same anonymous subject and comparison. Keep one prediction per comparison in
                    this batch.
                </Alert>
            )}
        </Stack>
    );
}
