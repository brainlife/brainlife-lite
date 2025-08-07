import { ITask } from '@/models/Instance.model';
import { Box } from '@mui/material';
import SidePanelTaskResultOutput from './SidePanelTaskResultOutput';
import { useMemo } from 'react';

function SidePanelTaskResults({ appTask, secondaryTasks }: { appTask: ITask; secondaryTasks: ITask[] }) {
    const outputs = useMemo(() => {
        return appTask.config?._outputs || [];
    }, [appTask.config?._outputs]);

    return (
        <Box>
            {outputs.map((output) => (
                <Box sx={{ marginBottom: '1rem' }} key={output.id}>
                    <SidePanelTaskResultOutput output={output} appTask={appTask} secondaryTasks={secondaryTasks} />
                </Box>
            ))}

            {/* <Accordion sx={{ minHeight: '0px' }} disableGutters variant="outlined">
                <AccordionSummary
                    sx={{ minHeight: '0px' }}
                    slotProps={{ content: { sx: { marginY: '8px' } } }}
                    expandIcon={<ChevronDown />}
                >
                    <Tooltip title="This data was validated and archived." placement="left">
                        <Box mr="1" display="flex" alignItems="center" sx={{ marginRight: '8px' }}>
                            <Database size={16} color="green" />
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                <Shield size={10} color="green" style={{ marginBottom: '4px' }} />
                                <CheckCircle2 size={10} color="green" />
                            </Box>
                        </Box>
                    </Tooltip>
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
                                debiased
                            </Typography>
                        </Box>
                    </Box>
                </AccordionSummary>
                <AccordionDetails>
                    <Box>
                        <Box sx={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between' }}>
                            <Button variant="outlined" sx={{ fontSize: '10px', width: '100%', marginRight: '1%' }}>
                                Details
                            </Button>
                            <Button variant="outlined" sx={{ fontSize: '10px', width: '100%', marginRight: '1%' }}>
                                <Download size={14} style={{ marginRight: '4px' }} />
                                Download
                            </Button>
                            <Button variant="outlined" sx={{ fontSize: '10px', width: '100%' }}>
                                <Eye size={14} style={{ marginRight: '4px' }} />
                                Visualize
                                <ChevronDown size={14} style={{ marginLeft: '4px' }} />
                            </Button>
                        </Box>
                        <Box>
                            <Accordion
                                disableGutters
                                defaultExpanded
                                sx={{ minHeight: '0px', border: 'none' }}
                                variant="outlined"
                            >
                                <AccordionSummary expandIcon={<ChevronDown />} sx={{ minHeight: '0px' }}>
                                    Validation
                                </AccordionSummary>
                                <AccordionDetails sx={{ border: 'none' }}>
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            flexWrap: 'wrap',
                                            gap: '8px',
                                            overflow: 'auto',
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                            <Typography variant="caption">Sagittal</Typography>
                                            <Box>
                                                <img src="https://brainlife.io/api/warehouse/secondary/687943db4900537cdf4b6014/acpc/secondary/x.png?at=eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJodHRwczovL2JyYWlubGlmZS5pby9hdXRoIiwiZXhwIjoxNzUzMTAzMDc5Ljk1OSwic2NvcGVzIjp7ImJyYWlubGlmZSI6WyJ1c2VyIiwiYWRtaW4iXSwid2FyZWhvdXNlIjpbImFkbWluIiwiZGF0YXR5cGUuY3JlYXRlIl0sImFtYXJldHRpIjpbImFkbWluIiwicmVzb3VyY2UuY3JlYXRlIl0sImF1dGgiOlsiYWRtaW4iXX0sInN1YiI6Mjc1OSwiaWQiOiI2NGQ2Nzc4ZWY3ZDJhMWYwZWRiNzFlOTgiLCJnaWRzIjpbMTkyNDQsMTkzMTMsMTkzMTQsMTkzMTcsMTkzODcsMTk1NDQsMTk1ODEsMTk2NzYsMjAxODQsMjA3MjAsMjExMDEsMjEzNDksMjE0ODksMjE3MzEsMjE3MzUsMjE5NTUsMjI3ODAsMjMxODUsMCwyMTA3Ml0sInByb2ZpbGUiOnsidXNlcm5hbWUiOiJuaWNvYWxlZSIsImVtYWlsIjoibmljb25hbDkwMkBnbWFpbC5jb20iLCJmdWxsbmFtZSI6Ik5pY2hvbGFzIExlZSIsImF1cCI6IjIwMjMtMDgtMjNUMjA6MTk6MjYuOTQ5WiJ9LCJpYXQiOjE3NTI4NDM4Nzl9.SGka5ZbdFX796G6XhOseminNhjfDr-qHoLeGWmv82DZghqJZelwfz3k8yZ1_so_GZ21NlUIIkz87tgptzvSYkgoSoWqQWdcBbN0yqqpj0Wuf_kJx7AEc3HcLdn5hRAVLY6CRXqvFlvxB4C3UOIxhmTicQywCORfSro0peRY_FFSb8AeJHzp6Va3Uw46t4VVsTEdjtgfIeI_AP0C-FTUkQM9N23qLJ97Ohebzql-R5OEf0oCW1WAj9fewKm_BI7S9M0CifLf43ymPzxOKa8GzqcRvzOSJZWtZpuBpAg1bBZzycud1l9BiiZLnUK7v1Kr6ArJpSpKx56CGEwoo-ijIQQ" />
                                            </Box>
                                        </Box>
                                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                            <Typography variant="caption">Coronal</Typography>
                                            <Box>
                                                <img src="https://brainlife.io/api/warehouse/secondary/687943db4900537cdf4b6014/acpc/secondary/y.png?at=eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJodHRwczovL2JyYWlubGlmZS5pby9hdXRoIiwiZXhwIjoxNzUzMTAzMDc5Ljk1OSwic2NvcGVzIjp7ImJyYWlubGlmZSI6WyJ1c2VyIiwiYWRtaW4iXSwid2FyZWhvdXNlIjpbImFkbWluIiwiZGF0YXR5cGUuY3JlYXRlIl0sImFtYXJldHRpIjpbImFkbWluIiwicmVzb3VyY2UuY3JlYXRlIl0sImF1dGgiOlsiYWRtaW4iXX0sInN1YiI6Mjc1OSwiaWQiOiI2NGQ2Nzc4ZWY3ZDJhMWYwZWRiNzFlOTgiLCJnaWRzIjpbMTkyNDQsMTkzMTMsMTkzMTQsMTkzMTcsMTkzODcsMTk1NDQsMTk1ODEsMTk2NzYsMjAxODQsMjA3MjAsMjExMDEsMjEzNDksMjE0ODksMjE3MzEsMjE3MzUsMjE5NTUsMjI3ODAsMjMxODUsMCwyMTA3Ml0sInByb2ZpbGUiOnsidXNlcm5hbWUiOiJuaWNvYWxlZSIsImVtYWlsIjoibmljb25hbDkwMkBnbWFpbC5jb20iLCJmdWxsbmFtZSI6Ik5pY2hvbGFzIExlZSIsImF1cCI6IjIwMjMtMDgtMjNUMjA6MTk6MjYuOTQ5WiJ9LCJpYXQiOjE3NTI4NDM4Nzl9.SGka5ZbdFX796G6XhOseminNhjfDr-qHoLeGWmv82DZghqJZelwfz3k8yZ1_so_GZ21NlUIIkz87tgptzvSYkgoSoWqQWdcBbN0yqqpj0Wuf_kJx7AEc3HcLdn5hRAVLY6CRXqvFlvxB4C3UOIxhmTicQywCORfSro0peRY_FFSb8AeJHzp6Va3Uw46t4VVsTEdjtgfIeI_AP0C-FTUkQM9N23qLJ97Ohebzql-R5OEf0oCW1WAj9fewKm_BI7S9M0CifLf43ymPzxOKa8GzqcRvzOSJZWtZpuBpAg1bBZzycud1l9BiiZLnUK7v1Kr6ArJpSpKx56CGEwoo-ijIQQ" />
                                            </Box>
                                        </Box>
                                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                            <Typography variant="caption">Axial</Typography>
                                            <Box>
                                                <img src="https://brainlife.io/api/warehouse/secondary/687943db4900537cdf4b6014/acpc/secondary/z.png?at=eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJodHRwczovL2JyYWlubGlmZS5pby9hdXRoIiwiZXhwIjoxNzUzMTAzMDc5Ljk1OSwic2NvcGVzIjp7ImJyYWlubGlmZSI6WyJ1c2VyIiwiYWRtaW4iXSwid2FyZWhvdXNlIjpbImFkbWluIiwiZGF0YXR5cGUuY3JlYXRlIl0sImFtYXJldHRpIjpbImFkbWluIiwicmVzb3VyY2UuY3JlYXRlIl0sImF1dGgiOlsiYWRtaW4iXX0sInN1YiI6Mjc1OSwiaWQiOiI2NGQ2Nzc4ZWY3ZDJhMWYwZWRiNzFlOTgiLCJnaWRzIjpbMTkyNDQsMTkzMTMsMTkzMTQsMTkzMTcsMTkzODcsMTk1NDQsMTk1ODEsMTk2NzYsMjAxODQsMjA3MjAsMjExMDEsMjEzNDksMjE0ODksMjE3MzEsMjE3MzUsMjE5NTUsMjI3ODAsMjMxODUsMCwyMTA3Ml0sInByb2ZpbGUiOnsidXNlcm5hbWUiOiJuaWNvYWxlZSIsImVtYWlsIjoibmljb25hbDkwMkBnbWFpbC5jb20iLCJmdWxsbmFtZSI6Ik5pY2hvbGFzIExlZSIsImF1cCI6IjIwMjMtMDgtMjNUMjA6MTk6MjYuOTQ5WiJ9LCJpYXQiOjE3NTI4NDM4Nzl9.SGka5ZbdFX796G6XhOseminNhjfDr-qHoLeGWmv82DZghqJZelwfz3k8yZ1_so_GZ21NlUIIkz87tgptzvSYkgoSoWqQWdcBbN0yqqpj0Wuf_kJx7AEc3HcLdn5hRAVLY6CRXqvFlvxB4C3UOIxhmTicQywCORfSro0peRY_FFSb8AeJHzp6Va3Uw46t4VVsTEdjtgfIeI_AP0C-FTUkQM9N23qLJ97Ohebzql-R5OEf0oCW1WAj9fewKm_BI7S9M0CifLf43ymPzxOKa8GzqcRvzOSJZWtZpuBpAg1bBZzycud1l9BiiZLnUK7v1Kr6ArJpSpKx56CGEwoo-ijIQQ" />
                                            </Box>
                                        </Box>
                                    </Box>
                                </AccordionDetails>
                            </Accordion>
                            <Accordion
                                disableGutters
                                sx={{ minHeight: '0px', borderBottom: 'none', borderLeft: 'none', borderRight: 'none' }}
                                variant="outlined"
                            >
                                <AccordionSummary expandIcon={<ChevronDown />} sx={{ minHeight: '0px' }}>
                                    Metadata
                                </AccordionSummary>
                                <AccordionDetails sx={{ border: 'none' }}>
                                    <Box sx={{ bgcolor: 'lightgray', padding: '8px', borderRadius: '4px' }}>
                                        <Typography
                                            sx={{ fontSize: '12px', whiteSpace: 'pre', fontFamily: 'monospace' }}
                                        >
                                            {JSON.stringify(
                                                {
                                                    subject: 'tutorial',
                                                    RepetitionTime: 2.25,
                                                    EchoTime: 0.00298,
                                                    FlipAngle: 9,
                                                },
                                                null,
                                                4
                                            )}
                                        </Typography>
                                    </Box>
                                </AccordionDetails>
                            </Accordion>
                        </Box>
                    </Box>
                </AccordionDetails>
            </Accordion> */}
        </Box>
    );
}

export default SidePanelTaskResults;
