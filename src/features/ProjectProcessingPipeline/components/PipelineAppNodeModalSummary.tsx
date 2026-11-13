import ConfirmationDialog from '@/components/ConfirmationDialog';
import { getLogStatusGroupsForRuleLog } from '@/components/Flowchart/utils/utils';
import { useProjectProcessingNavigation } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext';
import type { PipelineGroupOption } from '@/features/ProjectProcessingPipeline/components/PipelineAutomationsListItem';
import { projectQueries } from '@/hooks/projectQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import useDeleteRuleById from '@/hooks/useDeleteRuleById';
import useGetRuleLogByRuleId from '@/hooks/useGetRuleLog';
import useUpdateProjectPipelines from '@/hooks/useUpdateProjectPipelines';
import { moveRuleInPipeline, type MoveRuleTarget } from '@/hooks/useUpdateProjectPipelines.helpers';
import { IApp } from '@/models/App.model';
import { IProjectPipelineGroup } from '@/models/Pipeline.model';
import { Alert, Box, Button, Menu, MenuItem, Skeleton, Tab, Tabs, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowLeftRight, Pencil, Trash } from 'lucide-react';
import ProcessesListIcon from '@/components/ProcessesListIcon';
import { useSnackbar } from 'notistack';
import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import PipelineAppNodeModalSummaryAttention from './PipelineAppNodeModalSummaryAttention';
import PipelineAppNodeModalSummaryFinished from './PipelineAppNodeModalSummaryFinished';
import PipelineAppNodeModalSummaryProcessing from './PipelineAppNodeModalSummaryProcessing';
import PipelineAppNodeModalSummaryWaiting from './PipelineAppNodeModalSummaryWaiting';

type SummaryTab = 'waiting' | 'attention' | 'processing' | 'complete';

function PipelineAppNodeModalSummary({
    ruleId,
    onBack,
    onEdit,
}: {
    ruleId: string | undefined;
    onBack: () => void;
    onEdit: () => void;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: rule, isLoading: ruleIsLoading } = useQuery(ruleQueries.detail(ruleId));
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const { data: ruleLog, isLoading, isError } = useGetRuleLogByRuleId(ruleId);
    const { mutate: deleteRule, isPending: deleteRuleIsPending } = useDeleteRuleById();
    const { mutate: updatePipelines, isPending: updatePipelinesIsPending } = useUpdateProjectPipelines();
    const { closePipelineModal, goToProcesses } = useProjectProcessingNavigation();
    const { enqueueSnackbar } = useSnackbar();
    const [activeTab, setActiveTab] = useState<SummaryTab>('waiting');
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [moveMenuAnchor, setMoveMenuAnchor] = useState<HTMLElement | null>(null);

    const { waitingGroups, completeGroups, ambiguousGroups, processingGroups, failedGroups } = useMemo(() => {
        return getLogStatusGroupsForRuleLog(ruleLog);
    }, [ruleLog]);

    const attentionGroupsCount = failedGroups.length + ambiguousGroups.length;
    const tabCounts: Record<SummaryTab, number> = {
        waiting: waitingGroups.length,
        attention: attentionGroupsCount,
        processing: processingGroups.length,
        complete: completeGroups.length,
    };

    const pipelineGroupOptions = useMemo((): PipelineGroupOption[] => {
        return (project?.pipelines?.items || []).flatMap((item, itemIndex) => {
            if (item.type !== 'group') return [];
            const group = item as IProjectPipelineGroup;
            return [
                {
                    itemIndex,
                    id: group.id,
                    name: group.name || `Group ${itemIndex + 1}`,
                },
            ];
        });
    }, [project?.pipelines?.items]);

    const currentGroupId = useMemo(() => {
        if (!ruleId || !project?.pipelines?.items) return undefined;
        for (const item of project.pipelines.items) {
            if (item.type !== 'group') continue;
            const group = item as IProjectPipelineGroup;
            if ((group.items || []).some((groupItem) => groupItem.ruleId === ruleId)) {
                return group.id;
            }
        }
        return undefined;
    }, [project?.pipelines?.items, ruleId]);

    const goToRuleProcesses = (options?: { selectedInstance?: string | null }) => {
        if (!rule) return;
        const github = (rule.app as IApp)?.github;
        goToProcesses({
            filters: { ...(github ? { app: github } : {}) },
            ...(options?.selectedInstance ? { selectedInstance: options.selectedInstance } : {}),
        });
    };

    const handleMoveToGroup = (target: MoveRuleTarget) => {
        if (!projectId || !project?.pipelines || !ruleId) return;
        updatePipelines(
            { projectId, pipeline: moveRuleInPipeline(project.pipelines, ruleId, target) },
            {
                onSuccess: () => {
                    enqueueSnackbar({ variant: 'success', message: 'Automation moved' });
                    setMoveMenuAnchor(null);
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error moving the automation' });
                },
            }
        );
    };

    const handleDeleteRule = () => {
        if (!rule?._id) return;
        deleteRule(
            {
                ruleId: rule._id,
                projectId: rule.project as string,
            },
            {
                onSuccess: () => {
                    enqueueSnackbar({ variant: 'success', message: 'Automation deleted' });
                    setDeleteDialogOpen(false);
                    closePipelineModal();
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error' });
                },
            }
        );
    };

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

    if (isLoading || ruleIsLoading) {
        return (
            <Box>
                <Button size="small" startIcon={<ArrowLeft size={16} />} onClick={onBack} sx={{ mb: 2 }}>
                    All automations
                </Button>
                <Box sx={{ p: 1 }}>
                    {[...Array(4)].map((_, index) => (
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
                        sx={{ fontSize: '10px' }}
                        color="primary"
                        onClick={() => goToRuleProcesses()}
                        startIcon={<ProcessesListIcon size={14} />}
                    >
                        Processes
                    </Button>
                    <Button
                        size="small"
                        variant="outlined"
                        sx={{ fontSize: '10px' }}
                        startIcon={<Pencil size={14} />}
                        onClick={onEdit}
                    >
                        Edit
                    </Button>
                    <Button
                        size="small"
                        variant="outlined"
                        sx={{ fontSize: '10px' }}
                        startIcon={<ArrowLeftRight size={14} />}
                        disabled={updatePipelinesIsPending}
                        onClick={(event) => setMoveMenuAnchor(event.currentTarget)}
                    >
                        Switch group
                    </Button>
                    <Button
                        size="small"
                        variant="outlined"
                        sx={{ fontSize: '10px' }}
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
                        <PipelineAppNodeModalSummaryProcessing
                            groups={processingGroups}
                            onGoToProcesses={goToRuleProcesses}
                        />
                    )}

                    {activeTab === 'complete' && (
                        <PipelineAppNodeModalSummaryFinished
                            groups={completeGroups}
                            onGoToProcesses={goToRuleProcesses}
                        />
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
                        handleDeleteRule();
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
