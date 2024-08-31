import { IAutocompleteBaseOption } from '@/components/Autocomplete/Autocomplete.types';
import AutocompleteMulti from '@/components/Autocomplete/AutocompleteMulti';
import { IApp } from '@/models/App.model';
import { datatypesAreEqual } from '@/utils/Datatype.helpers';
import { Box, Card, CardBody, FormControl, FormErrorMessage } from '@chakra-ui/react';
import { createFilter, GroupBase, OptionProps } from 'chakra-react-select';
import { useMemo } from 'react';
import { ITaskData } from '../ProjectWorkflow.types';
import { useGetCompatibleTaskDataForInput } from '../store/Playground.store';
import AutocompleteSelectPlaygroundDatasetDisplay from './AutocompleteSelectPlaygroundDatasetDisplay';

export const taskDataObjsAreEqual = (taskData1: ITaskData, taskData2: ITaskData) => {
    if (
        !taskData1.task._id ||
        !taskData1.taskOutput.datatype ||
        !taskData1.taskOutput.datatype_tags ||
        typeof taskData1.taskOutput.datatype !== 'string' ||
        !taskData2.task._id ||
        !taskData2.taskOutput.datatype ||
        !taskData2.taskOutput.datatype_tags ||
        typeof taskData2.taskOutput.datatype !== 'string'
    ) {
        throw new Error('received invalid task data');
    }

    const taskIdsEqual = taskData1.task._id === taskData2.task._id;
    const datatypesEqual = datatypesAreEqual(
        {
            datatypeId: taskData1.taskOutput.datatype,
            datatypeTags: taskData1.taskOutput.datatype_tags,
        },
        {
            datatypeId: taskData2.taskOutput.datatype,
            datatypeTags: taskData2.taskOutput.datatype_tags,
        }
    );

    // below is an additional check for archived data. For non archived data, subject and session may be undefined but
    // uniqueness can be obtained from [taskId, datatypeId, datatypeTags].
    const datasetsAreEqual = taskData1.dataset?._id === taskData2.dataset?._id;
    return taskIdsEqual && datatypesEqual && datasetsAreEqual;
};

export const taskDataListContainsTaskData = (taskDataList: ITaskData[], taskData: ITaskData) => {
    return taskDataList.some((aTaskDataItem) => {
        return taskDataObjsAreEqual(aTaskDataItem, taskData);
    });
};

function AutocompleteOption({
    innerProps,
    innerRef,
    data,
    selectOption,
}: OptionProps<IAutocompleteBaseOption<ITaskData>, true, GroupBase<IAutocompleteBaseOption<ITaskData>>>) {
    return (
        <Box
            ref={innerRef}
            {...innerProps}
            _hover={{ bgColor: 'primary.50', cursor: 'pointer' }}
            px="4"
            onClick={() => {
                selectOption(data);
            }}
        >
            <AutocompleteSelectPlaygroundDatasetDisplay taskData={data.value} />
        </Box>
    );
}

const filterConfig = {
    ignoreCase: true,
    ignoreAccenbts: true,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    stringify: (option: { label: string; value: any; data: any }) => {
        console.log({ option });
        const { task, taskOutput } = option.value as ITaskData;
        const datatypeTags = (taskOutput?.datatype_tags || []).reduce((acc, curr) => {
            return `${acc} ${curr}`;
        }, '');
        // formatting doesn't matter here: we only weant to show the strings that are rendered in the output so that they can be searched
        return `${taskOutput?.meta?.subject ?? ''} ${taskOutput?.meta?.session ?? ''} ${taskOutput?.meta?.desc ?? ''} ${task?.name ?? ''} ${datatypeTags ?? ''}`;
    },
    trim: true,
};

function AutocompleteSelectPlaygroundDatasetsForApp({
    onUpdateSelectedTaskData,
    input,
    selectedTaskData = [],
    isInvalid = false,
    errorMessage = '',
}: {
    input: IApp['inputs']['0'];
    selectedTaskData: ITaskData[];
    onUpdateSelectedTaskData: (selectedData: ITaskData[]) => void;
    isInvalid?: boolean;
    errorMessage?: string;
}) {
    const compatibleTaskDataForInput = useGetCompatibleTaskDataForInput(input);
    const isMulti = input.multi || false;

    const handleRemoveDataset = (taskDataToDelete: ITaskData) => {
        const filtered = selectedTaskData.filter((selected) => !taskDataObjsAreEqual(selected, taskDataToDelete));
        onUpdateSelectedTaskData(filtered);
    };

    const options: IAutocompleteBaseOption<ITaskData>[] = useMemo(() => {
        return compatibleTaskDataForInput
            .filter((taskData) => !taskDataListContainsTaskData(selectedTaskData, taskData))
            .map((taskData) => {
                return {
                    label: taskData.taskOutput.desc || '',
                    value: taskData,
                };
            });
    }, [compatibleTaskDataForInput, selectedTaskData]);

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
                        if (!val) onUpdateSelectedTaskData([]);
                        const value = val[0].value;
                        if (isMulti) {
                            onUpdateSelectedTaskData([...selectedTaskData, value]);
                        } else {
                            onUpdateSelectedTaskData([value]);
                        }
                    }}
                    options={options}
                    selectedOptions={[]}
                />
                <FormErrorMessage>{errorMessage}</FormErrorMessage>
            </FormControl>
            <Box mt="2">
                {selectedTaskData.map((taskData) => (
                    <Card key={`${taskData.task._id}:${taskData.taskOutput.datatype}:${taskData.dataset?._id}`} mb="1">
                        <CardBody py="1" px="4">
                            <AutocompleteSelectPlaygroundDatasetDisplay
                                taskData={taskData}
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
