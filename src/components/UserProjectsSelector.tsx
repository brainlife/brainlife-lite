import { useAuth } from '@/contexts/AuthContext';
import { projectQueries } from '@/domains/project/projectQueries';
import { IProject } from '@/domains/project/Project.model';
import { Box, Button, TextField, CircularProgress, Paper, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

function UserProjectsSelector({
    onSelectProject,
    omitProjectFromOptions,
    selectedProject,
}: {
    onSelectProject: (project: IProject) => void;
    omitProjectFromOptions: string | undefined;
    selectedProject: IProject | undefined;
}) {
    const [searchedValue, setSearchedValue] = useState('');
    const { auth } = useAuth();
    const { data, isLoading } = useQuery(projectQueries.list.userProjects(auth.payload.sub?.toString()));

    const totalProjects = [...(data?.iOwn || []), ...(data?.adminOf || []), ...(data?.memberOf || [])];
    const filteredProjects = totalProjects.filter(
        (project) =>
            project._id !== omitProjectFromOptions && project.name.toLowerCase().includes(searchedValue.toLowerCase())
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
