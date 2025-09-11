import { projectQueries } from '@/hooks/projectQueries';
import { Box, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import ProcessesTable from './components/ProcessesTable';
import ProcessesTableActions from './components/ProcessesTableActions';
import ProcessesTableGroupingToggle from './components/ProcessesTableGroupingToggle';
import ProcessesTableTransformations from './components/ProcessesTableTransformations';
import SidePanel from './components/SidePanel';
import useProcessesTableState from './hooks/useProcessesTableState';

export const LOCAL_STORAGE_KEY_PREFIX = 'project-processes-selected-row-';
export type TSelectionType = { type: 'playground' | 'pipeline' | 'ambiguous'; id: string } | null;

function ProjectProcesses() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));

    const { table, isLoading } = useProcessesTableState(projectId, data?.group_id);

    const [selectedItem, setSelectedItem] = useState<TSelectionType>(() => {
        // const selectedRowId = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}${projectId}`);
        // if (selectedRowId) return { type: 'task', id: selectedRowId };
        return null;
    });

    const handleCloseSidePanel = useCallback(() => {
        setSelectedItem(null);
    }, []);

    const tableRef = useRef<HTMLDivElement>(null);
    const [offsetTopTable, setOffsetTopTable] = useState(0);

    const columnFilters = table.getState().columnFilters;
    const sorting = table.getState().sorting;
    const selected = table.getState().rowSelection;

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
                        justifyContent: 'flex-end',
                        margin: '8px 0',
                        alignItems: 'center',
                        gap: 1,
                    }}
                >
                    <ProcessesTableGroupingToggle
                        table={table}
                        numVisibleRows={numVisibleRows}
                        numTotalRows={numTotalRows}
                    />
                    <Typography variant="body2">
                        Showing: {numVisibleRows} / {numTotalRows}
                    </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <ProcessesTableActions table={table} selected={selected} />
                    <Box
                        sx={{
                            flexGrow: 1,
                            width: '0px', // I'm not sure how, but setting width: 0px works. If we remove this, the tabs will expand past the view
                        }}
                    >
                        <ProcessesTableTransformations sorting={sorting} table={table} columnFilters={columnFilters} />
                    </Box>
                </Box>

                <Box sx={{ display: 'flex', height: `calc(100vh - ${offsetTopTable}px)` }}>
                    <ProcessesTable
                        ref={tableRef}
                        isLoading={isLoading}
                        table={table}
                        selectedRow={selectedItem}
                        onSelectRow={setSelectedItem}
                    />
                </Box>
            </Box>
            <Box sx={{ height: `calc(100vh - ${offsetTopPage}px)` }}>
                <SidePanel table={table} selectedItem={selectedItem} onCloseSidePanel={handleCloseSidePanel} />
            </Box>
        </Box>
    );
}

export default ProjectProcesses;
