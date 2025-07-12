import useGetProjectById from '@/hooks/useGetProjectById';
import { Alert, Box, Button, Chip, Typography } from '@mui/material';
import { ChevronLeft, FilterIcon } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ProcessesTable from './components/ProcessesTable';
import SidePanel from './components/SidePanel';
import useProcessesTableState from './hooks/useProcessesTableState';
import useSidePanelSize from './hooks/useSidePanelState';

function ProjectProcesses() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const navigate = useNavigate();
    const pageRef = useRef<HTMLDivElement>(null);
    const sidePanelPxTop = pageRef.current ? pageRef.current.offsetTop : 0;

    const table = useProcessesTableState(data?.group_id);
    const [selectedRow, setSelectedRow] = useState<null | string>(null);

    const sidePanelRef = useRef<HTMLDivElement>(null);
    const panelSizeProps = useSidePanelSize(sidePanelRef);

    const task = useMemo(() => {
        if (!selectedRow) return undefined;
        return table.getRow(selectedRow)?.original;
    }, [table, selectedRow]);

    return (
        <Box sx={{ height: '100%', display: 'flex', overflow: 'hidden' }} ref={pageRef}>
            <Box sx={{ height: '100%', overflow: 'hidden', flexGrow: 1 }}>
                {/* <Alert variant="standard" severity="error" slotProps={{ message: { style: { width: '100%' } } }}>
                    <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2" sx={{ paddingRight: '1rem' }}>
                            Error: Failed. There are some failed jobs.
                        </Typography>
                        <Box sx={{ whiteSpace: 'nowrap' }}>
                            <Button sx={{ padding: '0px 8px', width: '80px' }} variant="outlined" size="small">
                                View
                            </Button>
                            <Button sx={{ ml: 1, padding: '0px 8px', width: '80px' }} variant="outlined" size="small">
                                Close
                            </Button>
                        </Box>
                    </Box>
                </Alert>
                <Alert variant="standard" severity="warning" slotProps={{ message: { style: { width: '100%' } } }}>
                    <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2" sx={{ paddingRight: '1rem' }}>
                            Warning: Ambiguous. There are some jobs that are stuck and require your attention to resolve
                        </Typography>
                        <Box sx={{ whiteSpace: 'nowrap' }}>
                            <Button sx={{ padding: '0px 8px', width: '80px' }} variant="outlined" size="small">
                                Resolve
                            </Button>
                            <Button sx={{ ml: 1, padding: '0px 8px', width: '80px' }} variant="outlined" size="small">
                                Close
                            </Button>
                        </Box>
                    </Box>
                </Alert> */}
                <Box
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginRight: '10px',
                    }}
                >
                    <Button
                        sx={{ my: 1 }}
                        onClick={() => navigate('/projects/' + projectId + '/processing')}
                        variant="text"
                        color="primary"
                        size="small"
                    >
                        <ChevronLeft />
                        Back to processing
                    </Button>
                    <Typography>Showing: 50 / 120</Typography>
                </Box>

                <Box mb={1}>
                    <Chip
                        label={
                            <Box>
                                <Typography variant="caption" style={{ display: 'flex', alignItems: 'center' }}>
                                    <FilterIcon size={14} style={{ marginRight: '4px' }} />
                                    Automation: Multi Atlas Transfer Tool
                                </Typography>
                            </Box>
                        }
                        size="small"
                        variant="filled"
                        color="secondary"
                        onDelete={() => {}}
                    />
                </Box>

                <ProcessesTable table={table} onSelectRow={setSelectedRow} selectedRow={selectedRow} />
            </Box>
            <Box sx={{ height: `calc(100vh - ${sidePanelPxTop}px)` }}>
                <SidePanel
                    selectedTask={task}
                    ref={sidePanelRef}
                    onCloseSidePanel={() => setSelectedRow(null)}
                    {...panelSizeProps}
                />
            </Box>
        </Box>
    );
}

export default ProjectProcesses;
