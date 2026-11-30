import DatatypeNext from '@/components/DatatypeNext';
import SelectProjectAnnotationsAutocomplete from '@/components/SelectProjectAnnotationsAutocomplete';
import { IDataType } from '@/models/App.model';
import { normalizeDatatypeTagList } from '@/utils/Datatype.helpers';
import { Box, Divider, FormControl, Paper, Stack, TextField, Typography } from '@mui/material';
import UploadDataDatatypeTagInput from './UploadDataDatatypeTagInput';

export interface IUploadDetails {
    subject: string;
    session: string;
    description: string;
    annotations: string[];
    datatypeTags: string[];
}

function UploadDataDetailsStep({
    projectId,
    datatype,
    details,
    onChange,
}: {
    projectId: string | undefined;
    datatype: IDataType;
    details: IUploadDetails;
    onChange: (patch: Partial<IUploadDetails>) => void;
}) {
    return (
        <Stack spacing={2}>
            <Stack direction="row" spacing={1} alignItems="flex-start">
                <TextField
                    label="Subject"
                    required
                    fullWidth
                    value={details.subject}
                    onChange={(event) => onChange({ subject: event.target.value })}
                />
                <Typography variant="h6" color="text.secondary" sx={{ pt: 1 }}>
                    /
                </Typography>
                <TextField
                    label="Session"
                    fullWidth
                    placeholder="(optional)"
                    value={details.session}
                    onChange={(event) => onChange({ session: event.target.value })}
                />
            </Stack>
            <TextField
                label="Description"
                multiline
                rows={2}
                placeholder="(optional)"
                value={details.description}
                onChange={(event) => onChange({ description: event.target.value })}
            />
            <Paper elevation={0} sx={{ px: 2, pt: 1, pb: 2 }}>
                <DatatypeNext
                    name={datatype.name ?? ''}
                    useShortName
                    size="lg"
                    datatypeTags={details.datatypeTags}
                    annotations={details.annotations}
                    onDeleteDatatypeTag={(tag) =>
                        onChange({ datatypeTags: details.datatypeTags.filter((entry) => entry !== tag) })
                    }
                    onDeleteAnnotation={(tag) =>
                        onChange({ annotations: details.annotations.filter((entry) => entry !== tag) })
                    }
                />
                <Typography variant="body2" color="text.secondary">
                    {datatype.desc}
                </Typography>
                <Divider sx={{ my: 1 }} />
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <UploadDataDatatypeTagInput
                        options={normalizeDatatypeTagList(datatype.datatype_tags)}
                        selected={details.datatypeTags}
                        onAdd={(tag) => onChange({ datatypeTags: [...details.datatypeTags, tag] })}
                    />
                    <FormControl sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2">Annotations</Typography>
                        <Typography variant="data" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                            Organise and search data objects. You can edit them any time.
                        </Typography>
                        <SelectProjectAnnotationsAutocomplete
                            projectId={projectId}
                            placeholder="Add annotation"
                            annotations={[]}
                            onChange={(added) => {
                                const annotation = added[0];
                                if (!annotation || details.annotations.includes(annotation)) return;
                                onChange({ annotations: [...details.annotations, annotation] });
                            }}
                        />
                    </FormControl>
                </Box>
            </Paper>
        </Stack>
    );
}

export default UploadDataDetailsStep;
