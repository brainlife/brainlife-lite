import LogFile from '@/components/TaskFiles/LogFile';
import TaskFiles from '@/components/TaskFiles/TaskFiles';
import { taskFileQueries } from '@/hooks/taskFileQueries';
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
import { useQuery } from '@tanstack/react-query';
import { ChevronDown } from 'lucide-react';
import { useMemo, useState } from 'react';

function SidePanelTaskRunLogs({ appTask }: { appTask: ITask }) {
    const [advanced, setAdvanced] = useState(false);
    const { data } = useQuery(taskFileQueries.list(appTask._id, ''));

    const defaultLogFile = useMemo(() => {
        if (!data || data.length === 0) return null;
        const foundFiles = data.filter((file) => file.filename?.includes('slurm') && file.filename?.endsWith('.err'));
        console.log({ foundFiles });

        return foundFiles[0];
        // foundFiles.sort(a, b => new Date(b.attrs?.mtime || 0) - new Date(a.attrs?.mtime || 0));

        // if (!foundFile) return null;
        // return foundFile;
    }, [data]);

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
                        {/* If defaultLogFile is null, then we dont show this because it is advanced by default */}
                        {defaultLogFile !== null && (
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
                        )}
                    </Box>
                </AccordionSummary>
                <AccordionDetails>
                    <Box>
                        {defaultLogFile === null || advanced ? (
                            <TaskFiles taskId={appTask._id} />
                        ) : (
                            <LogFile taskId={appTask._id} fileName={defaultLogFile?.filename} />
                        )}
                    </Box>
                </AccordionDetails>
            </Accordion>
        </Box>
    );
}

export default SidePanelTaskRunLogs;
