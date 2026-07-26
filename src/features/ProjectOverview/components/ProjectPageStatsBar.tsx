import { IProject } from '@/models/Project.model';
import { Box, Chip } from '@mui/material';
import { Calendar, Folder, Hash, Server } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { ReactElement } from 'react';

function ProjectPageStatsBar({ project }: { project: IProject }) {
    const chips: {
        key: string;
        label: string;
        icon: ReactElement;
        color?: 'success' | 'warning' | 'primary' | 'default';
        onClick?: () => void;
    }[] = [];

    if (project.create_date) {
        chips.push({
            key: 'created',
            label: `Created: ${new Date(project.create_date).toLocaleDateString()}`,
            icon: <Calendar size={14} />,
        });
    }

    if (project.group_id) {
        chips.push({
            key: 'group',
            label: `Group ID: ${project.group_id}`,
            icon: <Hash size={14} />,
        });
    }

    const datasetSize = project.stats?.datasets?.size;
    if (datasetSize) {
        chips.push({
            key: 'size',
            label: `Total: ${prettyBytes(datasetSize)}`,
            icon: <Folder size={14} />,
        });
    }

    const totalWalltimeMs = (project.stats?.resources ?? []).reduce(
        (sum, resource) => sum + (resource.total_walltime || 0),
        0
    );
    chips.push({
        key: 'walltime',
        label: `CPU Hours: ${Math.round(totalWalltimeMs / (3600 * 1000)).toLocaleString()}`,
        icon: <Server size={14} />,
    });

    return (
        <>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {chips.map((chip) => (
                    <Chip
                        key={chip.key}
                        size="small"
                        icon={chip.icon}
                        label={chip.label}
                        variant={chip.onClick || chip.color === 'primary' ? 'filled' : 'outlined'}
                        color={chip.color}
                        onClick={chip.onClick}
                        sx={{
                            borderRadius: '14px',
                            py: 0.5,
                            px: 1,
                            height: 'auto',
                            ...(chip.onClick && {
                                ':hover': { bgcolor: 'primary.light' },
                            }),
                        }}
                    />
                ))}
            </Box>
        </>
    );
}

export default ProjectPageStatsBar;
