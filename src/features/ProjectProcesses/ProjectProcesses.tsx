import {
    Box,
    Button,
    Checkbox,
    Chip,
    CircularProgress,
    IconButton,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';
import { AlertCircle, CheckCircle, ChevronLeft, ChevronUp, FilterIcon, XCircle } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import SidePanel from './components/SidePanel';

const dummyData: {
    id: string;
    subject: string;
    automation: string;
    resource: string;
    status: string;
    session: string;
    startDate: string;
    lastUpdated: string;
}[] = [];
for (let i = 0; i < 100; i++) {
    const randNum = Math.random();
    dummyData.push({
        id: `100${Math.floor(i / 2)}${i % 2 === 0 ? '1' : '2'}`,
        subject: `100${Math.floor(i / 2)}`,
        automation: 'Multi Atlas Transfer Tool',
        resource: 'Quartz 2 @ IU',
        status: randNum <= 0.5 ? (randNum <= 0.35 ? 'failed' : 'running') : randNum >= 0.65 ? 'success' : 'collision',
        session: i % 2 === 0 ? '1' : '2',
        startDate: '01-07-2025',
        lastUpdated: '07-02-2025',
    });
}

console.log({ dummyData });

function ProjectProcesses() {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();

    const [selectedRow, setSelectedRow] = useState<null | string>(null);

    return (
        <Box sx={{ display: 'flex', height: '88vh', overflow: 'hidden' }}>
            <Box sx={{ marginRight: '12px', height: '100%', overflow: 'hidden', flexGrow: 1 }}>
                {/* <Alert variant="standard" severity="error" slotProps={{ message: { style: { width: '100%' } } }}>
                    <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2" sx={{ paddingRight: '1rem' }}>
                            Error: Failed. There are some failed jobs.
                        </Typography>
                        <Box sx={{ whiteSpace: 'nowrap' }}>
                            <Button sx={{ padding: '0px 8px', width: '80px' }} variant="outlined" size="small">
                                View
                            </Button>
                            <Button sx={{ ml: 1, padding: '0px 8px', width: '80px' }} variant="outlined" size="small">
                                Close
                            </Button>
                        </Box>
                    </Box>
                </Alert>
                <Alert variant="standard" severity="warning" slotProps={{ message: { style: { width: '100%' } } }}>
                    <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2" sx={{ paddingRight: '1rem' }}>
                            Warning: Ambiguous. There are some jobs that are stuck and require your attention to resolve
                        </Typography>
                        <Box sx={{ whiteSpace: 'nowrap' }}>
                            <Button sx={{ padding: '0px 8px', width: '80px' }} variant="outlined" size="small">
                                Resolve
                            </Button>
                            <Button sx={{ ml: 1, padding: '0px 8px', width: '80px' }} variant="outlined" size="small">
                                Close
                            </Button>
                        </Box>
                    </Box>
                </Alert> */}
                <Box style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Button
                        sx={{ my: 1 }}
                        onClick={() => navigate('/projects/' + projectId + '/processing')}
                        variant="text"
                        color="primary"
                        size="small"
                    >
                        <ChevronLeft />
                        Back to processing
                    </Button>
                    <Typography>Showing: 50 / 120</Typography>
                </Box>

                <Box mb={1}>
                    <Chip
                        label={
                            <Box>
                                <Typography variant="caption" style={{ display: 'flex', alignItems: 'center' }}>
                                    <FilterIcon size={14} style={{ marginRight: '4px' }} />
                                    Automation: Multi Atlas Transfer Tool
                                </Typography>
                            </Box>
                        }
                        size="small"
                        variant="filled"
                        color="secondary"
                        onDelete={() => {}}
                    />
                </Box>

                <TableContainer
                    sx={{ overflow: 'auto', height: 'calc(100% - 78px)', scrollbarColor: 'grey white' }}
                    component={Paper}
                >
                    <Table size="small" stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ padding: 0 }}></TableCell>
                                <TableCell sx={{ padding: 0 }}>
                                    <Checkbox sx={{ padding: '4px 8px', color: 'primary.main' }} size="small" />
                                </TableCell>
                                <TableCell sx={{ padding: 0 }}>
                                    <Box style={{ display: 'flex', whiteSpace: 'nowrap', alignItems: 'center' }}>
                                        Job
                                        <IconButton>
                                            <ChevronUp size={14} />
                                        </IconButton>
                                        <IconButton>
                                            <FilterIcon size={14} />
                                        </IconButton>
                                    </Box>
                                </TableCell>
                                <TableCell sx={{ padding: 0 }}>
                                    <Box style={{ display: 'flex', whiteSpace: 'nowrap', alignItems: 'center' }}>
                                        Automation
                                        <IconButton>
                                            <ChevronUp size={14} />
                                        </IconButton>
                                        <IconButton>
                                            <FilterIcon size={14} />
                                        </IconButton>
                                    </Box>
                                </TableCell>
                                <TableCell sx={{ padding: 0 }}>
                                    <Box style={{ display: 'flex', whiteSpace: 'nowrap', alignItems: 'center' }}>
                                        Resource
                                        <IconButton>
                                            <ChevronUp size={14} />
                                        </IconButton>
                                        <IconButton>
                                            <FilterIcon size={14} />
                                        </IconButton>
                                    </Box>
                                </TableCell>
                                <TableCell sx={{ padding: 0 }}>
                                    <Box style={{ display: 'flex', whiteSpace: 'nowrap', alignItems: 'center' }}>
                                        Start Date
                                        <IconButton>
                                            <ChevronUp size={14} />
                                        </IconButton>
                                        <IconButton>
                                            <FilterIcon size={14} />
                                        </IconButton>
                                    </Box>
                                </TableCell>
                                <TableCell sx={{ padding: 0 }}>
                                    <Box style={{ display: 'flex', whiteSpace: 'nowrap', alignItems: 'center' }}>
                                        Last Updated
                                        <IconButton>
                                            <ChevronUp size={14} />
                                        </IconButton>
                                        <IconButton>
                                            <FilterIcon size={14} />
                                        </IconButton>
                                    </Box>
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {dummyData.map((data) => (
                                <TableRow
                                    key={data.id}
                                    onClick={() => {
                                        if (selectedRow === data.id) {
                                            setSelectedRow(null);
                                        } else {
                                            setSelectedRow(data.id);
                                        }
                                    }}
                                    sx={{
                                        color: selectedRow === data.id ? 'white' : 'primary.main',
                                        bgcolor:
                                            selectedRow === data.id
                                                ? 'secondary.dark'
                                                : data.status === 'success'
                                                  ? '#edf7ed'
                                                  : data.status === 'running'
                                                    ? '#e5f6fd'
                                                    : data.status === 'failed'
                                                      ? '#fdeded'
                                                      : data.status === 'collision'
                                                        ? '#faf8ec'
                                                        : 'primary',
                                        ':hover': {
                                            bgcolor: selectedRow === data.id ? 'secondary.dark' : 'lightgray',
                                            cursor: 'pointer',
                                        },
                                    }}
                                >
                                    <TableCell sx={{ padding: '4px 8px' }}>
                                        {data.status === 'success' ? (
                                            <CheckCircle color="green" size={16} />
                                        ) : data.status === 'running' ? (
                                            <CircularProgress color="primary" size={16} />
                                        ) : data.status === 'failed' ? (
                                            <XCircle color="red" size={16} />
                                        ) : data.status === 'collision' ? (
                                            <AlertCircle size={16} />
                                        ) : // <AlertCircle color="orange" size={16} />
                                        null}
                                    </TableCell>
                                    <TableCell sx={{ padding: 0, color: 'inherit' }}>
                                        <Checkbox sx={{ padding: '4px 8px', color: 'primary.main' }} size="small" />
                                    </TableCell>
                                    <TableCell sx={{ padding: 0, color: 'inherit' }}>
                                        {data.subject} / {data.session}
                                    </TableCell>
                                    <TableCell sx={{ padding: 0, color: 'inherit' }}>
                                        <Typography className="line-clamp-1">{data.automation}</Typography>
                                    </TableCell>
                                    <TableCell sx={{ padding: 0, color: 'inherit' }}>{data.resource}</TableCell>
                                    <TableCell sx={{ padding: 0, color: 'inherit' }}>
                                        {new Date(data.startDate).toDateString()}
                                    </TableCell>
                                    <TableCell sx={{ padding: 0, color: 'inherit' }}>
                                        {new Date(data.lastUpdated).toDateString()}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>
            <SidePanel selectedRow={selectedRow} />
        </Box>
    );
}

export default ProjectProcesses;
