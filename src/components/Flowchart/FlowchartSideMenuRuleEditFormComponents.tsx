import { IRuleModalConfigureState } from '@/features/ProjectProcessingPipeline/components/AddRuleModal.types';
import AddRuleModalConfigureRuleFormComponentsInputs from '@/features/ProjectProcessingPipeline/components/AddRuleModalConfigureRuleFormComponentsInputs';
import AddRuleModalConfigureRuleFormComponentsOutputs from '@/features/ProjectProcessingPipeline/components/AddRuleModalConfigureRuleFormComponentsOutputs';
import AddRuleModalConfigureRuleFormComponentsSettings from '@/features/ProjectProcessingPipeline/components/AddRuleModalConfigureRuleFormComponentsSettings';
import { IConfigureAppConfig } from '@/features/ProjectProcessingPlayground/components/AddAppModal.types';
import { IApp } from '@/models/App.model';
import { Box, Button, Tab, TabList, TabPanel, TabPanels, Tabs } from '@chakra-ui/react';
import { FormikProps } from 'formik';
import { useCallback, useState } from 'react';

function FlowchartSideMenuRuleEditFormComponents({
    isLoading,
    errors,
    values,
    selectedApp,
    handleSubmit,
    setFieldValue,
    onCancelEdit,
}: FormikProps<IRuleModalConfigureState> & {
    isLoading: boolean;
    selectedApp: IApp;
    onCancelEdit: () => void;
}) {
    const [hasChanges, setHasChanges] = useState(false);

    const updateField = useCallback(
        // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any
        (field: string, value: any) => {
            setHasChanges(true);
            return setFieldValue(field, value);
        },
        [setFieldValue]
    );

    const updateAppConfig = useCallback(
        (configKey: string, value: IConfigureAppConfig['value']) => {
            const update = [...values.appConfigs];
            const foundIndex = update.findIndex(({ configKey: _configKey }) => _configKey === configKey);
            if (foundIndex < 0) return;
            update[foundIndex] = {
                ...update[foundIndex],
                value,
            };
            updateField('appConfigs', update);
        },
        [updateField, values.appConfigs]
    );

    return (
        <>
            <Box
                flexGrow={1}
                bgColor="white"
                color="black"
                borderRadius="md"
                p="4"
                mt="2"
                display="flex"
                flexDirection="column"
                overflow="hidden"
            >
                <Tabs isFitted display="flex" flexDirection="column" flexGrow={1} overflow="hidden">
                    <TabList>
                        <Tab>App Settings</Tab>
                        <Tab>Inputs</Tab>
                        <Tab>Outputs</Tab>
                    </TabList>

                    <TabPanels overflowY="hidden" style={{ scrollbarColor: 'darkgray white' }}>
                        <TabPanel height="100%" px="0" overflowY="hidden">
                            <AddRuleModalConfigureRuleFormComponentsSettings
                                onUpdateAppConfig={updateAppConfig}
                                selectedApp={selectedApp}
                                appConfigs={values.appConfigs}
                                errors={errors}
                            />
                        </TabPanel>
                        <TabPanel height="100%" px="0" overflowY="hidden">
                            <AddRuleModalConfigureRuleFormComponentsInputs
                                inputs={values.ruleInputSettings}
                                sessionFilter={values.globalInputSessionFilter}
                                subjectFilter={values.globalInputSubjectFilter}
                                setFieldValue={updateField}
                            />
                        </TabPanel>
                        <TabPanel height="100%" px="0" overflowY="hidden">
                            <AddRuleModalConfigureRuleFormComponentsOutputs
                                outputs={values.ruleOutputSettings}
                                setFieldValue={updateField}
                            />
                        </TabPanel>
                    </TabPanels>
                </Tabs>
                {/* </Box> */}
            </Box>
            <Box display="flex" mt="3" flexDirection="column" justifyContent="flex-end">
                <Box display="flex" justifyContent="space-between">
                    <Button onClick={onCancelEdit} w="49%" colorScheme="red">
                        Cancel
                    </Button>
                    <Button
                        w="49%"
                        colorScheme="primary"
                        isDisabled={!hasChanges}
                        isLoading={isLoading}
                        type="submit"
                        onClick={() => handleSubmit()}
                    >
                        Save
                    </Button>
                </Box>
            </Box>
        </>
    );
}

export default FlowchartSideMenuRuleEditFormComponents;
