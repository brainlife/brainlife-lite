import EditProjectPermissionsUsersAdmins from '@features/ProjectOverviewEdit/components/EditProjectPermissionsUsersAdmins';
import EditProjectPermissionsUsersCellMaybeAllowed from '@features/ProjectOverviewEdit/components/EditProjectPermissionsUsersCellMaybeAllowed';
import EditProjectPermissionsUsersCellNotAllowed from '@features/ProjectOverviewEdit/components/EditProjectPermissionsUsersCellNotAllowed';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { Users } from 'lucide-react';

function EditProjectPermissionsUsers() {
    return (
        <TableContainer>
            <Table sx={{ tableLayout: 'fixed' }}>
                <TableHead>
                    <TableRow>
                        <TableCell sx={{ verticalAlign: 'baseline' }}>Roles</TableCell>
                        <TableCell sx={{ padding: '4px', verticalAlign: 'baseline' }}>
                            <Typography variant="body2">View project details</Typography>
                            <Typography
                                sx={{ fontSize: '10px', lineHeight: 'normal', letterSpacing: 'normal', color: 'gray' }}
                            >
                                see project name, description, readme
                            </Typography>
                        </TableCell>
                        <TableCell sx={{ padding: '4px', verticalAlign: 'baseline' }}>
                            <Typography variant="body2">Update project details and permissions</Typography>
                            <Typography
                                sx={{ fontSize: '10px', lineHeight: 'normal', letterSpacing: 'normal', color: 'gray' }}
                            >
                                update name, description, readme, project access, data agreements, and user permissions
                            </Typography>
                        </TableCell>
                        <TableCell sx={{ padding: '4px', verticalAlign: 'baseline' }}>
                            <Typography variant="body2">View project data</Typography>
                            <Typography
                                sx={{ fontSize: '10px', lineHeight: 'normal', letterSpacing: 'normal', color: 'gray' }}
                            >
                                view data objects pipelines, and completed jobs
                            </Typography>
                        </TableCell>
                        <TableCell sx={{ padding: '4px', verticalAlign: 'baseline' }}>
                            <Typography variant="body2">Update project data</Typography>
                            <Typography
                                sx={{ fontSize: '10px', lineHeight: 'normal', letterSpacing: 'normal', color: 'gray' }}
                            >
                                run processes, upload data, create pipelines, interact with the playground
                            </Typography>
                        </TableCell>
                        <TableCell sx={{ padding: '4px', verticalAlign: 'baseline' }}>
                            <Typography variant="body2">View participant info</Typography>
                            <Typography
                                sx={{ fontSize: '10px', lineHeight: 'normal', letterSpacing: 'normal', color: 'gray' }}
                            >
                                view uploaded participant data
                            </Typography>
                        </TableCell>
                        <TableCell sx={{ padding: '4px', verticalAlign: 'baseline' }}>
                            <Typography variant="body2">Update project publications</Typography>
                            <Typography
                                sx={{ fontSize: '10px', lineHeight: 'normal', letterSpacing: 'normal', color: 'gray' }}
                            >
                                create a publication or update a current publication
                            </Typography>
                        </TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                        <TableCell colSpan={7} sx={{ padding: '16px' }}>
                            <Typography
                                variant="body1"
                                sx={{ display: 'flex', alignItems: 'center', fontWeight: 'bold' }}
                            >
                                <Users style={{ marginRight: '8px' }} />
                                Public
                            </Typography>
                        </TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell>
                            <Typography variant="caption">Permissions</Typography>
                        </TableCell>
                        <EditProjectPermissionsUsersCellMaybeAllowed text="allowed if project is public or set as listed" />
                        <EditProjectPermissionsUsersCellNotAllowed />
                        <EditProjectPermissionsUsersCellMaybeAllowed text="allowed if project is public" />
                        <EditProjectPermissionsUsersCellNotAllowed />
                        <EditProjectPermissionsUsersCellMaybeAllowed text="allowed if participant data is public" />
                        <EditProjectPermissionsUsersCellNotAllowed />
                    </TableRow>
                    <EditProjectPermissionsUsersAdmins />
                    {/* <EditProjectPermissionsUsersMembers /> */}
                    {/* <EditProjectPermissionsUsersGuests /> */}
                </TableBody>
            </Table>
        </TableContainer>
    );
}

export default EditProjectPermissionsUsers;
