import Datatype from '@/components/Datatype';
import {
    defaultOutputFileMap,
    getDatatypeFromMap,
    getDatatypeTagOptions,
    IAppEditOutput,
} from '@/features/Apps/appEditHelpers';
import { IDataType } from '@/models/App.model';
import { Box, Divider, IconButton, MenuItem, Paper, Stack, Typography } from '@mui/material';
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import {
    SettingsCheckboxField,
    SettingsCheckboxGroup,
    SettingsFormField,
    settingsCardSx,
    SettingsTextField,
} from './AppSettingsFormField';
import DatatypeTagEditor from './DatatypeTagEditor';
import SelectDatatype from './SelectDatatype';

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
    datatypesMap: Map<string, IDataType>;
    onUpdate: (updates: Partial<IAppEditOutput>) => void;
    onRemove: () => void;
    onSwap: (direction: 'up' | 'down') => void;
    onDatatypeChange: (datatype: IDataType | null) => void;
}) {
    const datatype = getDatatypeFromMap(output.datatype, datatypesMap);
    const tagOptions = getDatatypeTagOptions(datatype);

    return (
        <Paper variant="outlined" sx={settingsCardSx}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'start', gap: 2, minWidth: 0, flex: 1 }}>
                    <Typography
                        fontWeight={600}
                        sx={{
                            flexShrink: 0,
                            maxWidth: { xs: '45%', sm: 240 },
                            marginTop: '4px',
                            wordBreak: 'break-word',
                            color: output.id ? 'primary.main' : 'warning.dark',
                        }}
                    >
                        {output.id || 'No id specified'}
                    </Typography>
                    {datatype && (
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Datatype
                                name={datatype.name || ''}
                                useShortName
                                size="lg"
                                displayMode="multi-line"
                                datatypeTags={output.datatype_tags || []}
                                annotations={[]}
                            />
                            {datatype.desc && (
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    sx={{ display: 'block', lineHeight: 1.45, marginLeft: '3px', wordBreak: 'break-word' }}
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

            <SettingsFormField label="Output Directory" required>
                <SettingsTextField
                    required
                    value={output.id || ''}
                    onChange={(event) => onUpdate({ id: event.target.value })}
                />
            </SettingsFormField>

            <SettingsFormField label="Description">
                <SettingsTextField
                    multiline
                    minRows={2}
                    value={output.desc || ''}
                    onChange={(event) => onUpdate({ desc: event.target.value })}
                    placeholder="Describe what this output is, and what the user can do with it"
                />
            </SettingsFormField>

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
                    Type of data for this app output. Add datatype tags to constrain valid output datasets to datatypes
                    that also have those tags. Prefix tags with ! to exclude datasets with those tags.
                </Typography>

                <Stack
                    direction={{ xs: 'column', md: 'row' }}
                    spacing={1}
                    alignItems={{ md: 'flex-start' }}
                    sx={{ gap: { md: 1 } }}
                >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <SelectDatatype value={output.datatype} onChange={onDatatypeChange} />
                    </Box>
                    {datatype && (
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <DatatypeTagEditor
                                value={output.datatype_tags || []}
                                options={tagOptions}
                                onChange={(tags) => onUpdate({ datatype_tags: tags })}
                            />
                        </Box>
                    )}
                </Stack>
            </Box>

            {datatype && (
                <SettingsFormField
                    label="Datatype Tags/Metadata Passthrough"
                    helperText="Take all datatype tags and metadata associated with the specified app input, and apply it to this output"
                >
                    <SettingsTextField
                        select
                        value={output.datatype_tags_pass || ''}
                        onChange={(event) =>
                            onUpdate({
                                datatype_tags_pass: event.target.value || null,
                            })
                        }
                        slotProps={{
                            select: {
                                displayEmpty: true,
                                renderValue: (selected) => (selected ? (selected as string) : 'No passthrough'),
                            },
                        }}
                    >
                        <MenuItem value="">No passthrough</MenuItem>
                        {inputIds.map((inputId) => (
                            <MenuItem key={inputId} value={inputId}>
                                {inputId}
                            </MenuItem>
                        ))}
                    </SettingsTextField>
                </SettingsFormField>
            )}

            {output.output_on_root && (
                <SettingsFormField label="Datatype File Mapping">
                    <SettingsTextField
                        multiline
                        minRows={2}
                        value={output._files || defaultOutputFileMap(datatype)}
                        onChange={(event) => onUpdate({ _files: event.target.value })}
                    />
                </SettingsFormField>
            )}

            <Divider sx={{ mt: 1.5, mb: 1.5 }} />
            <SettingsCheckboxGroup>
                <SettingsCheckboxField
                    label="Archive this output by default"
                    description="Uncheck this if this output is rarely used to reduce the size of archive."
                    checked={output.archive !== false}
                    onChange={(checked) => onUpdate({ archive: checked })}
                />
            </SettingsCheckboxGroup>
        </Paper>
    );
}

export default AppSettingsOutputCard;
