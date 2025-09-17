import { IAutocompleteBaseOption } from '@/components/AutocompleteChakra/AutocompleteChakra.types';
import AutocompleteMulti from '@/components/AutocompleteChakra/AutocompleteMultiChakra';
import { IApp } from '@/models/App.model';
import { Box, Card, CardBody, FormControl, FormErrorMessage } from '@chakra-ui/react';
import { createFilter, GroupBase, OptionProps } from 'chakra-react-select';
import { useMemo } from 'react';
import { ITaskData } from '../../ProjectPlayground/components/ProjectProcessingPlayground.types';
import FlowchartDatasetDisplay from '../../../components/Flowchart/FlowchartDatasetDisplay';
import { useGetCompatibleDataForTaskInput } from '@/components/Flowchart/store/Flowchart.store.getters';

function AutocompleteOption({
    innerProps,
    innerRef,
    data,
    selectOption,
}: OptionProps<IAutocompleteBaseOption<ITaskData>, true, GroupBase<IAutocompleteBaseOption<ITaskData>>>) {
    const taskData = data.value;
    1;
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
            <FlowchartDatasetDisplay {...taskData} />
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

function AddAppModalAutocompleteSelectTaskDataForApp({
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

    const handleRemoveDataset = (taskDataId: string) => {
        const filtered = selectedTaskData.filter((selected) => selected.taskDataId !== taskDataId);
        onUpdateSelectedTaskData(filtered);
    };

    const options: IAutocompleteBaseOption<ITaskData>[] = useMemo(() => {
        return compatibleTaskDataForInput
            .filter((taskData) => !selectedTaskData.find((selected) => selected.taskDataId === taskData.taskDataId))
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
                    <Card key={taskData.taskDataId} mb="1">
                        <CardBody py="1" px="4">
                            <FlowchartDatasetDisplay {...taskData} onDelete={handleRemoveDataset} />
                        </CardBody>
                    </Card>
                ))}
            </Box>
        </Box>
    );
}

export default AddAppModalAutocompleteSelectTaskDataForApp;
