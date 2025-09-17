import FilteredSubjectSessionGlobalDisplayTableChakra from '@/components/FilteredSubjectSessionGlobalDisplayTableChakra';
import InputDebouncedChakra from '@/components/InputDebouncedChakra';
import { IApp } from '@/models/App.model';
import {
    Accordion,
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Box,
    Card,
    FormControl,
    Heading,
    Link,
    Text,
} from '@chakra-ui/react';
import { useParams } from 'react-router-dom';
import { IRuleInputControl, IRuleModalConfigureState } from './AddRuleModal.types';
import AddRuleModalConfigureRuleFormComponentsInput from './AddRuleModalConfigureRuleFormComponentsInput';
import { FormikHelpers } from 'formik';
import { useCallback } from 'react';

function AddRuleModalConfigureRuleFormComponentsInputs({
    inputs,
    sessionFilter,
    subjectFilter,
    setFieldValue,
}: {
    inputs: { value: IRuleInputControl; input: IApp['inputs'][0] }[];
    setFieldValue: FormikHelpers<IRuleModalConfigureState>['setFieldValue'];
    sessionFilter?: string;
    subjectFilter?: string;
}) {
    const { projectId } = useParams<{ projectId: string }>();

    const updateSubjectFilter = useCallback(
        (newValue: string) => {
            setFieldValue('globalInputSubjectFilter', newValue);
        },
        [setFieldValue]
    );
    const updateSessionFilter = useCallback(
        (newValue: string) => {
            setFieldValue('globalInputSessionFilter', newValue);
        },
        [setFieldValue]
    );

    return (
        <Box height="100%" overflowY="auto" px="2">
            <Heading size="sm" color="primary">
                Apply Filters To Select Subjects and/or Sessions
            </Heading>
            <Text color="muted" fontSize="sm" mb="2">
                Use the inputs below to identify subjects and sessions to analyze for this rule. Brainlife will use{' '}
                <Link
                    textDecoration="underline"
                    target="_blank"
                    href="https://en.wikipedia.org/wiki/Regular_expression"
                >
                    regex
                </Link>{' '}
                to select and filter subjects and sessions.
            </Text>
            <Card p="0" variant="outline">
                <Accordion allowToggle borderColor="transparent">
                    <AccordionItem>
                        {({ isExpanded }) => (
                            <>
                                <AccordionButton>
                                    <Box flexGrow={1}>
                                        <Heading size="xs" textAlign="left">
                                            {isExpanded ? 'Hide' : 'Show'} Subject and Session Filters
                                        </Heading>
                                    </Box>
                                    <AccordionIcon />
                                </AccordionButton>
                                <AccordionPanel>
                                    <Box display="flex" justifyContent="space-between" my="2">
                                        <Box width="40%" display="flex" flexDirection="column" minH="240px">
                                            <FormControl>
                                                <Heading size="xs" mb="1">
                                                    Subject Filter
                                                </Heading>
                                                <InputDebouncedChakra
                                                    size="sm"
                                                    mb="4"
                                                    value={subjectFilter}
                                                    onDebouncedChange={updateSubjectFilter}
                                                    placeholder="^100 will submit apps for all subjects that start with 100"
                                                />
                                            </FormControl>
                                            <FormControl>
                                                <Heading size="xs" mb="1">
                                                    Session Filter
                                                </Heading>
                                                <InputDebouncedChakra
                                                    size="sm"
                                                    value={sessionFilter}
                                                    onDebouncedChange={updateSessionFilter}
                                                    placeholder="02 will submit apps for all sessions that contain 02"
                                                />
                                            </FormControl>
                                        </Box>
                                        <Box width="55%" display="flex" flexDirection="column">
                                            <FilteredSubjectSessionGlobalDisplayTableChakra
                                                projectId={projectId || ''}
                                                subjectFilterRegex={subjectFilter}
                                                sessionFilterRegex={sessionFilter}
                                            />
                                        </Box>
                                    </Box>
                                </AccordionPanel>
                            </>
                        )}
                    </AccordionItem>
                </Accordion>
            </Card>

            <Heading mt="4" size="sm" color="primary">
                Configure Inputs
            </Heading>
            <Text fontSize="sm" color="muted">
                Brainlife will search each subject/session for the specified inputs below. If a subject/session has
                multiple of the same datatype, you can use the filters below to select the desired data.
            </Text>
            {inputs.length === 0 && <Text color="warning">This app has no inputs</Text>}
            {inputs.map(({ input, value }, index) => (
                <AddRuleModalConfigureRuleFormComponentsInput
                    key={input.id}
                    index={index}
                    input={input}
                    value={value}
                    globalSessionFilter={sessionFilter}
                    globalSubjectFilter={subjectFilter}
                    setFieldValue={setFieldValue}
                />
            ))}
        </Box>
    );
}

export default AddRuleModalConfigureRuleFormComponentsInputs;
