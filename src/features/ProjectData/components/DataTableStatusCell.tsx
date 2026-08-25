import { DatasetStatusToColor } from '@/models/Dataset.model';
import { EDatasetStatus } from '@/models/Dataset.model';
import dandiLogo from '@/assets/dandi.png';
import bossdbLogo from '@/assets/bossdb.png';
import emberLogo from '@/assets/ember.png';
import { Box, CircularProgress, Tooltip } from '@mui/material';
import { Database } from 'lucide-react';
import type { DataTableCellContext } from '../hooks/useDataTableState';

function DataTableStatusCell({
    getValue,
    row,
}: DataTableCellContext<EDatasetStatus.ARCHIVED | EDatasetStatus.FAILED | EDatasetStatus.STORING>) {
    const status = getValue();

    if (row.getIsGrouped()) {
        return null;
    }

    const color = DatasetStatusToColor[status]?.color ?? 'var(--mui-palette-grey-400)';
    const isDandi = row.original.storage === 'external' && row.original.storage_config?.provider === 'dandi';
    const isBossDB = row.original.storage === 'external' && row.original.storage_config?.provider === 'bossdb';
    const isEmber = row.original.storage === 'external' && row.original.storage_config?.provider === 'ember';

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Tooltip title={status} placement="right">
                {status === EDatasetStatus.STORING ? (
                    <CircularProgress size={10} />
                ) : (
                    <Database size={12} color={color} />
                )}
            </Tooltip>
            {isDandi && (
                <Tooltip title="DANDI virtual dataset" placement="right">
                    <Box
                        component="img"
                        src={dandiLogo}
                        alt="DANDI"
                        sx={{ width: 14, height: 14, objectFit: 'contain' }}
                    />
                </Tooltip>
            )}
            {isBossDB && (
                <Tooltip title="BossDB virtual channel" placement="right">
                    <Box
                        component="img"
                        src={bossdbLogo}
                        alt="BossDB"
                        sx={{ width: 14, height: 14, objectFit: 'contain' }}
                    />
                </Tooltip>
            )}
            {isEmber && (
                <Tooltip title="EMBER virtual dataset" placement="right">
                    <Box component="img" src={emberLogo} alt="EMBER" sx={{ width: 14, height: 14, objectFit: 'contain' }} />
                </Tooltip>
            )}
        </Box>
    );
}

export default DataTableStatusCell;
