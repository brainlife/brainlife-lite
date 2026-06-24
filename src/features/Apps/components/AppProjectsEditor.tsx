import { useAuth } from '@/contexts/AuthContext';
import { projectQueries } from '@/hooks/projectQueries';
import { IProject } from '@/models/Project.model';
import { Autocomplete, TextField } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

function AppProjectsEditor({
    projectIds,
    onChange,
}: {
    projectIds: string[];
    onChange: (projectIds: string[]) => void;
}) {
    const { auth } = useAuth();
    const { data, isLoading } = useQuery(projectQueries.list.userProjects(auth.payload.sub?.toString()));

    const allProjects = useMemo(() => {
        if (!data) return [];
        return [...(data.owns || []), ...(data.memberOf || []), ...(data.guestOf || [])];
    }, [data]);

    const selectedProjects = useMemo(() => {
        const idSet = new Set(projectIds);
        return allProjects.filter((project) => idSet.has(project._id));
    }, [allProjects, projectIds]);

    return (
        <Autocomplete<IProject, true>
            multiple
            loading={isLoading}
            options={allProjects}
            value={selectedProjects}
            isOptionEqualToValue={(option, value) => option._id === value._id}
            getOptionLabel={(option) => option.name}
            onChange={(_, newValue) => onChange(newValue.map((project) => project._id))}
            renderInput={(params) => (
                <TextField
                    {...params}
                    placeholder="Leave empty to make available for all users"
                    helperText="If a private project is selected, only members of the project can access this app."
                />
            )}
        />
    );
}

export default AppProjectsEditor;
