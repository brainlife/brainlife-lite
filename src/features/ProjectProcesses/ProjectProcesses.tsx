import useGetProjectById from '@/hooks/useGetProjectById';
import { Box, Button, Chip, Typography } from '@mui/material';
import { ChevronLeft, FilterIcon } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ProcessesTable from './components/ProcessesTable';
import SidePanel from './components/SidePanel';
import useProcessesTableState, { LOCAL_STORAGE_KEY_PREFIX_PROCESSES } from './hooks/useProcessesTableState';

export const LOCAL_STORAGE_KEY_PREFIX = 'project-processes-selected-row-';

function ProjectProcesses() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const navigate = useNavigate();

    const { table, isLoading } = useProcessesTableState(projectId, data?.group_id);
    const [selectedRow, setSelectedRow] = useState<null | string>(() => {
        // const selectedRowId = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}${projectId}`);
        // if (selectedRowId) return selectedRowId;
        return null;
    });

    const handleSelectRow = (selectedRowId: string | null) => {
        setSelectedRow(selectedRowId);
        // if (selectedRowId) {
        //     localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}${projectId}`, selectedRowId);
        // } else {
        //     localStorage.removeItem(`${LOCAL_STORAGE_KEY_PREFIX}${projectId}`);
        // }
    };

    const handleCloseSidePanel = useCallback(() => {
        handleSelectRow(null);
    }, []);

    const tableRef = useRef<HTMLDivElement>(null);
    const [offsetTopTable, setOffsetTopTable] = useState(0);
    const columnFilters = table.getState().columnFilters;
    useEffect(() => {
        if (tableRef.current) {
            setOffsetTopTable(tableRef.current.offsetTop);
        }
    }, [columnFilters]);

    const pageRef = useRef<HTMLDivElement>(null);
    const [offsetTopPage, setOffsetTopPage] = useState(0);
    useEffect(() => {
        if (pageRef.current) {
            setOffsetTopPage(pageRef.current.offsetTop);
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
        <Box sx={{ display: 'flex' }} ref={pageRef}>
            <Box
                sx={{
                    height: '100%',
                    width: '100%',
                    flexGrow: 1,
                    display: 'flex',
                    overflow: 'hidden',
                    flexDirection: 'column',
                }}
            >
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
                        onClick={() => {
                            if (!projectId) return;
                            localStorage.removeItem(`${LOCAL_STORAGE_KEY_PREFIX_PROCESSES}${projectId}`);
                            navigate('/projects/' + projectId + '/processing');
                        }}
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
                    {columnFilters.map((columnFilter) => (
                        <Chip
                            key={columnFilter.id}
                            label={
                                <Typography variant="caption" style={{ display: 'flex', alignItems: 'center' }}>
                                    <FilterIcon size={14} style={{ marginRight: '4px' }} />
                                    App | {(columnFilter.value || '') as string}
                                </Typography>
                            }
                            size="small"
                            variant="filled"
                            color="secondary"
                            onDelete={() => {
                                table.setColumnFilters((prev) => {
                                    return prev.filter((f) => f.id !== columnFilter.id);
                                });
                            }}
                        />
                    ))}
                </Box>
                <Box sx={{ display: 'flex', height: `calc(100vh - ${offsetTopTable}px)` }}>
                    <ProcessesTable
                        ref={tableRef}
                        table={table}
                        onSelectRow={handleSelectRow}
                        selectedRow={selectedRow}
                    />
                </Box>
            </Box>
            <Box sx={{ height: `calc(100vh - ${offsetTopPage}px)` }}>
                <SidePanel selectedTask={task} onCloseSidePanel={handleCloseSidePanel} />
            </Box>
        </Box>
    );
}

export default ProjectProcesses;
