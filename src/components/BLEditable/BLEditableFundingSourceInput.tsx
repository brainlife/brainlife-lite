import { FUNDING_SOURCES } from '@/features/Publications/publication.consts';
import { IFunding } from '@models/Publication.model';
import { MenuItem, Stack, TextField } from '@mui/material';
import { IBLEditableInput } from './BLEditable.models';

function BLEditableFundingSourceInput({
    onChange,
    value,
    isValid = true,
    errorMessage = '',
}: IBLEditableInput<IFunding>) {
    return (
        <Stack spacing={1} sx={{ mr: 1 }}>
            <TextField
                select
                size="small"
                label="Funder"
                value={value.funder}
                onChange={(event) => onChange({ ...value, funder: event.target.value })}
                error={!isValid}
            >
                <MenuItem value="">Select a funding source</MenuItem>
                {FUNDING_SOURCES.map((fundingSource) => (
                    <MenuItem value={fundingSource} key={fundingSource}>
                        {fundingSource}
                    </MenuItem>
                ))}
            </TextField>
            <TextField
                size="small"
                autoFocus
                required
                label="Identifier"
                placeholder="Funding source identifier (e.g. 5R01MH1928371-22)"
                value={value.id}
                onChange={(event) => onChange({ ...value, id: event.target.value })}
                error={!isValid}
                helperText={!isValid ? errorMessage : undefined}
            />
        </Stack>
    );
}

export default BLEditableFundingSourceInput;
