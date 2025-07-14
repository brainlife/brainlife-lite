import useGetProjectById from '@/hooks/useGetProjectById';
import { Box, Button, Chip, Typography } from '@mui/material';
import { ChevronLeft, FilterIcon } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ProcessesTable from './components/ProcessesTable';
import SidePanel from './components/SidePanel';
import useProcessesTableState from './hooks/useProcessesTableState';

export const LOCAL_STORAGE_KEY_PREFIX = 'project-processes-selected-row-';

function ProjectProcesses() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const navigate = useNavigate();
    const pageRef = useRef<HTMLDivElement>(null);

    const { table, isLoading } = useProcessesTableState(data?.group_id);
    const [selectedRow, setSelectedRow] = useState<null | string>(() => {
        const selectedRowId = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}${projectId}`);
        if (selectedRowId) return selectedRowId;
        return null;
    });

    const handleSelectRow = (selectedRowId: string | null) => {
        setSelectedRow(selectedRowId);
        if (selectedRowId) {
            localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}${projectId}`, selectedRowId);
        } else {
            localStorage.removeItem(`${LOCAL_STORAGE_KEY_PREFIX}${projectId}`);
        }
        setSelectedRow(selectedRowId);
    };

    const tableRef = useRef<HTMLDivElement>(null);
    const [offsetTopTable, setOffsetTopTable] = useState(0);
    useEffect(() => {
        if (tableRef.current) {
            setOffsetTopTable(tableRef.current.offsetTop);
        }
    }, []);

    const task = useMemo(() => {
        if (!selectedRow || isLoading) return undefined;
        try {
            return table.getRow(selectedRow).original;
        } catch (e) {
            // getRow returns an error if we did not find the row
            return undefined;
        }
    }, [table, selectedRow, isLoading]);

    const numTotalRows = table.getCoreRowModel().rows.length;
    const numVisibleRows = table.getRowModel().rows.length;

    return (
        <Box sx={{ height: '100%', display: 'flex', overflow: 'hidden', flexDirection: 'column' }} ref={pageRef}>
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
                    <Typography>
                        Showing: {numVisibleRows} / {numTotalRows}
                    </Typography>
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
            </Box>
            <Box sx={{ display: 'flex', height: `calc(100vh - ${offsetTopTable}px)` }}>
                <ProcessesTable ref={tableRef} table={table} onSelectRow={handleSelectRow} selectedRow={selectedRow} />
                <Box>
                    <SidePanel selectedTask={task} onCloseSidePanel={() => handleSelectRow(null)} />
                </Box>
            </Box>
        </Box>
    );
}

export default ProjectProcesses;
