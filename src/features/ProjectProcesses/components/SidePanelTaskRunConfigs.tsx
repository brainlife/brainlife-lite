import DisplayTaskConfigs from '@/components/DisplayTaskConfigs';
import useGetAppById from '@/hooks/useGetAppById';
import { ITask } from '@/models/Instance.model';
import { getId } from '@/utils/common';
import { Accordion, AccordionDetails, AccordionSummary, Box, CircularProgress, Typography } from '@mui/material';
import { ChevronDown } from 'lucide-react';

function SidePanelRunConfigs({ appTask }: { appTask: ITask }) {
    const { data, isLoading } = useGetAppById(getId(appTask.config?._app));

    return (
        <Accordion disableGutters sx={{ minHeight: '0px', borderBottom: 'none' }} variant="outlined">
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
                        <Typography variant="body2">Configs</Typography>
                    </Box>
                </Box>
            </AccordionSummary>
            <AccordionDetails>
                {isLoading ? (
                    <CircularProgress size={18} />
                ) : (
                    <DisplayTaskConfigs appConfig={data?.config} ruleOrTaskConfig={appTask.config} />
                )}
            </AccordionDetails>
        </Accordion>
    );
}

export default SidePanelRunConfigs;
