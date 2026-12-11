import { useAuth } from '@/contexts/AuthContext';
import { projectQueries } from '@/domains/project/projectQueries';
import { IProject } from '@/domains/project/Project.model';
import { Autocomplete, TextField, TextFieldProps } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

export type UserProjectMembership = 'owner' | 'admin' | 'member' | 'guest';

const DEFAULT_MEMBERSHIPS: UserProjectMembership[] = ['owner', 'admin', 'member'];

function SelectUserProject({
    value,
    onChange,
    memberships = DEFAULT_MEMBERSHIPS,
    access,
    omitProjectIds,
    placeholder = 'Select a project',
    size = 'medium',
    disabled = false,
    fullWidth = true,
}: {
    value: string | undefined;
    onChange: (projectId: string | undefined, project: IProject | undefined) => void;
    /** Which membership buckets to include. Defaults to owner, admin, and member. */
    memberships?: UserProjectMembership[];
    /** Only include projects with this access level. Omit to include all. */
    access?: IProject['access'];
    omitProjectIds?: string[];
    placeholder?: string;
    size?: TextFieldProps['size'];
    disabled?: boolean;
    fullWidth?: boolean;
}) {
    const { auth } = useAuth();
    const { data, isLoading } = useQuery(projectQueries.list.userProjects(auth.payload.sub?.toString()));

    const options = useMemo(() => {
        if (!data) return [];

        const membershipSet = new Set(memberships);
        const projects: IProject[] = [];
        if (membershipSet.has('owner')) projects.push(...(data.iOwn || []));
        if (membershipSet.has('admin')) projects.push(...(data.adminOf || []));
        if (membershipSet.has('member')) projects.push(...(data.memberOf || []));
        if (membershipSet.has('guest')) projects.push(...(data.guestOf || []));

        const omitIds = new Set(omitProjectIds ?? []);
        const seenIds = new Set<string>();
        return projects.filter((project) => {
            if (omitIds.has(project._id) || seenIds.has(project._id)) return false;
            if (access && project.access !== access) return false;
            seenIds.add(project._id);
            return true;
        });
    }, [data, memberships, access, omitProjectIds]);

    const selectedProject = useMemo(() => options.find((project) => project._id === value) ?? null, [options, value]);

    return (
        <Autocomplete<IProject, false, false, false>
            fullWidth={fullWidth}
            size={size}
            disabled={disabled}
            loading={isLoading}
            options={options}
            value={selectedProject}
            isOptionEqualToValue={(option, optionValue) => option._id === optionValue._id}
            getOptionKey={(option) => option._id}
            getOptionLabel={(option) => option.name}
            onChange={(_, nextProject) => onChange(nextProject?._id, nextProject ?? undefined)}
            renderInput={(params) => <TextField {...params} placeholder={placeholder} />}
        />
    );
}

export default SelectUserProject;
