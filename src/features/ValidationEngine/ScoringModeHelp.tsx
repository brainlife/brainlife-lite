import { useId, useState } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Link, Stack, Typography } from '@mui/material';
import { CircleHelp } from 'lucide-react';

const source =
    'https://github.com/gamorosino/app-seg-eval-metrics/blob/24ebebe6fac35dfc3b1357022f860d02c92d1ae0/metrics.py#L160-L216';

/** The current engine configures two face-neighbor rounds in warehouse task.js. */
export default function ScoringModeHelp({ compact = false }: { compact?: boolean }) {
    const [open, setOpen] = useState(false);
    const titleId = useId();
    return (
        <>
            <Button
                size="small"
                startIcon={<CircleHelp size={15} aria-hidden="true" />}
                onClick={() => setOpen(true)}
                aria-haspopup="dialog"
                aria-label="Explain raw and neighbor-corrected scoring"
                sx={{ textTransform: 'none', fontSize: '.75rem', px: 0.75, minHeight: 32, flexShrink: 0 }}
            >
                {compact ? 'Scoring explained' : 'Raw vs. neighbor-corrected'}
            </Button>
            <Dialog open={open} onClose={() => setOpen(false)} aria-labelledby={titleId} maxWidth="sm" fullWidth>
                <DialogTitle id={titleId}>Understanding the scoring modes</DialogTitle>
                <DialogContent>
                    <Stack spacing={2.5}>
                        <Box>
                            <Typography component="h3" fontSize=".95rem" fontWeight={650} mb={0.5}>
                                Raw: exact voxel agreement
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Compares your predicted mask directly with the undisclosed reference mask, at the same
                                voxel positions. Extra predicted foreground and missed reference foreground count as
                                errors.
                            </Typography>
                        </Box>
                        <Box>
                            <Typography component="h3" fontSize=".95rem" fontWeight={650} mb={0.5}>
                                Neighbor-corrected: local tolerance using the reference
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Starts where your prediction already overlaps the reference. For scoring, it fills
                                nearby missed foreground along the reference and removes nearby extra foreground along
                                the prediction, then recomputes the same metrics.
                            </Typography>
                            <Typography variant="body2" color="text.secondary" mt={1}>
                                The current workflow uses two rounds of face-sharing neighbors: up to two voxel steps
                                along those connected regions. Diagonal neighbors do not count as one step. A structure
                                with no starting overlap is not recovered by this rule.
                            </Typography>
                        </Box>
                        <Box sx={{ borderLeft: '3px solid var(--mui-palette-primary-main)', pl: 1.5 }}>
                            <Typography variant="body2">
                                Corrected scores describe a more tolerant evaluation of the same submission. They use
                                the reference during scoring; they do not show that your method produced a better
                                prediction, and they do not register or realign images.
                            </Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                            Compare teams using the same benchmark, metric, and scoring mode. Team scores average images
                            equally; SD describes variation across images, not uncertainty in the mean.
                        </Typography>
                        <Link href={source} target="_blank" rel="noopener noreferrer" fontSize=".8rem">
                            Read the evaluator’s neighbor-correction implementation
                        </Link>
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        </>
    );
}
