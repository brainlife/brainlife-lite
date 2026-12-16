import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Drawer,
    IconButton,
    Stack,
    Typography,
} from '@mui/material';
import { ArrowUpRight, Eye, EyeOff, X } from 'lucide-react';
import { Batch, engineError, MetricGroup } from '@/domains/validation/validationEngine';
import MetricResults from '../MetricResults';

export default function LeaderboardDrawer({
    opened,
    open,
    group,
    batches,
    isAdmin,
    onVisibilityChange,
    onClose,
}: {
    opened?: Batch;
    open: boolean;
    group: MetricGroup;
    batches: Batch[];
    isAdmin: boolean;
    onVisibilityChange?: (id: string, hidden: boolean) => Promise<void>;
    onClose: () => void;
}) {
    const [confirmHide, setConfirmHide] = useState(false);
    const [saving, setSaving] = useState(false);
    const [visibilityError, setVisibilityError] = useState<string>();
    useEffect(() => {
        if (open) setVisibilityError(undefined);
    }, [open, opened?.id]);
    const changeVisibility = async (id: string, hidden: boolean) => {
        if (!onVisibilityChange || saving) return;
        setSaving(true);
        setVisibilityError(undefined);
        try {
            await onVisibilityChange(id, hidden);
            setConfirmHide(false);
            onClose();
        } catch (error) {
            setVisibilityError(engineError(error));
        } finally {
            setSaving(false);
        }
    };
    return (
        <>
            <Drawer
                anchor="right"
                open={!!opened && open}
                onClose={() => onClose()}
                PaperProps={{
                    role: 'dialog',
                    'aria-modal': true,
                    'aria-labelledby': 'team-scores-title',
                    sx: {
                        width: { xs: '100%', sm: 620 },
                        maxWidth: '100%',
                        boxSizing: 'border-box',
                        bgcolor: 'background.paper',
                        color: 'text.primary',
                    },
                }}
            >
                <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    gap={2}
                    sx={{ px: 3, py: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}
                >
                    <Box minWidth={0}>
                        <Typography variant="overline" color="text.secondary" fontSize=".65rem" letterSpacing=".12em">
                            {opened && !batches.some((row) => row.id === opened.id)
                                ? 'Historical submission results'
                                : 'Submission results'}
                        </Typography>
                        <Typography
                            id="team-scores-title"
                            component="h2"
                            fontSize="1.3rem"
                            fontWeight={700}
                            sx={{ overflowWrap: 'anywhere' }}
                        >
                            {opened?.team}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            {opened?.fileCount} images ·{' '}
                            {opened && new Date(opened.completedAt || opened.createdAt).toLocaleDateString()}
                        </Typography>
                    </Box>
                    <IconButton aria-label="Close team results" onClick={() => onClose()}>
                        <X size={20} />
                    </IconButton>
                </Stack>
                <Box sx={{ p: 3, overflowY: 'auto', flex: 1 }}>
                    <Typography variant="subtitle2" mb={0.5}>
                        Method
                    </Typography>
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 3, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
                    >
                        {opened?.description || 'No method description provided.'}
                    </Typography>
                    {opened && (
                        <Box sx={{ mb: 2, pb: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
                            <Typography variant="caption" color="text.secondary" display="block">
                                Submitted {new Date(opened.createdAt).toLocaleString()}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block">
                                Completed{' '}
                                {opened.completedAt ? new Date(opened.completedAt).toLocaleString() : 'Not recorded'}
                            </Typography>
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                display="block"
                                sx={{ overflowWrap: 'anywhere' }}
                            >
                                Comparison set: {opened.comparisonKey || 'Unspecified'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block">
                                Rankings use the current configured benchmark and workflow versions.
                            </Typography>
                        </Box>
                    )}
                    {opened && <MetricResults key={`${opened.id}-${group}`} batch={opened} initialGroup={group} />}
                    {isAdmin && opened && batches.some((row) => row.id === opened.id) && onVisibilityChange && (
                        <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                            {opened.leaderboardHidden && (
                                <Alert severity="info" sx={{ mb: 1 }}>
                                    This result is hidden from the leaderboard.
                                </Alert>
                            )}
                            <Button
                                startIcon={opened.leaderboardHidden ? <Eye size={16} /> : <EyeOff size={16} />}
                                disabled={saving}
                                onClick={() => {
                                    setVisibilityError(undefined);
                                    if (opened.leaderboardHidden) void changeVisibility(opened.id, false);
                                    else setConfirmHide(true);
                                }}
                            >
                                {saving
                                    ? 'Saving…'
                                    : opened.leaderboardHidden
                                      ? 'Restore to leaderboard'
                                      : 'Hide from leaderboard'}
                            </Button>
                            {visibilityError && !confirmHide && <Alert severity="error">{visibilityError}</Alert>}
                        </Box>
                    )}
                </Box>
                {opened?.projectId && (
                    <Box sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                        <Button
                            component={RouterLink}
                            to={`/projects/${opened.projectId}/data`}
                            endIcon={<ArrowUpRight size={16} />}
                        >
                            Open team project
                        </Button>
                    </Box>
                )}
            </Drawer>
            <Dialog
                open={confirmHide && !!opened}
                onClose={() => !saving && setConfirmHide(false)}
                maxWidth="xs"
                fullWidth
                aria-labelledby="hide-result-title"
            >
                <DialogTitle id="hide-result-title">Hide {opened?.team} from the leaderboard?</DialogTitle>
                <DialogContent>
                    <Typography variant="body2">
                        This submission’s scores will be hidden. Its projects and evaluation history stay available.
                        Older scores won’t replace it. A new completed submission can appear again.
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1 }}>
                        You can restore this result using Show hidden results.
                    </Typography>
                    {visibilityError && (
                        <Alert severity="error" sx={{ mt: 2 }}>
                            {visibilityError}
                        </Alert>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button disabled={saving} onClick={() => setConfirmHide(false)}>
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        disabled={saving}
                        onClick={() => opened && void changeVisibility(opened.id, true)}
                    >
                        {saving ? 'Saving…' : 'Hide result'}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}
