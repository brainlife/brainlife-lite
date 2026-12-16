import Datatype from '@/domains/datatype/Datatype';
import { IDandiAsset } from '@/domains/dandi/Dandi.model';
import { Box, Button, Menu, MenuItem, Paper, Select, Table, TableContainer, Typography } from '@mui/material';
import {
    createColumnHelper,
    getCoreRowModel,
    getExpandedRowModel,
    getGroupedRowModel,
    useReactTable,
    type RowSelectionState,
} from '@tanstack/react-table';
import { AlertCircle, ChevronDown, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
    assetNeedsMapping,
    DANDI_NIFTI_DATATYPES,
    isDandiNiftiDatatype,
    suggestedDandiDatatype,
} from '@/domains/dandi/dandiDatatypeMapping';
import { SUBJECT_SESSION_COLUMN_ID, subjectSessionLabel } from '@/domains/dandi/useDANDITableState.helpers';
import DANDITableBody from './DANDITableBody';
import DANDITableCell from './DANDITableCell';
import DANDITableHead from './DANDITableHead';
import DANDITableHeader from './DANDITableHeader';
import { DANDITableSelectCell } from './DANDITableSelect';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

const columnHelper = createColumnHelper<IDandiAsset>();
const groupingState = [SUBJECT_SESSION_COLUMN_ID];
const defaultColumn = { enableGrouping: false };

function MappingDatatypeCell({
    filename,
    datatypeId,
    disabled = false,
    onChange,
}: {
    filename: string;
    datatypeId?: string;
    disabled?: boolean;
    onChange: (datatypeId: string) => void;
}) {
    const selectedId = isDandiNiftiDatatype(datatypeId) ? datatypeId : '';

    return (
        <Select
            variant="standard"
            disableUnderline
            displayEmpty
            disabled={disabled}
            value={selectedId}
            onClick={(event) => event.stopPropagation()}
            onChange={(event) => onChange(event.target.value)}
            inputProps={{ 'aria-label': `Datatype for ${filename}` }}
            renderValue={(value) => {
                if (!value) {
                    return (
                        <Box
                            component="span"
                            sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, color: 'warning.dark' }}
                        >
                            <AlertCircle size={12} />
                            unassigned
                        </Box>
                    );
                }
                const datatype = DANDI_NIFTI_DATATYPES.find((item) => item.id === value);
                return datatype ? <Datatype name={datatype.name} useShortName /> : '';
            }}
            sx={{
                fontSize: '12px',
                '& .MuiSelect-select': {
                    py: 0,
                    pl: 0,
                    pr: '18px',
                    minHeight: 'unset',
                    display: 'flex',
                    alignItems: 'center',
                },
                '& .MuiSelect-icon': { right: 0, fontSize: 16 },
            }}
        >
            <MenuItem value="" dense sx={{ fontSize: '12px', color: 'warning.dark', minHeight: 28 }}>
                unassigned
            </MenuItem>
            {DANDI_NIFTI_DATATYPES.map((datatype) => (
                <MenuItem key={datatype.id} value={datatype.id} dense sx={{ fontSize: '12px', minHeight: 28 }}>
                    <Datatype name={datatype.name} useShortName />
                </MenuItem>
            ))}
        </Select>
    );
}

function DANDICopyMappingTable({
    identifier,
    assets,
    mappings,
    disabled = false,
    onMappingsChange,
}: {
    identifier: string;
    assets: IDandiAsset[];
    mappings: Record<string, string>;
    disabled?: boolean;
    onMappingsChange: (mappings: Record<string, string>) => void;
}) {
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [assignAnchor, setAssignAnchor] = useState<HTMLElement | null>(null);
    const selectedIds = Object.entries(rowSelection)
        .filter(([, selected]) => selected)
        .map(([id]) => id);
    const unmappedAssets = useMemo(
        () => assets.filter((asset) => assetNeedsMapping(asset.path, suggestedDandiDatatype(identifier, asset.path))),
        [assets, identifier]
    );

    const columns = useMemo(
        () => [
            columnHelper.accessor((row) => subjectSessionLabel(row.path), {
                id: SUBJECT_SESSION_COLUMN_ID,
                header: DANDITableHeader,
                cell: DANDITableCell,
                enableGrouping: true,
            }),
            columnHelper.display({
                id: 'select',
                size: 44,
                header: () => null,
                cell: DANDITableSelectCell,
            }),
            columnHelper.display({
                id: 'Datatype',
                size: 220,
                header: DANDITableHeader,
                cell: ({ row }) => {
                    const filename = row.original.path.split('/').pop() || row.original.path;
                    return (
                        <MappingDatatypeCell
                            filename={filename}
                            datatypeId={mappings[row.original.asset_id]}
                            disabled={disabled}
                            onChange={(datatypeId) =>
                                onMappingsChange({ ...mappings, [row.original.asset_id]: datatypeId })
                            }
                        />
                    );
                },
            }),
            columnHelper.accessor((row) => row.path.split('/').pop() || row.path, {
                id: 'Asset',
                header: DANDITableHeader,
                cell: DANDITableCell,
            }),
        ],
        [disabled, mappings, onMappingsChange]
    );

    const table = useReactTable({
        data: unmappedAssets,
        columns,
        getRowId: (row) => row.asset_id,
        getCoreRowModel: getCoreRowModel(),
        getGroupedRowModel: getGroupedRowModel(),
        getExpandedRowModel: getExpandedRowModel(),
        groupedColumnMode: false,
        enableSorting: false,
        enableRowSelection: (row) => !row.getIsGrouped() && /\.nii\.gz$/i.test(row.original.path),
        enableMultiRowSelection: true,
        enableSubRowSelection: false,
        autoResetExpanded: false,
        defaultColumn,
        onRowSelectionChange: setRowSelection,
        state: { rowSelection, grouping: groupingState, expanded: true },
    });

    const assignDatatype = (datatypeId: string) => {
        onMappingsChange({
            ...mappings,
            ...Object.fromEntries(selectedIds.map((id) => [id, datatypeId])),
        });
        setRowSelection({});
        setAssignAnchor(null);
    };

    return (
        <Box>
            <Box>
                <Typography variant="body2">
                    Some selected assets need a datatype. Choose a datatype for any remaining unassigned assets, and
                    click "Next" to continue.
                </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1, py: 0.5 }}>
                <Button
                    size="small"
                    variant={selectedIds.length > 0 ? 'contained' : 'text'}
                    disabled={disabled || selectedIds.length === 0}
                    onClick={(event) => setAssignAnchor(event.currentTarget)}
                    startIcon={<ChevronDown />}
                >
                    Assign datatype ({selectedIds.length})
                </Button>
                {selectedIds.length > 0 && (
                    <Button
                        variant="text"
                        size="small"
                        disabled={disabled}
                        startIcon={<X size={14} />}
                        onClick={() => {
                            setRowSelection({});
                            setAssignAnchor(null);
                        }}
                    >
                        Clear selection
                    </Button>
                )}
                <Menu anchorEl={assignAnchor} open={Boolean(assignAnchor)} onClose={() => setAssignAnchor(null)}>
                    {DANDI_NIFTI_DATATYPES.map((datatype) => (
                        <MenuItem key={datatype.id} onClick={() => assignDatatype(datatype.id)}>
                            <Datatype name={datatype.name} useShortName />
                        </MenuItem>
                    ))}
                </Menu>
            </Box>
            <TableContainer
                component={Paper}
                elevation={0}
                sx={{ ...sleekScrollbarSx, maxHeight: 360, overflow: 'auto' }}
            >
                <Table size="small" stickyHeader aria-label="Datatype mapping">
                    <DANDITableHead table={table} />
                    <DANDITableBody table={table} />
                </Table>
            </TableContainer>
        </Box>
    );
}

export default DANDICopyMappingTable;
