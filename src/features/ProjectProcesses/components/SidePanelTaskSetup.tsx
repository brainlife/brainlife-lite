import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Button,
    CircularProgress,
    Typography,
} from '@mui/material';
import { CheckCircle2, ChevronDown, Download, Eye } from 'lucide-react';

function SidePanelTaskSetup() {
    return (
        <Box>
            <Accordion sx={{ minHeight: '0px', borderBottom: 'none' }} disableGutters variant="outlined">
                <AccordionSummary
                    sx={{ minHeight: '0px', paddingX: '8px' }}
                    slotProps={{ content: { sx: { marginY: '8px' } } }}
                    expandIcon={<ChevronDown />}
                >
                    <CheckCircle2 color="green" size={20} style={{ marginRight: '4px' }} />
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
                                    padding: '2px 4px',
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
                                    padding: '2px 4px',
                                    borderRadius: '4px',
                                }}
                            >
                                ACPC_ALIGNED
                            </Typography>
                        </Box>
                    </Box>
                </AccordionSummary>
                <AccordionDetails>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Button variant="outlined" sx={{ fontSize: '10px', width: '32%' }}>
                            Details
                        </Button>
                        <Button variant="outlined" sx={{ fontSize: '10px', width: '32%' }}>
                            <Download size={14} style={{ marginRight: '4px' }} />
                            Download
                        </Button>
                        <Button variant="outlined" sx={{ fontSize: '10px', width: '32%' }}>
                            <Eye size={14} style={{ marginRight: '4px' }} />
                            Visualize
                            <ChevronDown size={14} style={{ marginLeft: '4px' }} />
                        </Button>
                    </Box>
                </AccordionDetails>
            </Accordion>
            <Accordion sx={{ minHeight: '0px' }} variant="outlined" disableGutters>
                <AccordionSummary
                    sx={{ minHeight: '0px', paddingX: '8px' }}
                    slotProps={{ content: { sx: { marginY: '8px' } } }}
                    expandIcon={<ChevronDown />}
                >
                    <CircularProgress color="info" size={16} style={{ marginRight: '4px' }} />
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography sx={{ fontSize: '12px' }}>anat/t1w</Typography>
                        <Box>
                            <Typography
                                sx={{
                                    fontSize: '8px',
                                    lineHeight: 'normal',
                                    marginLeft: '4px',
                                    backgroundColor: 'info.main',
                                    color: 'white',
                                    padding: '2px 4px',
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
                                    padding: '2px 4px',
                                    borderRadius: '4px',
                                }}
                            >
                                ACPC_ALIGNED
                            </Typography>
                        </Box>
                    </Box>
                </AccordionSummary>
                <AccordionDetails>
                    <Box>
                        <Typography
                            variant="body2"
                            sx={{ fontFamily: 'monaco', fontSize: '10px', whiteSpace: 'pre-wrap' }}
                        >
                            Starting up service...
                        </Typography>
                    </Box>
                </AccordionDetails>
            </Accordion>
        </Box>
    );
}

export default SidePanelTaskSetup;
