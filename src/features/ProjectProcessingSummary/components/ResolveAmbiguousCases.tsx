import ResolveAmbiguousCasesInput from './ResolveAmbiguousCasesInput';
import AvatarApp from '@/components/AvatarApp';
import useResolveAmbiguousCases from '@/features/ProjectProcessingSummary/hooks/useResolveAmbiguousCases';
import {
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    Stack,
    Typography,
} from '@mui/material';

interface ResolveAmbiguousCasesProps {
    open: boolean;
    ruleId: string;
    inputId: string;
    onClose: () => void;
}

function ResolveAmbiguousCases({ open, ruleId, inputId, onClose }: ResolveAmbiguousCasesProps) {
    const {
        app,
        affectedGroupCount,
        affectedSubjectSessionIds,
        canSave,
        handleClose,
        handleInputChange,
        handleSave,
        isLoading,
        isPending,
        ruleInputSetting,
        sessionFilter,
        stillAmbiguous,
        subjectFilter,
    } = useResolveAmbiguousCases({ open, ruleId, inputId, onClose });

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            fullWidth
            maxWidth="xl"
            scroll="paper"
            slotProps={{
                paper: {
                    elevation: 0,
                    sx: { borderRadius: 0.5 },
                },
            }}
        >
            <DialogTitle sx={{ px: 8, pt: 4 }}>
                <Typography variant="subtitle1" component="div" sx={{ fontWeight: 600, lineHeight: 1.35, pr: 1 }}>
                    Resolve input ambiguity
                </Typography>
                <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mt: 1 }}>
                    <AvatarApp
                        avatar={app?.avatar}
                        appId={app?._id ?? ''}
                        variant="rounded"
                        sx={{ width: 28, height: 28 }}
                    />
                    <Stack>
                        <Typography variant="body2" noWrap sx={{ fontWeight: 500 }}>
                            {app?.name || 'App'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" noWrap>
                            {affectedGroupCount} subject/session{affectedGroupCount === 1 ? '' : 's'} affected
                        </Typography>
                    </Stack>
                </Stack>
            </DialogTitle>

            <DialogContent sx={{ px: 8, pt: 0, pb: 2.5 }}>
                {isLoading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                        <CircularProgress size={28} />
                    </Box>
                ) : !ruleInputSetting ? (
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.55 }}>
                        Input <b>{inputId}</b> was not found on this automation.
                    </Typography>
                ) : (
                    <Stack spacing={1}>
                        <Typography variant="body2">
                            For each subject/session listed below, there are <b>multiple valid candidate datasets</b>{' '}
                            that can be used as an input to the automation. Use datatype tags and annotations to{' '}
                            <b>narrow down the candidates</b> until there is a single dataset for each subject/session.
                        </Typography>

                        <Box>
                            <Typography
                                variant="overline"
                                color="text.secondary"
                                sx={{ display: 'block', mb: 1, letterSpacing: 0.6 }}
                            >
                                Update <b>{ruleInputSetting.input.id}</b> input filters
                            </Typography>
                            <ResolveAmbiguousCasesInput
                                input={ruleInputSetting.input}
                                value={ruleInputSetting.value}
                                onChange={handleInputChange}
                                globalSessionFilter={sessionFilter}
                                globalSubjectFilter={subjectFilter}
                                subjectSessionIds={affectedSubjectSessionIds}
                            />
                        </Box>
                    </Stack>
                )}
            </DialogContent>

            <Divider />

            <DialogActions
                sx={{
                    px: 6,
                    py: 1.5,
                    gap: 1,
                    bgcolor: 'grey.50',
                    justifyContent: 'space-between',
                }}
            >
                {stillAmbiguous ? (
                    <Typography variant="caption" color="error" sx={{ lineHeight: 1.4, pr: 2 }}>
                        Multiple candidates remain for this input.
                    </Typography>
                ) : (
                    <Box />
                )}
                <Box sx={{ display: 'flex', gap: 1, flexShrink: 0 }}>
                    <Button
                        size="small"
                        onClick={handleClose}
                        disabled={isPending}
                        color="inherit"
                        sx={{ color: 'text.secondary' }}
                    >
                        Cancel
                    </Button>
                    <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        disableElevation
                        disabled={!canSave}
                        loading={isPending}
                        onClick={handleSave}
                    >
                        Update
                    </Button>
                </Box>
            </DialogActions>
        </Dialog>
    );
}

export default ResolveAmbiguousCases;
