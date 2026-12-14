import { useAuth } from '@/app/AuthContext';
import CopyToProjectForm from '@/domains/project/CopyToProjectForm';
import { getCopyErrorMessage } from '@/domains/dataset/Dataset.helpers';
import useCreateProject from '@/domains/project/useCreateProject';
import { useRegisterVirtualDatasets } from '@/domains/dataset/useRegisterVirtualDatasets';
import { IDandiAsset } from '@/domains/dandi/Dandi.model';
import { IProject } from '@/domains/project/Project.model';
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
} from '@/domains/dandi/dandiDatatypeMapping';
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
    const { auth, refreshJwt } = useAuth();
    const { mutateAsync: createProject, isPending: createProjectIsPending } = useCreateProject({
        userId: auth.payload.sub?.toString(),
        refreshJwt,
    });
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
            enqueueSnackbar(getCopyErrorMessage(error), { variant: 'error' });
        }
    };

    const handleCopyToExistingProject = async (project: IProject) => {
        try {
            await register(project._id, false);
        } catch (error) {
            enqueueSnackbar(getCopyErrorMessage(error), { variant: 'error' });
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
                            userId={auth.payload.sub?.toString()}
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
