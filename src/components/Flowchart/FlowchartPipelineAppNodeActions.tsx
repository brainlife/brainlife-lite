import useProcessingScope from '@/features/ProjectProcessing/hooks/useProcessingScope';
import usePipelineModalNavigation from '@/features/ProjectProcessingPipeline/hooks/usePipelineModalNavigation';
import { IconButton, Stack, Tooltip } from '@mui/material';
import { Info, List, Pencil } from 'lucide-react';
import { ReactNode } from 'react';

type FlowchartPipelineAppNodeAction = {
    label: string;
    icon: ReactNode;
    onClick: () => void;
};

export default function FlowchartPipelineAppNodeActions({ ruleIds, appName }: { ruleIds: string[]; appName?: string }) {
    const { open } = usePipelineModalNavigation();
    const { navigateWithScope } = useProcessingScope();
    const anchorRuleId = ruleIds[0];

    const actions: FlowchartPipelineAppNodeAction[] = [
        {
            label: 'View details',
            icon: <Info size={18} />,
            onClick: () => {
                if (!anchorRuleId) return;
                open(anchorRuleId, 'list');
            },
        },
        {
            label: 'View processes',
            icon: <List size={18} />,
            onClick: () => {
                if (!appName) return;
                navigateWithScope('processes', { app: appName });
            },
        },
        ...(ruleIds.length === 1 && anchorRuleId
            ? [
                  {
                      label: 'Edit',
                      icon: <Pencil size={18} />,
                      onClick: () => open(anchorRuleId, 'edit'),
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
