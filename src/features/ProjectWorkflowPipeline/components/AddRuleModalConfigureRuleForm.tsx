import { IApp } from '@/models/App.model';
import {
    Box,
    Heading,
    Step,
    StepIcon,
    StepIndicator,
    StepNumber,
    Stepper,
    StepSeparator,
    StepStatus,
    Tab,
    TabList,
    Tabs,
} from '@chakra-ui/react';
import { Formik } from 'formik';
import { useEffect, useState } from 'react';
import AddRuleModalConfigureRuleFormComponents from './AddRuleModalConfigureRuleFormComponents';

function AddRuleModalConfigureRuleForm({
    selectedApp,
    onBack,
    onClose,
}: {
    selectedApp: IApp;
    onBack: () => void;
    onClose: () => void;
}) {
    const [activeStep, setActiveStep] = useState(0);

    const [appSettings, setAppSettings] = useState();
    const [ruleInputSettings, setRuleInputSettingse] = useState([]);
    const [ruleOutputSettings, setRuleOutputSettings] = useState([]);

    // initialize app settings, input and outputs
    useEffect(() => {}, []);

    return (
        <Box>
            <Formik
                initialValues={{
                    appSettings,
                    ruleInputSettings,
                    ruleOutputSettings,
                }}
                onSubmit={() => {}}
            >
                {(props) => (
                    <AddRuleModalConfigureRuleFormComponents
                        {...props}
                        selectedApp={selectedApp}
                        onBack={onBack}
                        isLoading
                    />
                )}
            </Formik>
        </Box>
    );
}
