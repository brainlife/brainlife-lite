import ExpandableText from '@/components/ExpandableText';
import { IProject } from '@/models/Project.model';
import { Avatar, Box, Chip, Typography } from '@mui/material';
import { FolderKanban, Globe, Lock } from 'lucide-react';

function ProjectPageHeader({ project }: { project: IProject }) {
    const isPrivate = project.access === 'private';

    return (
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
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
            </Box>
        </Box>
    );
}

export default ProjectPageHeader;
