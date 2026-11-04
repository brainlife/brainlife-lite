import DeleteIcon from '@mui/icons-material/Delete';
import FavoriteIcon from '@mui/icons-material/Favorite';
import MailIcon from '@mui/icons-material/Mail';
import {
    Avatar,
    AvatarGroup,
    Badge,
    Button,
    Chip,
    Divider,
    IconButton,
    List,
    ListItem,
    ListItemAvatar,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    ListSubheader,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TablePagination,
    TableRow,
    Tooltip,
    Typography,
} from '@mui/material';
import { useState } from 'react';
import MuiPreviewSection, { MuiPreviewLabel, MuiPreviewRow } from './MuiPreviewSection';

const chipColors = ['default', 'primary', 'secondary', 'success', 'error', 'info', 'warning'] as const;
const rows = [
    { name: 'Alpha', status: 'Ready', count: 12 },
    { name: 'Beta', status: 'Running', count: 3 },
    { name: 'Gamma', status: 'Failed', count: 1 },
];

function MuiPreviewDataDisplay() {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);

    return (
        <MuiPreviewSection id="data-display" title="Data display">
            {(['filled', 'outlined'] as const).map((variant) => (
                <Stack key={variant} spacing={1}>
                    <MuiPreviewLabel>{`Chip ${variant}`}</MuiPreviewLabel>
                    <MuiPreviewRow>
                        {chipColors.map((color) => (
                            <Chip key={color} label={color} color={color} variant={variant} />
                        ))}
                        <Chip label="small" size="small" color="primary" variant={variant} />
                        <Chip label="clickable" color="primary" variant={variant} onClick={() => undefined} />
                        <Chip label="deletable" color="primary" variant={variant} onDelete={() => undefined} />
                        <Chip label="disabled" disabled variant={variant} />
                        <Chip icon={<FavoriteIcon />} label="icon" color="secondary" variant={variant} />
                        <Chip avatar={<Avatar>A</Avatar>} label="avatar" variant={variant} />
                    </MuiPreviewRow>
                </Stack>
            ))}

            <MuiPreviewLabel>Avatar and Badge</MuiPreviewLabel>
            <MuiPreviewRow>
                <Avatar>A</Avatar>
                <Avatar variant="rounded">B</Avatar>
                <Avatar variant="square">C</Avatar>
                <Avatar sx={{ width: 24, height: 24, fontSize: 12 }}>S</Avatar>
                <Avatar sx={{ width: 56, height: 56 }}>L</Avatar>
                <AvatarGroup max={4}>
                    <Avatar>A</Avatar>
                    <Avatar>B</Avatar>
                    <Avatar>C</Avatar>
                    <Avatar>D</Avatar>
                    <Avatar>E</Avatar>
                </AvatarGroup>
                {chipColors.map((color) => (
                    <Badge key={color} badgeContent={4} color={color}>
                        <MailIcon />
                    </Badge>
                ))}
                <Badge badgeContent={100} color="secondary">
                    <MailIcon />
                </Badge>
                <Badge variant="dot" color="error">
                    <MailIcon />
                </Badge>
                <Badge badgeContent={0} showZero color="primary">
                    <MailIcon />
                </Badge>
            </MuiPreviewRow>

            <MuiPreviewLabel>Divider</MuiPreviewLabel>
            <Stack spacing={1}>
                <Divider />
                <Divider>center</Divider>
                <Divider textAlign="left">left</Divider>
                <Divider textAlign="right">right</Divider>
                <Stack direction="row" spacing={2} alignItems="center" sx={{ height: 32 }}>
                    <Typography variant="body2">Start</Typography>
                    <Divider orientation="vertical" flexItem />
                    <Typography variant="body2">Middle</Typography>
                    <Divider orientation="vertical" flexItem variant="middle" />
                    <Typography variant="body2">End</Typography>
                </Stack>
            </Stack>

            <MuiPreviewLabel>List</MuiPreviewLabel>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                <Paper variant="outlined" sx={{ flex: 1 }}>
                    <List subheader={<ListSubheader>Standard</ListSubheader>}>
                        <ListItemButton selected>
                            <ListItemIcon>
                                <MailIcon />
                            </ListItemIcon>
                            <ListItemText primary="Selected" secondary="Secondary text" />
                        </ListItemButton>
                        <ListItem
                            secondaryAction={
                                <IconButton edge="end" aria-label="delete">
                                    <DeleteIcon />
                                </IconButton>
                            }
                        >
                            <ListItemAvatar>
                                <Avatar>N</Avatar>
                            </ListItemAvatar>
                            <ListItemText primary="With avatar" secondary="Secondary action" />
                        </ListItem>
                        <Divider component="li" />
                        <ListItem>
                            <ListItemText primary="Plain item" />
                        </ListItem>
                        <ListItemButton disabled>
                            <ListItemText primary="Disabled" />
                        </ListItemButton>
                    </List>
                </Paper>
                <Paper variant="outlined" sx={{ flex: 1 }}>
                    <List dense subheader={<ListSubheader>Dense</ListSubheader>}>
                        <ListItemButton>
                            <ListItemText primary="Dense item" secondary="Secondary" />
                        </ListItemButton>
                        <ListItemButton>
                            <ListItemText primary="Another item" />
                        </ListItemButton>
                    </List>
                </Paper>
            </Stack>

            <MuiPreviewLabel>Tooltip</MuiPreviewLabel>
            <MuiPreviewRow>
                {(['top', 'right', 'bottom', 'left'] as const).map((placement) => (
                    <Tooltip key={placement} title={`Tooltip ${placement}`} placement={placement} arrow>
                        <Button variant="outlined">{placement}</Button>
                    </Tooltip>
                ))}
                <Tooltip title="No arrow">
                    <Button variant="outlined">no arrow</Button>
                </Tooltip>
                <Tooltip title="On a disabled button">
                    <span>
                        <Button disabled>disabled</Button>
                    </span>
                </Tooltip>
            </MuiPreviewRow>

            <MuiPreviewLabel>Table</MuiPreviewLabel>
            <TableContainer component={Paper} variant="outlined">
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Name</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell align="right">Count</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {rows.map((row) => (
                            <TableRow key={row.name} hover>
                                <TableCell>{row.name}</TableCell>
                                <TableCell>{row.status}</TableCell>
                                <TableCell align="right">{row.count}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>Small</TableCell>
                            <TableCell>Status</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {rows.map((row) => (
                            <TableRow key={row.name} selected={row.name === 'Beta'}>
                                <TableCell>{row.name}</TableCell>
                                <TableCell>{row.status}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                <TablePagination
                    component="div"
                    count={25}
                    page={page}
                    onPageChange={(_event, nextPage) => setPage(nextPage)}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={(event) => {
                        setRowsPerPage(parseInt(event.target.value, 10));
                        setPage(0);
                    }}
                />
            </TableContainer>
        </MuiPreviewSection>
    );
}

export default MuiPreviewDataDisplay;
