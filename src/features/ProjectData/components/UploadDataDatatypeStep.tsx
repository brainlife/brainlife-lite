import DatatypeNext from '@/components/DatatypeNext';
import { IDataType } from '@/models/App.model';
import {
    CircularProgress,
    InputAdornment,
    List,
    ListItemButton,
    ListItemText,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { Search } from 'lucide-react';

function UploadDataDatatypeStep({
    datatypes,
    isLoading,
    query,
    onQueryChange,
    selectedDatatypeId,
    onSelect,
}: {
    datatypes: IDataType[];
    isLoading: boolean;
    query: string;
    onQueryChange: (query: string) => void;
    selectedDatatypeId: string | undefined;
    onSelect: (datatype: IDataType) => void;
}) {
    return (
        <Stack spacing={1}>
            <TextField
                size="small"
                autoFocus
                placeholder="Search datatypes by name or description"
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                slotProps={{
                    input: {
                        startAdornment: (
                            <InputAdornment position="start">
                                <Search size={14} />
                            </InputAdornment>
                        ),
                    },
                }}
            />
            <Typography variant="caption" color="text.secondary">
                Need a datatype that is not listed, or many files at once? Use the Brainlife CLI. For raw DICOM, use
                ezBIDS.
            </Typography>
            {isLoading ? (
                <CircularProgress size={20} sx={{ alignSelf: 'center', m: 2 }} />
            ) : (
                <List disablePadding sx={{ maxHeight: 320, overflow: 'auto' }}>
                    {datatypes.map((datatype) => (
                        <ListItemButton
                            key={datatype._id}
                            selected={datatype._id === selectedDatatypeId}
                            onClick={() => onSelect(datatype)}
                        >
                            <ListItemText
                                primary={<DatatypeNext name={datatype.name ?? ''} size="md" />}
                                secondary={datatype.desc}
                            />
                        </ListItemButton>
                    ))}
                    {datatypes.length === 0 && (
                        <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
                            No datatypes match “{query}”.
                        </Typography>
                    )}
                </List>
            )}
        </Stack>
    );
}

export default UploadDataDatatypeStep;
