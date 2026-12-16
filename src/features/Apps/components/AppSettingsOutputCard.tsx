import { EditFormCheckboxField } from '@/ui/Layout/EditFormField';
import { getDatatypeMapEntry } from '@/features/Apps/AppSettings.helpers';
import { IAppEditOutput } from '@/features/Apps/AppSettings.types';
import { IDatatypesMap } from '@/domains/datatype/datatypeQueries';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { Box, Divider, FormLabel, IconButton, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import { useId } from 'react';
import DatatypeTagEditor from './DatatypeTagEditor';
import SelectDatatype from '@/domains/datatype/SelectDatatype';

function AppSettingsOutputCard({
    output,
    index,
    totalCount,
    inputIds,
    datatypesMap,
    onUpdate,
    onRemove,
    onSwap,
    onDatatypeChange,
}: {
    output: IAppEditOutput;
    index: number;
    totalCount: number;
    inputIds: string[];
    datatypesMap: IDatatypesMap | undefined;
    onUpdate: (updates: Partial<IAppEditOutput>) => void;
    onRemove: () => void;
    onSwap: (direction: 'up' | 'down') => void;
    onDatatypeChange: (datatype: IDataType | null) => void;
}) {
    const entry = getDatatypeMapEntry(output.datatype, datatypesMap);
    const datatype = entry?.datatype;
    const tagOptions = [...(entry?.datatypeTags ?? [])].sort((a, b) => a.localeCompare(b));
    const descriptionId = useId();
    const datatypeTagsId = useId();
    const passthroughId = useId();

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
                    error={!output.id}
                    label="Output Directory"
                    value={output.id || ''}
                    onChange={(event) => onUpdate({ id: event.target.value })}
                />
                <SelectDatatype
                    label="Datatype"
                    value={output.datatype}
                    error={!output.datatype}
                    onChange={onDatatypeChange}
                    placeholder="Select output datatype"
                />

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
                        value={output.desc || ''}
                        onChange={(event) => onUpdate({ desc: event.target.value })}
                        placeholder="Describe what this output is, and what the user can do with it"
                    />

                    {datatype && (
                        <>
                            <FormLabel htmlFor={datatypeTagsId}>Datatype tags</FormLabel>
                            <DatatypeTagEditor
                                id={datatypeTagsId}
                                placeholder="Start typing to add datatype tags"
                                helperText="Add datatype tags to constrain valid output datasets to datatypes that also have those tags. Prefix tags with ! to exclude datasets with those tags."
                                value={output.datatype_tags || []}
                                options={tagOptions}
                                onChange={(tags) => onUpdate({ datatype_tags: tags })}
                            />
                            <FormLabel htmlFor={passthroughId}>Datatype tags/metadata passthrough</FormLabel>
                            <TextField
                                id={passthroughId}
                                size="small"
                                fullWidth
                                select
                                value={output.datatype_tags_pass || ''}
                                onChange={(event) =>
                                    onUpdate({
                                        datatype_tags_pass: event.target.value || null,
                                    })
                                }
                                helperText="Take all datatype tags and metadata associated with the specified app input, and apply it to this output"
                                slotProps={{
                                    select: {
                                        displayEmpty: true,
                                        renderValue: (selected) => {
                                            const selectedId = typeof selected === 'string' ? selected : '';
                                            return selectedId || 'No passthrough';
                                        },
                                    },
                                }}
                            >
                                <MenuItem value="">No passthrough</MenuItem>
                                {inputIds.map((inputId) => (
                                    <MenuItem key={inputId} value={inputId}>
                                        {inputId}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </>
                    )}

                    <Divider sx={{ gridColumn: '1 / -1' }} />
                    <FormLabel component="span">Options</FormLabel>
                    <Stack gap={0.5} flexDirection="row" flexWrap="wrap">
                        <EditFormCheckboxField
                            label="Archive this output by default"
                            description="Uncheck this if this output is rarely used to reduce the size of archive."
                            checked={output.archive !== false}
                            onChange={(checked) => onUpdate({ archive: checked })}
                        />
                    </Stack>
                </Box>
            </Box>
        </Paper>
    );
}

export default AppSettingsOutputCard;
