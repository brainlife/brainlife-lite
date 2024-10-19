import { IRuleModalConfigureState } from '@/features/ProjectWorkflowPipeline/components/AddRuleModal.types';
import AddRuleModalConfigureRuleFormComponentsInputs from '@/features/ProjectWorkflowPipeline/components/AddRuleModalConfigureRuleFormComponentsInputs';
import AddRuleModalConfigureRuleFormComponentsSettings from '@/features/ProjectWorkflowPipeline/components/AddRuleModalConfigureRuleFormComponentsSettings';
import { IConfigureAppConfig } from '@/features/ProjectWorkflowPlayground/components/AddAppModal.types';
import { IApp } from '@/models/App.model';
import { Tabs, TabList, Tab, TabPanels, TabPanel, Button, Box } from '@chakra-ui/react';
import { FormikProps } from 'formik';
import { useCallback } from 'react';

function FlowchartSideMenuRuleEditFormComponents({
    isLoading,
    errors,
    values,
    selectedApp,
    handleSubmit,
    setFieldValue,
}: FormikProps<IRuleModalConfigureState> & {
    isLoading: boolean;
    selectedApp: IApp;
}) {
    const updateAppConfig = useCallback(
        (configKey: string, value: IConfigureAppConfig['value']) => {
            const update = [...values.appConfigs];
            const foundIndex = update.findIndex(({ configKey: _configKey }) => _configKey === configKey);
            if (foundIndex < 0) return;
            update[foundIndex] = {
                ...update[foundIndex],
                value,
            };
            setFieldValue('appConfigs', update);
        },
        [setFieldValue, values.appConfigs]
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

                    <TabPanels overflowY="auto" style={{ scrollbarColor: 'darkgray white' }}>
                        <TabPanel py="0">
                            <AddRuleModalConfigureRuleFormComponentsSettings
                                onUpdateAppConfig={updateAppConfig}
                                selectedApp={selectedApp}
                                appConfigs={values.appConfigs}
                                errors={errors}
                            />
                        </TabPanel>
                        <TabPanel>
                            <AddRuleModalConfigureRuleFormComponentsInputs
                                inputs={values.ruleInputSettings}
                                sessionFilter={values.globalInputSessionFilter}
                                subjectFilter={values.globalInputSubjectFilter}
                                setFieldValue={setFieldValue}
                            />
                        </TabPanel>
                        <TabPanel py="0">
                            <p>three!</p>
                        </TabPanel>
                    </TabPanels>
                </Tabs>
                {/* </Box> */}
            </Box>
            <Box display="flex" mt="3" flexDirection="column" justifyContent="flex-end">
                <Box display="flex" justifyContent="space-between">
                    <Button w="49%" colorScheme="red">
                        Cancel
                    </Button>
                    <Button w="49%" colorScheme="primary">
                        Save
                    </Button>
                </Box>
            </Box>
        </>
    );
}

export default FlowchartSideMenuRuleEditFormComponents;
