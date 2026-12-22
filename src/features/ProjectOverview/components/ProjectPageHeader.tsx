import EntityHeader from '@/ui/Layout/EntityHeader';
import { IProject } from '@/domains/project/Project.model';
import { Avatar, Box, Tooltip } from '@mui/material';
import { Folder, Globe, Lock } from 'lucide-react';
import ProjectPageStatsBar from './ProjectPageStatsBar';

function ProjectPageHeader({ project }: { project: IProject }) {
    const isPrivate = project.access === 'private';
    let accessLabel = 'Public';
    if (isPrivate) accessLabel = project.listed ? 'Private (listed)' : 'Private';

    return (
        <EntityHeader
            title={project.name || 'Untitled project'}
            description={project.desc}
            titlePrefix={
                <Tooltip title={accessLabel} arrow placement="top">
                    <Box
                        component="span"
                        aria-label={accessLabel}
                        sx={{
                            display: 'inline-flex',
                            flexShrink: 0,
                            color: isPrivate ? 'text.secondary' : 'info.main',
                        }}
                    >
                        {isPrivate ? <Lock size={20} /> : <Globe size={20} />}
                    </Box>
                </Tooltip>
            }
            avatar={
                <Avatar
                    src={project.avatar || undefined}
                    alt={project.name}
                    variant="square"
                    sx={{ width: '100%', height: '100%' }}
                >
                    <Folder size="50%" />
                </Avatar>
            }
        >
            <ProjectPageStatsBar project={project} />
        </EntityHeader>
    );
}

export default ProjectPageHeader;
