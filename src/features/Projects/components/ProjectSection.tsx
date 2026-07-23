import { IProject } from '@models/Project.model';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ReactNode } from 'react';
import ProjectsPageListItem from './ProjectsPageListItem';

const stickySectionHeaderSx = {
    position: 'sticky',
    top: 0,
    zIndex: 2,
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    py: 1.5,
    mb: 2,
    width: '100%',
    maxWidth: '100%',
    minWidth: 0,
    boxSizing: 'border-box',
    bgcolor: 'background.default',
    borderBottom: 1,
    borderColor: 'divider',
} as const;

type ProjectSectionProps = {
    title?: string;
    icon?: ReactNode;
    projects: IProject[];
    filteredProjects: IProject[];
    searchTerm: string;
    emptyMessage: string;
    filtersActive?: boolean;
};

function ProjectSection({
    title,
    icon,
    projects,
    filteredProjects,
    searchTerm,
    emptyMessage,
    filtersActive = false,
}: ProjectSectionProps) {
    const isFiltering = filtersActive || searchTerm !== '';
    const visibleCount = isFiltering ? filteredProjects.length : projects.length;
    const isEmpty = visibleCount === 0;
    const hasHeader = Boolean(title);

    return (
        <Box component="section" sx={{ mb: hasHeader ? 4 : 0, width: '100%', minWidth: 0, maxWidth: '100%' }}>
            {hasHeader && (
                <Box sx={stickySectionHeaderSx}>
                    {icon && <Box sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center' }}>{icon}</Box>}
                    <Typography
                        variant="subtitle2"
                        color="text.secondary"
                        sx={{
                            flexGrow: 1,
                            minWidth: 0,
                            letterSpacing: 0.6,
                            textTransform: 'uppercase',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        {title} ({visibleCount})
                    </Typography>
                </Box>
            )}
            {isEmpty && (
                <Typography color="warning" variant="body2" sx={{ py: 1 }}>
                    {isFiltering ? 'No projects found.' : emptyMessage}
                </Typography>
            )}
            <Stack spacing={1.5} sx={{ minWidth: 0, width: '100%' }}>
                {filteredProjects.map((project) => (
                    <ProjectsPageListItem key={project._id} {...project} />
                ))}
            </Stack>
        </Box>
    );
}

export default ProjectSection;
