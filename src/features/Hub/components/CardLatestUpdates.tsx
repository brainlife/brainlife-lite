import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Divider,
    Icon,
    Link,
    Paper,
    Typography,
} from '@mui/material';
import { Activity, CheckCircle, ChevronDown, LoaderCircle, XCircle } from 'lucide-react';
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
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            {statusCounts.finished !== undefined && statusCounts.finished > 0 && (
                <Link
                    component={Typography}
                    variant="body2"
                    sx={{
                        fontSize: '12px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        color: 'success.main',
                        whiteSpace: 'nowrap',
                    }}
                    underline="hover"
                >
                    <CheckCircle size={14} style={{ marginRight: '4px' }} />
                    {statusCounts.finished} finished
                </Link>
            )}
            {statusCounts.running !== undefined && statusCounts.running > 0 && (
                <Link
                    component={Typography}
                    variant="body2"
                    sx={{
                        fontSize: '12px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        color: 'info.main',
                        whiteSpace: 'nowrap',
                    }}
                    underline="hover"
                >
                    <LoaderCircle size={14} style={{ marginRight: '4px' }} />
                    {statusCounts.running} running
                </Link>
            )}
            {statusCounts.failed !== undefined && statusCounts.failed > 0 && (
                <Link
                    component={Typography}
                    variant="body2"
                    sx={{
                        fontSize: '12px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        color: 'error.main',
                        whiteSpace: 'nowrap',
                    }}
                    underline="hover"
                >
                    <XCircle size={14} style={{ marginRight: '4px' }} />
                    {statusCounts.failed} failed
                </Link>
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
                                height: 'calc(100% - 42px)',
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
                                    minHeight: '55px',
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
                    pr: 1,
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
                            <Box key={updateIdx}>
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
