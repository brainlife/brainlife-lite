import { ITask } from '@/models/Instance.model';
import { Box, Button, ButtonGroup } from '@mui/material';
import { useState } from 'react';

function SidePanelTaskRunInputOutputs({ appTask }: { appTask: ITask }) {
    const [selectedView, setSelectedView] = useState<'inputs' | 'outputs'>('outputs');

    return (
        <Box>
            <ButtonGroup fullWidth size="small" disableElevation>
                <Button
                    onClick={() => setSelectedView('inputs')}
                    variant={selectedView === 'inputs' ? 'contained' : 'outlined'}
                    sx={{ borderBottomLeftRadius: 0, fontSize: '12px' }}
                >
                    Inputs
                </Button>
                <Button
                    onClick={() => setSelectedView('outputs')}
                    variant={selectedView === 'outputs' ? 'contained' : 'outlined'}
                    sx={{ borderBottomRightRadius: 0, fontSize: '12px' }}
                >
                    Outputs
                </Button>
            </ButtonGroup>
            <Box>
                {/* {selectedView === 'inputs' ? (
                    <>
                        {appTask.config?._inputs?.map((input) => {
                            <SidePanelTaskAppInputs key={input.id} input={input} />;
                        })}
                    </>
                ) : (
                    <>
                        {appTask.config?._outputs?.map((output) => {
                            <SidePanelTaskAppOutputs key={output.id} />;
                        })}
                    </>
                )} */}
                {/* <Accordion
                    disableGutters
                    variant="outlined"
                    sx={{ borderBottom: 'none', borderTop: 'none', borderRadius: '0px !important' }}
                >
                    <AccordionSummary slotProps={{ content: { sx: { margin: 0 } } }} expandIcon={<ChevronDown />}>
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
                        ...show validation data here like images, charts, and anything else relevant to the datatype
                    </AccordionDetails>
                </Accordion>
                <Accordion disableGutters variant="outlined" sx={{ borderBottom: 'none' }}>
                    <AccordionSummary slotProps={{ content: { sx: { margin: 0 } } }} expandIcon={<ChevronDown />}>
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
                        ...show validation data here like images, charts, and anything else relevant to the datatype
                    </AccordionDetails>
                </Accordion>
                <Accordion disableGutters variant="outlined" sx={{ borderBottom: 'none' }}>
                    <AccordionSummary slotProps={{ content: { sx: { margin: 0 } } }} expandIcon={<ChevronDown />}>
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
                        ...show validation data here like images, charts, and anything else relevant to the datatype
                    </AccordionDetails>
                </Accordion>
                <Accordion disableGutters variant="outlined">
                    <AccordionSummary slotProps={{ content: { sx: { margin: 0 } } }} expandIcon={<ChevronDown />}>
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
                        ...show validation data here like images, charts, and anything else relevant to the datatype
                    </AccordionDetails>
                </Accordion> */}
            </Box>
        </Box>
    );
}

export default SidePanelTaskRunInputOutputs;
