import EditFormSection from '@/components/Layout/EditFormSection';
import PageSection from '@/components/Layout/PageSection';
import { ITask } from '@/domains/instance/Instance.model';
import type { ProcessGraphDataNode } from '@/features/ProjectProcessEditor/processEditor.types';
import { Alert, Typography } from '@mui/material';
import { ProcessEditorAddAppFieldErrors, ProcessEditorAddAppInputConfig } from './ProcessEditorAddAppModal.types';
import ProcessEditorAddAppModalInput from './ProcessEditorAddAppModalInput';

function ProcessEditorAddAppModalInputs({
    inputsConfig,
    dataNodes,
    tasksById,
    errors,
    onChange,
}: {
    inputsConfig: ProcessEditorAddAppInputConfig[];
    dataNodes: ProcessGraphDataNode[];
    tasksById: Map<string, ITask>;
    errors?: ProcessEditorAddAppFieldErrors['inputsConfig'];
    onChange: (inputsConfig: ProcessEditorAddAppInputConfig[]) => void;
}) {
    const updateInput = (inputId: string, selectedData: ProcessGraphDataNode[]) => {
        onChange(
            inputsConfig.map((inputConfig) =>
                inputConfig.input.id === inputId ? { ...inputConfig, selectedData } : inputConfig
            )
        );
    };

    return (
        <EditFormSection
            title="Select Inputs"
            description="Choose the data from this process to feed into each of the app's inputs."
            showDivider={false}
        >
            <PageSection>
                {inputsConfig.some(({ selectedData }) =>
                    selectedData.some((node) => node.output.source?.type === 'remote')
                ) && (
                    <Alert severity="info" sx={{ mb: 2 }}>
                        Reference inputs stay in their source storage. Use an app that supports remote data and a
                        resource with access to that storage. Private S3 stores require credentials on the resource.
                    </Alert>
                )}
                {inputsConfig.length === 0 && (
                    <Typography color="warning.main" variant="body2">
                        This app does not take any inputs
                    </Typography>
                )}
                {inputsConfig.map((inputConfig, index) => (
                    <ProcessEditorAddAppModalInput
                        key={inputConfig.input._id || inputConfig.input.id || index}
                        inputConfig={inputConfig}
                        dataNodes={dataNodes}
                        tasksById={tasksById}
                        isInvalid={!!errors?.[index]}
                        errorMessage={errors?.[index] || ''}
                        onChange={updateInput}
                    />
                ))}
            </PageSection>
        </EditFormSection>
    );
}

export default ProcessEditorAddAppModalInputs;
