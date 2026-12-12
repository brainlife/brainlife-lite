import { useProjectProcessingNavigation } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext';
import type { PipelineGroupOption } from '@/features/ProjectProcessingPipeline/components/PipelineAutomationsListItem';
import { projectQueries } from '@/domains/project/projectQueries';
import useUpdateProjectPipelines from '@/domains/rule/useUpdateProjectPipelines';
import { moveRuleInPipeline, type MoveRuleTarget } from '@/domains/rule/useUpdateProjectPipelines.helpers';
import { IProjectPipelineGroup } from '@/domains/rule/Pipeline.model';
import { IconButton, Menu, MenuItem, Stack, Tooltip } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeftRight, Info, Pencil } from 'lucide-react';
import ProcessesListIcon from '@/components/ProcessesListIcon';
import { useSnackbar } from 'notistack';
import { ReactNode, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';

type FlowchartPipelineAppNodeAction = {
    label: string;
    icon: ReactNode;
    onClick: (event: React.MouseEvent<HTMLElement>) => void;
};

export default function PipelineAppNodeActions({
    ruleIds,
    groupId,
    appGithub,
}: {
    ruleIds: string[];
    groupId?: string;
    appGithub?: string;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { enqueueSnackbar } = useSnackbar();
    const { openPipelineModal, goToProcesses } = useProjectProcessingNavigation();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const { mutate: updatePipelines, isPending: updatePipelinesIsPending } = useUpdateProjectPipelines();
    const [moveMenuAnchor, setMoveMenuAnchor] = useState<HTMLElement | null>(null);

    const anchorRuleId = ruleIds[0];
    const isSingleAutomation = ruleIds.length === 1 && !!anchorRuleId;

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

    const handleMoveToGroup = (target: MoveRuleTarget) => {
        if (!projectId || !project?.pipelines || !anchorRuleId) return;
        updatePipelines(
            { projectId, pipeline: moveRuleInPipeline(project.pipelines, anchorRuleId, target) },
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

    const actions: FlowchartPipelineAppNodeAction[] = [
        {
            label: 'View details',
            icon: <Info size={18} />,
            onClick: () => {
                if (!anchorRuleId) return;
                openPipelineModal(anchorRuleId, isSingleAutomation ? 'summary' : 'list');
            },
        },
        {
            label: 'View processes',
            icon: <ProcessesListIcon size={18} />,
            onClick: () => {
                if (!appGithub) return;
                goToProcesses({ filters: { app: appGithub } });
            },
        },
        ...(isSingleAutomation
            ? [
                  {
                      label: 'Edit',
                      icon: <Pencil size={18} />,
                      onClick: () => openPipelineModal(anchorRuleId, 'edit'),
                  },
                  {
                      label: 'Switch group',
                      icon: <ArrowLeftRight size={18} />,
                      onClick: (event: React.MouseEvent<HTMLElement>) => setMoveMenuAnchor(event.currentTarget),
                  },
              ]
            : []),
    ];

    return (
        <Stack
            className="nodrag nopan"
            direction="row"
            alignItems="center"
            onClick={(event) => event.stopPropagation()}
            onMouseDown={(event) => event.stopPropagation()}
            sx={{
                position: 'absolute',
                // Sit just under the card; padding-top bridges the gap so hover doesn't drop
                top: '100%',
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 20,
                pt: 1,
                transition: 'opacity 140ms ease',
                '.pipeline-app-node-root:hover &': {
                    opacity: 1,
                    pointerEvents: 'auto',
                },
            }}
        >
            <Stack
                direction="row"
                alignItems="center"
                spacing={0.25}
                sx={{
                    bgcolor: 'background.paper',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 999,
                    px: 0.5,
                    py: 0.25,
                    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.12)',
                }}
            >
                {actions.map((action) => (
                    <Tooltip key={action.label} title={action.label} placement="bottom" arrow>
                        <IconButton
                            size="small"
                            aria-label={action.label}
                            disabled={action.label === 'Switch group' && updatePipelinesIsPending}
                            onClick={(event) => {
                                event.stopPropagation();
                                action.onClick(event);
                            }}
                            sx={{
                                color: 'text.secondary',
                                '&:hover': { color: 'primary.main', bgcolor: 'action.hover' },
                            }}
                        >
                            {action.icon}
                        </IconButton>
                    </Tooltip>
                ))}
            </Stack>

            {moveMenuAnchor && (
                <Menu
                    anchorEl={moveMenuAnchor}
                    open
                    onClose={() => setMoveMenuAnchor(null)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'center' }}
                >
                    {pipelineGroupOptions.map((group) => (
                        <MenuItem
                            key={`${group.itemIndex}:${group.id || group.name}`}
                            disabled={updatePipelinesIsPending || group.id === groupId}
                            onClick={() => handleMoveToGroup({ type: 'group', itemIndex: group.itemIndex })}
                        >
                            {group.name}
                        </MenuItem>
                    ))}
                    <MenuItem
                        disabled={updatePipelinesIsPending || !groupId}
                        onClick={() => handleMoveToGroup({ type: 'ungrouped' })}
                    >
                        Not grouped
                    </MenuItem>
                </Menu>
            )}
        </Stack>
    );
}
