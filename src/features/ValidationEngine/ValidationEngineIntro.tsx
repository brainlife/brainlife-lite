import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import { ArrowRight, BookOpen, Plus, Settings } from 'lucide-react';
import InputImagesDownload from '@/features/ValidationEngine/Submission/InputImagesDownload';

const GETTING_STARTED = [
    {
        title: 'Download the images',
        description: 'Download the benchmark images. Unzip them and keep the subject folders.',
    },
    {
        title: 'Run your method',
        description: 'Segment every image locally. Keep its size and alignment; save one .nii.gz mask per image.',
    },
    {
        title: 'Submit your predictions',
        description:
            'Replace desc-input with desc-pred in each filename. Choose New submission to upload and track your masks.',
    },
];

type Props = {
    submissionDisabled: boolean;
    onNewSubmission: () => void;
    onOpenGuide: () => void;
};

/** The page header and the benchmark's getting-started section. */
export default function ValidationEngineIntro({ submissionDisabled, onNewSubmission, onOpenGuide }: Props) {
    return (
        <>
            <Paper elevation={0} sx={{ p: { xs: 2, md: 2.5 } }}>
                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    justifyContent="space-between"
                    alignItems={{ xs: 'flex-start', sm: 'center' }}
                    gap={2}
                >
                    <Stack direction="row" alignItems="center" gap={1.5}>
                        <Box
                            sx={{
                                display: { xs: 'none', sm: 'grid' },
                                placeItems: 'center',
                                width: 42,
                                height: 42,
                                bgcolor: 'primary.dark',
                                color: 'primary.contrastText',
                                borderRadius: 2,
                            }}
                        >
                            <Settings size={22} />
                        </Box>
                        <Box>
                            <Typography
                                component="h1"
                                variant="h4"
                                sx={{
                                    fontSize: { xs: '1.55rem', md: '1.8rem' },
                                    fontWeight: 700,
                                    letterSpacing: '-.035em',
                                }}
                            >
                                Validation Engine
                            </Typography>
                            <Typography variant="body2" color="text.secondary" mt={0.5}>
                                Benchmark axonal segmentation against undisclosed reference masks.
                            </Typography>
                        </Box>
                    </Stack>
                    <Button
                        variant="contained"
                        disableElevation
                        startIcon={<Plus size={16} />}
                        disabled={submissionDisabled}
                        onClick={onNewSubmission}
                    >
                        New submission
                    </Button>
                </Stack>
            </Paper>
            <Paper
                component="section"
                elevation={0}
                aria-label="Axonal segmentation benchmark"
                sx={{ p: { xs: 2, md: 2.5 } }}
            >
                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    alignItems={{ xs: 'flex-start', sm: 'center' }}
                    justifyContent="space-between"
                    gap={1}
                    mb={0}
                >
                    <Box>
                        <Typography component="h2" fontSize="1rem" fontWeight={700}>
                            Axonal segmentation benchmark
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Microscopy images · Predicted NIfTI masks
                        </Typography>
                    </Box>
                    <Box sx={{ maxWidth: { sm: 520 } }}>
                        <InputImagesDownload compact />
                    </Box>
                </Stack>
                <Stack direction="row" gap={1.5} alignItems="center" flexWrap="wrap" sx={{ mt: 1, mb: 2 }}>
                    <Button
                        size="small"
                        startIcon={<BookOpen size={15} />}
                        endIcon={<ArrowRight size={14} />}
                        onClick={onOpenGuide}
                        sx={{ px: 0, fontWeight: 600 }}
                    >
                        Read submission guide
                    </Button>
                </Stack>

                <Box
                    component="ol"
                    aria-label="Getting started"
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
                        gap: { xs: 2, md: 3 },
                        m: 0,
                        p: 0,
                        listStyle: 'none',
                    }}
                >
                    {GETTING_STARTED.map((step, index) => (
                        <Box
                            component="li"
                            key={step.title}
                            sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, minWidth: 0 }}
                        >
                            <Box
                                component="span"
                                sx={{
                                    display: 'grid',
                                    placeItems: 'center',
                                    width: 24,
                                    height: 24,
                                    flexShrink: 0,
                                    borderRadius: '50%',
                                    bgcolor: 'action.hover',
                                    color: 'text.secondary',
                                    fontSize: '.75rem',
                                    fontWeight: 700,
                                }}
                            >
                                {index + 1}
                            </Box>
                            <Box minWidth={0}>
                                <Typography variant="body2" fontWeight={650} lineHeight="24px">
                                    {step.title}
                                </Typography>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{ mt: 0.5, fontSize: '.8rem', lineHeight: 1.65, maxWidth: 340 }}
                                >
                                    {step.description}
                                </Typography>
                            </Box>
                        </Box>
                    ))}
                </Box>
            </Paper>
        </>
    );
}
