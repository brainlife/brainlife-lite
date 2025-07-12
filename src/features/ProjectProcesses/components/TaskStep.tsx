import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    FormControlLabel,
    IconButton,
    LinearProgress,
    Step,
    StepContent,
    StepLabel,
    StepProps,
    Switch,
    Tab,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableRow,
    Tabs,
    Tooltip,
    Typography,
} from '@mui/material';
import {
    CheckCircle2,
    ChevronDown,
    ChevronLeft,
    ChevronUp,
    Database,
    MinusCircle,
    PlusIcon,
    RotateCw,
    Shield,
    TrashIcon,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';

function TaskStep({
    defaultExpanded,
    taskName,
    status,
    branchName,
    version,
    ...stepProps
}: {
    defaultExpanded: boolean;
    taskName: string;
    status: 'success' | 'in-progress';
    branchName: string;
    version: string;
} & StepProps) {
    const [expanded, setExpanded] = useState(defaultExpanded);

    return (
        <Step expanded={expanded} active={false} className="MuiActive" disabled={false} {...stepProps}>
            <StepLabel
                slotProps={{
                    stepIcon: {
                        className: 'Mui-active',
                        icon:
                            status === 'success' ? (
                                <CheckCircle2 color="green" />
                            ) : (
                                <CircularProgress size={18} color="info" style={{ padding: '4px' }} />
                            ),
                    },
                }}
            >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '90%' }}>
                        <Box style={{ width: '40px' }}>
                            <IconButton size="small">
                                <ChevronLeft size={18} />
                            </IconButton>
                        </Box>
                        <Box sx={{ flexGrow: 1 }}>
                            <Typography variant="body1" color={status === 'success' ? 'success.main' : 'info.dark'}>
                                {taskName} (2/3)
                            </Typography>
                            <Chip label={branchName} size="small" sx={{ fontSize: '12px' }} />
                            <Chip label={version} size="small" sx={{ ml: 1, fontSize: '12px' }} />
                        </Box>
                        <Box style={{ width: '40px' }}>
                            {/* <IconButton size="small">
                                <ChevronRight size={18} />
                            </IconButton> */}
                        </Box>
                    </Box>
                    <Box>
                        <IconButton size="small" onClick={() => setExpanded(!expanded)}>
                            {expanded ? <ChevronUp /> : <ChevronDown />}
                        </IconButton>
                    </Box>
                </Box>
            </StepLabel>
            <StepContent>
                {status === 'success' ? (
                    <Alert severity="success" sx={{ padding: '0px 8px' }}>
                        <Box sx={{ display: 'flex' }}>
                            <Box>
                                <Typography variant="caption" sx={{ lineHeight: 'normal' }}>
                                    Successfully completed in 22.80 mins on quartz @ IU
                                </Typography>
                            </Box>
                            <Box sx={{ display: 'flex' }}>
                                <Box>
                                    <IconButton size="small" sx={{ bgcolor: 'primary.main', color: 'white' }}>
                                        <RotateCw size={14} />
                                    </IconButton>
                                </Box>
                                <Box>
                                    <IconButton size="small" sx={{ bgcolor: 'primary.main', color: 'white', ml: 1 }}>
                                        <TrashIcon size={14} />
                                    </IconButton>
                                </Box>
                            </Box>
                        </Box>
                    </Alert>
                ) : (
                    <Box sx={{ display: 'flex', mt: 1 }}>
                        <Box sx={{ flexGrow: 1, marginRight: '1rem' }}>
                            <LinearProgress value={78} variant="determinate" />
                            <Typography
                                variant="body2"
                                sx={{ fontSize: '10px', lineHeight: 'normal', mt: 1 }}
                                className="line-clamp-1"
                            >
                                Synchronizing dependent task directory from Stager to quartz @ IU. Stage from archive
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex' }}>
                            <IconButton size="small" sx={{ bgcolor: 'primary.main', color: 'white' }}>
                                <RotateCw size={14} />
                            </IconButton>
                            <IconButton size="small" sx={{ bgcolor: 'primary.main', color: 'white', ml: 1 }}>
                                <TrashIcon size={14} />
                            </IconButton>
                        </Box>
                    </Box>
                )}
                <Box sx={{ mt: 2 }}>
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
                        <AccordionDetails>
                            <TableContainer>
                                <Table size="small">
                                    <TableBody>
                                        <TableRow sx={{ fontFamily: 'Monaco', fontSize: '12px' }}>
                                            <TableCell sx={{ fontFamily: 'inherit', fontSize: 'inherit' }}>
                                                reorient
                                            </TableCell>
                                            <TableCell sx={{ fontFamily: 'inherit', fontSize: 'inherit' }}>
                                                true
                                            </TableCell>
                                        </TableRow>
                                        <TableRow sx={{ fontFamily: 'Monaco', fontSize: '12px' }}>
                                            <TableCell sx={{ fontFamily: 'inherit', fontSize: 'inherit' }}>
                                                crop
                                            </TableCell>
                                            <TableCell sx={{ fontFamily: 'inherit', fontSize: 'inherit' }}>
                                                true
                                            </TableCell>
                                        </TableRow>
                                        <TableRow sx={{ fontFamily: 'Monaco', fontSize: '12px' }}>
                                            <TableCell sx={{ fontFamily: 'inherit', fontSize: 'inherit' }}>
                                                bias
                                            </TableCell>
                                            <TableCell sx={{ fontFamily: 'inherit', fontSize: 'inherit' }}>
                                                true
                                            </TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </TableContainer>
                            <Button fullWidth size="small" sx={{ mt: 2 }}>
                                <PlusIcon /> See Advanced Configs
                            </Button>
                        </AccordionDetails>
                    </Accordion>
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
                                INFO: Environment variable SINGULARITY_BINDPATH is set, but APPTAINER_BINDPATH is
                                preferred INFO: Environment variable SINGULARITY_DOCKER_PASSWORD is set, but
                                APPTAINER_DOCKER_PASSWORD is preferred INFO: Environment variable
                                SINGULARITY_DOCKER_USERNAME is set, but APPTAINER_DOCKER_USERNAME is preferred WARNING:
                                SINGULARITY_CACHEDIR and APPTAINER_CACHEDIR have different values, using the latter
                                INFO: Converting OCI blobs to SIF format INFO: Starting build... Getting image source
                                signatures Copying blob
                                sha256:df86cb4749973e534aa81101546fb2ab2fe68173b329aadaf95b205e066838d1 Copying blob
                                sha256:8a628cdd7ccc83e90e5a95888fcb0ec24b991141176c515ad101f12d6433eb96 Copying blob
                                sha256:fcc78f5313aaeb803973d1c97a39d7ce576e349a2cc44fc655bf99c939389496 Copying blob
                                sha256:c96cb1c893456d3b64ac93cbebba12262429b64eca53584506f09ae223d1efe8 Copying blob
                                sha256:29e6ce9bbfedce1cc78818c9d0632f7e6f06c35278be1c3b0d979cd2b6b6c26b Copying config
                                sha256:fb0972962b818bf7b3712acc499da6dba1e630f04ac3ef35cef14b84e40ed0fa Writing manifest
                                to image destination Storing signatures 2025/05/20 20:56:26 info unpack layer:
                                sha256:8a628cdd7ccc83e90e5a95888fcb0ec24b991141176c515ad101f12d6433eb96 2025/05/20
                                20:56:26 info unpack layer:
                                sha256:c96cb1c893456d3b64ac93cbebba12262429b64eca53584506f09ae223d1efe8 2025/05/20
                                20:56:26 info unpack layer:
                                sha256:fcc78f5313aaeb803973d1c97a39d7ce576e349a2cc44fc655bf99c939389496 2025/05/20
                                20:56:27 info unpack layer:
                                sha256:29e6ce9bbfedce1cc78818c9d0632f7e6f06c35278be1c3b0d979cd2b6b6c26b 2025/05/20
                                20:56:27 info unpack layer:
                                sha256:df86cb4749973e534aa81101546fb2ab2fe68173b329aadaf95b205e066838d1 INFO: Creating
                                SIF file... INFO: Environment variable SINGULARITYENV_MCR_CACHE_ROOT is set, but
                                APPTAINERENV_MCR_CACHE_ROOT is preferred
                            </Box>
                        </AccordionDetails>
                    </Accordion>
                </Box>
                <Box mt={1}>
                    <Tabs value={1} variant="fullWidth" sx={{ minHeight: '0px !important' }}>
                        <Tab
                            value={0}
                            label="Inputs"
                            sx={{ fontSize: '12px', minHeight: '0px', padding: '8px 10px !important' }}
                        />
                        <Tab
                            value={1}
                            label="Outputs"
                            sx={{ fontSize: '12px', minHeight: '0px', padding: '8px 10px !important' }}
                        />
                    </Tabs>
                    <Box>
                        <Accordion sx={{ mt: 1 }}>
                            <AccordionSummary
                                slotProps={{ content: { sx: { margin: 0 } } }}
                                expandIcon={<ChevronDown />}
                            >
                                <Box sx={{ display: 'flex' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mr: 1 }}>
                                        <Tooltip title="This data was validated and archived." placement="left">
                                            <Box mr="1" display="flex" alignItems="center">
                                                <Database size={16} color="green" />
                                                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                                    <Shield size={10} color="green" style={{ marginBottom: '4px' }} />
                                                    <CheckCircle2 size={10} color="green" />
                                                </Box>
                                            </Box>
                                        </Tooltip>
                                    </Box>
                                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                        <Typography variant="body2">1001 / 1</Typography>
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <Typography sx={{ fontSize: '12px' }}>mask</Typography>
                                            <Box>
                                                <Typography
                                                    sx={{
                                                        fontSize: '8px',
                                                        lineHeight: 'normal',
                                                        marginLeft: '4px',
                                                        backgroundColor: 'info.main',
                                                        color: 'white',
                                                        padding: '0px 4px',
                                                        borderRadius: '4px',
                                                    }}
                                                >
                                                    preprocessed
                                                </Typography>
                                            </Box>
                                            <Box>
                                                <Typography
                                                    sx={{
                                                        fontSize: '8px',
                                                        lineHeight: 'normal',
                                                        marginLeft: '4px',
                                                        backgroundColor: 'info.main',
                                                        color: 'white',
                                                        padding: '0px 4px',
                                                        borderRadius: '4px',
                                                    }}
                                                >
                                                    ACPC_ALIGNED
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Box>
                                </Box>
                            </AccordionSummary>
                            <AccordionDetails>
                                ...show validation data here like images, charts, and anything else relevant to the
                                datatype
                            </AccordionDetails>
                        </Accordion>
                        <Accordion sx={{ mt: 1 }}>
                            <AccordionSummary
                                slotProps={{ content: { sx: { margin: 0 } } }}
                                expandIcon={<ChevronDown />}
                            >
                                <Box sx={{ display: 'flex' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mr: 1 }}>
                                        <Tooltip title="This data was archived." placement="left">
                                            <Box mr="1" display="flex" alignItems="center">
                                                <Database size={16} color="green" />
                                                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                                    <CheckCircle2 size={10} color="green" />
                                                </Box>
                                            </Box>
                                        </Tooltip>
                                    </Box>
                                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                        <Typography variant="body2">1001 / 1</Typography>
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <Typography sx={{ fontSize: '12px' }}>surface/vertices</Typography>
                                        </Box>
                                    </Box>
                                </Box>
                            </AccordionSummary>
                            <AccordionDetails>
                                ...show validation data here like images, charts, and anything else relevant to the
                                datatype
                            </AccordionDetails>
                        </Accordion>
                        <Accordion sx={{ mt: 1 }}>
                            <AccordionSummary
                                slotProps={{ content: { sx: { margin: 0 } } }}
                                expandIcon={<ChevronDown />}
                            >
                                <Box sx={{ display: 'flex' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mr: 1 }}>
                                        <Tooltip title="This data was not archived." placement="left">
                                            <Box mr="1" display="flex" alignItems="center">
                                                <Database size={16} color="black" />
                                                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                                    <MinusCircle size={10} color="black" />
                                                </Box>
                                            </Box>
                                        </Tooltip>
                                    </Box>
                                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                        <Typography variant="body2">1001 / 1</Typography>
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <Typography sx={{ fontSize: '12px' }}>surface/data</Typography>
                                        </Box>
                                    </Box>
                                </Box>
                            </AccordionSummary>
                            <AccordionDetails>
                                ...show validation data here like images, charts, and anything else relevant to the
                                datatype
                            </AccordionDetails>
                        </Accordion>
                        <Accordion sx={{ mt: 1 }}>
                            <AccordionSummary
                                slotProps={{ content: { sx: { margin: 0 } } }}
                                expandIcon={<ChevronDown />}
                            >
                                <Box sx={{ display: 'flex' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mr: 1 }}>
                                        <Tooltip title="There was an error archiving this data" placement="left">
                                            <Box mr="1" display="flex" alignItems="center">
                                                <Database size={16} color="red" />
                                                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                                    <XCircle size={10} color="red" />
                                                </Box>
                                            </Box>
                                        </Tooltip>
                                    </Box>
                                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                        <Typography variant="body2">1001 / 1</Typography>
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <Typography sx={{ fontSize: '12px' }}>parcellation/volume</Typography>
                                            <Box>
                                                <Typography
                                                    sx={{
                                                        fontSize: '8px',
                                                        lineHeight: 'normal',
                                                        marginLeft: '4px',
                                                        backgroundColor: 'info.main',
                                                        color: 'white',
                                                        padding: '0px 4px',
                                                        borderRadius: '4px',
                                                    }}
                                                >
                                                    SUPRATENTORIAL
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Box>
                                </Box>
                            </AccordionSummary>
                            <AccordionDetails>
                                ...show validation data here like images, charts, and anything else relevant to the
                                datatype
                            </AccordionDetails>
                        </Accordion>
                    </Box>
                </Box>
            </StepContent>
        </Step>
    );
}

export default TaskStep;
