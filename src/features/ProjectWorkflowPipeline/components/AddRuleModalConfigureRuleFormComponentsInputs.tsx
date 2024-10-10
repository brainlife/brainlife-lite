import Datatype from '@/components/Datatype';
import { IApp, IDataType } from '@/models/App.model';
import {
    Accordion,
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Badge,
    Box,
    Card,
    CardBody,
    CardHeader,
    Checkbox,
    FormControl,
    FormLabel,
    Heading,
    IconButton,
    Input,
    Tag,
    TagCloseButton,
    TagLabel,
    Text,
} from '@chakra-ui/react';
import { CreatableSelect } from 'chakra-react-select';
import { IRuleInputControl } from './AddRuleModal.types';
import FilteredSubjectSessionsPreviewTable from '@/components/FilteredSubjectSessionsPreviewTable';
import { useParams } from 'react-router-dom';
import { XIcon } from 'lucide-react';

function AddRuleModalConfigureRuleFormComponentsInputs({
    inputs,
    sessionFilter,
    subjectFilter,
    onUpdateGlobalSessionFilter,
    onUpdateGlobalSubjectFilter,
    onUpdateInput,
}: {
    inputs: { value: IRuleInputControl; input: IApp['inputs'][0] }[];
    sessionFilter?: string;
    subjectFilter?: string;
    onUpdateInput: (inputId: string, value: IRuleInputControl) => void;
    onUpdateGlobalSessionFilter: (filter: string) => void;
    onUpdateGlobalSubjectFilter: (filter: string) => void;
}) {
    const { projectId } = useParams<{ projectId: string }>();

    return (
        <Box>
            <Card p="0">
                <Accordion allowToggle borderColor="transparent">
                    <AccordionItem>
                        <AccordionButton>
                            <Box display="flex" flexDirection="column" alignItems="start" flexGrow="1">
                                <Heading mb="1" size="md">
                                    Rule Subject/Session Filters
                                </Heading>
                                <Text color="muted" fontSize="sm">
                                    Apply filters to the data to exclude certain subjects and/or sessions. Leave this
                                    blank to process all subjects and sessions.
                                </Text>
                            </Box>
                            <AccordionIcon />
                        </AccordionButton>
                        <AccordionPanel>
                            <Box display="flex" justifyContent="space-between" my="2">
                                <Box
                                    width="45%"
                                    minH="250px"
                                    display="flex"
                                    flexDirection="column"
                                    justifyContent="center"
                                >
                                    <FormControl>
                                        <Heading size="xs" mb="1">
                                            Subject Filter
                                        </Heading>
                                        <Input
                                            placeholder="^100 will submit apps for all subjects that start with 100"
                                            mb="4"
                                        />
                                    </FormControl>
                                    <FormControl>
                                        <Heading size="xs" mb="1">
                                            Session Filter
                                        </Heading>
                                        <Input placeholder="filter sessions" />
                                    </FormControl>
                                </Box>
                                <Box width="45%" bgColor="red"></Box>
                            </Box>
                        </AccordionPanel>
                    </AccordionItem>
                </Accordion>
            </Card>

            {inputs.map(({ input, value }) => {
                const datatype = input.datatype as IDataType;
                return (
                    <Card key={input.id} my="4">
                        <CardHeader pb="0">
                            <Box display="flex" alignItems="center" flexWrap="wrap">
                                <Datatype
                                    size="lg"
                                    datatypeTags={input.datatype_tags || []}
                                    name={datatype.name || ''}
                                    supportsJupyterNotebook={datatype.groupAnalysis || false}
                                    optional={input.optional}
                                />
                                {value.filterByExtraDatatypeTags.map((tag) => (
                                    <Tag
                                        key={tag}
                                        variant="solid"
                                        fontSize="14px"
                                        textTransform="uppercase"
                                        fontWeight="bold"
                                        minH="0"
                                        borderRadius="2px"
                                        colorScheme="primary"
                                        marginRight="2px"
                                    >
                                        <TagLabel>{tag}</TagLabel>
                                        <TagCloseButton width="1rem" height="1rem" />
                                    </Tag>
                                ))}
                            </Box>
                            <Box mt="1">
                                {value.filterByTags.map((tag) => (
                                    <Tag
                                        key={tag}
                                        variant="outline"
                                        fontSize="14px"
                                        textTransform="uppercase"
                                        fontWeight="bold"
                                        minH="0"
                                        borderRadius="2px"
                                        marginRight="4px"
                                    >
                                        <TagLabel>{tag}</TagLabel>
                                        <TagCloseButton width="1.1rem" height="1.1rem" />
                                    </Tag>
                                ))}
                            </Box>
                        </CardHeader>
                        <CardBody pt="6">
                            <Box display="flex" justifyContent="space-between">
                                <Box display="flex" flexDirection="column" w="45%">
                                    {input.optional && (
                                        <FormControl mb="4" display="flex" alignItems="center">
                                            <Checkbox
                                                size="lg"
                                                isChecked={value.includeInput}
                                                onChange={() => {
                                                    if (!input.id) return;
                                                    const newVal = !value.includeInput;
                                                    onUpdateInput(input.id, {
                                                        ...value,
                                                        includeInput: newVal,
                                                        filterByExtraDatatypeTags:
                                                            newVal === false ? [] : value.filterByExtraDatatypeTags,
                                                        filterByTags: newVal === false ? [] : value.filterByTags,
                                                    });
                                                }}
                                            />
                                            <FormLabel m="0" ml="4">
                                                Use this input
                                            </FormLabel>
                                        </FormControl>
                                    )}
                                    {value.includeInput && (
                                        <Box my="2">
                                            <FormControl my="2">
                                                <Heading fontSize="sm">Add data tag filters</Heading>
                                                <Text fontSize="sm" color="muted" mb="1">
                                                    Data tags are tags that are used to describe the data. Apps can run
                                                    on data, and output data with additional data tags.
                                                </Text>
                                                <CreatableSelect
                                                    placeholder="Add new data tag filter"
                                                    onCreateOption={(newVal) => {
                                                        if (!input.id) return;
                                                        if (value.filterByExtraDatatypeTags.includes(newVal)) return;
                                                        onUpdateInput(input.id, {
                                                            ...value,
                                                            filterByExtraDatatypeTags: [
                                                                ...value.filterByExtraDatatypeTags,
                                                                newVal,
                                                            ],
                                                        });
                                                    }}
                                                />
                                            </FormControl>

                                            <FormControl my="2">
                                                <Heading fontSize="sm">Add tag filters</Heading>
                                                <Text fontSize="sm" color="muted" mb="1">
                                                    Tags are added by the user to annotate the data.
                                                </Text>
                                                <CreatableSelect
                                                    placeholder="Add new tag filter"
                                                    onCreateOption={(newVal) => {
                                                        if (!input.id) return;
                                                        if (value.filterByTags.includes(newVal)) return;
                                                        onUpdateInput(input.id, {
                                                            ...value,
                                                            filterByTags: [...value.filterByTags, newVal],
                                                        });
                                                    }}
                                                />
                                            </FormControl>

                                            <Card mt="4">
                                                <Accordion borderColor="transparent" allowToggle>
                                                    <AccordionItem>
                                                        <AccordionButton>
                                                            <Box flexGrow={1} py="1">
                                                                <Heading size="sm" textAlign="start">
                                                                    Advanced settings
                                                                </Heading>
                                                            </Box>
                                                            <AccordionIcon />
                                                        </AccordionButton>
                                                        <AccordionPanel>
                                                            <FormControl my="2">
                                                                <Heading fontSize="sm">Override Subject</Heading>
                                                                <Text fontSize="sm" color="muted" mb="1">
                                                                    Instead of running an app on each subject, the
                                                                    specified subject will be used
                                                                </Text>
                                                                <Input placeholder="subject" />
                                                            </FormControl>
                                                            <FormControl my="2">
                                                                <Heading fontSize="sm">Override Session</Heading>
                                                                <Text fontSize="sm" color="muted" mb="1">
                                                                    Instead of running an app on each session, the
                                                                    specified session will be used
                                                                </Text>
                                                                <Input placeholder="session" />
                                                            </FormControl>
                                                        </AccordionPanel>
                                                    </AccordionItem>
                                                </Accordion>
                                            </Card>
                                        </Box>
                                    )}
                                </Box>
                                <Box display="flex" flexDirection="column" w="45%">
                                    {value.includeInput && projectId && (
                                        <>
                                            <Text color="muted" fontSize="sm">
                                                Use this table to visualize your filters
                                            </Text>
                                            <FilteredSubjectSessionsPreviewTable
                                                projectId={projectId}
                                                input={{
                                                    datatypeId: (input?.datatype as IDataType)?._id || '',
                                                    datatypeTags: input.datatype_tags || [],
                                                }}
                                                datatypeTagFilters={value.filterByExtraDatatypeTags}
                                                tagFilters={value.filterByTags}
                                            />
                                        </>
                                    )}
                                </Box>
                            </Box>
                        </CardBody>
                    </Card>
                );
            })}
        </Box>
    );
}

export default AddRuleModalConfigureRuleFormComponentsInputs;
