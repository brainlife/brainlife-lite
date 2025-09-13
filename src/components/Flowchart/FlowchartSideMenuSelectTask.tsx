import { IAutocompleteBaseOption } from '@/components/AutocompleteChakra/AutocompleteChakra.types';
import AutocompleteSingle from '@/components/AutocompleteChakra/AutocompleteSingleChakra';
import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import { Box, Text } from '@chakra-ui/react';
import { createFilter, GroupBase, OptionProps, SingleValue } from 'chakra-react-select';
import { useMemo } from 'react';
import TaskStatusChakra from '../TaskStatusChakra';

function AutocompleteOption({
    innerProps,
    innerRef,
    data,
    selectOption,
}: OptionProps<IAutocompleteBaseOption<IFlowchartTask>, false, GroupBase<IAutocompleteBaseOption<IFlowchartTask>>>) {
    const task = data?.value;

    const subjectSessionList = useMemo(() => {
        if (task?.config?._rule) {
            const subject = task.config?._rule?.subject;
            const session = task.config?._rule?.session;
            return [{ subject: subject, session: session }];
        } else {
            return (task?.config?._inputs || []).map((input) => ({
                subject: input?.meta?.subject,
                session: input?.meta?.session,
            }));
        }
    }, [task?.config?._inputs, task?.config?._rule]);

    return (
        <Box
            ref={innerRef}
            {...innerProps}
            _hover={{ bgColor: 'primary.50', cursor: 'pointer' }}
            p="2"
            onClick={() => {
                selectOption(data);
            }}
        >
            {subjectSessionList.map(({ subject, session }, index) => (
                <Box display="flex" key={index}>
                    <Text fontSize="sm">
                        Subject:{' '}
                        <span
                            style={{ color: subject ? 'initial' : 'orange', fontWeight: subject ? 'bold' : 'initial' }}
                        >
                            {subject || 'no subject'}
                        </span>
                    </Text>
                    <Text ml="2" fontSize="sm">
                        Session:{' '}
                        <span style={{ color: session ? 'initial' : 'orange' }}>{session || 'no session'}</span>
                    </Text>
                </Box>
            ))}
            <Box>
                <TaskStatusChakra boxProps={{ px: '2', py: 0 }} showDetails={false} showActions={false} task={task} />
            </Box>
        </Box>
    );
}

const filterConfig = {
    ignoreCase: true,
    ignoreAccents: true,
    stringify: (option: { label: string; value: unknown; data: unknown }) => {
        const { name, config } = option.value as IFlowchartTask;

        let subject = '';
        let session = '';
        if (config?._rule?.subject) {
            subject = config?._rule?.subject;
            session = config?._rule?.session || '';
        } else {
            for (const input of config?._inputs || []) {
                if (input?.meta?.subject) {
                    subject = input?.meta?.subject || '';
                    session = input?.meta?.session || '';
                    break;
                }
            }
        }

        // formatting doesn't matter here: we only want to show the strings that are rendered in the output so that they can be searched
        return `${subject ?? ''} ${session ?? ''} ${name ?? ''}`;
    },
    trim: true,
};

function FlowchartSideMenuSelectTask({
    selectedTask,
    onChange,
    tasks,
}: {
    tasks: IFlowchartTask[];
    selectedTask: IFlowchartTask | null;
    onChange: (task: IFlowchartTask) => void;
}) {
    const handleChange = (newValue: SingleValue<IAutocompleteBaseOption<IFlowchartTask> | null>) => {
        if (!newValue?.value) return;
        onChange(newValue.value);
    };

    const options = useMemo(() => {
        return tasks.map((task) => ({
            label: task?.config?._rule?.subject || '', // the exact string here doesn't really matter as we override it in our custom component
            value: task,
        }));
    }, [tasks]);

    const mappedSelectedOption = useMemo(() => {
        if (!selectedTask) return null;

        let selectedOptionString = '';
        if (selectedTask?.config?._rule) {
            const subject = selectedTask?.config?._rule?.subject || 'No subject';
            const session = selectedTask?.config?._rule?.session || 'No session';
            selectedOptionString = `Subject: ${subject} / Session: ${session}`;
        } else {
            const reducedString = (selectedTask?.config?._inputs || []).reduce((acc, curr) => {
                const subjectString = curr.meta?.subject ? `${curr.meta.subject}` : 'No Subject';
                const sessionString = curr.meta?.session ? `${curr.meta.session}` : 'No session';
                return `${acc}Subject: ${subjectString} / Session: ${sessionString}, `;
            }, '');
            selectedOptionString = reducedString.slice(0, reducedString.length - 2);
        }
        return {
            label: selectedOptionString,
            value: selectedTask,
        };
    }, [selectedTask]);

    return (
        <Box color="black">
            <AutocompleteSingle
                components={{
                    Option: AutocompleteOption,
                }}
                options={options}
                placeholder="Select task..."
                filterOption={createFilter(filterConfig)}
                selectedOption={mappedSelectedOption}
                onChange={handleChange}
                noOptionsMessage="No tasks for this rule"
            />
        </Box>
    );
}

export default FlowchartSideMenuSelectTask;
