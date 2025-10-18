import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Badge,
    Box,
    Divider,
    Icon,
    IconButton,
    Link,
    Paper,
    Tooltip,
    Typography,
} from '@mui/material';
import { Activity, ChevronDown, CircleCheck, LoaderCircle, XCircle } from 'lucide-react';
import { useState } from 'react';
import './Card.styles.css';

interface TaskStatusCounts {
    running?: number;
    failed?: number;
    finished?: number;
}

interface UpdateItem {
    name: string;
    project?: string;
    statusCounts?: TaskStatusCounts;
    children?: UpdateItem[];
}

interface DateGroup {
    date: string;
    updates: UpdateItem[];
}

const activityData: DateGroup[] = [
    {
        date: 'Today',
        updates: [
            {
                name: 'Structural Analysis Pipeline',
                project: 'NKI',
                children: [
                    {
                        name: 'FreeSurfer Segmentation',
                        statusCounts: { running: 2, finished: 5, failed: 1 },
                    },
                    {
                        name: 'Brain Extraction',
                        statusCounts: { finished: 8 },
                    },
                    {
                        name: 'T1w Alignment',
                        statusCounts: { running: 3, finished: 2 },
                    },
                ],
            },
            {
                name: 'Diffusion Tensor Imaging',
                project: 'A dorso-ventral attention network in the human brain',
                statusCounts: { finished: 30, running: 3, failed: 1 },
            },
            {
                name: 'DWI Preprocessing',
                project: 'O3D',
                statusCounts: { running: 4, finished: 12, failed: 2 },
            },
            {
                name: 'Surface Reconstruction',
                project: 'Phenomics LA5c Study',
                statusCounts: { finished: 25, failed: 2 },
            },
            {
                name: 'Cortical Thickness Analysis',
                project: 'Project 1',
                statusCounts: { finished: 18, failed: 1 },
            },
            {
                name: 'Surface Reconstruction',
                project: 'DIPY workflows test project',
                statusCounts: { finished: 25, failed: 2 },
            },
            {
                name: 'Diffusion Tensor Imaging',
                project: 'TAPAS',
                statusCounts: { finished: 30 },
            },
            {
                name: 'Cortical Thickness Analysis',
                project: 'MELODIC',
                statusCounts: { finished: 18, failed: 1 },
            },
        ],
    },
    {
        date: 'Yesterday',
        updates: [
            {
                name: 'Connectome Generation',
                project: 'LONI Connectome',
                children: [
                    {
                        name: 'Tractography',
                        statusCounts: { finished: 15, failed: 1 },
                    },
                    {
                        name: 'Network Analysis',
                        statusCounts: { finished: 10 },
                    },
                ],
            },
            {
                name: 'fMRI Analysis',
                project: 'Untitled Project',
                statusCounts: { finished: 20, failed: 3 },
            },
        ],
    },
    {
        date: 'Last 7 Days',
        updates: [
            {
                name: 'Quality Control Suite',
                project: 'Untitled Project',
                statusCounts: { finished: 45, failed: 5 },
            },
            {
                name: 'Multi-subject Registration',
                project: 'Untitled Project',
                children: [
                    {
                        name: 'FSL Anat (T1w)',
                        statusCounts: { finished: 10 },
                    },
                    {
                        name: 'FSL Anat (T2w)',
                        statusCounts: { finished: 9, failed: 1 },
                    },
                ],
            },
            {
                name: 'Surface Reconstruction',
                project: 'Brainnetome fMRI Toolkit',
                statusCounts: { finished: 25, failed: 2 },
            },
            {
                name: 'Diffusion Tensor Imaging',
                project: "FMRIB's Enhanced Segmentation and Registration Toolkit",
                statusCounts: { finished: 30 },
            },
            {
                name: 'Cortical Thickness Analysis',
                project: 'Human Connectome Project',
                statusCounts: { finished: 18, failed: 1 },
            },
        ],
    },
];

function StatusButtons({ statusCounts }: { statusCounts: TaskStatusCounts }) {
    return (
        <Box sx={{ display: 'flex' }}>
            {statusCounts.finished !== undefined && statusCounts.finished > 0 && (
                <Box>
                    <Tooltip title={`${statusCounts.finished} new task(s) finished`} placement="top">
                        <IconButton color="success" size="small">
                            <Badge
                                badgeContent={statusCounts.finished}
                                color="success"
                                slotProps={{
                                    badge: {
                                        sx: {
                                            top: '-3px',
                                            right: '-3px',
                                            fontSize: '8px',
                                            padding: '0',
                                            height: '16px',
                                            minWidth: '16px',
                                        },
                                    },
                                }}
                            >
                                <CircleCheck size={20} />
                            </Badge>
                        </IconButton>
                    </Tooltip>
                </Box>
            )}
            {statusCounts.running !== undefined && statusCounts.running > 0 && (
                <Box>
                    <Tooltip title={`${statusCounts.running} new task(s) running`} placement="top">
                        <IconButton color="info" size="small">
                            <Badge
                                badgeContent={statusCounts.running}
                                color="info"
                                slotProps={{
                                    badge: {
                                        sx: {
                                            top: '-3px',
                                            right: '-3px',
                                            fontSize: '8px',
                                            padding: '0',
                                            height: '16px',
                                            minWidth: '16px',
                                        },
                                    },
                                }}
                            >
                                <LoaderCircle size={20} />
                            </Badge>
                        </IconButton>
                    </Tooltip>
                </Box>
            )}
            {statusCounts.failed !== undefined && statusCounts.failed > 0 && (
                <Box>
                    <Tooltip title={`${statusCounts.failed} new task(s) failed`} placement="top">
                        <IconButton color="error" size="small">
                            <Badge
                                badgeContent={statusCounts.failed}
                                color="error"
                                slotProps={{
                                    badge: {
                                        sx: {
                                            top: '-3px',
                                            right: '-3px',
                                            fontSize: '8px',
                                            padding: '0',
                                            height: '16px',
                                            minWidth: '16px',
                                        },
                                    },
                                }}
                            >
                                <XCircle size={20} />
                            </Badge>
                        </IconButton>
                    </Tooltip>
                </Box>
            )}
        </Box>
    );
}

function UpdateListItem({ update }: { update: UpdateItem }) {
    const [isExpanded, setIsExpanded] = useState(true);

    if (update.children && update.children.length > 0) {
        return (
            <Accordion
                disableGutters
                elevation={0}
                sx={{ mb: 1 }}
                expanded={isExpanded}
                onChange={() => setIsExpanded(!isExpanded)}
            >
                <AccordionSummary
                    expandIcon={<ChevronDown size={18} />}
                    sx={{
                        minHeight: '48px',
                        px: 2,
                        bgcolor: 'grey.100',
                        borderRadius: '4px',
                        zIndex: 1,
                        ':hover': {
                            bgcolor: 'grey.200',
                        },
                    }}
                >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography variant="body2" sx={{ flex: 1 }}>
                                {update.name}
                            </Typography>
                            <Link
                                component={Typography}
                                variant="body2"
                                color="text.secondary"
                                sx={{ fontSize: '12px', cursor: 'pointer', display: 'block' }}
                                underline="hover"
                            >
                                {update.project}
                            </Link>
                        </Box>
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '12px' }}>
                            {Math.floor(Math.random() * 100)} updates
                        </Typography>
                    </Box>
                </AccordionSummary>
                <AccordionDetails sx={{ pl: 4, pr: 0, py: 1 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        {/* Long part of the L shaped connector */}
                        <Box
                            sx={{
                                height: 'calc(100% - 37px)',
                                width: '2px',
                                position: 'absolute',
                                top: 0,
                                border: '1px solid transparent',
                                transform: isExpanded ? 'translateX(-400%) scaleY(1)' : 'translateX(-400%) scaleY(0)',
                                transition: '200ms ease-in-out',
                                borderLeftColor: 'var(--mui-palette-grey-300)',
                            }}
                        ></Box>
                        {update.children.map((child, idx) => (
                            <Box
                                key={idx}
                                sx={{
                                    display: 'flex',
                                    position: 'relative',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    px: 1.5,
                                    py: 0.5,
                                    border: '1px solid',
                                    borderColor: 'grey.200',
                                    bgcolor: 'white',
                                    borderRadius: '4px',
                                    minHeight: '45px',
                                    zIndex: 1,
                                    ':before': {
                                        content: '""',
                                        width: '16px',
                                        borderBottom: '1px solid',
                                        borderColor: 'var(--mui-palette-grey-300)',
                                        transform: 'translate(-180%, 0%)',
                                        backgroundColor: 'red',
                                        position: 'absolute',
                                        zIndex: 0,
                                    },
                                }}
                            >
                                <Link
                                    component={Typography}
                                    variant="body2"
                                    color="text.primary"
                                    underline="hover"
                                    sx={{ cursor: 'pointer', wordBreak: 'break-word' }}
                                >
                                    {child.name}
                                </Link>
                                {child.statusCounts && <StatusButtons statusCounts={child.statusCounts} />}
                            </Box>
                        ))}
                    </Box>
                </AccordionDetails>
            </Accordion>
        );
    }

    return (
        <Paper
            elevation={0}
            sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                p: 1.5,
                mb: 1,
                bgcolor: 'white',
                border: '1px solid',
                borderColor: 'grey.200',
                borderRadius: '4px',
            }}
        >
            <Box>
                <Typography
                    component={Link}
                    variant="body2"
                    color="text.primary"
                    underline="hover"
                    sx={{ cursor: 'pointer', display: 'block' }}
                >
                    {update.name}
                </Typography>
                <Typography
                    component={Link}
                    variant="body2"
                    color="text.secondary"
                    sx={{ fontSize: '12px', cursor: 'pointer', display: 'block' }}
                    underline="hover"
                >
                    {update.project}
                </Typography>
            </Box>
            <Box>{update.statusCounts && <StatusButtons statusCounts={update.statusCounts} />}</Box>
        </Paper>
    );
}

function CardLatestUpdates() {
    return (
        <Paper
            sx={{
                boxSizing: 'border-box',
                width: '100%',
                height: '100%',
                padding: '1rem',
                borderTop: '4px solid',
                borderTopColor: 'primary.main',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center' }} mb={2}>
                <Icon
                    sx={{
                        marginRight: '8px',
                        bgcolor: 'secondary.light',
                        padding: '4px',
                        borderRadius: '4px',
                    }}
                >
                    <Activity size={20} />
                </Icon>
                <Typography variant="h6">Latest Updates</Typography>
            </Box>
            <Divider />
            <Box
                sx={{
                    overflowY: 'auto',
                    px: 2,
                }}
                className="sleek-scrollbar"
            >
                {activityData.map((dateGroup, idx) => (
                    <Box key={idx}>
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                                py: 1.5,
                                mb: 1,
                                display: 'block',
                                textTransform: 'uppercase',
                                position: 'sticky',
                                top: 0,
                                bgcolor: 'white',
                                zIndex: 9,
                            }}
                        >
                            {dateGroup.date}
                        </Typography>
                        {dateGroup.updates.slice(0, 3).map((update, updateIdx) => (
                            <Box key={updateIdx} mb={2}>
                                <UpdateListItem update={update} />
                            </Box>
                        ))}
                        {dateGroup.updates.length > 3 && (
                            <Link
                                component="button"
                                variant="body2"
                                sx={{
                                    display: 'block',
                                    mt: 0.5,
                                    mb: 1,
                                    ml: 2,
                                    textDecoration: 'none',
                                    color: 'primary.main',
                                    fontWeight: 500,
                                    cursor: 'pointer',
                                    '&:hover': {
                                        textDecoration: 'underline',
                                    },
                                }}
                            >
                                See {dateGroup.updates.length - 3} more
                            </Link>
                        )}
                    </Box>
                ))}
            </Box>
        </Paper>
    );
}

export default CardLatestUpdates;
