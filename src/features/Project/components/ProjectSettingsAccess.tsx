import { EditFormCheckboxField } from '@/components/Layout/EditFormField';
import EditFormSection from '@/components/Layout/EditFormSection';
import PageSection from '@/components/Layout/PageSection';
import UsersSelector from '@/components/selectors/UsersSelector';
import { ProjectEditFormApi, ProjectUserRole } from '@/features/Project/hooks/useProjectEdit';
import { IBrainlifeLiteProfile, userQueries } from '@/domains/user/userQueries';
import {
    Box,
    FormControlLabel,
    FormLabel,
    Radio,
    RadioGroup,
    TableContainer,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography,
    Chip,
} from '@mui/material';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Fragment, useId, useMemo, useState } from 'react';

const ROLE_PERMISSIONS: { role: string; permissions: boolean[] }[] = [
    { role: 'Admins', permissions: [true, true, true, true, true, true] },
    { role: 'Members', permissions: [true, false, true, true, true, true] },
    { role: 'Guests', permissions: [true, false, true, false, false, false] },
];

const PERMISSION_COLUMNS = [
    'View project details',
    'Update project details and permissions',
    'View project data',
    'Update project data',
    'View participant info',
    'Update project publications',
];

const ROLE_COLUMNS = ROLE_PERMISSIONS.map((row) => row.role);

const COLLABORATOR_FIELDS: { role: ProjectUserRole; label: string; placeholder: string }[] = [
    { role: 'admins', label: 'Edit Admins', placeholder: 'add admins...' },
    { role: 'members', label: 'Edit Members', placeholder: 'add members...' },
    { role: 'guests', label: 'Edit Guests', placeholder: 'add guests...' },
];

function idsForUsers(users: IBrainlifeLiteProfile[]): string[] {
    return users.flatMap((user) => (user.sub != null ? [String(user.sub)] : []));
}

function profilesForIds(ids: string[], profilesBySub: Map<string, IBrainlifeLiteProfile>): IBrainlifeLiteProfile[] {
    return ids.flatMap((id) => {
        const profile = profilesBySub.get(id);
        return profile ? [profile] : [];
    });
}

function ProjectSettingsAccess({ editForm }: { editForm: ProjectEditFormApi }) {
    const { draft, updateField, removeUser } = editForm;
    const collaboratorFieldId = useId();
    const collaboratorIds = useMemo(
        () => [...new Set([...draft.admins, ...draft.members, ...draft.guests])].sort(),
        [draft.admins, draft.guests, draft.members]
    );
    const { data: usersData, isLoading: isLoadingUsers } = useQuery({
        ...userQueries.byIds.ids(collaboratorIds, false),
        placeholderData: keepPreviousData,
    });
    const [addedProfilesBySub, setAddedProfilesBySub] = useState<Map<string, IBrainlifeLiteProfile>>(() => new Map());
    const profilesBySub = useMemo(() => {
        const nextProfilesBySub = new Map(addedProfilesBySub);
        for (const profile of usersData?.profiles ?? []) {
            if (profile.sub != null) nextProfilesBySub.set(String(profile.sub), profile);
        }
        return nextProfilesBySub;
    }, [addedProfilesBySub, usersData?.profiles]);

    const handleRoleUsersChange = (role: ProjectUserRole, users: IBrainlifeLiteProfile[]) => {
        setAddedProfilesBySub((current) => {
            const next = new Map(current);
            for (const user of users) {
                if (user.sub != null) next.set(String(user.sub), user);
            }
            return next;
        });

        const nextIds = idsForUsers(users);
        const currentIds = draft[role];
        const ownerId = draft.user_id;
        const ownerMustStay = role === 'admins' && currentIds.includes(ownerId) && !nextIds.includes(ownerId);
        const idsToSave = [...nextIds];
        if (ownerMustStay) {
            removeUser('admins', ownerId);
            idsToSave.splice(Math.min(currentIds.indexOf(ownerId), idsToSave.length), 0, ownerId);
        }
        if (idsToSave.length === currentIds.length && idsToSave.every((id, index) => id === currentIds[index])) return;
        updateField(role, idsToSave);
    };

    return (
        <>
            <EditFormSection
                title="Access policy"
                description="Controls who can read project details and datasets."
                showDivider={false}
            >
                <PageSection>
                    <RadioGroup
                        value={draft.access}
                        onChange={(event) => {
                            const access = event.target.value as 'public' | 'private';
                            updateField('access', access);
                            if (access === 'public') {
                                updateField('listed', true);
                            }
                        }}
                    >
                        <FormControlLabel
                            value="public"
                            control={<Radio />}
                            label={
                                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                    <Typography variant="body2">Public</Typography>
                                    <Typography color="text.secondary" variant="caption">
                                        Read access to datasets for all users. Only project admins and members can
                                        update datasets.
                                    </Typography>
                                </Box>
                            }
                        />
                        <FormControlLabel
                            value="private"
                            control={<Radio />}
                            label={
                                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                    <Typography variant="body2">Private</Typography>
                                    <Typography color="text.secondary" variant="caption">
                                        Read access for admins, members, and guests. Only project admins and members can
                                        update datasets.
                                    </Typography>
                                </Box>
                            }
                        />
                    </RadioGroup>
                    {draft.access === 'private' && (
                        <Box sx={{ mt: 2, pl: 1, borderLeft: '4px solid', borderColor: 'divider' }}>
                            <EditFormCheckboxField
                                label="Publicly list this private project"
                                description="Project details (name, description, readme) will be publicly searchable, but project data stays hidden."
                                checked={!!draft.listed}
                                onChange={(checked) => updateField('listed', checked)}
                            />
                        </Box>
                    )}
                </PageSection>
            </EditFormSection>

            <EditFormSection
                title="Project collaborators"
                description="Assign admins, members, and guests. The project owner cannot be removed from admins."
                showDivider={false}
            >
                <PageSection layout="dualColumn">
                    <TableContainer sx={{ gridColumn: '1 / -1' }}>
                        <Table size="small" sx={{ tableLayout: 'fixed' }}>
                            <TableHead>
                                <TableRow>
                                    <TableCell
                                        sx={{
                                            width: 220,
                                            minWidth: 220,
                                            maxWidth: 220,
                                            py: 0.9,
                                            px: 1.1,
                                            verticalAlign: 'bottom',
                                            textAlign: 'left',
                                        }}
                                    >
                                        <Typography
                                            variant="caption"
                                            sx={{
                                                display: 'block',
                                                textAlign: 'left',
                                            }}
                                        >
                                            Permission
                                        </Typography>
                                    </TableCell>
                                    {ROLE_COLUMNS.map((column) => (
                                        <TableCell
                                            key={column}
                                            sx={{
                                                width: 120,
                                                minWidth: 120,
                                                maxWidth: 120,
                                                py: 0.9,
                                                px: 1.1,
                                                verticalAlign: 'bottom',
                                                textAlign: 'center',
                                            }}
                                        >
                                            <Typography
                                                variant="caption"
                                                sx={{
                                                    display: 'block',
                                                    fontSize: '0.7rem',
                                                    textAlign: 'center',
                                                    whiteSpace: 'normal',
                                                    overflowWrap: 'anywhere',
                                                }}
                                            >
                                                {column}
                                            </Typography>
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {PERMISSION_COLUMNS.map((permissionLabel, permissionIndex) => (
                                    <TableRow
                                        key={permissionLabel}
                                        sx={{
                                            '&:last-child .MuiTableCell-root': { borderBottom: 0 },
                                        }}
                                    >
                                        <TableCell sx={{ px: 1.1, py: 0.95, textAlign: 'center' }}>
                                            <Typography
                                                variant="caption"
                                                sx={{
                                                    lineHeight: 'normal',
                                                    display: 'block',
                                                    textAlign: 'left',
                                                }}
                                            >
                                                {permissionLabel}
                                            </Typography>
                                        </TableCell>
                                        {ROLE_PERMISSIONS.map((roleRow, index) => {
                                            const allowed = roleRow.permissions[permissionIndex];

                                            return (
                                                <TableCell
                                                    key={`${roleRow.role}-${index}`}
                                                    sx={{
                                                        textAlign: 'center',
                                                        verticalAlign: 'middle',
                                                    }}
                                                >
                                                    <Chip
                                                        label={allowed ? 'Yes' : 'No'}
                                                        color={allowed ? 'success' : 'default'}
                                                        size="small"
                                                    />
                                                </TableCell>
                                            );
                                        })}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    {COLLABORATOR_FIELDS.map(({ role, label, placeholder }) => (
                        <Fragment key={role}>
                            <FormLabel htmlFor={`${collaboratorFieldId}-${role}`} required>
                                {label}
                            </FormLabel>
                            <UsersSelector
                                id={`${collaboratorFieldId}-${role}`}
                                size="medium"
                                placeholder={placeholder}
                                isLoading={isLoadingUsers}
                                selectedUsers={profilesForIds(draft[role], profilesBySub)}
                                onSelectedUsersChange={(users) => handleRoleUsersChange(role, users)}
                            />
                        </Fragment>
                    ))}
                </PageSection>
            </EditFormSection>
        </>
    );
}

export default ProjectSettingsAccess;
