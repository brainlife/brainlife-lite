import DisplayTaskConfigs from '@/domains/taskRun/DisplayTaskConfigs';
import { appQueries } from '@/domains/app/appQueries';
import { ITask } from '@/domains/instance/Instance.model';
import { Accordion, AccordionDetails, AccordionSummary, Box, CircularProgress, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown } from 'lucide-react';

function SidePanelRunConfigs({ task }: { task: ITask }) {
    const { data, isLoading } = useQuery(appQueries.detail(task?.config?._app));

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
                    <DisplayTaskConfigs originalAppConfig={data?.config} newRuleOrTaskConfig={task.config} />
                )}
            </AccordionDetails>
        </Accordion>
    );
}

export default SidePanelRunConfigs;
