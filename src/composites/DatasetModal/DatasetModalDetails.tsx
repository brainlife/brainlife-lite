import { IDatasetDetail } from '@/domains/dataset/datasetQueries';
import { resourceQueries } from '@/domains/resource/resourceQueries';
import { taskQueries } from '@/domains/task/taskQueries';
import { userQueries } from '@/domains/user/userQueries';
import useProjectPrivileges from '@/domains/project/useProjectPrivileges';
import { EDatasetStatus } from '@/domains/dataset/Dataset.model';
import { getDatasetAppTaskId } from '@/domains/dataset/Dataset.helpers';
import { isValidatorService } from '@/domains/task/Task.helpers';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    InputLabel,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableRow,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import BaseConfigTable, { IConfigRow } from '@/components/BaseConfigTable/BaseConfigTable';
import FormInput from '@/components/FormInput';
import SelectProjectAnnotationsAutocomplete from '@/domains/dataset/SelectProjectAnnotationsAutocomplete';
import DatasetModalDetailsValidation from './DatasetModalDetailsValidation';

function DatasetModalDetails({
    dataset,
    annotations,
    description,
    subject,
    session,
    onChangeSubject,
    onChangeSession,
    onChangeDescription,
    onChangeAnnotations,
}: {
    dataset?: IDatasetDetail;
    subject: string;
    session: string;
    annotations: string[];
    description: string;
    onChangeSubject: (subject: string) => void;
    onChangeSession: (session: string) => void;
    onChangeDescription: (description: string) => void;
    onChangeAnnotations: (update: string[]) => void;
}) {
    const hasValidationTask = useMemo(() => {
        return isValidatorService(dataset?.prov?.task?.service || '');
    }, [dataset?.prov?.task?.service]);

    const producedByTaskId = useMemo(() => {
        return getDatasetAppTaskId(dataset);
    }, [dataset]);

    const { projectId } = useParams<{ projectId: string }>();
    const { data: user, isLoading: getUserIsLoading } = useQuery(userQueries.detail(dataset?.user_id));
    const { data: task, isLoading: getTaskIsLoading } = useQuery(taskQueries.detail(producedByTaskId));
    const { data: resource, isLoading: getResourceIsLoading } = useQuery(
        resourceQueries.resource.byId(dataset?.prov?.task?.resource_id)
    );
    const { canEdit } = useProjectPrivileges(projectId);

    const createDate = new Date(dataset?.create_date || '');
    const isBossDBDataset = dataset?.storage_config?.provider === 'bossdb';

    const datasetSizeString = useMemo(() => {
        if (isBossDBDataset && !dataset?.size) return 'Remote';
        return prettyBytes(dataset?.size || 0);
    }, [dataset?.size, isBossDBDataset]);

    const configs: IConfigRow[] = useMemo(() => {
        const rows: IConfigRow[] = [];
        if (dataset?.storage_config) {
            Object.entries(dataset.storage_config).forEach(([key, value]) => {
                if (Array.isArray(value)) {
                    const newVal = JSON.stringify(value, null, 2);
                    rows.push({
                        key,
                        value: newVal,
                        default: newVal,
                    });
                } else if (typeof value === 'object') {
                    const newVal = JSON.stringify(value, null, 2);
                    rows.push({
                        key,
                        value: newVal,
                        default: newVal,
                    });
                } else {
                    rows.push({
                        key,
                        value: value,
                        default: value,
                    });
                }
            });
        }

        return rows;
    }, [dataset?.storage_config]);

    return (
        <Box>
            <Paper
                elevation={0}
                sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 0.5,
                    p: 2,
                    mb: 2,
                }}
            >
                {canEdit && (
                    <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', marginBottom: '0.5rem' }}>
                        <InputLabel sx={{ marginBottom: '4px', fontSize: '12px' }}>Annotations</InputLabel>
                        <SelectProjectAnnotationsAutocomplete
                            annotations={annotations}
                            onChange={onChangeAnnotations}
                            projectId={projectId}
                            placeholder="Add annotations"
                        />
                    </Box>
                )}
                {canEdit ? (
                    <>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', width: '49%' }}>
                                <InputLabel sx={{ marginBottom: '4px', fontSize: '12px' }}>Subject</InputLabel>
                                <FormInput
                                    outlinedInputProps={{ endAdornment: null, sx: { fontSize: '12px' } }}
                                    value={subject ?? ''}
                                    isError={subject === ''}
                                    errorMessage="Subject is required"
                                    placeholder="subject"
                                    onChange={(event) => onChangeSubject(event.target.value)}
                                />
                            </Box>
                            <Box sx={{ display: 'flex', flexDirection: 'column', width: '49%' }}>
                                <InputLabel sx={{ marginBottom: '4px', fontSize: '12px' }}>Session</InputLabel>
                                <FormInput
                                    outlinedInputProps={{ endAdornment: null, sx: { fontSize: '12px' } }}
                                    value={session ?? ''}
                                    placeholder="session"
                                    onChange={(event) => onChangeSession(event.target.value)}
                                />
                            </Box>
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', marginBottom: '0.5rem' }}>
                            <InputLabel sx={{ marginBottom: '4px', fontSize: '12px' }}>Description</InputLabel>
                            <FormInput
                                value={description}
                                outlinedInputProps={{
                                    multiline: true,
                                    minRows: 2,
                                    maxRows: 2,
                                    endAdornment: null,
                                    sx: { fontSize: '12px' },
                                }}
                                placeholder="description"
                                onChange={(event) => onChangeDescription(event.target.value)}
                            />
                        </Box>
                    </>
                ) : (
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 2 }}>
                        <Typography variant="body2">Subject</Typography>
                        <Typography variant="body2">{subject}</Typography>
                        <Typography variant="body2">Session</Typography>
                        <Typography variant="body2">{session}</Typography>
                        <Typography variant="body2">Description</Typography>
                        <Typography variant="body2">{description}</Typography>
                    </Box>
                )}
            </Paper>
            {hasValidationTask && dataset && (
                <Box sx={{ mb: 2 }}>
                    <DatasetModalDetailsValidation dataset={dataset} unmountOnExit={false} variant="outlined" />
                </Box>
            )}
            <Box>
                <TableContainer
                    component={Paper}
                    elevation={0}
                    sx={{
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 0.5,
                    }}
                >
                    <Table>
                        <TableBody>
                            {task && (
                                <TableRow>
                                    <TableCell sx={{ border: 'none', whiteSpace: 'nowrap' }}>Produced By</TableCell>
                                    <TableCell sx={{ border: 'none' }}>
                                        {getTaskIsLoading ? 'loading...' : task?.name}
                                    </TableCell>
                                </TableRow>
                            )}
                            {resource && (
                                <TableRow>
                                    <TableCell sx={{ border: 'none', whiteSpace: 'nowrap' }}>Resource Used</TableCell>
                                    <TableCell sx={{ border: 'none' }}>
                                        {getResourceIsLoading ? 'loading...' : resource?.name}
                                    </TableCell>
                                </TableRow>
                            )}
                            {(Boolean(dataset?.size) || isBossDBDataset) && (
                                <TableRow>
                                    <TableCell sx={{ border: 'none', whiteSpace: 'nowrap' }}>Size</TableCell>
                                    <TableCell sx={{ border: 'none' }}>{datasetSizeString}</TableCell>
                                </TableRow>
                            )}
                            {dataset?.datatype_version && (
                                <TableRow>
                                    <TableCell sx={{ border: 'none', whiteSpace: 'nowrap' }}>
                                        Datatype version
                                    </TableCell>
                                    <TableCell sx={{ border: 'none' }}>{dataset.datatype_version}</TableCell>
                                </TableRow>
                            )}
                            {dataset?.status === EDatasetStatus.ARCHIVED && (
                                <TableRow>
                                    <TableCell sx={{ border: 'none', verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                                        Storage
                                    </TableCell>
                                    <TableCell sx={{ border: 'none' }}>
                                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                            <Typography variant="body2">
                                                {dataset.storage === 'copy'
                                                    ? dataset.storage_config?.storage
                                                    : dataset.storage}
                                                <span
                                                    style={{
                                                        color: 'gray',
                                                        marginLeft: '1rem',
                                                        fontSize: '12px',
                                                        fontFamily: 'monaco',
                                                    }}
                                                >
                                                    {dataset?.storage_config?.path}
                                                </span>
                                            </Typography>
                                            {dataset.storage === 'copy' && (
                                                <Typography variant="caption" color="gray">
                                                    Copied from {dataset.storage_config?.project?.name}
                                                </Typography>
                                            )}

                                            {configs.length > 0 && (
                                                <Box sx={{ marginTop: '0.5rem' }}>
                                                    <Accordion
                                                        disableGutters
                                                        sx={{ minHeight: '0px' }}
                                                        variant="outlined"
                                                    >
                                                        <AccordionSummary
                                                            expandIcon={<ChevronDown />}
                                                            sx={{ minHeight: '0px' }}
                                                        >
                                                            <Typography variant="body2">Storage Configs</Typography>
                                                        </AccordionSummary>
                                                        <AccordionDetails>
                                                            <BaseConfigTable configs={configs} />
                                                        </AccordionDetails>
                                                    </Accordion>
                                                </Box>
                                            )}
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            )}
                            <TableRow>
                                <TableCell sx={{ border: 'none', whiteSpace: 'nowrap' }}>Stored By</TableCell>
                                <TableCell sx={{ border: 'none' }}>
                                    {getUserIsLoading ? 'loading...' : user?.fullname}
                                </TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell sx={{ border: 'none', whiteSpace: 'nowrap' }}>Store Date</TableCell>
                                <TableCell sx={{ border: 'none' }}>{createDate.toLocaleDateString()}</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>
        </Box>
    );
}

export default DatasetModalDetails;
