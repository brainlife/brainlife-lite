import { SidePanelProvider } from '@/components/SidePanelProvider';
import { projectQueries } from '@/hooks/projectQueries';
import { Box, TablePagination } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import ProcessesTable from './components/ProcessesTable';
import ProcessesTableDelete from './components/ProcessesTableActions';
import ProcessesTableFilters from './components/ProcessesTableFilters';
import ProcessesTableSkeleton from './components/ProcessesTableSkeleton';
import SidePanelContents from './components/SidePanelContents';
import { useProjectProcessingNavigation } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext';
import NewCustomProcessButton from '@/features/ProjectProcessingPipeline/components/NewCustomProcessButton';
import useProcessesTableState from './hooks/useProcessesTableState';
import { useProcessesTableFilters } from './hooks/useProcessesTableFilters';
import { WrenchIcon } from 'lucide-react';

export const LOCAL_STORAGE_KEY_PREFIX = 'project-processes-selected-row-';

function ProjectProcessingProcesses() {
    const { projectId } = useParams<{ projectId: string }>();
    if (!projectId) throw new Error('Project ID is required');

    const { data } = useQuery(projectQueries.detail(projectId));
    const { filters, filterOptions, updateFilter, clearFilters } = useProcessesTableFilters(projectId);
    const { table, isLoading, filteredCount } = useProcessesTableState(
        projectId,
        data?.group_id,
        filters,
        updateFilter,
        clearFilters
    );
    const { closeProcessesSidePanel, processesSidePanelInstance } = useProjectProcessingNavigation();

    const { pageIndex, pageSize } = table.getState().pagination;
    const isSidePanelOpen = !!processesSidePanelInstance;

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
                <Box sx={{ pr: isSidePanelOpen ? 1 : 0 }}>
                    <ProcessesTableFilters
                        filters={filters}
                        options={filterOptions}
                        onChange={updateFilter}
                        onClear={clearFilters}
                    />
                </Box>

                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        borderBottom: 1,
                        borderColor: 'divider',
                    }}
                >
                    <ProcessesTableDelete table={table} />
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
                    <NewCustomProcessButton
                        size="small"
                        variant="contained"
                        disableElevation
                        sx={{ flexShrink: 0, mr: 1 }}
                    >
                        <WrenchIcon size={14} style={{ marginRight: '4px' }} />
                        New Custom Process
                    </NewCustomProcessButton>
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
                <SidePanelProvider open={isSidePanelOpen} size={0}>
                    <SidePanelContents
                        selectedInstanceId={processesSidePanelInstance ?? undefined}
                        onCloseSidePanel={closeProcessesSidePanel}
                    />
                </SidePanelProvider>
            </Box>
        </Box>
    );
}

export default ProjectProcessingProcesses;
