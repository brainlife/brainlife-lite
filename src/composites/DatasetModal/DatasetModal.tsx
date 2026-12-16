import { datasetQueries } from '@/domains/dataset/datasetQueries';
import useProjectPrivileges from '@/domains/project/useProjectPrivileges';
import useUpdateDatasetById from '@/domains/dataset/useUpdateDatasetById';
import { formatSubjectSession } from '@/domains/dataset/Dataset.helpers';
import {
    Alert,
    AlertTitle,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    IconButton,
    Skeleton,
    Tab,
    Tabs,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { XIcon } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import { PropsWithChildren, useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import DatasetProvenanceGraph from '@/composites/DatasetProvenanceGraph/DatasetProvenanceGraph';
import Datatype from '@/domains/datatype/Datatype';
import JSONEditor from '@/ui/JSONEditor';
import DatasetModalActions from './DatasetModalActions';
import DatasetModalAlerts from './DatasetModalAlerts';
import DatasetModalDetails from './DatasetModalDetails';

interface IDatasetModal {
    open: boolean;
    onClose: () => void;
    datasetId: string | undefined;
}

const tabSx = {
    textTransform: 'none',
    fontSize: '0.8rem',
    minHeight: 40,
    px: 1.5,
} as const;

function BaseDatasetModalDialog({
    open,
    onClose,
    children,
    title,
    actions,
    compact = false,
}: PropsWithChildren<
    IDatasetModal & {
        title: React.ReactNode;
        actions?: React.ReactNode;
        compact?: boolean;
    }
>) {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth={compact ? 'xs' : 'md'}
            fullWidth
            slotProps={{
                paper: {
                    elevation: 0,
                    sx: {
                        borderRadius: 0.5,
                        display: 'flex',
                        flexDirection: 'column',
                        ...(compact
                            ? {}
                            : {
                                  height: '90vh',
                                  maxHeight: '90vh',
                              }),
                    },
                },
            }}
        >
            {open && (
                <>
                    <DialogTitle
                        sx={{
                            px: 2.5,
                            pt: 2.5,
                            pb: 1,
                            display: 'flex',
                            alignItems: 'flex-start',
                            justifyContent: 'space-between',
                            gap: 1,
                        }}
                    >
                        <Box sx={{ minWidth: 0, pr: 1, width: '100%' }}>{title}</Box>
                        <IconButton
                            size="small"
                            onClick={onClose}
                            aria-label="Close"
                            sx={{ color: 'text.secondary', mt: -0.5, mr: -0.5 }}
                        >
                            <XIcon size={18} />
                        </IconButton>
                    </DialogTitle>
                    {children}
                    {actions}
                </>
            )}
        </Dialog>
    );
}

function DatasetModal({
    open,
    onClose,
    datasetId,
    userId,
    token,
    refreshJwt,
}: IDatasetModal & {
    userId: string | undefined;
    token: string | undefined;
    refreshJwt: () => Promise<unknown>;
}) {
    const { projectId } = useParams<{ projectId: string | undefined }>();
    const { data, isLoading, isError } = useQuery(datasetQueries.detail(datasetId));
    const subjectId = typeof data?.meta?.subject === 'string' ? data.meta.subject : undefined;
    const { data: projectDatasets } = useQuery({
        ...datasetQueries.project.id(projectId, subjectId),
        enabled: open && !!projectId && !!data?._id,
    });
    const [selectedTab, setSelectedTab] = useState(0);
    const [isValidJSON, setIsValidJSON] = useState(true);
    const [isDirty, setIsDirty] = useState(false);
    const { mutate, isPending: updateDatsetIsPending } = useUpdateDatasetById();
    const { isAdmin, isMember, isLoading: projectPrivilegesIsLoading } = useProjectPrivileges(projectId, userId);
    const userCanEdit = (isAdmin || isMember) && !projectPrivilegesIsLoading;

    const handleClose = () => {
        setSelectedTab(0);
        onClose();
    };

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
            if (datasetForm.session === '') delete meta.session;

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
        } catch {
            enqueueSnackbar('There was an error', { variant: 'error' });
            return;
        }
    };

    const handleCancel = () => {
        handleInitializeForm();
    };

    const closeActions = (
        <>
            <Divider />
            <DialogActions sx={{ px: 2.5, py: 1.5, gap: 1, bgcolor: 'surfaceMuted' }}>
                <Button size="small" color="inherit" sx={{ color: 'text.secondary' }} onClick={handleClose}>
                    Close
                </Button>
            </DialogActions>
        </>
    );

    const footer = (
        <>
            <Divider />
            <DialogActions sx={{ px: 2.5, py: 1.5, gap: 1, bgcolor: 'surfaceMuted', justifyContent: 'space-between' }}>
                <Button size="small" color="inherit" sx={{ color: 'text.secondary' }} onClick={handleClose}>
                    Close
                </Button>
                <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                        size="small"
                        color="inherit"
                        sx={{ color: 'text.secondary' }}
                        disabled={!isDirty || !userCanEdit}
                        onClick={handleCancel}
                    >
                        Undo
                    </Button>
                    <Button
                        size="small"
                        variant="contained"
                        disabled={!isDirty || !isValidJSON || datasetForm.subject === '' || !userCanEdit}
                        loading={updateDatsetIsPending}
                        onClick={handleSave}
                    >
                        Save
                    </Button>
                </Box>
            </DialogActions>
        </>
    );

    if (isError) {
        return (
            <BaseDatasetModalDialog
                open={open}
                onClose={handleClose}
                datasetId={datasetId}
                compact
                title={
                    <Typography variant="subtitle1" component="div" sx={{ fontWeight: 600, lineHeight: 1.35 }}>
                        Unable to load dataset
                    </Typography>
                }
                actions={closeActions}
            >
                <DialogContent sx={{ px: 2.5, pt: 0, pb: 2.5 }}>
                    <Alert severity="error">
                        <AlertTitle>There was an error retrieving the dataset</AlertTitle>
                    </Alert>
                </DialogContent>
            </BaseDatasetModalDialog>
        );
    }

    if (isLoading) {
        return (
            <BaseDatasetModalDialog
                open={open}
                onClose={handleClose}
                datasetId={datasetId}
                title={<Skeleton width="60%" height={28} sx={{ transform: 'none' }} />}
                actions={closeActions}
            >
                <DialogContent sx={{ px: 2.5, pt: 1, pb: 2.5, flex: 1, minHeight: 0 }}>
                    <Skeleton variant="rounded" height="100%" sx={{ transform: 'none' }} />
                </DialogContent>
            </BaseDatasetModalDialog>
        );
    }

    const subjectSession = formatSubjectSession(datasetForm.subject, datasetForm.session);

    return (
        <BaseDatasetModalDialog
            open={open}
            onClose={handleClose}
            datasetId={datasetId}
            title={
                <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, gap: 0.5, minWidth: 0 }}>
                    <Datatype
                        name={data?.datatype?.name || ''}
                        datatypeTags={data?.datatype_tags || []}
                        useShortName
                        supportsValidation={!!data?.datatype?.validator}
                        supportsGroupAnalysis={data?.datatype?.groupAnalysis}
                        annotations={datasetForm.annotations}
                        size="lg"
                    />
                    {subjectSession && (
                        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.4 }}>
                            {subjectSession}
                        </Typography>
                    )}
                </Box>
            }
            actions={footer}
        >
            {userCanEdit && (
                <Box sx={{ px: 2.5 }}>
                    <DatasetModalAlerts dataset={data ?? undefined} />
                </Box>
            )}

            <Box
                sx={{
                    px: 2.5,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    borderBottom: 1,
                    borderColor: 'divider',
                    minWidth: 0,
                }}
            >
                <Tabs
                    value={selectedTab}
                    onChange={(_, value) => setSelectedTab(value)}
                    sx={{ minHeight: 40, flex: 1, minWidth: 0 }}
                >
                    <Tab value={0} label="Details" sx={tabSx} />
                    <Tab value={1} label="Provenance (history)" sx={tabSx} />
                    <Tab value={2} label="Metadata/Sidecar" sx={tabSx} />
                </Tabs>
                <DatasetModalActions
                    dataset={data ?? undefined}
                    userId={userId}
                    refreshJwt={refreshJwt}
                    availableDatasets={projectDatasets?.datasets ?? (data ? [data] : [])}
                    canDelete={userCanEdit}
                    onDeleted={handleClose}
                    jwt={auth?.jwt}
                />
            </Box>

            <DialogContent
                sx={{
                    px: 2.5,
                    pt: 2,
                    pb: 2,
                    flex: 1,
                    minHeight: 0,
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >
                {selectedTab === 0 && (
                    <DatasetModalDetails
                        dataset={data ?? undefined}
                        canEdit={userCanEdit}
                        token={token}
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
                {selectedTab === 1 && <DatasetProvenanceGraph dataset={data ?? undefined} />}
                {selectedTab === 2 && (
                    <Box
                        sx={{
                            flex: 1,
                            minHeight: 0,
                            border: '1px solid',
                            borderColor: isValidJSON ? 'divider' : 'error.main',
                            borderRadius: 0.5,
                            overflow: 'hidden',
                        }}
                    >
                        <JSONEditor
                            value={datasetForm.metaWithoutSubjectOrSession}
                            onValidate={handleJSONValidate}
                            disabled={!userCanEdit}
                            onChange={handleChangeMeta}
                        />
                    </Box>
                )}
            </DialogContent>
            {!isValidJSON && (
                <Typography variant="caption" color="error" sx={{ px: 2.5, pb: 1 }}>
                    Invalid JSON
                </Typography>
            )}
        </BaseDatasetModalDialog>
    );
}

export default DatasetModal;
