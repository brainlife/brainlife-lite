import { useNodeSelection } from '@/features/ProjectProcessingPipeline/contexts/NodeSelectionContext';
import { ProcessesTableLocalStorage } from '@/features/ProjectProcessingProcesses/hooks/useProcessesTableStateLocalStorage.utils';
import { IconButton, Stack, Tooltip } from '@mui/material';
import { Cog, Info, Pencil } from 'lucide-react';
import { ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

type FlowchartPipelineAppNodeAction = {
    label: string;
    icon: ReactNode;
    onClick: () => void;
};

export default function FlowchartPipelineAppNodeActions({
    selected,
    nodeId,
    ruleId,
    appName,
    onEdit,
}: {
    selected: boolean;
    nodeId: string;
    ruleId: string;
    appName?: string;
    onEdit: () => void;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const { selectRule } = useNodeSelection();

    const actions: FlowchartPipelineAppNodeAction[] = [
        {
            label: 'View details',
            icon: <Info size={18} />,
            onClick: () => {
                selectRule({
                    nodeId,
                    ruleId,
                });
            },
        },
        {
            label: 'View processes',
            icon: <Cog size={18} />,
            onClick: () => {
                if (!projectId) return;
                ProcessesTableLocalStorage.updateColumnFilters(projectId, [{ id: 'App', value: appName }]);
                navigate(`/projects/${projectId}/processing/processes`);
            },
        },
        {
            label: 'Edit',
            icon: <Pencil size={18} />,
            onClick: onEdit,
        },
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
                opacity: selected ? 1 : 0,
                pointerEvents: selected ? 'auto' : 'none',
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
                            onClick={(event) => {
                                event.stopPropagation();
                                action.onClick();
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
        </Stack>
    );
}
