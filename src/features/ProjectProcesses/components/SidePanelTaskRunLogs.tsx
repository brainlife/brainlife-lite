import { ITask } from '@/models/Instance.model';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    FormControlLabel,
    Switch,
    Typography,
} from '@mui/material';
import { ChevronDown, Wrench } from 'lucide-react';
import { useState } from 'react';

function SidePanelTaskRunLogs({ appTask }: { appTask: ITask }) {
    const [advanced, setAdvanced] = useState(false);

    return (
        <Box>
            <Accordion
                disableGutters
                sx={{ minHeight: '0', borderTopLeftRadius: '0px !important', borderTopRightRadius: '0px !important' }}
                variant="outlined"
            >
                <AccordionSummary
                    sx={{ minHeight: '0px' }}
                    slotProps={{ content: { sx: { marginY: '8px' } } }}
                    expandIcon={<ChevronDown />}
                >
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            width: '100%',
                        }}
                    >
                        <Box>
                            <Typography variant="body2">Logs</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <FormControlLabel
                                control={
                                    <Switch
                                        size="small"
                                        value={advanced}
                                        onChange={(e) => setAdvanced(e.target.checked)}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                        }}
                                    />
                                }
                                label="Advanced"
                                slotProps={{
                                    typography: {
                                        variant: 'caption',
                                        sx: {
                                            color: advanced ? 'primary.dark' : 'grey',
                                        },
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
                        <Typography
                            sx={{ display: 'flex', alignItems: 'center', color: 'warning.main' }}
                            variant="caption"
                            marginBottom="0.5rem"
                        >
                            <Wrench size={18} style={{ marginRight: '8px' }} /> Work in progress: Please come back later
                        </Typography>
                    </Box>
                </AccordionDetails>
            </Accordion>
        </Box>
    );
}

export default SidePanelTaskRunLogs;
