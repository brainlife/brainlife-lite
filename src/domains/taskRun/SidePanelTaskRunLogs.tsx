import LogFile from './LogFile';
import TaskFiles from './TaskFiles';
import { taskFileQueries } from '@/domains/taskFile/taskFileQueries';
import { ITask } from '@/domains/instance/Instance.model';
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

function SidePanelTaskRunLogs({ task, token }: { task: ITask; token: string | undefined }) {
    const [advanced, setAdvanced] = useState(false);
    const { data } = useQuery(taskFileQueries.list(task._id, ''));

    const defaultLogFile = useMemo(() => {
        if (!data || data.length === 0) return null;
        const foundFiles = data.filter((file) => file.filename?.includes('slurm') && file.filename?.endsWith('.err'));

        return foundFiles[0];
        // foundFiles.sort(a, b => new Date(b.attrs?.mtime || 0) - new Date(a.attrs?.mtime || 0));

        // if (!foundFile) return null;
        // return foundFile;
    }, [data]);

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
                        <TaskFiles taskId={task._id} token={token} />
                    ) : (
                        <LogFile taskId={task._id} fileName={defaultLogFile?.filename} token={token} />
                    )}
                </Box>
            </AccordionDetails>
        </Accordion>
    );
}

export default SidePanelTaskRunLogs;
