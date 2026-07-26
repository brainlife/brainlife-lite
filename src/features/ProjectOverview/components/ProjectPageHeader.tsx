import ExpandableText from '@/components/ExpandableText';
import { IProject } from '@/models/Project.model';
import { Avatar, Box, Chip, Typography } from '@mui/material';
import { FolderKanban, Globe, Lock } from 'lucide-react';

function ProjectPageHeader({ project }: { project: IProject }) {
    const isPrivate = project.access === 'private';

    return (
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mr: { xs: 2, md: 3 },
                    borderRadius: 2,
                    overflow: 'hidden',
                    border: '2px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    boxShadow: 2,
                    flexShrink: 0,
                }}
            >
                {project.avatar ? (
                    <Box
                        component="img"
                        src={project.avatar}
                        alt={project.name}
                        sx={{
                            width: { xs: 96, sm: 112, md: 120 },
                            height: { xs: 96, sm: 112, md: 120 },
                            objectFit: 'cover',
                        }}
                    />
                ) : (
                    <Avatar
                        variant="square"
                        sx={{
                            width: { xs: 96, sm: 112, md: 120 },
                            height: { xs: 96, sm: 112, md: 120 },
                            bgcolor: 'secondary.light',
                            color: 'section.projects',
                            borderRadius: 0,
                        }}
                    >
                        <FolderKanban size={48} strokeWidth={1.75} />
                    </Avatar>
                )}
            </Box>

            <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography
                    variant="h5"
                    gutterBottom
                    fontWeight="bold"
                    sx={{ color: 'section.projects', display: 'block' }}
                >
                    {project.name}
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, my: 1 }}>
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
                </Box>

                <ExpandableText variant="body2" color="text.secondary">
                    {project.desc}
                </ExpandableText>
            </Box>
        </Box>
    );
}

export default ProjectPageHeader;
