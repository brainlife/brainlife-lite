import { SUBJECT_SESSION_COLUMN_ID } from '@/features/Collection/Collection.helpers';
import { ICollectionDataset } from '@/domains/dataset/Dataset.model';
import { Box, TableBody, TableCell, TableRow } from '@mui/material';
import { flexRender, Row, Table } from '@tanstack/react-table';

const STICKY_TOP_OFFSET = 31;

function CollectionDataTableBodyRow({
    row,
    isFirstInGroup,
    isLastInGroup,
    groupSize,
}: {
    row: Row<ICollectionDataset>;
    isFirstInGroup: boolean;
    isLastInGroup: boolean;
    groupSize: number;
}) {
    return (
        <TableRow
            sx={{
                '&:hover td:not([data-group-cell])': {
                    backgroundColor: 'grey.200',
                },
            }}
        >
            {row.getVisibleCells().map((cell) => {
                const isSubjectSession = cell.column.id === SUBJECT_SESSION_COLUMN_ID;
                if (isSubjectSession && !isFirstInGroup) return null;

                return (
                    <TableCell
                        key={cell.id}
                        rowSpan={isSubjectSession ? groupSize : undefined}
                        data-group-cell={isSubjectSession ? true : undefined}
                        sx={{
                            padding: '2px 8px !important',
                            borderBottom: isLastInGroup || isSubjectSession ? undefined : 'none',
                            ...(isSubjectSession && {
                                verticalAlign: 'top',
                            }),
                        }}
                    >
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                ...(isSubjectSession && {
                                    position: 'sticky',
                                    top: STICKY_TOP_OFFSET,
                                    minHeight: '24px',
                                    bgcolor: 'background.paper',
                                    zIndex: 1,
                                }),
                            }}
                        >
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </Box>
                    </TableCell>
                );
            })}
        </TableRow>
    );
}

function CollectionDataTableBody({ table }: { table: Table<ICollectionDataset> }) {
    return (
        <TableBody>
            {table.getGroupedRowModel().rows.flatMap((group) => {
                const datasetRows = group.getIsGrouped() ? group.subRows : [group];
                const groupSize = datasetRows.length;
                return datasetRows.map((row, index) => (
                    <CollectionDataTableBodyRow
                        key={row.id}
                        row={row}
                        isFirstInGroup={index === 0}
                        isLastInGroup={index === groupSize - 1}
                        groupSize={groupSize}
                    />
                ));
            })}
        </TableBody>
    );
}

export default CollectionDataTableBody;
