import { IConfigureAppConfig } from '@/features/ProjectPlayground/components/AddAppModal.types';
import { IApp } from '@/models/App.model';
import { Box, Button } from '@mui/material';
import { useSnackbar } from 'notistack';
import { FormikProps } from 'formik';
import { useCallback } from 'react';
import { IRuleModalConfigureState } from './AddRuleModal.types';
import AddRuleModalConfigureRuleFormComponentsSettingsMui from './AddRuleModalConfigureRuleFormComponentsSettingsMui';
import AddRuleModalConfigureRuleFormComponentsInputsMui from './AddRuleModalConfigureRuleFormComponentsInputsMui';
import AddRuleModalConfigureRuleFormComponentsOutputsMui from './AddRuleModalConfigureRuleFormComponentsOutputsMui';

enum TWizardStep {
    CONFIGURE_SETTINGS = 'CONFIGURE_SETTINGS',
    CONFIGURE_INPUTS = 'CONFIGURE_INPUTS',
    CONFIGURE_OUTPUTS = 'CONFIGURE_OUTPUTS',
}

function EditRuleModalConfigureRuleFormComponentsMui({
    onClose,
    handleSubmit,
    setFieldValue,
    isValid,
    values,
    errors,
    selectedApp,
    currentStep,
    isLoading,
}: FormikProps<IRuleModalConfigureState> & {
    selectedApp?: IApp;
    onClose: () => void;
    currentStep: TWizardStep;
    isLoading: boolean;
}) {
    const { enqueueSnackbar } = useSnackbar();

    const handleSave = () => {
        if (!isValid) {
            enqueueSnackbar(
                'There are some errors in the form. Please check all steps and make sure that everything was inputted correctly',
                {
                    variant: 'warning',
                    anchorOrigin: { vertical: 'top', horizontal: 'right' },
                }
            );
        } else {
            handleSubmit();
        }
    };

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

    if (!selectedApp) {
        return null;
    }

    return (
        <Box sx={{ width: '100%', flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ flexGrow: 1, mb: 10, px: 1 }}>
                {currentStep === TWizardStep.CONFIGURE_SETTINGS ? (
                    <AddRuleModalConfigureRuleFormComponentsSettingsMui
                        onUpdateAppConfig={updateAppConfig}
                        selectedApp={selectedApp}
                        appConfigs={values.appConfigs}
                        errors={errors}
                    />
                ) : currentStep === TWizardStep.CONFIGURE_INPUTS ? (
                    <AddRuleModalConfigureRuleFormComponentsInputsMui
                        inputs={values.ruleInputSettings}
                        sessionFilter={values.globalInputSessionFilter}
                        subjectFilter={values.globalInputSubjectFilter}
                        setFieldValue={setFieldValue}
                    />
                ) : currentStep === TWizardStep.CONFIGURE_OUTPUTS ? (
                    <AddRuleModalConfigureRuleFormComponentsOutputsMui
                        outputs={values.ruleOutputSettings}
                        setFieldValue={setFieldValue}
                    />
                ) : null}
            </Box>

            <Box
                sx={{
                    justifyContent: 'space-between',
                    display: 'flex',
                    my: 0,
                    py: 3,
                    position: 'sticky',
                    bottom: 0,
                    backgroundColor: 'background.paper',
                }}
            >
                <Button variant="outlined" color="error" onClick={onClose} sx={{ width: '180px' }}>
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    disableElevation
                    color="primary"
                    onClick={handleSave}
                    disabled={isLoading}
                    sx={{ width: '180px' }}
                >
                    {isLoading ? 'Saving...' : 'Save'}
                </Button>
            </Box>
        </Box>
    );
}

export default EditRuleModalConfigureRuleFormComponentsMui;
