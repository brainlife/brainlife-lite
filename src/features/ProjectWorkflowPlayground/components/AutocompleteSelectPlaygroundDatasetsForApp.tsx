import { IAutocompleteBaseOption } from '@/components/Autocomplete/Autocomplete.types';
import AutocompleteMulti from '@/components/Autocomplete/AutocompleteMulti';
import { IApp } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { ITask } from '@/models/Instance.model';
import { Box, Card, CardBody, FormControl, FormErrorMessage, Text } from '@chakra-ui/react';
import { createFilter, GroupBase, OptionProps } from 'chakra-react-select';
import { useMemo } from 'react';
import { useGetPlaygroundDatasetsWithTask, useGetPlaygroundDatasetsWithTaskForInput } from '../store/Playground.store';
import AutocompleteSelectPlaygroundDatasetDisplay from './AutocompleteSelectPlaygroundDatasetDisplay';

function AutocompleteOption({
    innerProps,
    innerRef,
    data,
    selectOption,
}: OptionProps<IAutocompleteBaseOption<string>, true, GroupBase<IAutocompleteBaseOption<string>>>) {
    const { dataset, task } = data.data as {
        dataset: IDataset;
        task: ITask;
    };
    return (
        <Box
            ref={innerRef}
            {...innerProps}
            _hover={{ bgColor: 'primary.50', cursor: 'pointer' }}
            px="4"
            onClick={() => {
                if (!dataset._id) return;
                selectOption(data);
            }}
        >
            <AutocompleteSelectPlaygroundDatasetDisplay dataset={dataset} task={task} />
        </Box>
    );
}

const filterConfig = {
    ignoreCase: true,
    ignoreAccenbts: true,
    stringify: (option: { value: string; label: string; data: IAutocompleteBaseOption<string> }) => {
        const data = option.data.data as { dataset: IDataset; task: ITask };
        const datatypeTags = (data?.dataset?.datatype_tags || []).reduce((acc, curr) => {
            return `${acc} ${curr}`;
        }, '');
        // formatting doesn't matter here: we only weant to show the strings that are rendered in the output so that they can be searched
        return `${data?.dataset?.meta?.subject ?? ''} ${data?.dataset?.meta?.session ?? ''} ${data?.dataset?.desc ?? ''} ${data?.task?.name ?? ''} ${datatypeTags ?? ''}`;
    },
    trim: true,
};

function AutocompleteSelectPlaygroundDatasetsForApp({
    onUpdateDataset,
    input,
    selectedDatasets = [],
    isInvalid = false,
    errorMessage = '',
}: {
    input: IApp['inputs']['0'];
    selectedDatasets: string[];
    onUpdateDataset: (selectedDatasets: string[]) => void;
    isInvalid?: boolean;
    errorMessage?: string;
}) {
    const datasetsInPipelineWithTask = useGetPlaygroundDatasetsWithTask();
    const datasetsForInput = useGetPlaygroundDatasetsWithTaskForInput(input);
    const isMulti = input.multi || false;

    const handleRemoveDataset = (datasetId: string) => {
        onUpdateDataset(selectedDatasets.filter((dataset) => dataset !== datasetId));
    };

    const options: IAutocompleteBaseOption<string>[] = useMemo(() => {
        return datasetsForInput
            .filter(({ dataset }) => !selectedDatasets.includes(dataset._id || ''))
            .map(({ dataset, task }) => {
                return {
                    data: {
                        dataset,
                        task,
                    },
                    label: dataset.desc || '',
                    value: dataset._id || '',
                };
            });
    }, [datasetsForInput, selectedDatasets]);

    const selectedDatasetObjs = useMemo(() => {
        const mappedDatasets: {
            dataset: IDataset;
            task: ITask;
        }[] = [];
        selectedDatasets.forEach((selectedDataset) => {
            const datasetInPipeline = datasetsInPipelineWithTask.find(
                (dataset) => dataset.dataset._id === selectedDataset
            );
            if (!datasetInPipeline) return;
            mappedDatasets.push(datasetInPipeline);
        });
        return mappedDatasets;
    }, [datasetsInPipelineWithTask, selectedDatasets]);

    return (
        <Box mb="4">
            <FormControl isInvalid={isInvalid}>
                <AutocompleteMulti
                    placeholder={isMulti ? 'select one or more datasets...' : 'select one dataset...'}
                    isInvalid={isInvalid}
                    filterOption={createFilter(filterConfig)}
                    components={{
                        Option: AutocompleteOption,
                    }}
                    size="sm"
                    onChange={(val) => {
                        if (!val) onUpdateDataset([]);
                        const value = val[0].value;
                        if (isMulti) {
                            const selectedIds = selectedDatasetObjs.map((x) => x.dataset._id as string);
                            onUpdateDataset([...selectedIds, value]);
                        } else {
                            onUpdateDataset([value]);
                        }
                    }}
                    options={options}
                    selectedOptions={[]}
                />
                <FormErrorMessage>{errorMessage}</FormErrorMessage>
            </FormControl>
            <Box mt="2">
                {selectedDatasetObjs.map(({ dataset, task }) => (
                    <Card key={dataset._id} mb="1">
                        <CardBody py="1" px="4">
                            <AutocompleteSelectPlaygroundDatasetDisplay
                                dataset={dataset}
                                task={task}
                                onDelete={handleRemoveDataset}
                            />
                        </CardBody>
                    </Card>
                ))}
            </Box>
        </Box>
    );
}

export default AutocompleteSelectPlaygroundDatasetsForApp;
