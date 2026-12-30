import { useAuth } from '@/app/AuthContext';
import { projectQueries } from '@/domains/project/projectQueries';
import { IProject } from '@/domains/project/Project.model';
import { Autocomplete, TextField } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { organizationProjectOptions } from '../Organizations/ResourceOrganization.helpers';

function ResourceProjectsEditor({
    groupIds,
    onChange,
    onBlur,
    disabled = false,
    error = false,
    errorText,
    organizationId,
}: {
    groupIds: number[];
    onChange: (groupIds: number[]) => void;
    onBlur?: () => void;
    disabled?: boolean;
    error?: boolean;
    errorText?: string;
    /** an organization's resource lists only the organization's projects, as the classic organization page did */
    organizationId?: string;
}) {
    const { auth } = useAuth();
    const userSub = auth.payload.sub?.toString();
    const { data, isLoading: isLoadingUserProjects } = useQuery({
        ...projectQueries.list.userProjects(userSub),
        enabled: !!userSub && !organizationId,
    });
    const { data: organizationProjects, isLoading: isLoadingOrganizationProjects } = useQuery(
        projectQueries.byOrganization(organizationId)
    );
    const isLoading = organizationId ? isLoadingOrganizationProjects : isLoadingUserProjects;

    const canAdministerProjects = useMemo(() => {
        if (organizationId) return organizationProjectOptions(organizationProjects ?? [], groupIds, userSub);
        return [...(data?.adminOf ?? []), ...(data?.iOwn ?? [])];
    }, [data, organizationId, organizationProjects, groupIds, userSub]);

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
