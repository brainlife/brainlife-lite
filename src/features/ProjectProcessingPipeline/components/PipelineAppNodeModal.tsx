import ExpandableText from '@/ui/ExpandableText';
import AvatarBrainlife from '@/ui/AvatarBrainlife';
import { useProjectProcessingNavigation, type PipelineModalView } from '@/app/ProjectProcessingNavigationContext';
import usePipelineAppNodeRules from '@/features/ProjectProcessingPipeline/Graph/usePipelineAppNodeRules';
import type { IApp } from '@/domains/app/App.model';
import type { IRuleWithPopulatedAppAndInputOutputDatatypes } from '@/domains/rule/Rule.model';
import { Box, Chip, Dialog, DialogContent, DialogTitle, IconButton, Skeleton, Stack, Typography } from '@mui/material';
import { XIcon } from 'lucide-react';
import type { Node } from 'reactflow';
import PipelineAppNodeModalAutomation from './PipelineAppNodeModalAutomation';
import PipelineAppNodeModalSummary from './PipelineAppNodeModalSummary';
import PipelineModalRuleEdit from './PipelineModalRuleEdit';

function PipelineAppNodeModalSubtitle({
    modalView,
    app,
    ruleName,
}: {
    modalView: PipelineModalView;
    app: IApp | null | undefined;
    ruleName: string | undefined;
}) {
    if (modalView === 'list') {
        return (
            <ExpandableText variant="body2" sx={{ margin: '0.5rem 0 0', color: 'text.secondary' }}>
                {app?.desc_override || app?.desc || 'No description'}
            </ExpandableText>
        );
    }

    if (modalView === 'summary') {
        return (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {ruleName || 'Untitled Automation'}
            </Typography>
        );
    }

    if (modalView === 'edit') {
        return (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Editing: {ruleName || 'Untitled automation'}
            </Typography>
        );
    }

    return null;
}

function PipelineAppNodeModalContent({
    modalView,
    ruleId,
    selectedRule,
    rules,
    app,
    isLoading,
    isError,
    onViewChange,
    onRuleOpen,
}: {
    modalView: PipelineModalView;
    ruleId: string | undefined;
    selectedRule: IRuleWithPopulatedAppAndInputOutputDatatypes | undefined;
    onViewChange: (view: PipelineModalView) => void;
    onRuleOpen: (ruleId: string) => void;
} & Pick<ReturnType<typeof usePipelineAppNodeRules>, 'rules' | 'app' | 'isLoading' | 'isError'>) {
    if (isLoading) {
        return <Skeleton width="100%" height={320} sx={{ transform: 'none' }} />;
    }

    if (isError) {
        return <Typography color="error">There was an error loading the automation</Typography>;
    }

    if (modalView === 'summary') {
        return (
            <PipelineAppNodeModalSummary
                ruleId={ruleId}
                onBack={() => onViewChange('list')}
                onEdit={() => onViewChange('edit')}
            />
        );
    }

    if (modalView === 'edit' && selectedRule && app) {
        return <PipelineModalRuleEdit rule={selectedRule} app={app} onBack={() => onViewChange('summary')} />;
    }

    if (modalView === 'edit') {
        return <Typography color="error">Unable to load automation for editing</Typography>;
    }

    return (
        <Stack spacing={2}>
            <Typography variant="subtitle2">Automations ({rules.length})</Typography>
            <Stack spacing={1.5}>
                {rules.map((rule) => (
                    <PipelineAppNodeModalAutomation
                        key={rule._id}
                        rule={rule}
                        app={app}
                        onSelect={() => {
                            if (!rule._id) return;
                            onRuleOpen(rule._id);
                        }}
                    />
                ))}
            </Stack>
        </Stack>
    );
}

function PipelineAppNodeModal({ isOpen, onClose, nodes }: { isOpen: boolean; onClose: () => void; nodes: Node[] }) {
    const { openPipelineModal, setPipelineModalView, pipelineModal } = useProjectProcessingNavigation();
    const modalView: PipelineModalView = pipelineModal?.view ?? 'list';
    const selectedRuleId = pipelineModal?.ruleId;

    const { rules, app, isLoading, isError } = usePipelineAppNodeRules({ nodes, ruleId: selectedRuleId, isOpen });
    const selectedRule = rules.find((rule) => rule?._id === selectedRuleId);

    return (
        <Dialog open={isOpen} onClose={onClose} fullWidth maxWidth="md" scroll="paper">
            <DialogTitle sx={{ pr: 6 }}>
                {isLoading ? (
                    <Skeleton width="60%" />
                ) : (
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <AvatarBrainlife {...app} avatarProps={{ sx: { width: 64, height: 64 } }} />
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                            <Typography variant="h6" sx={{ whiteSpace: 'break-spaces' }}>
                                <span style={{ marginRight: '0.5rem' }}>{app?.name || 'App'}</span>
                                {app?.github && (
                                    <Chip
                                        size="small"
                                        sx={{ margin: '0 4px', borderRadius: '4px' }}
                                        label={app.github}
                                    />
                                )}
                                {app?.github_branch && (
                                    <Chip
                                        size="small"
                                        sx={{ margin: '0 4px', borderRadius: '4px' }}
                                        label={app.github_branch}
                                    />
                                )}
                            </Typography>
                            <Box>
                                <PipelineAppNodeModalSubtitle
                                    modalView={modalView}
                                    app={app}
                                    ruleName={selectedRule?.name}
                                />
                            </Box>
                        </Box>
                    </Box>
                )}
                <IconButton
                    // mouseDown so the dialog unmounts before click can land on a
                    // flowchart node underneath and re-select via onNodeClick
                    onMouseDown={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        onClose();
                    }}
                    size="small"
                    color="error"
                    sx={{ position: 'absolute', right: 12, top: 12 }}
                >
                    <XIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent dividers>
                <PipelineAppNodeModalContent
                    modalView={modalView}
                    ruleId={selectedRuleId}
                    selectedRule={selectedRule}
                    rules={rules}
                    app={app}
                    isLoading={isLoading}
                    isError={isError}
                    onViewChange={setPipelineModalView}
                    onRuleOpen={(ruleId) => openPipelineModal(ruleId, 'summary')}
                />
            </DialogContent>
        </Dialog>
    );
}

export default PipelineAppNodeModal;
