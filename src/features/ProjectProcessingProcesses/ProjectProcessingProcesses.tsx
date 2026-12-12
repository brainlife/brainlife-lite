import { SidePanelProvider } from '@/features/ProjectProcessingProcesses/components/SidePanelProvider';
import { projectQueries } from '@/domains/project/projectQueries';
import { Box, Pagination, Paper, Stack, TablePagination } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import ProcessesTable from './components/ProcessesTable';
import ProcessesTableDelete from './components/ProcessesTableActions';
import ProcessesTableFilters from './components/ProcessesTableFilters';
import ProcessesTableSkeleton from './components/ProcessesTableSkeleton';
import SidePanelContents from './components/SidePanelContents';
import { useProjectProcessingNavigation } from '@/app/ProjectProcessingNavigationContext';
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
    const { closeProcessesSidePanel, goToProcessEditor, processesSidePanelInstance } = useProjectProcessingNavigation();

    const { pageIndex, pageSize } = table.getState().pagination;
    const isSidePanelOpen = !!processesSidePanelInstance;

    const sidePanelContainerRef = useRef<HTMLDivElement>(null);
    const [offsetTop, setOffsetTop] = useState(0);

    useEffect(() => {
        const updateOffset = () => {
            if (sidePanelContainerRef.current) {
                setOffsetTop(sidePanelContainerRef.current.getBoundingClientRect().top + window.scrollY);
            }
        };
        updateOffset();
        window.addEventListener('resize', updateOffset);
        return () => window.removeEventListener('resize', updateOffset);
    }, []);

    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'flex-start',
                width: '100%',
            }}
        >
            <Paper
                elevation={0}
                sx={{
                    borderRadius: 2,
                    flex: '1 1 0',
                    minWidth: 0,
                    overflow: 'hidden',
                }}
            >
                <Stack direction="row" alignItems="center" sx={{ px: 2, pt: 1, pb: 1, gap: 2 }}>
                    <ProcessesTableFilters
                        filters={filters}
                        options={filterOptions}
                        onChange={updateFilter}
                        onClear={clearFilters}
                    />
                </Stack>

                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        px: 2,
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
                        <ProcessesTableDelete table={table} />
                        <Pagination
                            size="small"
                            count={Math.max(table.getPageCount(), 1)}
                            boundaryCount={1}
                            siblingCount={1}
                            page={pageIndex + 1}
                            onChange={(_, value) => table.setPageIndex(value - 1)}
                        />
                    </Box>
                    <NewCustomProcessButton
                        onCreated={goToProcessEditor}
                        size="small"
                        variant="contained"
                        sx={{ flexShrink: 0 }}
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

                <Box
                    sx={{
                        height: '60px',
                        display: 'flex',
                        alignItems: 'center',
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
                        sx={{
                            overflow: 'visible',
                            '& .MuiTablePagination-toolbar': { minHeight: 0, pl: 2, pr: 1 },
                            '& .MuiTablePagination-spacer': { display: 'none' },
                        }}
                    />
                </Box>
            </Paper>

            <Box
                ref={sidePanelContainerRef}
                sx={{
                    position: 'sticky',
                    top: 0,
                    height: `calc(100vh - ${offsetTop}px)`,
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
