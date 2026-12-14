import DatatypeNext from '@/domains/datatype/DatatypeNext';
import DataStatusIcon from '@/composites/DataStatusIcon';
import { EditFormField } from '@/ui/Layout/EditFormField';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { ITask } from '@/domains/instance/Instance.model';
import type { ProcessGraphDataNode } from '@/domains/instance/ProcessGraph.model';
import { Autocomplete, Box, Button, Card, CardContent, IconButton, TextField, Typography } from '@mui/material';
import { XIcon } from 'lucide-react';
import { SyntheticEvent, useMemo } from 'react';
import { formatSubjectSession } from '@/domains/dataset/Dataset.helpers';
import { ProcessEditorAddAppInputConfig } from './ProcessEditorAddAppModal.types';
import { getCompatibleDataNodesForAppInput } from './ProcessEditorAddAppModal.utils';

function DataNodeOption({
    node,
    sourceName,
    onDelete,
}: {
    node: ProcessGraphDataNode;
    sourceName?: string;
    onDelete?: (nodeId: string) => void;
}) {
    const subjectSession = formatSubjectSession(node.subject, node.session);
    const source = node.dataset?.prov?.task?.name || node.dataset?.desc || sourceName;

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', width: 1 }}>
            <Box sx={{ mr: 2 }}>
                <DataStatusIcon
                    datasetStatus={node.dataset?.status}
                    shouldValidate={node.shouldValidate}
                    shouldArchive={node.shouldArchive}
                    validateStatus={node.validatorStatus}
                    archiveStatus={node.archiveStatus}
                    runStatus={node.producerStatus}
                />
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, minWidth: 0 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 0, width: '100%', gap: 1 }}>
                        {subjectSession && (
                            <Typography variant="body1" sx={{ fontSize: 'body2.fontSize', flexShrink: 0 }} noWrap>
                                {subjectSession}
                            </Typography>
                        )}
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                            <DatatypeNext
                                size="md"
                                name={node.datatype?.name || ''}
                                datatypeTags={node.datatypeTags}
                                annotations={node.annotations}
                                supportsGroupAnalysis={!!node.datatype?.groupAnalysis}
                                supportsValidation={!!node.datatype?.validator}
                                useShortName
                            />
                        </Box>
                    </Box>
                    {onDelete && (
                        <IconButton onClick={() => onDelete(node.id)} size="small" sx={{ p: 1 }}>
                            <XIcon color="red" size={20} />
                        </IconButton>
                    )}
                </Box>
                {source && (
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Source: {source}
                    </Typography>
                )}
            </Box>
        </Box>
    );
}

function ProcessEditorAddAppModalInput({
    inputConfig,
    dataNodes,
    tasksById,
    isInvalid,
    errorMessage,
    onChange,
}: {
    inputConfig: ProcessEditorAddAppInputConfig;
    dataNodes: ProcessGraphDataNode[];
    tasksById: Map<string, ITask>;
    isInvalid?: boolean;
    errorMessage?: string;
    onChange: (inputId: string, selectedData: ProcessGraphDataNode[]) => void;
}) {
    const datatype = inputConfig.input.datatype as IDataType;
    const compatibleData = getCompatibleDataNodesForAppInput(inputConfig.input, dataNodes);
    const isMulti = inputConfig.input.multi || false;
    const inputId = inputConfig.input.id;

    const availableOptions = useMemo(
        () => compatibleData.filter((node) => !inputConfig.selectedData.some((selected) => selected.id === node.id)),
        [compatibleData, inputConfig.selectedData]
    );

    const handleAutocompleteChange = (_event: SyntheticEvent, newValue: ProcessGraphDataNode | null) => {
        if (!newValue || !inputId) return;
        if (isMulti) {
            onChange(inputId, [...inputConfig.selectedData, newValue]);
        } else {
            onChange(inputId, [newValue]);
        }
    };

    const handleRemove = (nodeId: string) => {
        if (!inputId) return;
        onChange(
            inputId,
            inputConfig.selectedData.filter((node) => node.id !== nodeId)
        );
    };

    const filterOptions = (options: ProcessGraphDataNode[], { inputValue }: { inputValue: string }) => {
        const searchTerm = inputValue.toLowerCase();
        return options.filter((option) => {
            const stringifiedTags = (option.datatypeTags || []).join(' ');
            const searchableText =
                `${option.subject ?? ''} ${option.session ?? ''} ${option.datatype?.name ?? ''} ${stringifiedTags}`.toLowerCase();
            return searchableText.includes(searchTerm);
        });
    };

    return (
        <Box sx={{ my: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', gap: 1, minWidth: 0, width: '100%', alignItems: 'flex-start', mb: 1 }}>
                        <Typography
                            fontWeight={600}
                            sx={{
                                flexShrink: 0,
                                maxWidth: { xs: '45%', sm: 240 },
                                mt: '4px',
                                wordBreak: 'break-word',
                                color: 'primary.main',
                            }}
                        >
                            {inputConfig.input.id || 'No id specified'}
                        </Typography>
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                            <DatatypeNext
                                name={datatype?.name || ''}
                                useShortName
                                size="lg"
                                optional={inputConfig.input.optional}
                                datatypeTags={inputConfig.input.datatype_tags || []}
                                annotations={[]}
                            />
                        </Box>
                    </Box>
                </Box>
                {isMulti && (
                    <Button
                        variant="outlined"
                        size="small"
                        color="primary"
                        onClick={() => {
                            if (!inputId) return;
                            onChange(inputId, compatibleData);
                        }}
                        sx={{ ml: 2, flexShrink: 0 }}
                    >
                        Select all valid datasets
                    </Button>
                )}
            </Box>
            <EditFormField
                label={isMulti ? 'Datasets' : 'Dataset'}
                helperText={
                    isMulti
                        ? 'Select one or more datasets to input into the app'
                        : 'Select a dataset to input into the app'
                }
                required={!inputConfig.input.optional}
                dense
            >
                <Autocomplete
                    clearOnBlur
                    handleHomeEndKeys
                    selectOnFocus
                    clearOnEscape
                    sx={{ bgcolor: 'background.paper' }}
                    value={null}
                    options={availableOptions}
                    getOptionLabel={(option) => `${option.subject ?? ''}${option.session ? `/${option.session}` : ''}`}
                    renderOption={(props, option) => (
                        <li {...props} key={option.id}>
                            <DataNodeOption node={option} sourceName={tasksById.get(option.producerTaskId)?.name} />
                        </li>
                    )}
                    filterOptions={filterOptions}
                    onChange={handleAutocompleteChange}
                    size="small"
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            placeholder={isMulti ? 'select one or more datasets...' : 'select one dataset...'}
                            error={isInvalid}
                            helperText={isInvalid ? errorMessage : ''}
                        />
                    )}
                />
                {inputConfig.selectedData.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                        {inputConfig.selectedData.map((node) => (
                            <Card key={node.id} sx={{ mb: 1 }}>
                                <CardContent sx={{ padding: '0.5rem 2rem 1rem 2rem !important' }}>
                                    <DataNodeOption
                                        node={node}
                                        sourceName={tasksById.get(node.producerTaskId)?.name}
                                        onDelete={handleRemove}
                                    />
                                </CardContent>
                            </Card>
                        ))}
                    </Box>
                )}
            </EditFormField>
        </Box>
    );
}

export default ProcessEditorAddAppModalInput;
