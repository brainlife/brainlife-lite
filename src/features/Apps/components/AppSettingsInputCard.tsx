import Datatype from '@/components/Datatype';
import { getDatatypeMapEntry, isRawDatatype } from '@/features/Apps/AppSettings.helpers';
import { IAppEditInput } from '@/features/Apps/AppSettings.types';
import { IDatatypesMap } from '@/features/Apps/AppSettings.types';
import { IDataType } from '@/models/App.model';
import { Alert, Box, Button, Divider, IconButton, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { EditFormCheckboxField, EditFormCompactField } from '@/components/EditForm/EditFormField';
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
        <Paper
            variant="outlined"
            sx={{ p: 3, mb: 4, bgcolor: 'background.paper', boxShadow: 2, borderColor: 'divider' }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'start', gap: 2, minWidth: 0, flex: 1 }}>
                    <Typography
                        fontWeight={600}
                        sx={{
                            flexShrink: 0,
                            maxWidth: { xs: '45%', sm: 240 },
                            marginTop: '4px',
                            wordBreak: 'break-word',
                            color: input.id ? 'primary.main' : 'warning.dark',
                        }}
                    >
                        {input.id || 'No id specified'}
                    </Typography>
                    {datatype && (
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Datatype
                                name={datatype.name || ''}
                                useShortName
                                size="lg"
                                displayMode="multi-line"
                                datatypeTags={input.datatype_tags || []}
                                annotations={[]}
                                optional={input.optional}
                            />
                            {datatype.desc && (
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    sx={{
                                        display: 'block',
                                        lineHeight: 1.45,
                                        marginLeft: '3px',
                                        wordBreak: 'break-word',
                                    }}
                                >
                                    {datatype.desc}
                                </Typography>
                            )}
                        </Box>
                    )}
                </Box>
                <Box sx={{ display: 'flex', gap: 0.25, flexShrink: 0 }}>
                    {index > 0 && (
                        <IconButton size="small" onClick={() => onSwap('up')} aria-label="move up">
                            <ArrowUp size={15} />
                        </IconButton>
                    )}
                    {index < totalCount - 1 && (
                        <IconButton size="small" onClick={() => onSwap('down')} aria-label="move down">
                            <ArrowDown size={15} />
                        </IconButton>
                    )}
                    <IconButton size="small" color="error" onClick={onRemove} aria-label="delete">
                        <Trash2 size={15} />
                    </IconButton>
                </Box>
            </Box>

            <Divider sx={{ mb: 1.5 }} />

            {isRawDatatype(input.datatype, datatypesMap) && (
                <Alert severity="warning" sx={{ mb: 1.5, py: 0.5 }}>
                    Warning: You have chosen a raw datatype as an input. Consider registering a proper datatype instead.
                </Alert>
            )}

            <EditFormCompactField
                label="ID"
                required
                helperText="Identifier for the app input (not the key used in config.json)"
            >
                <TextField
                    size="small"
                    fullWidth
                    required
                    value={input.id || ''}
                    onChange={(event) => onUpdate({ id: event.target.value })}
                />
            </EditFormCompactField>

            <EditFormCompactField label="Description">
                <TextField
                    size="small"
                    fullWidth
                    multiline
                    minRows={2}
                    value={input.desc || ''}
                    onChange={(event) => onUpdate({ desc: event.target.value })}
                    placeholder="Describe how this input dataset is used in this App."
                />
            </EditFormCompactField>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 2 }}>
                <Typography
                    variant="body2"
                    fontWeight={600}
                    color="text.secondary"
                    sx={{ textTransform: 'uppercase', letterSpacing: 0.4 }}
                >
                    Datatype
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.45 }}>
                    Type of data for this app input. Add datatype tags to constrain valid input datasets to datatypes
                    that also have those tags. Prefix tags with ! to exclude datasets with those tags.
                </Typography>

                <Stack
                    direction={{ xs: 'column', md: 'row' }}
                    spacing={1}
                    alignItems={{ md: 'flex-start' }}
                    sx={{ gap: { md: 1 } }}
                >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <SelectDatatype value={input.datatype} onChange={onDatatypeChange} />
                    </Box>
                    {datatype && (
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <DatatypeTagEditor
                                value={input.datatype_tags || []}
                                options={datatypeTagOptions}
                                onChange={(tags) => onUpdate({ datatype_tags: tags })}
                            />
                        </Box>
                    )}
                </Stack>
            </Box>

            {datatype && (
                <>
                    <Typography
                        variant="body2"
                        fontWeight={600}
                        color="text.secondary"
                        sx={{ display: 'block', textTransform: 'uppercase', letterSpacing: 0.4 }}
                    >
                        File Mapping
                    </Typography>
                    <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: 'block', mb: 1, lineHeight: 1.45 }}
                    >
                        Choose keys used to specify input files/directories inside config.json
                    </Typography>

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
                                        onChange={(event) => onUpdateFile(fileIndex, { id: event.target.value })}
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
                                        onChange={(event) => onUpdateFile(fileIndex, { file_id: event.target.value })}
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
                                    sx={{ display: 'flex', flexShrink: 0, alignSelf: { xs: 'flex-end', sm: 'center' } }}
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

                    <Button
                        size="small"
                        variant="outlined"
                        startIcon={<Plus size={14} />}
                        onClick={onAddFile}
                        sx={{ mt: 1.5, mb: 1.5 }}
                    >
                        Add optional file mapping
                    </Button>

                    <EditFormCompactField
                        label="Object Subsetting (experimental)"
                        helperText={
                            'If your app only use part of this input data object, you can reduce the scratch disk usage and shorten the data transfer time by specifying file paths that you need for your app. Enter each file paths required by your App in separate lines. You can use "*" to match wildcards. All path should be relative to the root of datatype hierarchy.'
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
                    </EditFormCompactField>
                </>
            )}

            <Divider sx={{ mt: 1.5, mb: 1.5 }} />
            <Stack sx={{ mb: 0.5 }}>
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
        </Paper>
    );
}

export default AppSettingsInputCard;
