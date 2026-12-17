import { useProjectProcessingNavigation } from '@/app/ProjectProcessingNavigationContext';
import { IApp } from '@/domains/app/App.model';
import { projectQueries } from '@/domains/project/projectQueries';
import { getLogStatusGroupsForRuleLog } from '@/domains/rule/Flowchart.helpers';
import { ruleQueries } from '@/domains/rule/ruleQueries';
import useDeleteRuleById from '@/domains/rule/useDeleteRuleById';
import useGetRuleLogByRuleId from '@/domains/rule/useGetRuleLog';
import useUpdateProjectPipelines from '@/domains/rule/useUpdateProjectPipelines';
import {
    findRuleGroupId,
    getPipelineGroupOptions,
    moveRuleInPipeline,
    type MoveRuleTarget,
} from '@/domains/rule/useUpdateProjectPipelines.helpers';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';

export type SummaryTab = 'waiting' | 'attention' | 'processing' | 'complete';

function usePipelineAppNodeModalSummary(ruleId: string | undefined) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: rule, isLoading: ruleIsLoading } = useQuery(ruleQueries.detail(ruleId));
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const { data: ruleLog, isLoading: ruleLogIsLoading, isError } = useGetRuleLogByRuleId(ruleId);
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

    const tabCounts: Record<SummaryTab, number> = {
        waiting: waitingGroups.length,
        attention: failedGroups.length + ambiguousGroups.length,
        processing: processingGroups.length,
        complete: completeGroups.length,
    };

    const pipelineGroupOptions = useMemo(() => getPipelineGroupOptions(project?.pipelines), [project?.pipelines]);
    const currentGroupId = useMemo(() => findRuleGroupId(project?.pipelines, ruleId), [project?.pipelines, ruleId]);

    const handleProcessesOpen = (options?: { selectedInstance?: string | null }) => {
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

    const handleDeleteConfirm = () => {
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

    return {
        rule,
        isLoading: ruleLogIsLoading || ruleIsLoading,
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
    };
}

export default usePipelineAppNodeModalSummary;
