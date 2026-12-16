import { useProjectProcessingNavigation } from '@/app/ProjectProcessingNavigationContext';
import { IProjectPipeline } from '@/domains/rule/Pipeline.model';
import useDeleteRuleById from '@/domains/rule/useDeleteRuleById';
import useUpdateProjectPipelines from '@/domains/rule/useUpdateProjectPipelines';
import {
    canReorderPipelineItem,
    moveRuleInPipeline,
    reorderPipelineItem,
    type MoveRuleTarget,
    type PipelineReorderTarget,
} from '@/domains/rule/useUpdateProjectPipelines.helpers';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

function usePipelineAutomationActions({
    ruleId,
    pipeline,
    groupPipelineItemIndex,
    onOpen,
}: {
    ruleId: string;
    pipeline: IProjectPipeline | undefined;
    groupPipelineItemIndex: number | undefined;
    onOpen: () => void;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { enqueueSnackbar } = useSnackbar();
    const { pipelineModal, closePipelineModal, openPipelineModal } = useProjectProcessingNavigation();
    const { mutate: deleteRule, isPending: deleteRuleIsPending } = useDeleteRuleById();
    const { mutate: updatePipelines, isPending: updatePipelinesIsPending } = useUpdateProjectPipelines();

    const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
    const [moveMenuAnchor, setMoveMenuAnchor] = useState<HTMLElement | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

    const reorderTarget: PipelineReorderTarget =
        groupPipelineItemIndex != null
            ? { type: 'ruleInGroup', groupItemIndex: groupPipelineItemIndex, ruleId }
            : { type: 'ungroupedRule', ruleId };
    const canMoveUp = canReorderPipelineItem(pipeline, reorderTarget, 'up');
    const canMoveDown = canReorderPipelineItem(pipeline, reorderTarget, 'down');

    const handleMenusClose = () => {
        setMenuAnchor(null);
        setMoveMenuAnchor(null);
    };

    const handleReorder = (direction: 'up' | 'down') => {
        if (!projectId || !pipeline) return;
        const nextPipeline = reorderPipelineItem(pipeline, reorderTarget, direction);
        if (!nextPipeline) return;
        updatePipelines(
            { projectId, pipeline: nextPipeline },
            {
                onSuccess: () => {
                    handleMenusClose();
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error reordering the automation' });
                },
            }
        );
    };

    const handleViewRule = () => {
        onOpen();
        handleMenusClose();
    };

    const handleEditRule = () => {
        openPipelineModal(ruleId, 'edit');
        handleMenusClose();
    };

    const handleMoveToGroup = (target: MoveRuleTarget) => {
        if (!projectId || !pipeline) return;
        updatePipelines(
            { projectId, pipeline: moveRuleInPipeline(pipeline, ruleId, target) },
            {
                onSuccess: () => {
                    enqueueSnackbar({ variant: 'success', message: 'Automation moved' });
                    handleMenusClose();
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error moving the automation' });
                },
            }
        );
    };

    const handleDeleteRule = () => {
        if (!projectId) return;
        deleteRule(
            { ruleId, projectId },
            {
                onSuccess: () => {
                    enqueueSnackbar({ variant: 'success', message: 'Automation deleted' });
                    setDeleteDialogOpen(false);
                    if (pipelineModal?.ruleId === ruleId) closePipelineModal();
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error' });
                },
            }
        );
    };

    return {
        menuAnchor,
        moveMenuAnchor,
        deleteDialogOpen,
        canMoveUp,
        canMoveDown,
        updatePipelinesIsPending,
        deleteRuleIsPending,
        handleMenuOpen: setMenuAnchor,
        handleMenusClose,
        handleMoveMenuClose: () => setMoveMenuAnchor(null),
        handleMoveMenuOpen: setMoveMenuAnchor,
        handleDeleteDialogOpen: () => {
            setDeleteDialogOpen(true);
            handleMenusClose();
        },
        handleDeleteDialogClose: () => setDeleteDialogOpen(false),
        handleReorder,
        handleViewRule,
        handleEditRule,
        handleMoveToGroup,
        handleDeleteRule,
    };
}

export type PipelineAutomationActions = ReturnType<typeof usePipelineAutomationActions>;

export default usePipelineAutomationActions;
