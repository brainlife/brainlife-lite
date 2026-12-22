import ConfirmationDialog from '@/ui/ConfirmationDialog';
import RuleLogFinishedGroups from '@/features/ProjectProcessingPipeline/RuleDetails/RuleLogFinishedGroups';
import RuleLogProcessingGroups from '@/features/ProjectProcessingPipeline/RuleDetails/RuleLogProcessingGroups';
import { Alert, Box, Button, Menu, MenuItem, Skeleton, Tab, Tabs, Typography } from '@mui/material';
import { ArrowLeft, ArrowLeftRight, Pencil, Trash } from 'lucide-react';
import ProcessesListIcon from '@/ui/ProcessesListIcon';
import usePipelineAppNodeModalSummary, { type SummaryTab } from '../hooks/usePipelineAppNodeModalSummary';
import PipelineAppNodeModalSummaryAttention from './PipelineAppNodeModalSummaryAttention';
import PipelineAppNodeModalSummaryWaiting from './PipelineAppNodeModalSummaryWaiting';

function PipelineAppNodeModalSummary({
    ruleId,
    onBack,
    onEdit,
}: {
    ruleId: string | undefined;
    onBack: () => void;
    onEdit: () => void;
}) {
    const {
        rule,
        isLoading,
        isError,
        activeTab,
        setActiveTab,
        tabCounts,
        waitingGroups,
        completeGroups,
        ambiguousGroups,
        processingGroups,
        failedGroups,
        pipelineGroupOptions,
        currentGroupId,
        updatePipelinesIsPending,
        deleteRuleIsPending,
        deleteDialogOpen,
        setDeleteDialogOpen,
        moveMenuAnchor,
        setMoveMenuAnchor,
        handleProcessesOpen,
        handleMoveToGroup,
        handleDeleteConfirm,
    } = usePipelineAppNodeModalSummary(ruleId);

    if (isError) {
        return (
            <Box>
                <Button size="small" startIcon={<ArrowLeft size={16} />} onClick={onBack} sx={{ mb: 2 }}>
                    All automations
                </Button>
                <Typography sx={{ margin: '1rem 0' }} color="error">
                    Could not get automation info.
                </Typography>
            </Box>
        );
    }

    if (isLoading) {
        return (
            <Box>
                <Button size="small" startIcon={<ArrowLeft size={16} />} onClick={onBack} sx={{ mb: 2 }}>
                    All automations
                </Button>
                <Box sx={{ p: 1 }}>
                    {Array.from({ length: 4 }, (_, index) => (
                        <Box key={index} display="flex" mb={2}>
                            <Skeleton variant="circular" width={40} height={40} sx={{ mr: 2 }} />
                            <Box display="flex" flexDirection="column" width="100%">
                                <Skeleton height={28} sx={{ mb: 1, width: '100%' }} />
                                <Skeleton height={18} sx={{ width: '80%' }} />
                            </Box>
                        </Box>
                    ))}
                </Box>
            </Box>
        );
    }

    if (!rule) {
        return (
            <Box>
                <Button size="small" startIcon={<ArrowLeft size={16} />} onClick={onBack} sx={{ mb: 2 }}>
                    All automations
                </Button>
                <Typography color="error">There was an error</Typography>
            </Box>
        );
    }

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" gap={1} mb={1}>
                <Button size="small" startIcon={<ArrowLeft size={16} />} onClick={onBack}>
                    All automations
                </Button>
                <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                        size="small"
                        variant="outlined"
                        color="primary"
                        onClick={() => handleProcessesOpen()}
                        startIcon={<ProcessesListIcon size={14} />}
                    >
                        Processes
                    </Button>
                    <Button size="small" variant="outlined" startIcon={<Pencil size={14} />} onClick={onEdit}>
                        Edit
                    </Button>
                    <Button
                        size="small"
                        variant="outlined"
                        startIcon={<ArrowLeftRight size={14} />}
                        disabled={updatePipelinesIsPending}
                        onClick={(event) => setMoveMenuAnchor(event.currentTarget)}
                    >
                        Switch group
                    </Button>
                    <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        onClick={() => setDeleteDialogOpen(true)}
                        startIcon={<Trash size={14} />}
                    >
                        Delete
                    </Button>
                </Box>
            </Box>

            {moveMenuAnchor && (
                <Menu
                    anchorEl={moveMenuAnchor}
                    open
                    onClose={() => setMoveMenuAnchor(null)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                    {pipelineGroupOptions.map((group) => (
                        <MenuItem
                            key={`${group.itemIndex}:${group.id || group.name}`}
                            disabled={updatePipelinesIsPending || group.id === currentGroupId}
                            onClick={() => handleMoveToGroup({ type: 'group', itemIndex: group.itemIndex })}
                        >
                            {group.name}
                        </MenuItem>
                    ))}
                    <MenuItem
                        disabled={updatePipelinesIsPending || !currentGroupId}
                        onClick={() => handleMoveToGroup({ type: 'ungrouped' })}
                    >
                        Not grouped
                    </MenuItem>
                </Menu>
            )}

            {!rule.active && (
                <Alert severity="warning" sx={{ mb: 1.5 }}>
                    This automation is inactive.
                </Alert>
            )}

            {rule.active && (
                <>
                    <Tabs
                        value={activeTab}
                        onChange={(_event, value: SummaryTab) => setActiveTab(value)}
                        variant="scrollable"
                        scrollButtons="auto"
                        sx={{ borderBottom: 1, borderColor: 'divider', mb: 1.5 }}
                    >
                        <Tab
                            value="waiting"
                            label={`Waiting for data (${tabCounts.waiting})`}
                            sx={{ textTransform: 'none', fontSize: '0.8rem', minHeight: 44 }}
                        />
                        <Tab
                            value="attention"
                            label={`Requires attention (${tabCounts.attention})`}
                            sx={{ textTransform: 'none', fontSize: '0.8rem', minHeight: 44 }}
                        />
                        <Tab
                            value="processing"
                            label={`Processing in progress (${tabCounts.processing})`}
                            sx={{ textTransform: 'none', fontSize: '0.8rem', minHeight: 44 }}
                        />
                        <Tab
                            value="complete"
                            label={`Complete (${tabCounts.complete})`}
                            sx={{ textTransform: 'none', fontSize: '0.8rem', minHeight: 44 }}
                        />
                    </Tabs>

                    {activeTab === 'waiting' && (
                        <PipelineAppNodeModalSummaryWaiting groups={waitingGroups} rule={rule} />
                    )}

                    {activeTab === 'attention' && (
                        <PipelineAppNodeModalSummaryAttention
                            failedGroups={failedGroups}
                            ambiguousGroups={ambiguousGroups}
                            appService={rule?.app?.github}
                        />
                    )}

                    {activeTab === 'processing' && (
                        <RuleLogProcessingGroups groups={processingGroups} onGoToProcesses={handleProcessesOpen} />
                    )}

                    {activeTab === 'complete' && (
                        <RuleLogFinishedGroups groups={completeGroups} onGoToProcesses={handleProcessesOpen} />
                    )}
                </>
            )}

            {deleteDialogOpen && (
                <ConfirmationDialog
                    isOpen
                    onClose={(confirmed) => {
                        if (!confirmed) {
                            setDeleteDialogOpen(false);
                            return;
                        }
                        handleDeleteConfirm();
                    }}
                    isLoading={deleteRuleIsPending}
                    title="Delete Automation"
                    modalContent={
                        <Box>
                            <Typography>Are you sure you want to delete this automation?</Typography>
                            <Typography>
                                Deleting this automation will also remove all jobs being processed by this automation.
                            </Typography>
                            <Typography fontWeight="bold">This action cannot be reversed.</Typography>
                        </Box>
                    }
                />
            )}
        </Box>
    );
}

export default PipelineAppNodeModalSummary;
