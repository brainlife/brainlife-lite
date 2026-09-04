import AvatarBrainlife from '@/components/AvatarBrainlife';
import ExpandableText from '@/components/ExpandableText';
import { IProject } from '@/models/Project.model';
import { Box, Chip, Typography } from '@mui/material';
import { Globe, Lock } from 'lucide-react';
import ProjectPageStatsBar from './ProjectPageStatsBar';

function ProjectPageHeader({ project }: { project: IProject }) {
    const isPrivate = project.access === 'private';

    return (
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
            <AvatarBrainlife
                {...project}
                avatarProps={{
                    sx: {
                        width: { xs: 70, md: 90 },
                        height: { xs: 70, md: 90 },
                        mr: 1,
                        backgroundColor: 'background.paper',
                        p: 1,
                        borderRadius: 2,
                        boxShadow: 1,
                    },
                    variant: 'rounded',
                }}
            />
            <Box sx={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {isPrivate ? (
                        <Chip
                            size="small"
                            label={project.listed ? 'Private (listed)' : 'Private'}
                            icon={<Lock size={14} />}
                            variant="filled"
                            sx={{ borderRadius: '4px' }}
                        />
                    ) : (
                        <Chip
                            size="small"
                            label="Public"
                            icon={<Globe size={14} />}
                            color="success"
                            variant="outlined"
                            sx={{ borderRadius: '4px' }}
                        />
                    )}
                    <Typography variant="h6" fontWeight="bold" sx={{ color: 'section.projects', display: 'block' }}>
                        {project.name}
                    </Typography>
                </Box>
                <ExpandableText variant="body2" sx={{ color: 'text.secondary', display: 'block' }}>
                    {project.desc}
                </ExpandableText>
                <Box sx={{ mt: 2 }}>
                    <ProjectPageStatsBar project={project} />
                </Box>
            </Box>
        </Box>
    );
}

export default ProjectPageHeader;
