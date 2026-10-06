import PageSection from '@/components/PageSection';
import { IDataType } from '@/models/App.model';
import { normalizeDatatypeTagList } from '@/utils/Datatype.helpers';
import { Box, Link, Stack, Typography } from '@mui/material';
import { Upload } from 'lucide-react';

const sidecarExample = `{
    "key1": "value1",
    "key2": "value2"
}`;

function CommandBlock({ children }: { children: string }) {
    return (
        <Box
            component="pre"
            sx={{
                m: 0,
                p: 1.5,
                bgcolor: 'grey.50',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                overflow: 'auto',
                fontFamily: 'monospace',
                fontSize: '0.75rem',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
            }}
        >
            {children}
        </Box>
    );
}

function DatatypeUploadHints({ datatype }: { datatype: IDataType }) {
    const name = datatype.name || '(datatype)';
    const fileFlags = (datatype.files ?? [])
        .filter((file) => file.required && file.id)
        .map((file) => `--${file.id} (file path for ${file.id})`)
        .join(' ');
    const datatypeTags = normalizeDatatypeTagList(datatype.datatype_tags);

    return (
        <PageSection
            title="Upload Instructions"
            description="Uploading data via the CLI"
            icon={<Upload size={20} />}
            accent="datatypes"
        >
            <Stack spacing={1.5}>
                <Typography variant="body2" color="text.secondary">
                    You can upload your data in this datatype using{' '}
                    <Link href="https://brainlife.io/docs/cli/install/" target="_blank" rel="noopener noreferrer">
                        brainlife CLI
                    </Link>
                    .
                </Typography>
                <CommandBlock>
                    {`$ bl data upload --datatype ${name} --project (project ID) --subject (subject name)${fileFlags ? ` \\\n   ${fileFlags}` : ''}`}
                </CommandBlock>
                <Typography variant="body2" color="text.secondary">
                    (project ID) can be found in the URL when you open your project on brainlife.
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    (subject name) can be any alphanumeric (no space) name for your subject.
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    You can also set a session name by setting <strong>--session (session name)</strong>
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    You can/should upload metadata (JSON sidecar) along with your data if available. If you have a JSON
                    file that looks like ...
                </Typography>
                <CommandBlock>{sidecarExample}</CommandBlock>
                <Typography variant="body2" color="text.secondary">
                    Then you can upload this sidecar to be associated with your data as metadata by
                </Typography>
                <CommandBlock>$ bl data upload --meta (path to the sidecar JSON) ...</CommandBlock>
                {datatypeTags.length > 0 && (
                    <Typography variant="body2" color="text.secondary">
                        You can add datatype tags by adding --datatype_tag options..
                    </Typography>
                )}
                {datatypeTags.length > 0 && (
                    <CommandBlock>
                        {`$ bl data upload ${datatypeTags.map((tag) => `--datatype_tag ${tag}`).join(' ')} ...`}
                    </CommandBlock>
                )}
                <Typography variant="body2" color="text.secondary">
                    You can add data object tags by adding --tag options.
                </Typography>
                <CommandBlock>$ bl data upload --tag (tag1) --tag (tag2) ...</CommandBlock>
                {datatype.validator ? (
                    <Typography variant="body2" color="text.secondary">
                        You can also upload this datatype through Project &gt; Archive &gt; <strong>Upload Data</strong>{' '}
                        page.
                    </Typography>
                ) : (
                    <Typography variant="body2" color="text.secondary">
                        We currently don't have a validator registered for this datatype. Please make sure that the file
                        content you are uploading has the correct data structure.
                    </Typography>
                )}
                <Typography variant="body2" color="text.secondary">
                    Please run <strong>bl data upload -h</strong> for full list of options. You can also read{' '}
                    <Link href="https://brainlife.io/docs/cli/upload/" target="_blank" rel="noopener noreferrer">
                        CLI Upload document
                    </Link>{' '}
                    for more detail.
                </Typography>
            </Stack>
        </PageSection>
    );
}

export default DatatypeUploadHints;
