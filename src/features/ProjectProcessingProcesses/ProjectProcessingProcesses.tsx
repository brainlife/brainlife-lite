import { SidePanelProvider } from '@/components/SidePanelProvider';
import { projectQueries } from '@/hooks/projectQueries';
import { Box, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import ProcessesTable from './components/ProcessesTable';
import ProcessesTableActions from './components/ProcessesTableActions';
import ProcessesTableGroupingToggle from './components/ProcessesTableGroupingToggle';
import ProcessesTableSkeleton from './components/ProcessesTableSkeleton';
import ProcessesTableTransformations from './components/ProcessesTableTransformations';
import SidePanelContents from './components/SidePanelContents';
import useProcessesSidePanelState from './hooks/useProcessesSidePanelState';
import useProcessesTableState from './hooks/useProcessesTableState';

export const LOCAL_STORAGE_KEY_PREFIX = 'project-processes-selected-row-';

function ProjectProcessingProcesses() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
    const { table, isLoading } = useProcessesTableState(projectId, data?.group_id);
    const { close, selectedItem, size } = useProcessesSidePanelState();

    const tableRef = useRef<HTMLDivElement>(null);
    const [offsetTopTable, setOffsetTopTable] = useState(0);

    const columnFilters = table.getState().columnFilters;
    const sorting = table.getState().sorting;
    const selected = table.getState().rowSelection;

    useEffect(() => {
        if (tableRef.current && !isLoading) {
            setOffsetTopTable(tableRef.current.offsetTop);
        }
    }, [columnFilters, isLoading]);

    const pageRef = useRef<HTMLDivElement>(null);
    const [offsetTopPage, setOffsetTopPage] = useState(0);
    useEffect(() => {
        if (pageRef.current && !isLoading) {
            setOffsetTopPage(pageRef.current.offsetTop);
        }
    }, [isLoading]);

    const numTotalRows = table.getGroupedRowModel().rows.length;
    const numVisibleRows = table.getRowModel().rows.length;

    if (isLoading) {
        return <ProcessesTableSkeleton cols={table.getAllColumns().length} />;
    }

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
                        margin: '8px 12px',
                        alignItems: 'center',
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
                    <ProcessesTable ref={tableRef} table={table} />
                </Box>
            </Box>
            <Box sx={{ height: `calc(100vh - ${offsetTopPage}px)` }}>
                <SidePanelProvider open={!!selectedItem} size={size}>
                    <SidePanelContents selectedItem={selectedItem} onCloseSidePanel={close} table={table} />
                </SidePanelProvider>
            </Box>
        </Box>
    );
}

export default ProjectProcessingProcesses;
