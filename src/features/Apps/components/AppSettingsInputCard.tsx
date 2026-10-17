import { EditFormCheckboxField, EditFormField } from '@/components/Layout/EditFormField';
import { getDatatypeMapEntry, isRawDatatype } from '@/features/Apps/AppSettings.helpers';
import { IAppEditInput, IDatatypesMap } from '@/features/Apps/AppSettings.types';
import { IDataType } from '@/models/App.model';
import { Alert, Box, Button, Divider, IconButton, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import DatatypeTagEditor from './DatatypeTagEditor';
import SelectDatatype from './SelectDatatype';

function AppSettingsInputCard({
    input,
    index,
    totalCount,
    datatypesMap,
    onUpdate,
    onRemove,
    onSwap,
    onDatatypeChange,
    onAddFile,
    onRemoveFile,
    onUpdateFile,
}: {
    input: IAppEditInput;
    index: number;
    totalCount: number;
    datatypesMap: IDatatypesMap | undefined;
    onUpdate: (updates: Partial<IAppEditInput>) => void;
    onRemove: () => void;
    onSwap: (direction: 'up' | 'down') => void;
    onDatatypeChange: (datatype: IDataType | null) => void;
    onAddFile: () => void;
    onRemoveFile: (fileIndex: number) => void;
    onUpdateFile: (fileIndex: number, updates: Partial<IAppEditInput['files'][number]>) => void;
}) {
    const entry = getDatatypeMapEntry(input.datatype, datatypesMap);
    const datatype = entry?.datatype;
    const datatypeTagOptions = [...(entry?.datatypeTags ?? [])].sort((a, b) => a.localeCompare(b));

    return (
        <Paper elevation={0} sx={{ p: 3, mb: 4, bgcolor: 'surfaceMuted', borderColor: 'divider' }}>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr) auto',
                    columnGap: 1,
                    alignItems: 'start',
                }}
            >
                <TextField
                    size="small"
                    fullWidth
                    required
                    error={!input.id}
                    placeholder="Identifier for the app input (not the key used in config.json)"
                    label="ID"
                    value={input.id || ''}
                    onChange={(event) => onUpdate({ id: event.target.value })}
                />
                <SelectDatatype
                    label="Datatype"
                    value={input.datatype}
                    error={!input.datatype}
                    onChange={onDatatypeChange}
                    placeholder="Select input datatype"
                />
                {isRawDatatype(input.datatype, datatypesMap) && (
                    <Alert severity="warning" sx={{ gridColumn: '1 / 3', mt: 1, py: 0.5 }}>
                        Warning: You have chosen a raw datatype as an input. Consider registering a proper datatype
                        instead.
                    </Alert>
                )}

                {datatype?.desc && (
                    <Typography
                        variant="caption"
                        color="primary.main"
                        sx={{ gridColumn: '1 / 3', display: 'block', mt: 1 }}
                    >
                        {datatype.desc}
                    </Typography>
                )}
                <Box sx={{ display: 'flex', gap: 0.25, flexShrink: 0, gridColumn: 3, gridRow: 1 }}>
                    <IconButton disabled={index === 0} size="small" onClick={() => onSwap('up')} aria-label="move up">
                        <ArrowUp size={15} />
                    </IconButton>
                    <IconButton
                        disabled={index === totalCount - 1}
                        size="small"
                        onClick={() => onSwap('down')}
                        aria-label="move down"
                    >
                        <ArrowDown size={15} />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={onRemove} aria-label="delete">
                        <Trash2 size={15} />
                    </IconButton>
                </Box>

                <Stack sx={{ gridColumn: '1 / 3' }} gap={1.5} mt={1.5}>
                    <TextField
                        size="small"
                        fullWidth
                        label="Description"
                        multiline
                        minRows={2}
                        value={input.desc || ''}
                        onChange={(event) => onUpdate({ desc: event.target.value })}
                        placeholder="Describe how this input dataset is used in this App."
                    />

                    {datatype && (
                        <DatatypeTagEditor
                            label="Datatype Tags"
                            placeholder="Start typing to add datatype tags"
                            helperText="Add datatype tags to constrain valid input datasets to datatypes that also have those tags. Prefix tags with ! to exclude datasets with those tags."
                            value={input.datatype_tags || []}
                            options={datatypeTagOptions}
                            onChange={(tags) => onUpdate({ datatype_tags: tags })}
                        />
                    )}

                    {datatype && (
                        <>
                            <EditFormField
                                label="File Mapping"
                                helperText="Choose keys used to specify input files/directories inside config.json"
                                dense
                            >
                                <Stack spacing={0.75}>
                                    {input.files.map((file, fileIndex) => (
                                        <Stack
                                            key={fileIndex}
                                            direction={{ xs: 'column', sm: 'row' }}
                                            spacing={1}
                                            alignItems={{ sm: 'center' }}
                                            sx={{ gap: { sm: 1 } }}
                                        >
                                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                                <TextField
                                                    size="small"
                                                    margin="none"
                                                    fullWidth
                                                    value={file.id}
                                                    onChange={(event) =>
                                                        onUpdateFile(fileIndex, { id: event.target.value })
                                                    }
                                                    placeholder="config.json key"
                                                />
                                            </Box>
                                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                                <TextField
                                                    size="small"
                                                    margin="none"
                                                    fullWidth
                                                    select
                                                    value={file.file_id}
                                                    onChange={(event) =>
                                                        onUpdateFile(fileIndex, { file_id: event.target.value })
                                                    }
                                                >
                                                    {(datatype.files || []).map((dtypeFile) => (
                                                        <MenuItem key={dtypeFile.id} value={dtypeFile.id}>
                                                            {dtypeFile.id} ({dtypeFile.filename || dtypeFile.dirname})
                                                            {!dtypeFile.required ? ' - optional' : ''}
                                                        </MenuItem>
                                                    ))}
                                                </TextField>
                                            </Box>
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    flexShrink: 0,
                                                    alignSelf: { xs: 'flex-end', sm: 'center' },
                                                }}
                                            >
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() => onRemoveFile(fileIndex)}
                                                    aria-label="remove file mapping"
                                                >
                                                    <Trash2 size={15} />
                                                </IconButton>
                                            </Box>
                                        </Stack>
                                    ))}
                                </Stack>
                                <Box>
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        startIcon={<Plus size={14} />}
                                        onClick={onAddFile}
                                        sx={{ mt: 0.5 }}
                                    >
                                        Add optional file mapping
                                    </Button>
                                </Box>
                            </EditFormField>

                            <EditFormField
                                label="Object Subsetting (experimental)"
                                dense
                                helperText={
                                    'If your app only uses part of this input data object, you can reduce the scratch disk usage and shorten the data transfer time by specifying file paths that you need for your app. Enter each file paths required by your App in separate lines. You can use "*" to match wildcards. All path should be relative to the root of datatype hierarchy.'
                                }
                            >
                                <TextField
                                    size="small"
                                    fullWidth
                                    multiline
                                    minRows={2}
                                    value={input.includes || ''}
                                    onChange={(event) => onUpdate({ includes: event.target.value })}
                                    placeholder="Leave blank to transfer the entire data object"
                                />
                            </EditFormField>
                        </>
                    )}

                    <Divider />
                    <Stack gap={0.5} flexDirection="row" flexWrap="wrap">
                        <EditFormCheckboxField
                            label="Optional"
                            description="User can submit this App without this input specified"
                            checked={!!input.optional}
                            onChange={(checked) => onUpdate({ optional: checked })}
                        />
                        <EditFormCheckboxField
                            label="Multi"
                            description="Allow user to select multiple datasets in an array"
                            checked={!!input.multi}
                            onChange={(checked) => onUpdate({ multi: checked })}
                        />
                    </Stack>
                </Stack>
            </Box>
        </Paper>
    );
}

export default AppSettingsInputCard;
