import { EditFormCheckboxField } from '@/ui/Layout/EditFormField';
import { getDatatypeMapEntry, isRawDatatype } from '@/features/Apps/AppSettings.helpers';
import { IAppEditInput } from '@/features/Apps/AppSettings.types';
import { IDatatypesMap } from '@/domains/datatype/datatypeQueries';
import { IDataType } from '@/domains/datatype/Datatype.model';
import {
    Alert,
    Box,
    Button,
    Divider,
    FormHelperText,
    FormLabel,
    IconButton,
    MenuItem,
    Paper,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useId } from 'react';
import DatatypeTagEditor from './DatatypeTagEditor';
import SelectDatatype from '@/domains/datatype/SelectDatatype';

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
    const descriptionId = useId();
    const datatypeTagsId = useId();
    const includesId = useId();

    return (
        <Paper elevation={0} sx={{ p: 3 }}>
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

                <Box
                    sx={{
                        gridColumn: '1 / 3',
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', md: '200px minmax(0, 1fr)' },
                        columnGap: 2,
                        rowGap: 2,
                        alignItems: 'start',
                        minWidth: 0,
                        mt: 2,
                    }}
                >
                    <FormLabel htmlFor={descriptionId}>Description</FormLabel>
                    <TextField
                        id={descriptionId}
                        size="small"
                        fullWidth
                        multiline
                        minRows={2}
                        value={input.desc || ''}
                        onChange={(event) => onUpdate({ desc: event.target.value })}
                        placeholder="Describe how this input dataset is used in this App."
                    />

                    {datatype && (
                        <>
                            <FormLabel htmlFor={datatypeTagsId}>Datatype tags</FormLabel>
                            <DatatypeTagEditor
                                id={datatypeTagsId}
                                placeholder="Start typing to add datatype tags"
                                helperText="Add datatype tags to constrain valid input datasets to datatypes that also have those tags. Prefix tags with ! to exclude datasets with those tags."
                                value={input.datatype_tags || []}
                                options={datatypeTagOptions}
                                onChange={(tags) => onUpdate({ datatype_tags: tags })}
                            />
                            <Box>
                                <FormLabel>File mapping</FormLabel>
                                <FormHelperText sx={{ mx: 0 }}>
                                    Choose keys used to specify input files/directories inside config.json
                                </FormHelperText>
                            </Box>
                            <Box>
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
                                        color="secondary"
                                        startIcon={<Plus size={14} />}
                                        onClick={onAddFile}
                                        sx={{ mt: 1 }}
                                    >
                                        Add optional file mapping
                                    </Button>
                                </Box>
                            </Box>
                            <FormLabel htmlFor={includesId}>Object subsetting (experimental)</FormLabel>
                            <TextField
                                id={includesId}
                                size="small"
                                fullWidth
                                multiline
                                minRows={2}
                                value={input.includes || ''}
                                onChange={(event) => onUpdate({ includes: event.target.value })}
                                placeholder="Leave blank to transfer the entire data object"
                                helperText='If your app only uses part of this input data object, you can reduce the scratch disk usage and shorten the data transfer time by specifying file paths that you need for your app. Enter each file paths required by your App in separate lines. You can use "*" to match wildcards. All path should be relative to the root of datatype hierarchy.'
                            />
                        </>
                    )}

                    <Divider sx={{ gridColumn: '1 / -1' }} />
                    <FormLabel component="span">Options</FormLabel>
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
                </Box>
            </Box>
        </Paper>
    );
}

export default AppSettingsInputCard;
