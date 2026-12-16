import { projectQueries } from '@/domains/project/projectQueries';
import { IProject } from '@/domains/project/Project.model';
import { Box, Button, TextField, CircularProgress, Paper, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

function UserProjectsSelector({
    onSelectProject,
    omitProjectFromOptions,
    selectedProject,
    userId,
}: {
    onSelectProject: (project: IProject) => void;
    omitProjectFromOptions: string | undefined;
    selectedProject: IProject | undefined;
    userId: string | undefined;
}) {
    const [searchedValue, setSearchedValue] = useState('');
    const { data, isLoading } = useQuery(projectQueries.list.userProjects(userId));

    const totalProjects = [...(data?.iOwn || []), ...(data?.adminOf || []), ...(data?.memberOf || [])];
    const filteredProjects = totalProjects.filter(
        (project) =>
            project._id !== omitProjectFromOptions && project.name?.toLowerCase().includes(searchedValue.toLowerCase())
    );

    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                <CircularProgress size={24} />
            </Box>
        );
    }

    return (
        <Box>
            <TextField
                value={searchedValue}
                onChange={(e) => setSearchedValue(e.target.value)}
                size="small"
                placeholder="Search for projects"
                fullWidth
                sx={{ marginBottom: '0.5rem' }}
                slotProps={{ input: { sx: { fontSize: '12px' } } }}
            />
            <Paper
                variant="outlined"
                sx={{
                    maxHeight: '200px',
                    overflowY: 'auto',
                    borderTopLeftRadius: 0,
                    borderTopRightRadius: 0,
                }}
            >
                {filteredProjects.length === 0 && (
                    <Typography variant="body2" sx={{ padding: '0.5rem' }} color="warning">
                        No projects
                    </Typography>
                )}
                {(filteredProjects || []).map((project) => (
                    <Button
                        onClick={() => onSelectProject(project)}
                        key={project._id}
                        fullWidth
                        variant="text"
                        size="small"
                        sx={{
                            justifyContent: 'flex-start',
                            textAlign: 'left',
                            borderRadius: 0,
                            py: '4px',
                            px: '1rem',
                            textTransform: 'none',
                            backgroundColor: selectedProject?._id === project._id ? 'action.selected' : 'transparent',
                            '&:hover': {
                                backgroundColor:
                                    selectedProject?._id === project._id ? 'action.selected' : 'action.hover',
                            },
                        }}
                    >
                        {project.name}
                    </Button>
                ))}
            </Paper>
        </Box>
    );
}

export default UserProjectsSelector;
