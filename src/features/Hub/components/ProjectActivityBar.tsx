import { getMuiPaletteColorForTaskStatus } from '@/domains/task/useTaskStatusColor';
import { ETaskStatus } from '@/domains/instance/Instance.model';
import { IProjectInstanceStat } from '@/domains/project/Project.model';
import { Box, Tooltip } from '@mui/material';

const INSTANCE_STATUS_ORDER: (keyof IProjectInstanceStat)[] = ['finished', 'running', 'requested', 'stopped', 'failed'];

/** A project's run counts by status as one segmented bar (tooltip lists the counts). */
function ProjectActivityBar({ instances }: { instances: IProjectInstanceStat | null | undefined }) {
    const segments = INSTANCE_STATUS_ORDER.map((status) => ({
        status,
        count: instances?.[status] || 0,
        color: `${getMuiPaletteColorForTaskStatus(status as ETaskStatus)}.main`,
    })).filter((segment) => segment.count > 0);

    const total = segments.reduce((sum, segment) => sum + segment.count, 0);

    const tooltip = total
        ? segments.map((segment) => `${segment.status}: ${segment.count}`).join(' · ')
        : 'No tasks yet';

    return (
        <Tooltip title={tooltip} arrow placement="top">
            <Box
                sx={{
                    display: 'flex',
                    width: '100%',
                    flexShrink: 0,
                    height: 8,
                    borderRadius: 999,
                    bgcolor: 'divider',
                    overflow: 'hidden',
                    gap: total > 0 ? '2px' : 0,
                }}
            >
                {segments.map((segment) => (
                    <Box
                        key={segment.status}
                        sx={{
                            flexGrow: segment.count,
                            flexBasis: 0,
                            minWidth: 6,
                            height: '100%',
                            bgcolor: segment.color,
                            borderRadius: 999,
                        }}
                    />
                ))}
            </Box>
        </Tooltip>
    );
}

export default ProjectActivityBar;
