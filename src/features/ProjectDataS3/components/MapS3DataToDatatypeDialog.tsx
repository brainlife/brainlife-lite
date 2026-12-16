import SelectDatatype from '@/domains/datatype/SelectDatatype';
import { IDataType } from '@/domains/datatype/Datatype.model';
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    FormHelperText,
    InputLabel,
    MenuItem,
    Select,
    TextField,
    Typography,
} from '@mui/material';
import { Database, DatabaseZap, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { S3Item } from '../s3.helpers';
import useInspectS3Selection, { S3InspectionItem } from '@/domains/taskFile/useInspectS3Selection';
import useRegisterS3VirtualDatasets, { S3VirtualDatasetInput } from '@/domains/dataset/useRegisterS3VirtualDatasets';

interface Props {
    open: boolean;
    projectId: string;
    items: S3Item[];
    onClose: () => void;
    onRegistered: () => void;
}

const basename = (path: string) => path.split('/').filter(Boolean).at(-1) || path;

function initialMapping(datatype: IDataType | null, items: S3Item[]) {
    return Object.fromEntries(
        (datatype?.files || []).map((slot, index) => {
            const candidates = items.filter((item) => item.type === (slot.dirname ? 'folder' : 'file'));
            const expected = (slot.filename || '').toLowerCase();
            const extension = (slot.ext || '').replace(/^\./, '').toLowerCase();
            const match = candidates.find((item) => {
                const name = item.name.toLowerCase();
                return (expected && name === expected) || (extension && name.endsWith(`.${extension}`));
            });
            return [slot.id || '', (match || candidates[index])?.path || ''];
        })
    );
}

export default function MapS3DataToDatatypeDialog({ open, projectId, items, onClose, onRegistered }: Props) {
    const navigate = useNavigate();
    const { mutateAsync, isPending } = useRegisterS3VirtualDatasets();
    const { mutateAsync: inspectSelection, isPending: inspectionPending } = useInspectS3Selection();
    const [datatype, setDatatype] = useState<IDataType | null>(null);
    const [mapping, setMapping] = useState<Record<string, string>>({});
    const [subject, setSubject] = useState('');
    const [session, setSession] = useState('');
    const [description, setDescription] = useState('');
    const [error, setError] = useState('');
    const [registeredCount, setRegisteredCount] = useState<number | null>(null);
    const [inspection, setInspection] = useState<S3InspectionItem[]>([]);
    const [inspectionError, setInspectionError] = useState('');

    const files = useMemo(() => items.filter((item) => item.type === 'file'), [items]);
    const folders = useMemo(() => items.filter((item) => item.type === 'folder'), [items]);
    const datatypeFiles = datatype?.files || [];
    const isSingleFileDatatype = datatypeFiles.length === 1;

    useEffect(() => {
        if (!open) return;
        setDatatype(null);
        setMapping({});
        setSubject('');
        setSession('');
        setDescription('');
        setError('');
        setRegisteredCount(null);
        setInspection([]);
        setInspectionError('');
        inspectSelection({ projectId, items })
            .then((result) => {
                setInspection(result.items);
                const suggestions = result.items.flatMap((item) => item.suggestions || []);
                const best = suggestions.sort((a, b) => b.confidence - a.confidence)[0];
                if (best?.datatype) {
                    setDatatype(best.datatype);
                    const suggestedMapping = Object.fromEntries(
                        Object.entries(best.mapping || {}).map(([id, value]) => [id, value.path])
                    );
                    setMapping({ ...initialMapping(best.datatype, items), ...suggestedMapping });
                }
            })
            .catch(() =>
                setInspectionError('Automatic inspection was unavailable. You can still map the data manually.')
            );
    }, [inspectSelection, items, open, projectId]);

    const handleDatatypeChange = (next: IDataType | null) => {
        setDatatype(next);
        setMapping(initialMapping(next, items));
        setError('');
    };

    const buildDatasets = (): S3VirtualDatasetInput[] => {
        if (!datatypeFiles.length) return [];
        if (isSingleFileDatatype) {
            const slot = datatypeFiles[0];
            const candidates = slot.dirname ? folders : files;
            return candidates.map((item) => ({
                files: [{ id: slot.id || '', path: item.path }],
                desc: description.trim() || basename(item.path),
                meta: { subject: subject.trim() || undefined, session: session.trim() || undefined },
            }));
        }
        return [
            {
                files: datatypeFiles
                    .filter((slot) => mapping[slot.id || ''])
                    .map((slot) => ({ id: slot.id || '', path: mapping[slot.id || ''] })),
                desc: description.trim() || `${datatype?.name || 'S3'} dataset`,
                meta: { subject: subject.trim() || undefined, session: session.trim() || undefined },
            },
        ];
    };

    const handleRegister = async () => {
        if (!datatype?._id) return;
        const singleSlotCandidates = isSingleFileDatatype && datatypeFiles[0]?.dirname ? folders : files;
        if (isSingleFileDatatype && singleSlotCandidates.length === 0) {
            setError(`Select at least one ${datatypeFiles[0]?.dirname ? 'folder' : 'file'} for this datatype.`);
            return;
        }
        const missingRequired = datatypeFiles.find((slot) => slot.required && !mapping[slot.id || '']);
        if (!isSingleFileDatatype && missingRequired) {
            setError(`Choose a file or folder for “${missingRequired.id}”.`);
            return;
        }
        try {
            const result = await mutateAsync({ project: projectId, datatype: datatype._id, datasets: buildDatasets() });
            setRegisteredCount(result.count);
            onRegistered();
        } catch (requestError: unknown) {
            const details = (requestError as { response?: { data?: { message?: string; errors?: string[] } } }).response
                ?.data;
            setError(details?.errors?.join(', ') || details?.message || 'Could not add the selected data.');
        }
    };

    return (
        <Dialog open={open} onClose={isPending ? undefined : onClose} fullWidth maxWidth="sm">
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
                <Typography variant="h6">Use with apps</Typography>
                <Button color="inherit" onClick={onClose} disabled={isPending} sx={{ minWidth: 0, p: 1 }}>
                    <X size={20} />
                </Button>
            </DialogTitle>
            <DialogContent dividers>
                {registeredCount !== null ? (
                    <Box sx={{ py: 3 }}>
                        <Alert severity="success">
                            {registeredCount} item{registeredCount === 1 ? '' : 's'} added to project data.
                        </Alert>
                    </Box>
                ) : (
                    <Box sx={{ display: 'grid', gap: 2, pt: 1 }}>
                        {inspectionPending && (
                            <Alert severity="info" icon={<CircularProgress size={18} />}>
                                Checking selected data…
                            </Alert>
                        )}
                        {!!inspectionError && <Alert severity="warning">{inspectionError}</Alert>}
                        {inspection.map((result) => (
                            <Box
                                key={result.path}
                                sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, p: 1.5 }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 0.75 }}>
                                    <Typography variant="subtitle2">
                                        {result.kind === 'ome-zarr'
                                            ? 'OME-Zarr'
                                            : result.kind === 'zarr'
                                              ? 'Zarr'
                                              : result.kind === 'object'
                                                ? 'File'
                                                : 'Folder'}
                                    </Typography>
                                    {result.validation?.ome_zarr?.valid ? (
                                        <Chip size="small" color="success" label="OME-Zarr" />
                                    ) : result.validation?.tiff?.valid ? (
                                        <Chip
                                            size="small"
                                            color="success"
                                            label={result.validation.tiff.kind === 'bigtiff' ? 'BigTIFF' : 'TIFF'}
                                        />
                                    ) : result.validation?.tiff ? (
                                        <Chip size="small" color="warning" label="Invalid TIFF" />
                                    ) : result.suggestions[0] ? (
                                        <Chip size="small" color="success" label="Suggested" />
                                    ) : result.validation?.ome_zarr ? (
                                        <Chip size="small" color="warning" label="Needs review" />
                                    ) : null}
                                </Box>
                                <Typography variant="body2" noWrap title={result.path}>
                                    {result.path}
                                </Typography>
                                <Box component="details" sx={{ mt: 1 }}>
                                    <Typography
                                        component="summary"
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{ cursor: 'pointer', width: 'fit-content' }}
                                    >
                                        Details
                                    </Typography>
                                    <Box sx={{ mt: 0.75 }}>
                                        {result.confidence > 0 && (
                                            <Typography variant="caption" color="text.secondary" display="block">
                                                Match: {Math.round(result.confidence * 100)}%
                                            </Typography>
                                        )}
                                        {result.metadata?.zarr_version && (
                                            <Typography variant="caption" color="text.secondary" display="block">
                                                Zarr version: {result.metadata.zarr_version}
                                            </Typography>
                                        )}
                                        {result.metadata?.ome_version && (
                                            <Typography variant="caption" color="text.secondary" display="block">
                                                OME version: {result.metadata.ome_version}
                                            </Typography>
                                        )}
                                        {result.metadata?.image_format && (
                                            <Typography variant="caption" color="text.secondary" display="block">
                                                Format:{' '}
                                                {result.metadata.image_format === 'bigtiff' ? 'BigTIFF' : 'TIFF'}
                                                {result.metadata.byte_order
                                                    ? ` · ${result.metadata.byte_order.replace('-', ' ')}`
                                                    : ''}
                                            </Typography>
                                        )}
                                        {result.metadata?.axes?.length ? (
                                            <Typography variant="caption" color="text.secondary" display="block">
                                                Axes: {result.metadata.axes.join(', ')}
                                            </Typography>
                                        ) : null}
                                        {!!result.evidence.length && (
                                            <Typography variant="caption" color="text.secondary" display="block">
                                                Found: {result.evidence.join(' · ')}
                                            </Typography>
                                        )}
                                        {result.validation?.ome_zarr && (
                                            <Typography variant="caption" color="text.secondary" display="block">
                                                Metadata checks:{' '}
                                                {result.validation.ome_zarr.valid ? 'passed' : 'failed'}
                                            </Typography>
                                        )}
                                        {result.validation?.bids && (
                                            <Typography variant="caption" color="text.secondary" display="block">
                                                BIDS: {result.validation.bids.status.replace(/-/g, ' ')}
                                            </Typography>
                                        )}
                                        {result.validation?.ome_zarr?.warnings.map((warning) => (
                                            <Typography
                                                key={warning}
                                                variant="caption"
                                                color="warning.main"
                                                display="block"
                                            >
                                                {warning}
                                            </Typography>
                                        ))}
                                        {result.validation?.ome_zarr?.errors.map((validationError) => (
                                            <Typography
                                                key={validationError}
                                                variant="caption"
                                                color="error.main"
                                                display="block"
                                            >
                                                {validationError}
                                            </Typography>
                                        ))}
                                    </Box>
                                </Box>
                            </Box>
                        ))}
                        <Box>
                            <Typography variant="subtitle2" gutterBottom>
                                Data type
                            </Typography>
                            <SelectDatatype value={datatype || undefined} onChange={handleDatatypeChange} />
                        </Box>
                        {datatype && datatypeFiles.length === 0 && (
                            <Alert severity="warning">
                                This datatype has no file definitions and cannot map S3 objects.
                            </Alert>
                        )}
                        {datatype && datatypeFiles.length > 1 && (
                            <Box>
                                <Typography variant="subtitle2" gutterBottom>
                                    Files
                                </Typography>
                                <Box sx={{ display: 'grid', gap: 1.5 }}>
                                    {datatypeFiles.map((slot) => {
                                        const candidates = slot.dirname ? folders : files;
                                        return (
                                            <FormControl key={slot.id} size="small" fullWidth required={slot.required}>
                                                <InputLabel>
                                                    {slot.id}
                                                    {slot.required ? ' (required)' : ''}
                                                </InputLabel>
                                                <Select
                                                    label={`${slot.id}${slot.required ? ' (required)' : ''}`}
                                                    value={mapping[slot.id || ''] || ''}
                                                    onChange={(event) =>
                                                        setMapping((prev) => ({
                                                            ...prev,
                                                            [slot.id || '']: event.target.value,
                                                        }))
                                                    }
                                                >
                                                    {!slot.required && (
                                                        <MenuItem value="">
                                                            <em>Not mapped</em>
                                                        </MenuItem>
                                                    )}
                                                    {candidates.map((item) => (
                                                        <MenuItem key={item.path} value={item.path}>
                                                            {item.path}
                                                        </MenuItem>
                                                    ))}
                                                </Select>
                                                <FormHelperText>
                                                    {slot.desc || slot.filename || slot.dirname}
                                                </FormHelperText>
                                            </FormControl>
                                        );
                                    })}
                                </Box>
                            </Box>
                        )}
                        {datatype && datatypeFiles.length > 0 && (
                            <Box>
                                <Typography variant="subtitle2" gutterBottom>
                                    Details (optional)
                                </Typography>
                                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
                                    <TextField
                                        size="small"
                                        label="Subject"
                                        value={subject}
                                        onChange={(e) => setSubject(e.target.value)}
                                    />
                                    <TextField
                                        size="small"
                                        label="Session"
                                        value={session}
                                        onChange={(e) => setSession(e.target.value)}
                                    />
                                    <TextField
                                        size="small"
                                        label="Description"
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        sx={{ gridColumn: '1 / -1' }}
                                    />
                                </Box>
                            </Box>
                        )}
                        {!!error && <Alert severity="error">{error}</Alert>}
                    </Box>
                )}
            </DialogContent>
            <DialogActions sx={{ p: 2, justifyContent: 'space-between' }}>
                <Button onClick={onClose} disabled={isPending}>
                    {registeredCount !== null ? 'Done' : 'Cancel'}
                </Button>
                {registeredCount !== null ? (
                    <Button
                        variant="contained"
                        startIcon={<Database size={16} />}
                        onClick={() => {
                            navigate(`/projects/${projectId}/data`);
                        }}
                    >
                        View Project Data
                    </Button>
                ) : (
                    <Button
                        variant="contained"
                        startIcon={
                            isPending ? <CircularProgress size={16} color="inherit" /> : <DatabaseZap size={16} />
                        }
                        disabled={!datatype?._id || datatypeFiles.length === 0 || items.length === 0 || isPending}
                        onClick={() => void handleRegister()}
                    >
                        Add to project data
                    </Button>
                )}
            </DialogActions>
        </Dialog>
    );
}
