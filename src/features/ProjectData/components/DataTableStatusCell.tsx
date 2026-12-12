import { DatasetStatusToColor } from '@/domains/dataset/Dataset.model';
import { EDatasetStatus } from '@/domains/dataset/Dataset.model';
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
    const provider = row.original.storage_config?.provider;

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Tooltip title={status} placement="right">
                {status === EDatasetStatus.STORING ? (
                    <CircularProgress size={10} />
                ) : (
                    <Database size={12} color={color} />
                )}
            </Tooltip>
            {provider === 'dandi' && (
                <Tooltip title="DANDI virtual dataset">
                    <Box
                        component="img"
                        src={dandiLogo}
                        alt="DANDI"
                        sx={{ width: 14, height: 14, objectFit: 'contain' }}
                    />
                </Tooltip>
            )}
            {provider === 'bossdb' && (
                <Tooltip title="BossDB virtual channel">
                    <Box
                        component="img"
                        src={bossdbLogo}
                        alt="BossDB"
                        sx={{ width: 14, height: 14, objectFit: 'contain' }}
                    />
                </Tooltip>
            )}
            {provider === 'ember' && (
                <Tooltip title="EMBER virtual dataset">
                    <Box
                        component="img"
                        src={emberLogo}
                        alt="EMBER"
                        sx={{ width: 14, height: 14, objectFit: 'contain' }}
                    />
                </Tooltip>
            )}
        </Box>
    );
}

export default DataTableStatusCell;
