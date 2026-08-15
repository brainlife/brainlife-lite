import ConfirmationDialog from '@/components/ConfirmationDialog';
import { getLogStatusGroupsForRuleLog } from '@/components/Flowchart/utils/utils';
import useProjectProcessingNavigation, {
    buildProcessesPath,
} from '@/features/ProjectProcessing/hooks/useProjectProcessingNavigation';
import type { PipelineGroupOption } from '@/features/ProjectProcessingPipeline/components/PipelineAutomationsListItem';
import { projectQueries } from '@/hooks/projectQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import useDeleteRuleById from '@/hooks/useDeleteRuleById';
import useGetRuleLogByRuleId from '@/hooks/useGetRuleLog';
import { getPastelColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import useUpdateProjectPipelines from '@/hooks/useUpdateProjectPipelines';
import { moveRuleInPipeline, type MoveRuleTarget } from '@/hooks/useUpdateProjectPipelines.helpers';
import { IApp } from '@/models/App.model';
import { ETaskStatus } from '@/models/Instance.model';
import { IProjectPipelineGroup } from '@/models/Pipeline.model';
import {
    Alert,
    Box,
    Button,
    Menu,
    MenuItem,
    Skeleton,
    Tab,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableRow,
    Tabs,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowLeftRight, ListIcon, Pencil } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import SidePanelContentsRuleSummaryWaitingRow from './SidePanelContentsRuleSummaryWaitingRow';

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
    const navigate = useNavigate();
    const { data: rule, isLoading: ruleIsLoading } = useQuery(ruleQueries.detail(ruleId));
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const { close } = useProjectProcessingNavigation();
    const { data: ruleLog, isLoading, isError } = useGetRuleLogByRuleId(ruleId);
    const { mutate: deleteRule, isPending: deleteRuleIsPending } = useDeleteRuleById();
    const { mutate: updatePipelines, isPending: updatePipelinesIsPending } = useUpdateProjectPipelines();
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

    const goToProcesses = (options?: { type?: string; id?: string }) => {
        if (!projectId || !rule) return;
        const appName = (rule.app as IApp)?.name;
        navigate(
            buildProcessesPath(
                projectId,
                {
                    ...(appName ? { app: appName } : {}),
                    ...(rule._id ? { ruleId: rule._id } : {}),
                },
                options?.type && options.id ? { type: options.type, id: options.id } : undefined
            )
        );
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
                    close();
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
                <Box>
                    <Button
                        size="small"
                        disableElevation
                        color="primary"
                        onClick={() => goToProcesses()}
                        startIcon={<ListIcon size={14} />}
                    >
                        Processes
                    </Button>
                    <Button size="small" startIcon={<Pencil size={14} />} onClick={onEdit}>
                        Edit
                    </Button>
                    <Button
                        size="small"
                        startIcon={<ArrowLeftRight size={14} />}
                        disabled={updatePipelinesIsPending}
                        onClick={(event) => setMoveMenuAnchor(event.currentTarget)}
                    >
                        Switch group
                    </Button>
                    <Button size="small" color="error" onClick={() => setDeleteDialogOpen(true)}>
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
                        <Box>
                            <Typography variant="body2" color="text.secondary" mb={1.5}>
                                Inputs that are required in order to process the data with this app. (Note: If the input
                                data are coming from another app that is currently processing, this app will
                                automatically run once that app has completed successfully.)
                            </Typography>
                            <TableContainer sx={{ maxHeight: 320, overflowY: 'auto' }}>
                                <Table size="small">
                                    <TableBody>
                                        {waitingGroups.map((group) => (
                                            <SidePanelContentsRuleSummaryWaitingRow
                                                key={group.subSesId}
                                                group={group}
                                                rule={rule}
                                            />
                                        ))}
                                        {waitingGroups.length === 0 && (
                                            <TableRow>
                                                <TableCell sx={{ py: 1, px: 0 }}>
                                                    <Typography variant="body2" color="text.secondary">
                                                        No subjects
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    )}

                    {activeTab === 'attention' && (
                        <Box>
                            <Typography variant="body2" color="text.secondary" mb={1.5}>
                                Apps that have failed, or issues that need to be addressed in order to continue
                                processing.
                            </Typography>
                            <TableContainer sx={{ maxHeight: 320, overflowY: 'auto' }}>
                                <Table size="small">
                                    <TableBody>
                                        {failedGroups.map((group) => (
                                            <TableRow
                                                key={group.subSesId}
                                                onClick={() => goToProcesses({ type: 'pipeline', id: group.taskId })}
                                                sx={{
                                                    backgroundColor: getPastelColorForTaskStatus(ETaskStatus.FAILED),
                                                    cursor: 'pointer',
                                                    '&:hover': { filter: 'brightness(0.8)' },
                                                }}
                                            >
                                                <TableCell>{group.subSesId}</TableCell>
                                            </TableRow>
                                        ))}
                                        {ambiguousGroups.map((group) => (
                                            <TableRow
                                                key={group.subSesId}
                                                onClick={() => goToProcesses({ type: 'ambiguous', id: group.subSesId })}
                                                sx={{
                                                    backgroundColor: getPastelColorForTaskStatus(ETaskStatus.AMBIGUOUS),
                                                    cursor: 'pointer',
                                                    '&:hover': { filter: 'brightness(0.8)' },
                                                }}
                                            >
                                                <TableCell>{group.subSesId}</TableCell>
                                            </TableRow>
                                        ))}
                                        {attentionGroupsCount === 0 && (
                                            <TableRow>
                                                <TableCell sx={{ py: 1, px: 0 }}>
                                                    <Typography variant="body2" color="text.secondary">
                                                        No subjects
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    )}

                    {activeTab === 'processing' && (
                        <Box>
                            <Typography variant="body2" color="text.secondary" mb={1.5}>
                                Data that is currently being processed or is ready to be processed. If the resource is
                                stuck, check that resources have been assigned to the app and project.
                            </Typography>
                            <TableContainer sx={{ maxHeight: 320, overflowY: 'auto' }}>
                                <Table size="small">
                                    <TableBody>
                                        {processingGroups.map((group) => (
                                            <TableRow
                                                key={group.subSesId}
                                                onClick={() => goToProcesses({ type: 'pipeline', id: group.taskId })}
                                                sx={{
                                                    backgroundColor: getPastelColorForTaskStatus(ETaskStatus.REQUESTED),
                                                    cursor: 'pointer',
                                                    '&:hover': { filter: 'brightness(0.8)' },
                                                }}
                                            >
                                                <TableCell>{group.subSesId}</TableCell>
                                            </TableRow>
                                        ))}
                                        {processingGroups.length === 0 && (
                                            <TableRow>
                                                <TableCell sx={{ py: 1, px: 0 }}>
                                                    <Typography variant="body2" color="text.secondary">
                                                        No subjects
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    )}

                    {activeTab === 'complete' && (
                        <Box>
                            <Typography variant="body2" color="text.secondary" mb={1.5}>
                                Finished processes
                            </Typography>
                            <TableContainer sx={{ maxHeight: 320, overflowY: 'auto' }}>
                                <Table size="small">
                                    <TableBody>
                                        {completeGroups.map((group) => (
                                            <TableRow
                                                key={group.subSesId}
                                                onClick={() => goToProcesses({ type: 'pipeline', id: group.taskId })}
                                                sx={{
                                                    backgroundColor: getPastelColorForTaskStatus(ETaskStatus.FINISHED),
                                                    cursor: 'pointer',
                                                    '&:hover': { filter: 'brightness(0.8)' },
                                                }}
                                            >
                                                <TableCell>{group.subSesId}</TableCell>
                                            </TableRow>
                                        ))}
                                        {completeGroups.length === 0 && (
                                            <TableRow>
                                                <TableCell sx={{ py: 1, px: 0 }}>
                                                    <Typography variant="body2" color="text.secondary">
                                                        No subjects
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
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
