import CopyButton from '@/components/CopyButton/CopyButton';
import PageSection from '@/components/Layout/PageSection';
import { datatypeSchema } from '@/features/Datatypes/DatatypePage.helpers';
import { IDataType } from '@/domains/app/App.model';
import { Box, Link, Stack, Typography } from '@mui/material';

/** The datatype's machine-readable record, as JSON, with a copy button and the API address that returns it. */
function DatatypeSchema({ datatype }: { datatype: IDataType }) {
    const json = JSON.stringify(datatypeSchema(datatype), null, 2);
    const api = `${import.meta.env.VITE_WAREHOUSE_API_URL}datatype?find=${encodeURIComponent(
        JSON.stringify({ _id: datatype._id })
    )}&apps=count`;

    return (
        <PageSection
            title="Schema"
            description="This datatype as JSON: its files and directories, tags, standards, governance and Apps count."
        >
            <Stack spacing={1}>
                <Box sx={{ position: 'relative' }}>
                    <CopyButton
                        textToCopy={json}
                        tooltip="Copy JSON"
                        size="small"
                        sx={{ position: 'absolute', top: 4, right: 4 }}
                    />
                    <Box
                        component="pre"
                        data-testid="datatype-schema-json"
                        sx={{
                            m: 0,
                            p: 1.5,
                            pr: 5,
                            bgcolor: 'surfaceMuted',
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 1,
                            overflow: 'auto',
                            maxHeight: 480,
                            fontFamily: 'monospace',
                            fontSize: '0.75rem',
                            whiteSpace: 'pre-wrap',
                            wordBreak: 'break-word',
                        }}
                    >
                        {json}
                    </Box>
                </Box>
                <Typography variant="body2" color="text.secondary">
                    The same record from the{' '}
                    <Link href={api} target="_blank" rel="noopener">
                        API
                    </Link>{' '}
                    (with more fields).
                </Typography>
            </Stack>
        </PageSection>
    );
}

export default DatatypeSchema;
