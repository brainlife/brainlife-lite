import { useAuth } from '@/contexts/AuthContext';
import { projectQueries } from '@/hooks/projectQueries';
import { IProject } from '@/models/Project.model';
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

    // Only projects the user administers can enable a resource (mirrors legacy admins filter).
    const adminProjects = useMemo(() => data?.adminOf ?? [], [data?.adminOf]);

    const selectedProjects = useMemo(() => {
        const idSet = new Set(groupIds);
        return adminProjects.filter((project) => idSet.has(project.group_id));
    }, [adminProjects, groupIds]);

    return (
        <Autocomplete<IProject, true>
            multiple
            disabled={disabled}
            loading={isLoading}
            options={adminProjects}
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
