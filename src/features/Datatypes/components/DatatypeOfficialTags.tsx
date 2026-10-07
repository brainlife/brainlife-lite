import DatatypeChipNext from '@/components/DatatypeChipNext';
import { CHIP_STYLES } from '@/components/DatatypeNext';
import Markdown from '@/components/Markdown/Markdown';
import { IDataType } from '@/models/App.model';
import { Box, Stack, Typography } from '@mui/material';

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
        <Stack spacing={1.5}>
            {tags.map((tag, index) => (
                <Box key={`${tag.name}-${index}`}>
                    <Box sx={{ display: 'inline-flex', alignSelf: 'flex-start' }}>
                        <DatatypeChipNext tag={tag.name} chipStyle={CHIP_STYLES.lg} ignored={false} />
                    </Box>
                    {tag.desc && (
                        <Box
                            sx={{
                                mt: 0.5,
                                color: 'text.secondary',
                                '& p, & li, & a': { fontSize: '0.875rem' },
                                '& p': { mb: 1 },
                                '& p:last-child': { mb: 0 },
                            }}
                        >
                            <Markdown markdown={tag.desc} />
                        </Box>
                    )}
                </Box>
            ))}
        </Stack>
    );
}

export default DatatypeOfficialTags;
