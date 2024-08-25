import { IAutocompleteBaseOption } from '@/components/Autocomplete/Autocomplete.types';
import AutocompleteMulti from '@/components/Autocomplete/AutocompleteMulti';
import useGetDatasetForProject from '@/hooks/useGetDatasetForProject';
import { IApp, IDataType } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { IInstance, ITask } from '@/models/Instance.model';
import { Box, Card, CardBody, Text } from '@chakra-ui/react';
import { GroupBase, OptionProps } from 'chakra-react-select';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useGetInstanceTasksObj } from '../store/Pipeline.store';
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

// we are assuming that SPECIFIC => GENERIC is ok, i.e. t1 [ACPC_ALIGNED] => t1
// we are assuming that GENERIC => SPECIFIC is not ok, i.e. t1 => t1 [ACPC_ALIGNED]
export const datatypeTagMatches = (inputDatatypeTags: string[], datatypeTagsToCompare: string[]) => {
    return inputDatatypeTags.every((datatypeTagToCompare) => {
        if (datatypeTagToCompare[0] === '!') {
            return !datatypeTagsToCompare.includes(datatypeTagToCompare.substring(1));
        } else {
            return datatypeTagsToCompare.includes(datatypeTagToCompare);
        }
    });
};

export function getValidDataForInput(input: IApp['inputs'][0], dataInPipeline: { dataset: IDataset; task: ITask }[]) {
    const validDatatypesForInput = dataInPipeline.filter(
        (data) => data?.dataset?.datatype?._id === (input.datatype as IDataType)?._id
    );
    return validDatatypesForInput.filter((data) => {
        return datatypeTagMatches(input.datatype_tags || [], data.dataset.datatype_tags || []);
    });
}

function AutocompleteSelectPlaygroundDatasetsForApp({
    onUpdateDataset,
    input,
    selectedDatasets = [],
}: {
    input: IApp['inputs']['0'];
    selectedDatasets: string[];
    onUpdateDataset: (selectedDatasets: string[]) => void;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: dataset, isLoading: getDatasetIsLoading } = useGetDatasetForProject(projectId, undefined);
    const instanceTask = useGetInstanceTasksObj();
    const isMulti = input.multi || false;

    const handleRemoveDataset = (datasetId: string) => {
        onUpdateDataset(selectedDatasets.filter((dataset) => dataset !== datasetId));
    };

    const datasetsInPipelineWithTask = useMemo(() => {
        return getDatasetsInPipelineWithTask(dataset?.datasets || [], instanceTask);
    }, [dataset?.datasets, instanceTask]);

    const options: IAutocompleteBaseOption<string>[] = useMemo(() => {
        return getValidDataForInput(input, datasetsInPipelineWithTask)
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
    }, [datasetsInPipelineWithTask, input, selectedDatasets]);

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

    const isInvalid = !input.optional && selectedDatasetObjs.length === 0;

    return (
        <Box mb="4">
            <AutocompleteMulti
                placeholder={isMulti ? 'select one or more datasets...' : 'select one dataset...'}
                isLoading={getDatasetIsLoading}
                isInvalid={isInvalid}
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
            {isInvalid && (
                <Text color="error" fontSize="sm" mt="1">
                    This is required
                </Text>
            )}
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
