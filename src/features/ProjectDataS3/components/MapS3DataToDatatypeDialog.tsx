import SelectDatatype from '@/domains/datatype/SelectDatatype';
import {
    Alert,
    Box,
    Button,
    CircularProgress,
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
import { useNavigate } from 'react-router-dom';
import useMapS3DataToDatatype from '../hooks/useMapS3DataToDatatype';
import type { S3Item } from '../s3.helpers';
import { getSlotCandidates } from './MapS3DataToDatatypeDialog.helpers';
import S3InspectionResultCard from './S3InspectionResultCard';

interface Props {
    open: boolean;
    projectId: string;
    items: S3Item[];
    onClose: () => void;
    onRegistered: () => void;
}

export default function MapS3DataToDatatypeDialog({ open, projectId, items, onClose, onRegistered }: Props) {
    const navigate = useNavigate();
    const {
        datatype,
        datatypeFiles,
        mapping,
        subject,
        session,
        description,
        setSubject,
        setSession,
        setDescription,
        error,
        registeredCount,
        inspection,
        inspectionError,
        inspectionPending,
        isPending,
        handleDatatypeChange,
        handleSlotMappingChange,
        handleRegister,
    } = useMapS3DataToDatatype({ open, projectId, items, onRegistered });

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
                            <S3InspectionResultCard key={result.path} result={result} />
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
                                        const candidates = getSlotCandidates(slot, items);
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
                                                        handleSlotMappingChange(slot.id || '', event.target.value)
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
