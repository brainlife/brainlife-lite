import { IAutocompleteBaseOption } from '@/components/Autocomplete/Autocomplete.types';
import AutocompleteMulti from '@/components/Autocomplete/AutocompleteMulti';
import { IApp } from '@/models/App.model';
import { Box, Card, CardBody, FormControl, FormErrorMessage } from '@chakra-ui/react';
import { createFilter, GroupBase, OptionProps } from 'chakra-react-select';
import { useMemo } from 'react';
import { ITaskData } from '../ProjectWorkflow.types';
import { useGetCompatibleDataForTaskInput } from '../store/Playground.store';
import PlaygroundDatasetDisplay from './AutocompleteSelectPlaygroundDatasetDisplay';

function AutocompleteOption({
    innerProps,
    innerRef,
    data,
    selectOption,
}: OptionProps<IAutocompleteBaseOption<ITaskData>, true, GroupBase<IAutocompleteBaseOption<ITaskData>>>) {
    const taskData = data.value;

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
            <PlaygroundDatasetDisplay
                datatypeId={taskData.datatypeId}
                datatypeTags={taskData.datatypeTags}
                subject={taskData.subject}
                tags={taskData.tags}
                taskId={taskData.taskId}
                datasetId={taskData.datasetId}
                session={taskData.session}
                id={taskData.id}
            />
        </Box>
    );
}

const filterConfig = {
    ignoreCase: true,
    ignoreAccenbts: true,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    stringify: (option: { label: string; value: any; data: any }) => {
        const { subject, session, desc, datatypeTags, datatype } = option.value as ITaskData;
        const stringifiedTags = (datatypeTags || []).reduce((acc, curr) => {
            return `${acc} ${curr}`;
        }, '');
        // formatting doesn't matter here: we only want to show the strings that are rendered in the output so that they can be searched
        return `${subject ?? ''} ${session ?? ''} ${desc ?? ''} ${datatype?.name ?? ''} ${stringifiedTags ?? ''}`;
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
    const compatibleTaskDataForInput = useGetCompatibleDataForTaskInput(input);
    const isMulti = input.multi || false;

    const handleRemoveDataset = (taskDataIdentifier: string) => {
        const filtered = selectedTaskData.filter((selected) => selected.taskDataIdentifier !== taskDataIdentifier);
        onUpdateSelectedTaskData(filtered);
    };

    const options: IAutocompleteBaseOption<ITaskData>[] = useMemo(() => {
        return compatibleTaskDataForInput
            .filter(
                (taskData) =>
                    !selectedTaskData.find((selected) => selected.taskDataIdentifier === taskData.taskDataIdentifier)
            )
            .map((taskData) => {
                return {
                    label: taskData.desc || '',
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
                    <Card key={taskData.taskDataIdentifier} mb="1">
                        <CardBody py="1" px="4">
                            <PlaygroundDatasetDisplay
                                datatypeId={taskData.datatypeId}
                                datatypeTags={taskData.datatypeTags}
                                subject={taskData.subject}
                                tags={taskData.tags}
                                datasetId={taskData.datasetId}
                                session={taskData.session}
                                taskId={taskData.taskId}
                                id={taskData.taskDataIdentifier}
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
