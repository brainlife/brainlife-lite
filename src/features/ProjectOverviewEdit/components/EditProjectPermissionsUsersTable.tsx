import EditProjectPermissionsUsersTableRole from '@/features/ProjectOverviewEdit/components/EditProjectPermissionsUserTableRole';
import EditProjectPermissionsUsersCellMaybeAllowed from '@features/ProjectOverviewEdit/components/EditProjectPermissionsUsersCellMaybeAllowed';
import EditProjectPermissionsUsersCellNotAllowed from '@features/ProjectOverviewEdit/components/EditProjectPermissionsUsersCellNotAllowed';
import { Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';

function EditProjectPermissionsUsersTable() {
    return (
        <Box>
            <Typography variant="body1" gutterBottom>
                Roles
            </Typography>
            <TableContainer>
                <Table sx={{ tableLayout: 'fixed', bgcolor: '#fafafa' }}>
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ verticalAlign: 'baseline' }}>Roles</TableCell>
                            <TableCell sx={{ padding: '4px', verticalAlign: 'baseline' }}>
                                <Typography variant="body2">View project details</Typography>
                                <Typography
                                    sx={{
                                        fontSize: '10px',
                                        lineHeight: 'normal',
                                        letterSpacing: 'normal',
                                        color: 'gray',
                                    }}
                                >
                                    see project name, description, readme
                                </Typography>
                            </TableCell>
                            <TableCell sx={{ padding: '4px', verticalAlign: 'baseline' }}>
                                <Typography variant="body2">Update project details and permissions</Typography>
                                <Typography
                                    sx={{
                                        fontSize: '10px',
                                        lineHeight: 'normal',
                                        letterSpacing: 'normal',
                                        color: 'gray',
                                    }}
                                >
                                    update name, description, readme, project access, data agreements, and user
                                    permissions
                                </Typography>
                            </TableCell>
                            <TableCell sx={{ padding: '4px', verticalAlign: 'baseline' }}>
                                <Typography variant="body2">View project data</Typography>
                                <Typography
                                    sx={{
                                        fontSize: '10px',
                                        lineHeight: 'normal',
                                        letterSpacing: 'normal',
                                        color: 'gray',
                                    }}
                                >
                                    view data objects pipelines, and completed jobs
                                </Typography>
                            </TableCell>
                            <TableCell sx={{ padding: '4px', verticalAlign: 'baseline' }}>
                                <Typography variant="body2">Update project data</Typography>
                                <Typography
                                    sx={{
                                        fontSize: '10px',
                                        lineHeight: 'normal',
                                        letterSpacing: 'normal',
                                        color: 'gray',
                                    }}
                                >
                                    run processes, upload data, create pipelines, interact with the playground
                                </Typography>
                            </TableCell>
                            <TableCell sx={{ padding: '4px', verticalAlign: 'baseline' }}>
                                <Typography variant="body2">View participant info</Typography>
                                <Typography
                                    sx={{
                                        fontSize: '10px',
                                        lineHeight: 'normal',
                                        letterSpacing: 'normal',
                                        color: 'gray',
                                    }}
                                >
                                    view uploaded participant data
                                </Typography>
                            </TableCell>
                            <TableCell sx={{ padding: '4px', verticalAlign: 'baseline' }}>
                                <Typography variant="body2">Update project publications</Typography>
                                <Typography
                                    sx={{
                                        fontSize: '10px',
                                        lineHeight: 'normal',
                                        letterSpacing: 'normal',
                                        color: 'gray',
                                    }}
                                >
                                    create a publication or update a current publication
                                </Typography>
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        <TableRow sx={{ bgcolor: '#e8e8e8' }}>
                            <TableCell colSpan={7} sx={{ padding: '10px 16px', borderColor: 'transparent' }}>
                                <Typography
                                    variant="body2"
                                    sx={{ display: 'flex', alignItems: 'center', fontWeight: 'bold' }}
                                >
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
                        <EditProjectPermissionsUsersTableRole role="admins" />
                        <EditProjectPermissionsUsersTableRole role="members" />
                        <EditProjectPermissionsUsersTableRole role="guests" />
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
}

export default EditProjectPermissionsUsersTable;
