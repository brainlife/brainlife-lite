import PageSection from '@/components/Layout/PageSection';
import PublicationSettingsReleaseDataObjects from '@features/Publications/components/PublicationSettingsReleaseDataObjects';
import PublicationSettingsReleaseGroupAnalyses from '@features/Publications/components/PublicationSettingsReleaseGroupAnalyses';
import { IPublicationDetailRelease } from '@/domains/publication/Publication.model';
import { Box, Chip, FormHelperText, FormLabel, TextField } from '@mui/material';
import { useId } from 'react';

function PublicationSettingsRelease({
    name,
    desc,
    _id,
    gaarchives = [],
    isLatest,
    sets = [],
    nameError,
    onReleaseChange,
}: IPublicationDetailRelease & {
    isLatest: boolean;
    nameError?: string;
    onReleaseChange: (patch: Partial<Pick<IPublicationDetailRelease, 'name' | 'desc'>>) => void;
}) {
    const nameId = useId();
    const descriptionId = useId();

    return (
        <PageSection
            title={name || 'Untitled release'}
            layout="dualColumn"
            action={isLatest ? <Chip size="small" color="primary" label="LATEST" /> : undefined}
        >
            <FormLabel htmlFor={nameId} required>
                Release name
            </FormLabel>
            <TextField
                id={nameId}
                fullWidth
                size="small"
                value={name || ''}
                onChange={(event) => onReleaseChange({ name: event.target.value })}
                placeholder="Release name"
                required
                error={!!nameError}
                helperText={nameError || undefined}
            />
            <FormLabel htmlFor={descriptionId}>Release description</FormLabel>
            <TextField
                id={descriptionId}
                fullWidth
                size="small"
                value={desc || ''}
                onChange={(event) => onReleaseChange({ desc: event.target.value })}
                placeholder="Describe this release"
                multiline
                minRows={2}
            />
            <Box>
                <FormLabel>Group analyses</FormLabel>
                <FormHelperText sx={{ mx: 0, lineHeight: 'normal' }}>
                    Jupyter notebooks that are attached to this publication
                </FormHelperText>
            </Box>
            <PublicationSettingsReleaseGroupAnalyses _id={_id || ''} analyses={gaarchives} />
            <FormLabel>Data objects</FormLabel>
            <PublicationSettingsReleaseDataObjects _id={_id || ''} dataObjects={sets} />
        </PageSection>
    );
}

export default PublicationSettingsRelease;
