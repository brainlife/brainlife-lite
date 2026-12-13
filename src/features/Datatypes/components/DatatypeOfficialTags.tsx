import DatatypeChipNext from '@/domains/datatype/DatatypeChipNext';
import { CHIP_STYLES } from '@/domains/datatype/DatatypeNext';
import Markdown from '@/ui/Markdown/Markdown';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { Box, Table, TableBody, TableCell, TableRow, Typography } from '@mui/material';

function DatatypeOfficialTags({ datatype }: { datatype: IDataType }) {
    const tags = (datatype.datatype_tags ?? []).flatMap((tag) => {
        const name = (typeof tag === 'string' ? tag : tag.datatype_tag)?.trim();
        if (!name) return [];
        const desc = typeof tag === 'string' ? '' : tag.desc?.trim() || '';
        return [{ name, desc }];
    });

    if (tags.length === 0) {
        return (
            <Typography variant="body2" color="text.secondary">
                No official datatype tags are defined.
            </Typography>
        );
    }

    return (
        <Table size="small" sx={{ '& td': { borderBottom: 0 } }}>
            <TableBody>
                {tags.map((tag, index) => (
                    <TableRow key={`${tag.name}-${index}`}>
                        <TableCell
                            align="left"
                            sx={{
                                width: '1%',
                                whiteSpace: 'nowrap',
                                verticalAlign: 'top',
                                textAlign: 'left',
                                pl: 0,
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <DatatypeChipNext tag={tag.name} chipStyle={CHIP_STYLES.lg} ignored={false} />
                            </Box>
                        </TableCell>
                        <TableCell
                            sx={{
                                verticalAlign: 'top',
                                color: 'text.secondary',
                                '& p, & li, & a': { typography: 'data' },
                                '& p': { mt: 0, mb: 1 },
                                '& p:last-child': { mb: 0 },
                            }}
                        >
                            {tag.desc ? <Markdown markdown={tag.desc} /> : null}
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}

export default DatatypeOfficialTags;
