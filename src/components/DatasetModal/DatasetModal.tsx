import useGetDatasetById from '@/hooks/useGetDatasetById';
import useUpdateDatasetById from '@/hooks/useUpdateDatasetById';
import { Alert, AlertTitle, Box, Button, Dialog, IconButton, Skeleton, Tab, Tabs, Typography } from '@mui/material';
import { ChevronDown, Eye, TrashIcon, XIcon } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import { PropsWithChildren, useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Datatype from '../Datatype';
import DownloadDatasetButton from '../DownloadDatasetButton';
import JSONEditor from '../JSONEditor';
import LoadingButton from '../LoadingButton';
import VisualizeDatatypeButton from '../VisualizeDatatypeButton';
import DatasetModalDetails from './DatasetModalDetails';
import DatasetModalAlerts from './DatasetModalAlerts';
import DatasetModalProvenance from './DatasetModalProvenance';

interface IDatasetModal {
    open: boolean;
    onClose: () => void;
    datasetId: string | undefined;
}

function BaseDatasetModalDialog({
    open,
    onClose,
    children,
    title,
}: PropsWithChildren<IDatasetModal & { title: React.ReactNode }>) {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            sx={{ minHeight: '60vh' }}
            slotProps={{ paper: { sx: { height: '90vh', maxHeight: '90vh' } } }}
            fullWidth
        >
            {open && (
                <Box
                    sx={{
                        padding: '1rem 2rem',
                        boxSizing: 'border-box',
                        height: '100%',
                        width: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                >
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            justifyContent: 'space-between',
                            marginBottom: '4px',
                        }}
                    >
                        {title}
                        <IconButton
                            color="error"
                            size="small"
                            onClick={onClose}
                            sx={{ marginLeft: '1rem', padding: '2px' }}
                        >
                            <XIcon size={20} />
                        </IconButton>
                    </Box>
                    {children}
                </Box>
            )}
        </Dialog>
    );
}

function DatasetModal({ open, onClose, datasetId }: IDatasetModal) {
    const { projectId } = useParams<{ projectId: string | undefined }>();
    const { data, isLoading, isError } = useGetDatasetById(datasetId);
    const [selectedTab, setSelectedTab] = useState(0);
    const [isValidJSON, setIsValidJSON] = useState(true);
    const [isDirty, setIsDirty] = useState(false);
    const { mutate, isPending: updateDatsetIsPending } = useUpdateDatasetById();

    const [datasetForm, setDatasetForm] = useState<{
        metaWithoutSubjectOrSession: string;
        subject: string;
        session: string;
        annotations: string[]; // formerly known a tags
        description: string;
    }>({
        metaWithoutSubjectOrSession: '',
        subject: '',
        session: '',
        annotations: [],
        description: '',
    });

    const handleInitializeForm = useCallback(() => {
        setIsValidJSON(true);
        setIsDirty(false);
        const meta = { ...(data?.meta || {}) };
        // It's too annoying to manage separate state for subject and session AS WELL AS
        // maintaining the meta state via the JSONEditor (what if the JSON is invalid and the subject changes?)
        // so lets just take them out and add them back in at the end
        if (meta.subject) delete meta.subject;
        if (meta.session) delete meta.session;

        setDatasetForm({
            metaWithoutSubjectOrSession: JSON.stringify(meta, undefined, 4),
            subject: data?.meta?.subject ?? '',
            session: data?.meta?.session ?? '',
            annotations: data?.tags ?? [],
            description: data?.desc ?? '',
        });
    }, [data]);

    useEffect(() => {
        handleInitializeForm(); // this will be triggered whenever the data changes
    }, [handleInitializeForm]);

    const handleChangeSubject = (newSubject: string) => {
        setIsDirty(true);
        setDatasetForm((prev) => ({ ...prev, subject: newSubject }));
    };

    const handleChangeSession = (newSession: string) => {
        setIsDirty(true);
        setDatasetForm((prev) => ({ ...prev, session: newSession }));
    };

    const handleChangeAnnotations = (newAnnotations: string[]) => {
        setIsDirty(true);
        setDatasetForm((prev) => ({ ...prev, annotations: newAnnotations }));
    };

    const handleChangeDescription = (newDescription: string) => {
        setIsDirty(true);
        setDatasetForm((prev) => ({ ...prev, description: newDescription }));
    };

    const handleChangeMeta = (newMeta: string | undefined) => {
        setIsDirty(true);
        setDatasetForm((prev) => ({ ...prev, metaWithoutSubjectOrSession: newMeta ?? '{}' }));
    };

    const handleJSONValidate = (isValid: boolean) => {
        setIsValidJSON(isValid);
    };

    const handleSave = () => {
        if (!data?._id || !projectId) return;

        try {
            const meta = JSON.parse(datasetForm.metaWithoutSubjectOrSession);
            meta.subject = datasetForm.subject;
            if (meta.session) datasetForm.session = meta.session;

            mutate(
                {
                    dataset: {
                        _id: data._id,
                        meta: meta,
                        tags: datasetForm.annotations,
                        desc: datasetForm.description,
                    },
                    projectId: projectId,
                },
                {
                    onSuccess: () => {
                        enqueueSnackbar('Updated dataset', { variant: 'success' });
                        handleInitializeForm();
                    },
                    onError: () => {
                        enqueueSnackbar('There was an error', { variant: 'error' });
                    },
                }
            );
        } catch (e) {
            enqueueSnackbar('There was an error', { variant: 'error' });
            return;
        }
    };

    const handleCancel = () => {
        handleInitializeForm();
    };

    if (isError) {
        return (
            <BaseDatasetModalDialog
                open={open}
                onClose={onClose}
                datasetId={datasetId}
                title={
                    <Alert severity="error" sx={{ width: '100%' }}>
                        <AlertTitle>There was an error retrieving the dataset</AlertTitle>
                    </Alert>
                }
            ></BaseDatasetModalDialog>
        );
    }

    if (isLoading) {
        return (
            <BaseDatasetModalDialog
                open={open}
                onClose={onClose}
                datasetId={datasetId}
                title={
                    <Skeleton
                        width="100%"
                        height="30px"
                        sx={{ transformOrigin: '0 0', transform: 'none', marginBottom: '1rem' }}
                    />
                }
            >
                <Box sx={{ height: '100%', width: '100%', flexGrow: 1 }}>
                    <Skeleton height="100%" width="100%" sx={{ transformOrigin: '0 0', transform: 'none' }} />
                </Box>
            </BaseDatasetModalDialog>
        );
    }

    return (
        <BaseDatasetModalDialog
            open={open}
            onClose={onClose}
            datasetId={datasetId}
            title={
                <Datatype
                    name={data?.datatype?.name || ''}
                    datatypeTags={data?.datatype_tags || []}
                    useShortName
                    displayMode="multi-line"
                    annotations={data?.tags || []}
                    size="lg"
                />
            }
        >
            <Box
                sx={{
                    height: 'calc(100% - 34px)', // account for tabs
                    width: '100%',
                    flexGrow: 1,
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >
                {/* For DEV purposes: show the form state as JSON */}
                {/* <Box sx={{ whiteSpace: 'pre' }}>
                    <Box sx={{ maxHeight: '200px', overflow: 'auto' }}>{JSON.stringify(datasetForm, undefined, 4)}</Box>
                </Box> */}
                <DatasetModalAlerts dataset={data ?? undefined} />

                <Box sx={{ display: 'flex', borderBottom: '1px solid lightgray' }}>
                    <Tabs value={selectedTab} sx={{ minHeight: '30px' }} onChange={(_, value) => setSelectedTab(value)}>
                        <Tab
                            value={0}
                            sx={{
                                color: 'primary.main',
                                padding: '8px',
                                minHeight: '0px',
                            }}
                            label="Details"
                        />
                        <Tab
                            value={1}
                            sx={{
                                color: 'primary.main',
                                padding: '8px',
                                minHeight: '0px',
                            }}
                            label="Provenance (history)"
                        />
                        <Tab
                            value={2}
                            sx={{
                                color: 'primary.main',
                                padding: '8px',
                                minHeight: '0px',
                            }}
                            label="Metadata/Sidecar"
                        />
                    </Tabs>
                    <Box sx={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                        <VisualizeDatatypeButton
                            dataset={data ?? undefined}
                            sx={{
                                fontSize: '12px',
                                padding: '1px 6px',
                                marginRight: '4px',
                            }}
                        >
                            <Eye size={14} style={{ marginRight: '4px' }} />
                            Visualize
                            <ChevronDown size={14} style={{ marginLeft: '4px' }} />
                        </VisualizeDatatypeButton>
                        <DownloadDatasetButton
                            dataset={data ?? undefined}
                            sx={{ fontSize: '12px', padding: '1px 6px', marginRight: '4px' }}
                            disableElevation
                        >
                            Download
                            <ChevronDown size={14} style={{ marginLeft: '2px' }} />
                        </DownloadDatasetButton>
                        <Button sx={{ fontSize: '12px', padding: '1px 6px' }} color="error">
                            <TrashIcon size={14} style={{ marginRight: '4px' }} />
                            Delete
                        </Button>
                    </Box>
                </Box>

                <Box sx={{ boxSizing: 'border-box', overflow: 'auto', flexGrow: 1 }}>
                    {selectedTab === 0 && (
                        <DatasetModalDetails
                            dataset={data ?? undefined}
                            subject={datasetForm.subject}
                            session={datasetForm.session}
                            annotations={datasetForm.annotations}
                            description={datasetForm.description}
                            onChangeSubject={handleChangeSubject}
                            onChangeSession={handleChangeSession}
                            onChangeAnnotations={handleChangeAnnotations}
                            onChangeDescription={handleChangeDescription}
                        />
                    )}
                    {selectedTab === 1 && <DatasetModalProvenance dataset={data ?? undefined} />}
                    {selectedTab === 2 && (
                        <Box
                            sx={{
                                height: '100%',
                                border: '2px solid',
                                borderColor: isValidJSON ? 'white' : 'error.main',
                                borderRadius: '2px',
                                boxSizing: 'border-box',
                            }}
                        >
                            <JSONEditor
                                value={datasetForm.metaWithoutSubjectOrSession}
                                onValidate={handleJSONValidate}
                                onChange={handleChangeMeta}
                            />
                        </Box>
                    )}
                </Box>
                {!isValidJSON && (
                    <Typography variant="caption" color="error">
                        Invalid JSON
                    </Typography>
                )}
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginTop: '1rem',
                    }}
                >
                    <Button
                        sx={{ width: '49%' }}
                        variant="outlined"
                        size="small"
                        disabled={!isDirty}
                        onClick={handleCancel}
                    >
                        Cancel
                    </Button>
                    <LoadingButton
                        sx={{ width: '49%' }}
                        variant="contained"
                        size="small"
                        disableElevation
                        disabled={!isDirty || !isValidJSON || datasetForm.subject === ''}
                        isLoading={updateDatsetIsPending}
                        onClick={handleSave}
                    >
                        Save
                    </LoadingButton>
                </Box>
            </Box>
        </BaseDatasetModalDialog>
    );
}

export default DatasetModal;
