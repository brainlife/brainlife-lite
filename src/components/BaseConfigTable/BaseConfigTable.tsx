import { Table, TableBody, TableCell, TableContainer, TableRow, Typography } from '@mui/material';
import './BaseConfigTable.styles.css';

export interface IConfigRow {
    key: string;
    value: string | null | undefined | boolean | number | unknown;
    default: string | null | undefined | boolean | number;
}

const parseValue = (value: string | null | undefined | boolean | number) => {
    if (value === '') {
        return 'empty';
    } else if (value === undefined) {
        return 'undefined';
    } else if (value === null) {
        return 'null';
    } else {
        return value.toString();
    }
};

function BaseConfigTable({ configs }: { configs: IConfigRow[] }) {
    return (
        <TableContainer>
            <Table size="small">
                <TableBody>
                    {configs.map((config) => {
                        const valueClassName =
                            config.value === '' || config.value === undefined || config.value === null
                                ? 'empty'
                                : typeof config.value;
                        const defaultValueClassName =
                            config.default === '' || config.default === undefined || config.default === null
                                ? 'empty'
                                : typeof config.default;

                        return (
                            <TableRow key={config.key} sx={{ fontFamily: 'monospace', fontSize: '10px' }}>
                                <TableCell sx={{ padding: '4px', fontSize: 'inherit', fontFamily: 'inherit' }}>
                                    {config.key}
                                </TableCell>
                                <TableCell sx={{ padding: '4px', fontSize: 'inherit', fontFamily: 'inherit' }}>
                                    <Typography
                                        sx={{ fontSize: 'inherit', fontFamily: 'inherit' }}
                                        className={valueClassName}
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
                                                }}
                                                className={defaultValueClassName}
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
