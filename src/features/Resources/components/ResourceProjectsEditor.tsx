import { useAuth } from '@/contexts/AuthContext';
import { projectQueries } from '@/domains/project/projectQueries';
import { IProject } from '@/domains/project/Project.model';
import { Autocomplete, TextField } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

function ResourceProjectsEditor({
    groupIds,
    onChange,
    onBlur,
    disabled = false,
    error = false,
    errorText,
}: {
    groupIds: number[];
    onChange: (groupIds: number[]) => void;
    onBlur?: () => void;
    disabled?: boolean;
    error?: boolean;
    errorText?: string;
}) {
    const { auth } = useAuth();
    const { data, isLoading } = useQuery(projectQueries.list.userProjects(auth.payload.sub?.toString()));

    const canAdministerProjects = useMemo(() => {
        return [...(data?.adminOf ?? []), ...(data?.iOwn ?? [])];
    }, [data]);

    const selectedProjects = useMemo(() => {
        const idSet = new Set(groupIds);
        return canAdministerProjects.filter((project) => idSet.has(project.group_id));
    }, [canAdministerProjects, groupIds]);

    return (
        <Autocomplete<IProject, true>
            multiple
            disabled={disabled}
            loading={isLoading}
            options={canAdministerProjects}
            value={selectedProjects}
            isOptionEqualToValue={(option, value) => option.group_id === value.group_id}
            getOptionKey={(option) => option._id}
            getOptionLabel={(option) => option.name}
            onChange={(_, newValue) => onChange(newValue.map((project) => project.group_id))}
            onBlur={onBlur}
            renderInput={(params) => (
                <TextField
                    {...params}
                    error={error}
                    helperText={error ? errorText : undefined}
                    placeholder="Select projects that can use this resource"
                />
            )}
        />
    );
}

export default ResourceProjectsEditor;
