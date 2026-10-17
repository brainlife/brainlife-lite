import AvatarBrainlife from '@/components/Avatar/AvatarBrainlife';
import EntityHeader from '@/components/Layout/EntityHeader';
import { IProject } from '@/models/Project.model';
import { Box, Tooltip } from '@mui/material';
import { Globe, Lock } from 'lucide-react';
import ProjectPageStatsBar from './ProjectPageStatsBar';

function ProjectPageHeader({ project }: { project: IProject }) {
    const isPrivate = project.access === 'private';
    const accessLabel = isPrivate ? (project.listed ? 'Private (listed)' : 'Private') : 'Public';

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
                <AvatarBrainlife
                    {...project}
                    avatarProps={{
                        variant: 'square',
                        sx: { width: '100%', height: '100%' },
                    }}
                />
            }
        >
            <ProjectPageStatsBar project={project} />
        </EntityHeader>
    );
}

export default ProjectPageHeader;
