import { datasetQueries } from '@/domains/dataset/datasetQueries';
import useProjectPrivileges from '@/domains/project/useProjectPrivileges';
import { formatSubjectSession } from '@/domains/dataset/Dataset.helpers';
import {
    Alert,
    AlertTitle,
    Box,
    Button,
    DialogActions,
    DialogContent,
    Divider,
    Skeleton,
    Tab,
    Tabs,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import DatasetProvenanceGraph from '@/composites/DatasetProvenanceGraph/DatasetProvenanceGraph';
import Datatype from '@/domains/datatype/Datatype';
import JSONEditor from '@/ui/JSONEditor';
import DatasetModalActions from './DatasetModalActions';
import DatasetModalAlerts from './DatasetModalAlerts';
import DatasetModalDetails from './DatasetModalDetails';
import DatasetModalDialog from './DatasetModalDialog';
import useDatasetModalForm from './useDatasetModalForm';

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
    const { isAdmin, isMember, isLoading: projectPrivilegesIsLoading } = useProjectPrivileges(projectId, userId);
    const userCanEdit = (isAdmin || isMember) && !projectPrivilegesIsLoading;
    const {
        datasetForm,
        isDirty,
        isValidJSON,
        isSaving,
        onChangeSubject,
        onChangeSession,
        onChangeAnnotations,
        onChangeDescription,
        onChangeMeta,
        onValidateJSON,
        onSave,
        onReset,
    } = useDatasetModalForm(data, projectId);

    const handleClose = () => {
        setSelectedTab(0);
        onClose();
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
                        onClick={onReset}
                    >
                        Undo
                    </Button>
                    <Button
                        size="small"
                        variant="contained"
                        disabled={!isDirty || !isValidJSON || datasetForm.subject === '' || !userCanEdit}
                        loading={isSaving}
                        onClick={onSave}
                    >
                        Save
                    </Button>
                </Box>
            </DialogActions>
        </>
    );

    if (isError) {
        return (
            <DatasetModalDialog
                open={open}
                onClose={handleClose}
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
            </DatasetModalDialog>
        );
    }

    if (isLoading) {
        return (
            <DatasetModalDialog
                open={open}
                onClose={handleClose}
                title={<Skeleton width="60%" height={28} sx={{ transform: 'none' }} />}
                actions={closeActions}
            >
                <DialogContent sx={{ px: 2.5, pt: 1, pb: 2.5, flex: 1, minHeight: 0 }}>
                    <Skeleton variant="rounded" height="100%" sx={{ transform: 'none' }} />
                </DialogContent>
            </DatasetModalDialog>
        );
    }

    const subjectSession = formatSubjectSession(datasetForm.subject, datasetForm.session);

    return (
        <DatasetModalDialog
            open={open}
            onClose={handleClose}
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
                    jwt={token}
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
                        onChangeSubject={onChangeSubject}
                        onChangeSession={onChangeSession}
                        onChangeAnnotations={onChangeAnnotations}
                        onChangeDescription={onChangeDescription}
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
                            onValidate={onValidateJSON}
                            disabled={!userCanEdit}
                            onChange={onChangeMeta}
                        />
                    </Box>
                )}
            </DialogContent>
            {!isValidJSON && (
                <Typography variant="caption" color="error" sx={{ px: 2.5, pb: 1 }}>
                    Invalid JSON
                </Typography>
            )}
        </DatasetModalDialog>
    );
}

export default DatasetModal;
