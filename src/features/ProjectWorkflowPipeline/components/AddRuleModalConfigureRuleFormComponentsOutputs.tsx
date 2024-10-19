import { IApp, IDataType } from '@/models/App.model';
import { FormikHelpers } from 'formik';
import { IRuleModalConfigureState, IRuleOutputControl } from './AddRuleModal.types';
import {
    Box,
    Card,
    CardBody,
    CardHeader,
    Checkbox,
    FormControl,
    FormLabel,
    Heading,
    Text,
    Textarea,
} from '@chakra-ui/react';
import Datatype from '@/components/Datatype';
import { CreatableSelect } from 'chakra-react-select';
import DeletableDatasetTag from '@/components/DeletableDatasetTag';

function AddRuleModalConfigureRuleFormComponentsOutputs({
    outputs,
    setFieldValue,
}: {
    outputs: { value: IRuleOutputControl; output: IApp['outputs'][0] }[];
    setFieldValue: FormikHelpers<IRuleModalConfigureState>['setFieldValue'];
}) {
    return (
        <Box>
            {outputs.length === 0 && <Text color="warning">This app has no outputs</Text>}
            {outputs.map(({ output, value }, index) => {
                const datatype = output.datatype as IDataType;

                return (
                    <Card key={output.id} my="4">
                        <CardHeader pb="0">
                            <Box display="flex" alignItems="center">
                                <Datatype
                                    size="lg"
                                    skipped={!value.includeOutput}
                                    name={datatype.name || ''}
                                    datatypeTags={output.datatype_tags || []}
                                    supportsJupyterNotebook={datatype.groupAnalysis || false}
                                    datatypesPass={output.datatype_tags_pass || ''}
                                />
                                {value.includeOutput ? (
                                    <>
                                        {value.outputTagsToAdd.map((tag) => (
                                            <DeletableDatasetTag
                                                key={tag}
                                                tagProps={{ mx: '5px' }}
                                                tagCloseButtonProps={{
                                                    onClick: () => {
                                                        const newVal = value.outputTagsToAdd.filter((t) => t !== tag);
                                                        setFieldValue(
                                                            `ruleOutputSettings.${index}.value.outputTagsToAdd`,
                                                            newVal
                                                        );
                                                    },
                                                }}
                                            >
                                                {tag}
                                            </DeletableDatasetTag>
                                        ))}
                                    </>
                                ) : (
                                    <></>
                                )}
                            </Box>
                        </CardHeader>
                        <CardBody pt="0">
                            <FormControl my="4" display="flex" alignItems="center">
                                <Checkbox
                                    size="lg"
                                    isChecked={value.includeOutput}
                                    onChange={() => {
                                        if (!output.id) return;
                                        const newVal = !value.includeOutput;
                                        setFieldValue(`ruleOutputSettings.${index}.value.includeOutput`, newVal);
                                    }}
                                />
                                <FormLabel m="0" ml="4">
                                    Use this output
                                    <Text color="muted" fontSize="sm">
                                        Checking this option will tell brainlife to run an app on the subject/session if
                                        it detects that the output does not exist in your project.
                                    </Text>
                                </FormLabel>
                            </FormControl>

                            {value.includeOutput && (
                                <>
                                    <FormControl
                                        my="3"
                                        w={{
                                            base: '100%',
                                            md: '50%',
                                        }}
                                    >
                                        <Heading fontSize="sm">Add tags</Heading>
                                        <Text fontSize="sm" color="muted" mb="1">
                                            Annotate the outputted data
                                        </Text>
                                        <CreatableSelect
                                            size="sm"
                                            placeholder="Add new tag"
                                            onCreateOption={(newVal) => {
                                                value.outputTagsToAdd;
                                                if (!output.id) return;
                                                if (value.outputTagsToAdd.includes(newVal)) return;
                                                setFieldValue(`ruleOutputSettings.${index}.value.outputTagsToAdd`, [
                                                    ...value.outputTagsToAdd,
                                                    newVal,
                                                ]);
                                            }}
                                        />
                                    </FormControl>
                                    <FormControl my="3" w={{ base: '100%', md: '50%' }}>
                                        <Heading fontSize="sm">Add Description</Heading>
                                        <Text fontSize="sm" color="muted" mb="1">
                                            Add a description to the output
                                        </Text>
                                        <Textarea
                                            size="sm"
                                            rows={2}
                                            value={value.description}
                                            onChange={(e) => {
                                                if (!output.id) return;
                                                setFieldValue(
                                                    `ruleOutputSettings.${index}.value.description`,
                                                    e.target.value
                                                );
                                            }}
                                        />
                                    </FormControl>
                                </>
                            )}
                        </CardBody>
                    </Card>
                );
            })}
        </Box>
    );
}

export default AddRuleModalConfigureRuleFormComponentsOutputs;
