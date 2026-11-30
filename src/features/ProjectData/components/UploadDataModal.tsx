import BaseModal from '@/components/Layout/BaseModal';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { IDataType } from '@/models/App.model';
import { Box, Button, Step, StepLabel, Stepper } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useUploadDataObject from '../hooks/useUploadDataObject';
import {
    filterUploadDatatypes,
    getUploadFiles,
    hasAllRequiredFiles,
    isValidSidecar,
    IUploadFile,
} from '../hooks/useUploadDataObject.helpers';
import { UPLOADABLE_DATATYPE_IDS } from '../ProjectData.consts';
import UploadDataDatatypeStep from './UploadDataDatatypeStep';
import UploadDataDetailsStep, { IUploadDetails } from './UploadDataDetailsStep';
import UploadDataFilesStep from './UploadDataFilesStep';
import UploadDataValidateStep from './UploadDataValidateStep';

const STEPS = ['Datatype', 'Files', 'Details', 'Validate'];
const EMPTY_DETAILS: IUploadDetails = { subject: '', session: '', description: '', annotations: [], datatypeTags: [] };

function UploadDataModal({ open, onClose }: { open: boolean; onClose: () => void }) {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const upload = useUploadDataObject(projectId);
    const { data: datatypes = [], isLoading } = useQuery({
        ...datatypeQueries.byIds(UPLOADABLE_DATATYPE_IDS),
        enabled: open,
    });

    const [step, setStep] = useState(0);
    const [query, setQuery] = useState('');
    const [datatype, setDatatype] = useState<IDataType | null>(null);
    const [fmapSubtypeIndex, setFmapSubtypeIndex] = useState(0);
    const [details, setDetails] = useState<IUploadDetails>(EMPTY_DETAILS);
    const [sidecarText, setSidecarText] = useState('');
    const [sidecarFileName, setSidecarFileName] = useState<string>();

    const files = getUploadFiles(datatype, fmapSubtypeIndex);
    const fileIds = files.map((file) => file.id).filter((id): id is string => !!id && id !== 'sidecar');
    const uploadedFileIds = fileIds.filter((id) => upload.uploads[id]?.uploaded);
    const isUploading = Object.values(upload.uploads).some((entry) => !entry.uploaded);
    const isSidecarOk = isValidSidecar(sidecarText);
    const activeStep = upload.stage === 'editing' ? step : 3;
    const canGoNext = [
        Boolean(datatype),
        upload.isReadyForFiles && !isUploading && isSidecarOk && hasAllRequiredFiles(files, uploadedFileIds),
        details.subject.trim() !== '',
    ][step];

    const handleClose = () => {
        upload.reset();
        setStep(0);
        setQuery('');
        setDatatype(null);
        setFmapSubtypeIndex(0);
        setDetails(EMPTY_DETAILS);
        setSidecarText('');
        setSidecarFileName(undefined);
        onClose();
    };

    // Like legacy, once the data object is registered, hand over to the Data tab with its dataset modal open.
    useEffect(() => {
        if (upload.stage !== 'done' || !upload.datasetId || !projectId) return;
        navigate(`/project/${projectId}/data/${upload.datasetId}`);
        handleClose();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [upload.stage, upload.datasetId]);

    const reportError = (error: unknown, fallback: string) =>
        enqueueSnackbar({ message: (error as Error)?.message || fallback, variant: 'error' });

    const handleSelectDatatype = (selected: IDataType) => {
        setDatatype(selected);
        setFmapSubtypeIndex(0);
        setDetails((prev) => ({ ...prev, datatypeTags: [] }));
        setSidecarText('');
        setSidecarFileName(undefined);
        upload.prepareUpload(selected).catch((error) => reportError(error, 'Could not prepare the upload'));
    };

    const handlePickFile = (file: IUploadFile, localFile: File) => {
        if (!file.id) return;
        upload
            .uploadFile(file.id, file.filename ?? file.id, localFile)
            .catch((error) => reportError(error, `Could not upload ${localFile.name}`));
    };

    const handlePickSidecar = async (localFile: File) => {
        setSidecarText(await localFile.text());
        setSidecarFileName(localFile.name);
    };

    const handleSubmit = () => {
        if (!datatype?._id) return;
        upload.finalizeUpload({
            fileIds,
            datatypeId: datatype._id,
            description: details.description,
            datatypeTags: details.datatypeTags,
            annotations: details.annotations,
            subject: details.subject.trim(),
            session: details.session.trim(),
            sidecarText,
        });
    };

    return (
        <BaseModal
            open={open}
            onClose={handleClose}
            maxWidth="md"
            title="Upload data"
            body={
                <>
                    <Stepper activeStep={activeStep} sx={{ pb: 2 }}>
                        {STEPS.map((label) => (
                            <Step key={label}>
                                <StepLabel>{label}</StepLabel>
                            </Step>
                        ))}
                    </Stepper>
                    <Box sx={{ minHeight: 320, pt: 1 }}>
                        {activeStep === 0 && (
                            <UploadDataDatatypeStep
                                datatypes={filterUploadDatatypes(datatypes, query)}
                                isLoading={isLoading}
                                query={query}
                                onQueryChange={setQuery}
                                selectedDatatypeId={datatype?._id}
                                onSelect={handleSelectDatatype}
                            />
                        )}
                        {activeStep === 1 && datatype && (
                            <UploadDataFilesStep
                                datatype={datatype}
                                files={files}
                                fmapSubtypeIndex={fmapSubtypeIndex}
                                onFmapSubtypeChange={setFmapSubtypeIndex}
                                uploads={upload.uploads}
                                isReadyForFiles={upload.isReadyForFiles}
                                sidecarText={sidecarText}
                                sidecarFileName={sidecarFileName}
                                isSidecarValid={isSidecarOk}
                                onPickFile={handlePickFile}
                                onClearFile={upload.clearFile}
                                onPickSidecar={handlePickSidecar}
                                onClearSidecar={() => {
                                    setSidecarText('');
                                    setSidecarFileName(undefined);
                                }}
                            />
                        )}
                        {activeStep === 2 && datatype && (
                            <UploadDataDetailsStep
                                projectId={projectId}
                                datatype={datatype}
                                details={details}
                                onChange={(patch) => setDetails((prev) => ({ ...prev, ...patch }))}
                            />
                        )}
                        {activeStep === 3 && (
                            <UploadDataValidateStep
                                stage={upload.stage}
                                errors={upload.errors}
                                datatypeName={datatype?.name ?? ''}
                                subject={details.subject}
                            />
                        )}
                    </Box>
                </>
            }
            actions={
                <>
                    <Button onClick={handleClose}>Cancel</Button>
                    {upload.stage === 'failed' && (
                        <Button
                            onClick={() => {
                                upload.retryAfterFailure();
                                setStep(2);
                            }}
                        >
                            Back
                        </Button>
                    )}
                    {upload.stage === 'editing' && step > 0 && <Button onClick={() => setStep(step - 1)}>Back</Button>}
                    {upload.stage === 'editing' && step < 2 && (
                        <Button variant="contained" disabled={!canGoNext} onClick={() => setStep(step + 1)}>
                            Next
                        </Button>
                    )}
                    {upload.stage === 'editing' && step === 2 && (
                        <Button
                            variant="contained"
                            disabled={!canGoNext}
                            onClick={() => {
                                setStep(3);
                                handleSubmit();
                            }}
                        >
                            Upload and validate
                        </Button>
                    )}
                </>
            }
        />
    );
}

export default UploadDataModal;
