import { ITask } from '@/models/Instance.model';
import { Tab, Tabs, Typography, Box } from '@mui/material';
import { ColumnFiltersState, Table } from '@tanstack/react-table';
import { FilterIcon, XIcon } from 'lucide-react';

function ProcessesTableFilters({ columnFilters, table }: { table: Table<ITask>; columnFilters: ColumnFiltersState }) {
    return (
        <Box>
            {/* {columnFilters.length > 0 && ( */}
            <Tabs
                sx={{ minHeight: '20px' }}
                value={false}
                variant="scrollable"
                scrollButtons="auto"
                allowScrollButtonsMobile
            >
                {columnFilters.map((columnFilter) => {
                    let columnFilterValue = '';
                    if (columnFilter.id === 'Start Date' || columnFilter.id === 'Last Updated') {
                        const typedValue = columnFilter.value as [string | undefined, string | undefined] | undefined;
                        columnFilterValue = `${typedValue?.[0] ?? 'no date'} - ${typedValue?.[1] ?? 'no date'}`;
                    } else {
                        columnFilterValue = columnFilter.value as string;
                    }

                    return (
                        <Tab
                            sx={{
                                fontSize: '0.8rem',
                                color: 'primary.main',
                                padding: '0px',
                                minHeight: '0px',
                                margin: '0 0.5rem',
                            }}
                            key={columnFilter.id}
                            label={
                                <Typography
                                    variant="caption"
                                    style={{ display: 'flex', alignItems: 'center', textTransform: 'none' }}
                                    sx={{
                                        bgcolor: 'secondary.light',
                                        padding: '2px 8px',
                                        borderRadius: '14px',
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    <FilterIcon size={14} style={{ marginRight: '4px' }} color="gray" fill="gray" />
                                    {columnFilter.id}
                                    <span style={{ margin: '0 4px' }}>|</span>
                                    <span
                                        style={{
                                            maxWidth: '150px',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                        }}
                                    >
                                        {columnFilterValue}
                                    </span>
                                    <XIcon
                                        size={16}
                                        style={{ marginLeft: '4px' }}
                                        onClick={() => {
                                            table.getColumn(columnFilter.id)?.setFilterValue(undefined);
                                        }}
                                    />
                                </Typography>
                            }
                        />
                    );
                })}
            </Tabs>
            {/* )} */}
        </Box>
    );
}

export default ProcessesTableFilters;
