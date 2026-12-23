import ResolveAmbiguousCasesInput from './ResolveAmbiguousCasesInput';
import AvatarBrainlife from '@/ui/AvatarBrainlife';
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
import { useParams } from 'react-router-dom';

interface ResolveAmbiguousCasesProps {
    open: boolean;
    ruleId: string;
    inputId: string;
    onClose: () => void;
}

type ResolveAmbiguousCasesState = ReturnType<typeof useResolveAmbiguousCases>;

type ResolveAmbiguousCasesContentProps = {
    projectId: string | undefined;
    inputId: string;
    onInputChange: ResolveAmbiguousCasesState['handleInputChange'];
} & Pick<
    ResolveAmbiguousCasesState,
    | 'app'
    | 'affectedSubjectSessionIds'
    | 'datasets'
    | 'isLoading'
    | 'ruleInputSetting'
    | 'sessionFilter'
    | 'subjectFilter'
>;

function ResolveAmbiguousCasesContent({
    projectId,
    inputId,
    app,
    affectedSubjectSessionIds,
    datasets,
    onInputChange,
    isLoading,
    ruleInputSetting,
    sessionFilter,
    subjectFilter,
}: ResolveAmbiguousCasesContentProps) {
    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress size={28} />
            </Box>
        );
    }

    if (!ruleInputSetting) {
        return (
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.55 }}>
                Input <b>{inputId}</b> was not found on this automation.
            </Typography>
        );
    }

    return (
        <Stack spacing={1}>
            <Typography variant="body2">
                For each subject/session listed below, there are <b>multiple candidate datasets</b> that can be used as
                an input for {inputId} in the {app?.name || 'app'} automation. Use datatype tags and annotations to{' '}
                <b>narrow down the candidates</b> until either there is a single dataset for each subject/session, or
                the subject/session is excluded.
            </Typography>

            <Box>
                <Divider sx={{ my: 1 }} />
            </Box>

            <ResolveAmbiguousCasesInput
                projectId={projectId ?? ''}
                input={ruleInputSetting.input}
                value={ruleInputSetting.value}
                onChange={onInputChange}
                globalSessionFilter={sessionFilter}
                globalSubjectFilter={subjectFilter}
                subjectSessionIds={affectedSubjectSessionIds}
                datasets={datasets}
            />
        </Stack>
    );
}

function ResolveAmbiguousCases({ open, ruleId, inputId, onClose }: ResolveAmbiguousCasesProps) {
    const {
        app,
        affectedGroupCount,
        affectedSubjectSessionIds,
        canSave,
        datasets,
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
    const { projectId } = useParams<{ projectId: string }>();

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
                <Typography variant="subtitle1" component="div" sx={{ pr: 1 }}>
                    Resolve {inputId} input ambiguity
                </Typography>
                <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mt: 1 }}>
                    <AvatarBrainlife
                        {...app}
                        avatarProps={{
                            sx: { width: 28, height: 28 },
                            variant: 'rounded',
                        }}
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
                <ResolveAmbiguousCasesContent
                    projectId={projectId}
                    inputId={inputId}
                    app={app}
                    affectedSubjectSessionIds={affectedSubjectSessionIds}
                    datasets={datasets}
                    onInputChange={handleInputChange}
                    isLoading={isLoading}
                    ruleInputSetting={ruleInputSetting}
                    sessionFilter={sessionFilter}
                    subjectFilter={subjectFilter}
                />
            </DialogContent>

            <DialogActions
                sx={{
                    px: 6,
                    py: 1.5,
                    gap: 1,
                    bgcolor: 'surfaceMuted',
                    justifyContent: 'space-between',
                }}
            >
                {stillAmbiguous ? (
                    <Typography variant="caption" color="error" sx={{ lineHeight: 1.4, pr: 2 }}>
                        There are still subject/session(s) with multiple candidates
                    </Typography>
                ) : (
                    <Box />
                )}
                <Box sx={{ display: 'flex', gap: 1, flexShrink: 0 }}>
                    <Button
                        size="medium"
                        onClick={handleClose}
                        disabled={isPending}
                        color="inherit"
                        sx={{ color: 'text.secondary' }}
                    >
                        Cancel
                    </Button>
                    <Button
                        size="medium"
                        variant="contained"
                        color="primary"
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
