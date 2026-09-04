import PageSection from '@/components/PageSection';
import { IDandiVersion } from '@/models/Dandi.model';
import { Box, Chip, Stack, Typography } from '@mui/material';
import prettyBytes from 'pretty-bytes';
import { ReactNode } from 'react';

function VersionField({ label, children }: { label: string; children: ReactNode }) {
    return (
        <Box>
            <Typography variant="caption" color="text.secondary">
                {label}
            </Typography>
            <Typography variant="body2">{children}</Typography>
        </Box>
    );
}

function DANDIVersionSection({
    title,
    icon,
    version,
    isDraft,
}: {
    title: string;
    icon: ReactNode;
    version: IDandiVersion;
    isDraft?: boolean;
}) {
    return (
        <PageSection title={title} icon={icon} accent="datatypes">
            <Stack spacing={1.5}>
                {version.name && <VersionField label="Name">{version.name}</VersionField>}
                <VersionField label="Assets">{version.asset_count.toLocaleString()} files</VersionField>
                {version.size != null && <VersionField label="Size">{prettyBytes(version.size)}</VersionField>}
                <Box>
                    <Typography variant="caption" color="text.secondary">
                        Status
                    </Typography>
                    <Box sx={{ mt: 0.5 }}>
                        <Chip
                            size="small"
                            label={isDraft ? 'Draft' : version.status}
                            color={isDraft ? 'warning' : version.status === 'Published' ? 'success' : 'default'}
                            sx={{ borderRadius: '4px' }}
                        />
                    </Box>
                </Box>
                <VersionField label={isDraft ? 'Last modified' : 'Published'}>
                    {new Date(isDraft ? version.modified : version.created).toLocaleDateString()}
                </VersionField>
            </Stack>
        </PageSection>
    );
}

export default DANDIVersionSection;
