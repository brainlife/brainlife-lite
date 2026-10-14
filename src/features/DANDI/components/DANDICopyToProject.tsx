import CopyToProjectForm from '@/components/CopyToProjectForm';
import useCreateProject from '@/hooks/useCreateProject';
import { useRegisterVirtualDatasets } from '@/hooks/useRegisterVirtualDatasets';
import { IDandiAsset } from '@/models/Dandi.model';
import { IProject } from '@/models/Project.model';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Step,
    StepLabel,
    Stepper,
    Typography,
} from '@mui/material';
import axios from 'axios';
import { Copy } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    assetNeedsMapping,
    DANDI_NIFTI_DATATYPES,
    isDandiNiftiDatatype,
    mappingsAreComplete,
    suggestedDandiDatatype,
} from '../dandiDatatypeMapping';
import DANDICopyMappingTable from './DANDICopyMappingTable';

const steps = ['Datatypes', 'Project'];

function DANDICopyToProject({
    selectedAssets,
    identifier,
    version,
    disabled = false,
}: {
    selectedAssets: IDandiAsset[];
    identifier: string;
    version: string;
    disabled?: boolean;
}) {
    const navigate = useNavigate();
    const registerVirtualDatasets = useRegisterVirtualDatasets();
    const { mutateAsync: createProject, isPending: createProjectIsPending } = useCreateProject();
    const [open, setOpen] = useState(false);
    const mappingNeeded = useRef(false);
    const [step, setStep] = useState(0);
    const [assetIdToDatatypeMap, setAssetIdToDatatypeMap] = useState<Record<string, string>>({});
    const isPending = createProjectIsPending || registerVirtualDatasets.isPending;
    const selectedAssetIds = selectedAssets.map((asset) => asset.asset_id);
    const canCopy = Boolean(identifier && version);
    const showButton = selectedAssetIds.length > 0 && !disabled;
    const mappingsValid = mappingsAreComplete(selectedAssets, assetIdToDatatypeMap);
    const mappingSummary = selectedAssets.reduce<Record<string, number>>((summary, asset) => {
        const name =
            DANDI_NIFTI_DATATYPES.find((datatype) => datatype.id === assetIdToDatatypeMap[asset.asset_id])?.name ||
            'neuro/nwb';
        summary[name] = (summary[name] || 0) + 1;
        return summary;
    }, {});

    const closeDialog = () => {
        if (isPending) return;
        setAssetIdToDatatypeMap({});
        setOpen(false);
        mappingNeeded.current = false;
    };

    const openDialog = () => {
        const initialMappings = Object.fromEntries(
            selectedAssets.map((asset) => [asset.asset_id, suggestedDandiDatatype(identifier, asset.path) || ''])
        );
        setAssetIdToDatatypeMap(initialMappings);
        const needsMapping = selectedAssets.some((asset) =>
            assetNeedsMapping(asset.path, initialMappings[asset.asset_id])
        );
        mappingNeeded.current = needsMapping;
        setStep(needsMapping ? 0 : 1);
        setOpen(true);
    };

    const showCopyError = (error: unknown) => {
        const response = axios.isAxiosError<{ message?: string; errors?: string[] }>(error)
            ? error.response?.data
            : undefined;
        enqueueSnackbar(response?.message || response?.errors?.join(', ') || 'There was an error adding data', {
            variant: 'error',
        });
    };

    const register = async (projectToCopyTo: string, createdProject: boolean) => {
        const result = await registerVirtualDatasets.mutateAsync({
            provider: 'dandi',
            project: projectToCopyTo,
            dandiset: identifier,
            version,
            assetIds: selectedAssetIds,
            assetDatatypes: Object.fromEntries(
                Object.entries(assetIdToDatatypeMap).filter(([, datatype]) => isDandiNiftiDatatype(datatype))
            ),
        });
        const createdCount = result.created?.length ?? 0;
        const existingCount = result.existing?.length ?? 0;
        enqueueSnackbar(
            createdCount > 0
                ? `${createdCount} DANDI asset${createdCount === 1 ? '' : 's'} added to Project Data`
                : `${existingCount || selectedAssetIds.length} selected asset${selectedAssetIds.length === 1 ? ' is' : 's are'} already in that project`,
            { variant: createdCount > 0 ? 'success' : 'info' }
        );
        setAssetIdToDatatypeMap({});
        setOpen(false);
        if (createdProject) navigate(`/projects/${projectToCopyTo}/data`);
    };

    const handleCopyToNewProject = async ({ name, desc }: { name: string; desc: string }) => {
        try {
            const newProject = await createProject({ name, desc });
            if (!newProject._id) return;
            await register(newProject._id, true);
        } catch (error) {
            showCopyError(error);
        }
    };

    const handleCopyToExistingProject = async (project: IProject) => {
        try {
            await register(project._id, false);
        } catch (error) {
            showCopyError(error);
        }
    };

    const handleCancel = () => {
        if (isPending) return;

        if (step === 1 && mappingNeeded.current) {
            setStep(0);
        } else {
            closeDialog();
        }
    };

    return (
        <>
            {showButton && (
                <Button
                    variant="contained"
                    size="small"
                    disableElevation
                    startIcon={<Copy size={14} />}
                    disabled={!canCopy || isPending}
                    onClick={openDialog}
                >
                    Copy {selectedAssetIds.length} to project
                </Button>
            )}
            <Dialog open={open} onClose={closeDialog} fullWidth maxWidth={step === 0 ? 'md' : 'sm'}>
                <DialogTitle>
                    Copy to project
                    <Stepper activeStep={step} sx={{ mt: 2 }}>
                        {steps.map((label) => (
                            <Step key={label}>
                                <StepLabel>{label}</StepLabel>
                            </Step>
                        ))}
                    </Stepper>
                </DialogTitle>
                <DialogContent dividers>
                    {step === 0 ? (
                        <DANDICopyMappingTable
                            identifier={identifier}
                            assets={selectedAssets}
                            mappings={assetIdToDatatypeMap}
                            disabled={isPending}
                            onMappingsChange={setAssetIdToDatatypeMap}
                        />
                    ) : (
                        <CopyToProjectForm
                            pending={isPending}
                            pendingLabel={createProjectIsPending ? 'Creating...' : 'Adding...'}
                            title={
                                <Box>
                                    <Typography variant="body2">Choose a project to copy this data to</Typography>
                                    {Object.entries(mappingSummary).map(([name, count]) => (
                                        <Typography key={name} variant="body2">
                                            {count} × {name}
                                        </Typography>
                                    ))}
                                </Box>
                            }
                            onCancel={handleCancel}
                            onCopyToNewProject={handleCopyToNewProject}
                            onCopyToExistingProject={handleCopyToExistingProject}
                        />
                    )}
                </DialogContent>
                {step === 0 && (
                    <DialogActions sx={{ px: 3 }}>
                        <>
                            <Button onClick={closeDialog} disabled={isPending}>
                                Cancel
                            </Button>
                            <Button
                                variant="contained"
                                onClick={() => setStep(1)}
                                disableElevation
                                disabled={!mappingsValid || isPending}
                            >
                                Next
                            </Button>
                        </>
                    </DialogActions>
                )}
            </Dialog>
        </>
    );
}

export default DANDICopyToProject;
