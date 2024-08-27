import { IApp } from '@/models/App.model';
import { Formik } from 'formik';
import { useEffect, useRef, useState } from 'react';
import { useGetInstanceTasksObj, useGetPlaygroundDatasetsWithTask } from '../store/Playground.store';
import { getDatasetsForInstanceTasksInput } from '../store/Playground.store.helpers';
import { IAddAppModalConfigureInput, IAddAppModalConfigureOutput, IConfigureAppConfig } from './AddAppModal.types';
import AddAppModalConfigureAppFormComponents from './AddAppModalConfigureAppFormComponents';
import useCreateTask from '@/hooks/useCreateNewTask';

const validationFunction = ({
    inputsConfig,
    appConfig,
}: {
    inputsConfig: IAddAppModalConfigureInput[];
    appConfig: IConfigureAppConfig[];
    outputsConfig: IAddAppModalConfigureOutput;
}) => {
    const errors: {
        inputsConfig?: (string | undefined)[];
        appConfig?: (string | undefined)[];
    } = {
        inputsConfig: [],
        appConfig: [],
    };

    errors.inputsConfig = inputsConfig.map(({ input, selectedDatasetIds }) => {
        if (!input.optional && selectedDatasetIds.length === 0) {
            return 'This is required';
        } else {
            return undefined;
        }
    });
    if (errors.inputsConfig.every((x) => x === undefined)) delete errors.inputsConfig;

    errors.appConfig = appConfig.map(({ config, value }) => {
        if (config.optional) {
            return undefined;
        } else {
            if (
                (config.type === 'boolean' || config.type === 'number' || config.type === 'string') &&
                (value === undefined || value === null || value === '')
            ) {
                return 'This is required';
            } else {
                return undefined;
            }
        }
    });
    if (errors.appConfig.every((x) => x === undefined)) delete errors.appConfig;
    return errors;
};

function AddAppModalConfigureAppForm({ selectedApp, onBack }: { selectedApp: IApp; onBack: () => void }) {
    const isInitialized = useRef(false);
    const instanceTasks = useGetInstanceTasksObj();
    const [inputsConfig, setInputsConfig] = useState<IAddAppModalConfigureInput[]>([]);
    const [appConfig, setAppConfig] = useState<IConfigureAppConfig[]>([]);
    const [outputsConfig, setOutputsConfig] = useState<IAddAppModalConfigureOutput>({
        notes: '',
        archive: false,
        archiveDesc: '',
        tags: [],
    });
    const { mutate, isPending } = useCreateTask();
    const datasetsForPlayground = useGetPlaygroundDatasetsWithTask();

    // we only want this to run once initially
    useEffect(() => {
        if (isInitialized.current) return;
        isInitialized.current = true;
        const allSelectedDatasetIds = new Set<string>();
        const initialInputsConfig = selectedApp.inputs.map((input) => {
            let selectedDatasetIds: string[] = [];
            getDatasetsForInstanceTasksInput(input, datasetsForPlayground).forEach(({ dataset }) => {
                if (!dataset?._id || allSelectedDatasetIds.has(dataset?._id)) return;
                allSelectedDatasetIds.add(dataset._id);
                selectedDatasetIds.push(dataset._id);
            });
            // if multi is true, we select all by default. if multi is false, we dont automatically select a dataset and instead let the user choose
            if (selectedDatasetIds.length > 1) {
                selectedDatasetIds = [];
            }

            return {
                input,
                selectedDatasetIds: selectedDatasetIds,
            };
        });
        setInputsConfig(initialInputsConfig);

        const configsAsList = Object.entries(selectedApp.config || {});
        configsAsList.push(
            [
                'preferredResource',
                {
                    type: 'preferred-resource',
                    default: '',
                    optional: true,
                    _order: configsAsList.length + 1,
                    advanced: true,
                },
            ],
            [
                'githubBranch',
                {
                    type: 'github-branch',
                    default: selectedApp.github_branch,
                    optional: true,
                    _order: configsAsList.length + 2,
                    advanced: true,
                },
            ]
        );

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const appConfigs = configsAsList
            .filter(([_, value]) => value.type !== 'input')
            .map(([key, value]) => {
                return {
                    configKey: key,
                    config: value,
                    value: value.default,
                };
            })
            .sort((a, b) => ((a.config._order || 0) > (b.config._order || 0) ? 1 : -1));
        setAppConfig(appConfigs);
    }, [datasetsForPlayground, instanceTasks, selectedApp]);

    const handleSubmit = (values: {
        inputsConfig: IAddAppModalConfigureInput[];
        appConfig: IConfigureAppConfig[];
        outputsConfig: IAddAppModalConfigureOutput;
    }) => {
        // TODO: construct task

        mutate();
    };

    return (
        <Formik
            initialValues={{
                inputsConfig,
                appConfig,
                outputsConfig,
            }}
            enableReinitialize
            validate={validationFunction}
            onSubmit={handleSubmit}
            validateOnMount
        >
            {(props) => (
                <AddAppModalConfigureAppFormComponents
                    {...props}
                    selectedApp={selectedApp}
                    onBack={onBack}
                    isLoading={isPending}
                />
            )}
        </Formik>
    );
}

export default AddAppModalConfigureAppForm;
