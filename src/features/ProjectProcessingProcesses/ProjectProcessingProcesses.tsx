import { SidePanelProvider } from '@/components/SidePanelProvider';
import { projectQueries } from '@/hooks/projectQueries';
import { Box, TablePagination } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import ProcessesTable from './components/ProcessesTable';
import ProcessesTableFilters from './components/ProcessesTableFilters';
import ProcessesTableSkeleton from './components/ProcessesTableSkeleton';
import SidePanelContents from './components/SidePanelContents';
import useProcessesSidePanelState from './hooks/useProcessesSidePanelState';
import useProcessesTableState from './hooks/useProcessesTableState';

export const LOCAL_STORAGE_KEY_PREFIX = 'project-processes-selected-row-';

function ProjectProcessingProcesses() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
    const { table, isLoading, filters, filterOptions, onFiltersChange, onClearFilters, filteredCount } =
        useProcessesTableState(projectId, data?.group_id);
    const { close, selectedItem, size } = useProcessesSidePanelState();

    const { pageIndex, pageSize } = table.getState().pagination;
    const isSidePanelOpen = !!selectedItem;

    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'flex-start',
                width: '100%',
            }}
        >
            <Box
                sx={{
                    flex: '1 1 0',
                    minWidth: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                }}
            >
                <ProcessesTableFilters
                    filters={filters}
                    options={filterOptions}
                    onChange={onFiltersChange}
                    onClear={onClearFilters}
                />

                <Box
                    sx={{
                        display: 'flex',
                        borderBottom: 1,
                        borderColor: 'divider',
                    }}
                >
                    <TablePagination
                        component="div"
                        count={filteredCount}
                        page={pageIndex}
                        onPageChange={(_event, nextPage) => table.setPageIndex(nextPage)}
                        rowsPerPage={pageSize}
                        onRowsPerPageChange={(event) => {
                            table.setPageSize(Number(event.target.value));
                        }}
                        rowsPerPageOptions={[500, 1000, 3000]}
                        sx={{ marginRight: 'auto' }}
                    />
                </Box>

                {isLoading ? (
                    <ProcessesTableSkeleton cols={table.getAllColumns().length} />
                ) : (
                    <ProcessesTable table={table} />
                )}
            </Box>

            <Box
                sx={{
                    position: 'sticky',
                    top: 0,
                    height: '100vh',
                    flexShrink: 0,
                    alignSelf: 'flex-start',
                }}
            >
                <SidePanelProvider open={isSidePanelOpen} size={size}>
                    <SidePanelContents selectedItem={selectedItem} onCloseSidePanel={close} />
                </SidePanelProvider>
            </Box>
        </Box>
    );
}

export default ProjectProcessingProcesses;
