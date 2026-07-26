import { EditFormCheckboxField, EditFormField } from '@/components/EditForm/EditFormField';
import EditFormSection from '@/components/EditForm/EditFormSection';
import ProjectUsersEditor from '@/features/Project/components/ProjectUsersEditor';
import { ProjectEditFormApi } from '@/features/Project/hooks/useProjectEdit';
import {
    Box,
    FormControlLabel,
    Radio,
    RadioGroup,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';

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

function ProjectSettingsAccess({ editForm }: { editForm: ProjectEditFormApi }) {
    const { draft, updateField, addUser, removeUser } = editForm;

    return (
        <EditFormSection
            title="Access"
            description="Control who can see this project and manage project collaborators."
        >
            <EditFormField
                label="Access policy"
                helperText="Controls who can read project details and datasets."
                showDivider
            >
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
                                    Read access to datasets for all users. Only project admins and members can update
                                    datasets.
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
            </EditFormField>

            <EditFormField
                label="Project collaborators"
                helperText="Assign admins, members, and guests. The project owner cannot be removed from admins."
                showDivider
            >
                <Box sx={{ overflowX: 'auto', my: 3 }}>
                    <Table size="small" sx={{ tableLayout: 'fixed', bgcolor: 'grey.50' }}>
                        <TableHead>
                            <TableRow>
                                <TableCell>Role</TableCell>
                                {PERMISSION_COLUMNS.map((column) => (
                                    <TableCell key={column} sx={{ fontSize: '11px', verticalAlign: 'bottom' }}>
                                        {column}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {ROLE_PERMISSIONS.map((row) => (
                                <TableRow key={row.role}>
                                    <TableCell sx={{ fontWeight: 'bold' }}>{row.role}</TableCell>
                                    {row.permissions.map((allowed, index) => (
                                        <TableCell key={`${row.role}-${index}`}>
                                            <Typography
                                                variant="caption"
                                                color={allowed ? 'success.main' : 'text.disabled'}
                                            >
                                                {allowed ? 'Yes' : 'No'}
                                            </Typography>
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Box>

                <Stack spacing={3}>
                    <ProjectUsersEditor
                        role="admins"
                        userIds={draft.admins || []}
                        onAddUser={(userSub) => addUser('admins', userSub)}
                        onRemoveUser={(userSub) => removeUser('admins', userSub)}
                    />
                    <ProjectUsersEditor
                        role="members"
                        userIds={draft.members || []}
                        onAddUser={(userSub) => addUser('members', userSub)}
                        onRemoveUser={(userSub) => removeUser('members', userSub)}
                    />
                    <ProjectUsersEditor
                        role="guests"
                        userIds={draft.guests || []}
                        onAddUser={(userSub) => addUser('guests', userSub)}
                        onRemoveUser={(userSub) => removeUser('guests', userSub)}
                    />
                </Stack>
            </EditFormField>
        </EditFormSection>
    );
}

export default ProjectSettingsAccess;
