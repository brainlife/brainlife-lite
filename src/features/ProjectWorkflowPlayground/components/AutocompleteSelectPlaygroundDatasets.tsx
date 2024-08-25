import { IAutocompleteBaseOption } from '@/components/Autocomplete/Autocomplete.types';
import AutocompleteMulti from '@/components/Autocomplete/AutocompleteMulti';
import useGetDatasetForProject from '@/hooks/useGetDatasetForProject';
import { IApp, IDataType } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { IInstance, ITask } from '@/models/Instance.model';
import { Box, Text } from '@chakra-ui/react';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useGetInstanceTasksObj } from '../store/Pipeline.store';
import AutocompleteSelectPlaygroundDatasetDisplay from './AutocompleteSelectPlaygroundDatasetDisplay';

export function getDatasetsInPipelineWithTask(
    datasets: IDataset[],
    instanceTask: { instance: IInstance; tasks: ITask[] }
) {
    const pipelineDatasets = new Map<string, ITask>();
    instanceTask.tasks.forEach((task) => {
        (task.config?._outputs || []).forEach((output) => {
            if (output.dataset_id) pipelineDatasets.set(output.dataset_id, task);
        });
    });

    return (datasets || [])
        .filter((dataset) => dataset._id && pipelineDatasets.has(dataset._id))
        .map((dataset) => ({
            dataset: dataset,
            task: pipelineDatasets.get(dataset._id as string) as ITask,
        }));
}

export function getValidDataForInput(inputDatatypeId: string, dataInPipeline: { dataset: IDataset; task: ITask }[]) {}

function AutocompleteSelectPlaygroundDatasets({
    isMulti,
    onUpdateDataset,
    input,
    selectedDatasets = [],
}: {
    isMulti: boolean;
    input: IApp['inputs']['0'];
    selectedDatasets: string[];
    onUpdateDataset: (selectedDatasets: string[]) => void;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: dataset, isLoading: getDatasetIsLoading } = useGetDatasetForProject(projectId, undefined);
    const instanceTask = useGetInstanceTasksObj();

    const handleRemoveDataset = (datasetId: string) => {
        onUpdateDataset(selectedDatasets.filter((dataset) => dataset !== datasetId));
    };

    const datasetsInPipelineWithTask = useMemo(() => {
        return getDatasetsInPipelineWithTask(dataset?.datasets || [], instanceTask);
    }, [dataset?.datasets, instanceTask]);

    const options: IAutocompleteBaseOption<string>[] = useMemo(() => {
        const inputDatatype = input.datatype as IDataType;
        if (!inputDatatype._id) return [];

        return getValidDataForInput(inputDatatype._id, datasetsInPipelineWithTask)
            .filter(
                ({ dataset }) =>
                    dataset.datatype?._id === (input.datatype as IDataType)?._id &&
                    !selectedDatasets.includes(dataset._id || '')
            )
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
    }, [datasetsInPipelineWithTask, input.datatype, selectedDatasets]);

    const selectedDatasetOptions = useMemo(() => {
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

    const isInvalid = !input.optional && selectedDatasetOptions.length === 0;

    return (
        <Box mb="4">
            <AutocompleteMulti
                isLoading={getDatasetIsLoading}
                isInvalid={isInvalid}
                components={{
                    Option: ({ innerProps, innerRef, data, selectOption }) => {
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
                    },
                }}
                size="sm"
                onChange={(val) => {
                    if (!val) onUpdateDataset([]);
                    onUpdateDataset([val[0].value]);
                }}
                options={options}
                selectedOptions={[]}
            />
            {isInvalid && (
                <Text color="error" fontSize="sm" mt="1">
                    This is required
                </Text>
            )}
            <Box mt="2">
                {selectedDatasetOptions.map(({ dataset, task }) => (
                    <Box key={dataset._id} my="1" border="1px solid" borderColor="gray.300" px="4" borderRadius="md">
                        <AutocompleteSelectPlaygroundDatasetDisplay
                            dataset={dataset}
                            task={task}
                            onDelete={handleRemoveDataset}
                        />
                    </Box>
                ))}
            </Box>
        </Box>
    );
}

export default AutocompleteSelectPlaygroundDatasets;
