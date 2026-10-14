import { EditFormCheckboxField, EditFormField } from '@/components/EditForm/EditFormField';
import EditFormSection from '@/components/EditForm/EditFormSection';
import ProjectUsersEditor from '@/features/Project/components/ProjectUsersEditor';
import { ProjectEditFormApi } from '@/features/Project/hooks/useProjectEdit';
import {
    Box,
    FormControlLabel,
    Radio,
    RadioGroup,
    TableContainer,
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

const ROLE_COLUMNS = ROLE_PERMISSIONS.map((row) => row.role);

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
                <Box
                    sx={{
                        mt: 0.75,
                        mb: 2.25,
                        border: '1px solid',
                        borderColor: '#e3e8ef',
                        borderRadius: 2,
                        overflow: 'hidden',
                        bgcolor: 'background.paper',
                    }}
                >
                    <TableContainer>
                        <Table
                            size="small"
                            sx={{
                                tableLayout: 'fixed',
                                '& .MuiTableCell-root': {
                                    borderColor: '#edf1f5',
                                },
                            }}
                        >
                            <TableHead>
                                <TableRow sx={{ bgcolor: '#f8fafc' }}>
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
                                                fontSize: '0.7rem',
                                                fontWeight: 700,
                                                color: '#3f536b',
                                                lineHeight: 1.2,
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
                                                    fontWeight: 700,
                                                    color: '#3f536b',
                                                    lineHeight: 1.25,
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
                                            bgcolor: permissionIndex % 2 === 0 ? '#fff' : '#fbfcfe',
                                            '&:last-child .MuiTableCell-root': { borderBottom: 0 },
                                        }}
                                    >
                                        <TableCell sx={{ px: 1.1, py: 0.95, textAlign: 'center' }}>
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    display: 'block',
                                                    fontSize: '0.78rem',
                                                    fontWeight: 700,
                                                    color: '#1d2d42',
                                                    lineHeight: 1.25,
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
                                                        px: 1.1,
                                                        py: 0.95,
                                                        textAlign: 'center',
                                                        verticalAlign: 'middle',
                                                    }}
                                                >
                                                    <Typography
                                                        variant="caption"
                                                        sx={{
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            minWidth: 34,
                                                            px: 0.8,
                                                            py: 0.3,
                                                            borderRadius: 999,
                                                            bgcolor: allowed ? '#e8f5ee' : '#f3f5f8',
                                                            color: allowed ? '#0f7a3b' : '#7b8794',
                                                            fontSize: '0.68rem',
                                                            fontWeight: 700,
                                                            lineHeight: 1,
                                                        }}
                                                    >
                                                        {allowed ? 'Yes' : 'No'}
                                                    </Typography>
                                                </TableCell>
                                            );
                                        })}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>

                <Stack spacing={3} sx={{ mt: 0.5 }}>
                    <EditFormField label="Edit Admins" required showDivider>
                        <ProjectUsersEditor
                            role="admins"
                            userIds={draft.admins || []}
                            onAddUser={(userSub) => addUser('admins', userSub)}
                            onRemoveUser={(userSub) => removeUser('admins', userSub)}
                        />
                    </EditFormField>
                    <EditFormField label="Edit Members" required showDivider>
                        <ProjectUsersEditor
                            role="members"
                            userIds={draft.members || []}
                            onAddUser={(userSub) => addUser('members', userSub)}
                            onRemoveUser={(userSub) => removeUser('members', userSub)}
                        />
                    </EditFormField>
                    <EditFormField label="Edit Guests" required showDivider>
                        <ProjectUsersEditor
                            role="guests"
                            userIds={draft.guests || []}
                            onAddUser={(userSub) => addUser('guests', userSub)}
                            onRemoveUser={(userSub) => removeUser('guests', userSub)}
                        />
                    </EditFormField>
                </Stack>
            </EditFormField>
        </EditFormSection>
    );
}

export default ProjectSettingsAccess;
