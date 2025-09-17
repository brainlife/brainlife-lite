import { ITask } from '@/models/Instance.model';
import { Tab, Tabs, Typography, Box } from '@mui/material';
import { ColumnFiltersState, SortingState, Table } from '@tanstack/react-table';
import { ArrowDown, FilterIcon, XIcon } from 'lucide-react';
import { PropsWithChildren } from 'react';
import '../styles/ProjectProcesses.modules.css';
import { ProcessesTableLocalStorage } from '../hooks/useProcessesTableStateLocalStorage.utils';
import { useParams } from 'react-router-dom';

function TransformationTab({
    title,
    type,
    description,
    onRemove,
}: PropsWithChildren<{ type: 'sort' | 'filter'; title: React.ReactNode; onRemove: () => void; description: string }>) {
    return (
        <Tab
            sx={{
                padding: '0px',
                minHeight: '0px',
                margin: '0 4px',
            }}
            label={
                <Typography
                    variant="caption"
                    style={{ display: 'flex', alignItems: 'center', textTransform: 'none' }}
                    sx={{
                        bgcolor: 'primary.light',
                        color: type === 'filter' ? 'white' : 'whitesmoke',
                        padding: '2px 8px',
                        borderRadius: '14px',
                        whiteSpace: 'nowrap',
                        fontSize: '12px',
                    }}
                >
                    {title}
                    <span
                        style={{
                            maxWidth: '150px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                        }}
                    >
                        {description}
                    </span>
                    <XIcon className="remove-icon" size={14} style={{ marginLeft: '4px' }} onClick={onRemove} />
                </Typography>
            }
        />
    );
}

function ProcessesTableTransformations({
    columnFilters,
    sorting,
    table,
}: {
    table: Table<ITask>;
    sorting: SortingState;
    columnFilters: ColumnFiltersState;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    return (
        <Box>
            <Tabs
                sx={{ minHeight: '24px' }}
                value={false}
                variant="scrollable"
                scrollButtons="auto"
                allowScrollButtonsMobile
            >
                {sorting.map((sorting) => {
                    const rotation = sorting.desc ? 180 : 0;

                    return (
                        <TransformationTab
                            key={sorting.id}
                            type="sort"
                            title={
                                <>
                                    {sorting.id}
                                    <ArrowDown
                                        size={14}
                                        style={{ margin: '0px 4px', transform: `rotate(${rotation}deg)` }}
                                        color="whitesmoke"
                                    />
                                </>
                            }
                            description={sorting.desc ? 'Descending' : 'Ascending'}
                            onRemove={() => {
                                table.getColumn(sorting.id)?.clearSorting();
                                if (!projectId) return;
                                ProcessesTableLocalStorage.updateSorting(projectId, []);
                            }}
                        />
                    );
                })}
                {columnFilters.map((columnFilter) => {
                    let columnFilterValue = '';
                    if (columnFilter.id === 'Start Date' || columnFilter.id === 'Last Updated') {
                        const typedValue = columnFilter.value as [string | undefined, string | undefined] | undefined;
                        columnFilterValue = `${typedValue?.[0] ?? 'no date'} - ${typedValue?.[1] ?? 'no date'}`;
                    } else {
                        columnFilterValue = columnFilter.value as string;
                    }

                    return (
                        <TransformationTab
                            key={columnFilter.id}
                            type="filter"
                            title={
                                <>
                                    {columnFilter.id}
                                    <FilterIcon
                                        size={14}
                                        style={{ margin: '0px 4px' }}
                                        color="lightgray"
                                        fill="lightgray"
                                    />
                                </>
                            }
                            description={columnFilterValue}
                            onRemove={() => {
                                table.getColumn(columnFilter.id)?.setFilterValue(undefined);
                                if (!projectId) return;
                                ProcessesTableLocalStorage.updateColumnFilters(projectId, []);
                            }}
                        />
                    );
                })}
            </Tabs>
        </Box>
    );
}

export default ProcessesTableTransformations;
