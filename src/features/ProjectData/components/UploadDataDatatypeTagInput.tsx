import { Autocomplete, FormControl, TextField, Typography } from '@mui/material';

/** Adds one datatype tag at a time, from the datatype's known tags or typed in. */
function UploadDataDatatypeTagInput({
    options,
    selected,
    onAdd,
}: {
    options: string[];
    selected: string[];
    onAdd: (tag: string) => void;
}) {
    return (
        <FormControl sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2">Datatype tags</Typography>
            <Typography variant="data" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                Add context specific to this datatype. Check the datatype page before adding new ones.
            </Typography>
            <Autocomplete
                freeSolo
                size="small"
                selectOnFocus
                clearOnBlur
                value={null}
                options={options.filter((option) => !selected.includes(option))}
                onChange={(_event, value) => {
                    const tag = value?.trim();
                    if (tag && !selected.includes(tag)) onAdd(tag);
                }}
                renderInput={(params) => <TextField {...params} placeholder="Add datatype tag" />}
            />
        </FormControl>
    );
}

export default UploadDataDatatypeTagInput;
