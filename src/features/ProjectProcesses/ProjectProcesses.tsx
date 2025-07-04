import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Button,
    Card,
    CardContent,
    CardHeader,
    Checkbox,
    Chip,
    CircularProgress,
    FormControlLabel,
    Icon,
    IconButton,
    LinearProgress,
    Paper,
    Step,
    StepConnector,
    StepContent,
    StepIcon,
    StepLabel,
    Stepper,
    Switch,
    Tab,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tabs,
    Typography,
} from '@mui/material';
import {
    AlertCircle,
    CheckCircle,
    CheckCircle2,
    ChevronDown,
    ChevronLeft,
    ChevronUp,
    ExpandIcon,
    FilterIcon,
    GripVertical,
    RotateCw,
    TrashIcon,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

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
        automation: 'FSL Anat (T1)',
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

    const [expanded, setExpanded] = useState([false, false, true]);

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
                                    Automation: FSL Anat (T1)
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
                                    <TableCell sx={{ padding: 0, color: 'inherit' }}>{data.automation}</TableCell>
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
            <Box
                sx={{
                    width: selectedRow ? '40vw' : '0px',
                    transition: '300ms ease-in-out',
                    display: 'flex',
                    overflow: 'hidden',
                }}
            >
                <Box
                    sx={{
                        ':hover': { cursor: 'pointer' },
                        height: '100%',
                        width: '12px',
                        bgcolor: 'lightgray',
                        display: 'flex',
                        alignItems: 'center',
                    }}
                >
                    <Icon sx={{ position: 'relative', left: '-6px' }}>
                        <GripVertical color="grey" />
                    </Icon>
                </Box>
                <Box sx={{ p: 2, width: '100%', overflowY: 'auto' }}>
                    <Stepper orientation="vertical" activeStep={2} nonLinear>
                        <Step expanded={expanded[0]} active={false} disabled={false}>
                            <StepLabel
                                slotProps={{
                                    stepIcon: { className: 'Mui-active', icon: <CheckCircle2 color="green" /> },
                                }}
                            >
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Box>
                                        <Typography variant="body1" color="success">
                                            FSL Anat (T1)
                                        </Typography>
                                        <Chip label="brainlife/app-fsl-anat" size="small" sx={{ fontSize: '12px' }} />
                                        <Chip label="v1.1" size="small" sx={{ ml: 1, fontSize: '12px' }} />
                                    </Box>
                                    <Box>
                                        <IconButton
                                            onClick={() => {
                                                setExpanded((prev) => {
                                                    const newExpanded = [...prev];
                                                    newExpanded[0] = !newExpanded[0];
                                                    return newExpanded;
                                                });
                                            }}
                                        >
                                            {expanded[0] ? <ChevronUp size="20" /> : <ChevronDown size="20" />}
                                        </IconButton>
                                    </Box>
                                </Box>
                            </StepLabel>
                            <StepContent>
                                <Box>
                                    Lorem ipsum dolor sit amet consectetur adipisicing elit. Quidem, culpa repellat aut
                                    molestiae laboriosam, illum laborum explicabo quos atque a maxime incidunt nisi
                                    eaque praesentium corrupti dolore cumque. Esse, aspernatur?
                                </Box>
                            </StepContent>
                        </Step>
                        <Step expanded={expanded[1]} active={false} disabled={false}>
                            <StepLabel
                                slotProps={{
                                    stepIcon: { className: 'Mui-active', icon: <CheckCircle2 color="green" /> },
                                }}
                            >
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Box>
                                        <Typography variant="body1" color="success">
                                            Freesurfer 7.3.2
                                        </Typography>
                                        <Chip label="brainlife/app-fressurfer" size="small" sx={{ fontSize: '12px' }} />
                                        <Chip label="7.3.2" size="small" sx={{ ml: 1, fontSize: '12px' }} />
                                    </Box>
                                    <Box>
                                        <IconButton
                                            onClick={() => {
                                                setExpanded((prev) => {
                                                    const newExpanded = [...prev];
                                                    newExpanded[1] = !newExpanded[1];
                                                    return newExpanded;
                                                });
                                            }}
                                        >
                                            {expanded[1] ? <ChevronUp /> : <ChevronDown />}
                                        </IconButton>
                                    </Box>
                                </Box>
                            </StepLabel>
                            <StepContent>
                                <Box>
                                    Lorem ipsum dolor sit amet consectetur adipisicing elit. Quidem, culpa repellat aut
                                    molestiae laboriosam, illum laborum explicabo quos atque a maxime incidunt nisi
                                    eaque praesentium corrupti dolore cumque. Esse, aspernatur?
                                </Box>
                            </StepContent>
                        </Step>
                        <Step expanded={expanded[2]} active={false} className="MuiActive" disabled={false}>
                            <StepLabel
                                slotProps={{
                                    stepIcon: {
                                        className: 'Mui-active',
                                        icon: <CircularProgress size={18} color="info" style={{ padding: '4px' }} />,
                                    },
                                }}
                            >
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Box>
                                        <Typography variant="body1" color="info.dark">
                                            Multi-Atlas Transfer Tool
                                        </Typography>
                                        <Chip label="bacaron/app-multiatlastt" size="small" sx={{ fontSize: '12px' }} />
                                        <Chip label="0.0.10" size="small" sx={{ ml: 1, fontSize: '12px' }} />
                                    </Box>
                                    <Box>
                                        <IconButton
                                            onClick={() => {
                                                setExpanded((prev) => {
                                                    const newExpanded = [...prev];
                                                    newExpanded[2] = !newExpanded[2];
                                                    return newExpanded;
                                                });
                                            }}
                                        >
                                            {expanded[2] ? <ChevronUp /> : <ChevronDown />}
                                        </IconButton>
                                    </Box>
                                </Box>
                            </StepLabel>
                            <StepContent>
                                <Box sx={{ display: 'flex', mt: 1 }}>
                                    <Box sx={{ flexGrow: 1, marginRight: '1rem' }}>
                                        <LinearProgress value={78} variant="determinate" />
                                        <Typography
                                            variant="body2"
                                            sx={{ fontSize: '10px', lineHeight: 'normal', mt: 1 }}
                                            className="line-clamp-1"
                                        >
                                            Synchronizing dependent task directory from Stager to quartz @ IU. Stage
                                            from archive
                                        </Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex' }}>
                                        <IconButton size="small" sx={{ bgcolor: 'primary.main', color: 'white' }}>
                                            <RotateCw size={14} />
                                        </IconButton>
                                        <IconButton
                                            size="small"
                                            sx={{ bgcolor: 'primary.main', color: 'white', ml: 1 }}
                                        >
                                            <TrashIcon size={14} />
                                        </IconButton>
                                    </Box>
                                </Box>
                                <Box mt={2}>
                                    <Accordion sx={{ minHeight: '0px' }} variant="outlined">
                                        <AccordionSummary sx={{ margin: 0 }} expandIcon={<ChevronDown />}>
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    width: '100%',
                                                }}
                                            >
                                                <Box>
                                                    <Typography variant="body2">Configs</Typography>
                                                </Box>
                                            </Box>
                                        </AccordionSummary>
                                        <AccordionDetails></AccordionDetails>
                                    </Accordion>
                                </Box>
                                <Box mt={1}>
                                    <Accordion sx={{ minHeight: '0' }} variant="outlined">
                                        <AccordionSummary sx={{ margin: 0 }} expandIcon={<ChevronDown />}>
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    width: '100%',
                                                }}
                                            >
                                                <Box>
                                                    <Typography variant="body2">Files / Logs</Typography>
                                                </Box>
                                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                    <FormControlLabel
                                                        control={
                                                            <Switch
                                                                size="small"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                }}
                                                            />
                                                        }
                                                        label="Show All"
                                                        slotProps={{
                                                            typography: {
                                                                variant: 'caption',
                                                            },
                                                        }}
                                                    />
                                                </Box>
                                            </Box>
                                        </AccordionSummary>
                                        <AccordionDetails sx={{ p: 0 }}>
                                            <Box
                                                sx={{
                                                    fontFamily: 'Monaco',
                                                    fontSize: '10px',
                                                    overflow: 'auto',
                                                    paddingX: 2,
                                                    whiteSpace: 'preserve-breaks',
                                                }}
                                            >
                                                INFO: Environment variable SINGULARITY_BINDPATH is set, but
                                                APPTAINER_BINDPATH is preferred INFO: Environment variable
                                                SINGULARITY_DOCKER_PASSWORD is set, but APPTAINER_DOCKER_PASSWORD is
                                                preferred INFO: Environment variable SINGULARITY_DOCKER_USERNAME is set,
                                                but APPTAINER_DOCKER_USERNAME is preferred WARNING: SINGULARITY_CACHEDIR
                                                and APPTAINER_CACHEDIR have different values, using the latter INFO:
                                                Converting OCI blobs to SIF format INFO: Starting build... Getting image
                                                source signatures Copying blob
                                                sha256:df86cb4749973e534aa81101546fb2ab2fe68173b329aadaf95b205e066838d1
                                                Copying blob
                                                sha256:8a628cdd7ccc83e90e5a95888fcb0ec24b991141176c515ad101f12d6433eb96
                                                Copying blob
                                                sha256:fcc78f5313aaeb803973d1c97a39d7ce576e349a2cc44fc655bf99c939389496
                                                Copying blob
                                                sha256:c96cb1c893456d3b64ac93cbebba12262429b64eca53584506f09ae223d1efe8
                                                Copying blob
                                                sha256:29e6ce9bbfedce1cc78818c9d0632f7e6f06c35278be1c3b0d979cd2b6b6c26b
                                                Copying config
                                                sha256:fb0972962b818bf7b3712acc499da6dba1e630f04ac3ef35cef14b84e40ed0fa
                                                Writing manifest to image destination Storing signatures 2025/05/20
                                                20:56:26 info unpack layer:
                                                sha256:8a628cdd7ccc83e90e5a95888fcb0ec24b991141176c515ad101f12d6433eb96
                                                2025/05/20 20:56:26 info unpack layer:
                                                sha256:c96cb1c893456d3b64ac93cbebba12262429b64eca53584506f09ae223d1efe8
                                                2025/05/20 20:56:26 info unpack layer:
                                                sha256:fcc78f5313aaeb803973d1c97a39d7ce576e349a2cc44fc655bf99c939389496
                                                2025/05/20 20:56:27 info unpack layer:
                                                sha256:29e6ce9bbfedce1cc78818c9d0632f7e6f06c35278be1c3b0d979cd2b6b6c26b
                                                2025/05/20 20:56:27 info unpack layer:
                                                sha256:df86cb4749973e534aa81101546fb2ab2fe68173b329aadaf95b205e066838d1
                                                INFO: Creating SIF file... INFO: Environment variable
                                                SINGULARITYENV_MCR_CACHE_ROOT is set, but APPTAINERENV_MCR_CACHE_ROOT is
                                                preferred
                                            </Box>
                                        </AccordionDetails>
                                    </Accordion>
                                </Box>
                                <Box mt={1}>
                                    <Tabs value={1} variant="fullWidth">
                                        <Tab value={0} label="Inputs" />
                                        <Tab value={1} label="Outputs" />
                                    </Tabs>
                                </Box>
                            </StepContent>
                        </Step>
                    </Stepper>
                </Box>
            </Box>
        </Box>
    );
}

export default ProjectProcesses;
