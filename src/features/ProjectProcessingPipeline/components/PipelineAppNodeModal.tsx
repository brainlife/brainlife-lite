import ExpandableText from '@/ui/ExpandableText';
import AvatarBrainlife from '@/ui/AvatarBrainlife';
import { useProjectProcessingNavigation, type PipelineModalView } from '@/app/ProjectProcessingNavigationContext';
import usePipelineAppNodeRules from '@/features/ProjectProcessingPipeline/Graph/usePipelineAppNodeRules';
import { Box, Chip, Dialog, DialogContent, DialogTitle, IconButton, Skeleton, Stack, Typography } from '@mui/material';
import { XIcon } from 'lucide-react';
import type { Node } from 'reactflow';
import PipelineAppNodeModalAutomation from './PipelineAppNodeModalAutomation';
import PipelineAppNodeModalSummary from './PipelineAppNodeModalSummary';
import PipelineModalRuleEdit from './PipelineModalRuleEdit';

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
                                {modalView === 'list' ? (
                                    <ExpandableText
                                        variant="body2"
                                        sx={{ margin: '0.5rem 0 0', color: 'text.secondary' }}
                                    >
                                        {app?.desc_override || app?.desc || 'No description'}
                                    </ExpandableText>
                                ) : modalView === 'summary' ? (
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                        {selectedRule?.name || 'Untitled Automation'}
                                    </Typography>
                                ) : modalView === 'edit' ? (
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                        Editing: {selectedRule?.name || 'Untitled automation'}
                                    </Typography>
                                ) : null}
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
                {isLoading ? (
                    <Skeleton width="100%" height={320} sx={{ transform: 'none' }} />
                ) : isError ? (
                    <Typography color="error">There was an error loading the automation</Typography>
                ) : modalView === 'summary' ? (
                    <PipelineAppNodeModalSummary
                        ruleId={selectedRuleId}
                        onBack={() => setPipelineModalView('list')}
                        onEdit={() => setPipelineModalView('edit')}
                    />
                ) : modalView === 'edit' && selectedRule && app ? (
                    <PipelineModalRuleEdit
                        rule={selectedRule}
                        app={app}
                        onBack={() => setPipelineModalView('summary')}
                    />
                ) : modalView === 'edit' ? (
                    <Typography color="error">Unable to load automation for editing</Typography>
                ) : (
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
                                        openPipelineModal(rule._id, 'summary');
                                    }}
                                />
                            ))}
                        </Stack>
                    </Stack>
                )}
            </DialogContent>
        </Dialog>
    );
}

export default PipelineAppNodeModal;
