import { Table, TableBody, TableCell, TableContainer, TableRow, Typography } from '@mui/material';
import { getConfigValueColor } from './BaseConfigTable.helpers';

export interface IConfigRow {
    key: string;
    value: unknown;
    default: string | null | undefined | boolean | number;
}

const parseValue = (value: unknown) => {
    if (value === '') {
        return 'empty';
    } else if (value === undefined) {
        return 'undefined';
    } else if (value === null) {
        return 'null';
    } else {
        return String(value);
    }
};

function BaseConfigTable({ configs }: { configs: IConfigRow[] }) {
    return (
        <TableContainer>
            <Table size="small">
                <TableBody>
                    {configs.map((config) => {
                        return (
                            <TableRow key={config.key} sx={{ fontFamily: 'monospace', fontSize: '10px' }}>
                                <TableCell sx={{ padding: '4px', fontSize: 'inherit', fontFamily: 'inherit' }}>
                                    {config.key}
                                </TableCell>
                                <TableCell sx={{ padding: '4px', fontSize: 'inherit', fontFamily: 'inherit' }}>
                                    <Typography
                                        sx={{
                                            fontSize: 'inherit',
                                            fontFamily: 'inherit',
                                            color: getConfigValueColor(config.value),
                                        }}
                                    >
                                        {parseValue(config.value)}
                                    </Typography>
                                </TableCell>
                                <TableCell sx={{ padding: '4px', fontSize: 'inherit', fontFamily: 'inherit' }}>
                                    {config.value !== config.default && (
                                        <>
                                            (default){' '}
                                            <Typography
                                                sx={{
                                                    fontSize: 'inherit',
                                                    fontFamily: 'inherit',
                                                    display: 'inline',
                                                    color: getConfigValueColor(config.default),
                                                }}
                                            >
                                                {parseValue(config.default)}
                                            </Typography>
                                        </>
                                    )}
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </TableContainer>
    );
}

export default BaseConfigTable;
