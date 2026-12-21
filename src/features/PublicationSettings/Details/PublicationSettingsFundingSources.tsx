import { IFunding } from '@/domains/publication/Publication.model';
import { FUNDING_SOURCES } from '@/features/PublicationSettings/Details/publication.consts';
import { Box, Button, FormHelperText, FormLabel, IconButton, MenuItem, Stack, TextField } from '@mui/material';
import { Plus, Trash2 } from 'lucide-react';

interface PublicationSettingsFundingSourcesProps {
    fundings: IFunding[];
    onFundingsChange: (fundings: IFunding[]) => void;
}

function PublicationSettingsFundingSources({ fundings, onFundingsChange }: PublicationSettingsFundingSourcesProps) {
    const updateFunding = (index: number, update: Partial<IFunding>) => {
        onFundingsChange(
            fundings.map((funding, fundingIndex) => (fundingIndex === index ? { ...funding, ...update } : funding))
        );
    };

    return (
        <>
            <Box>
                <FormLabel>Funding sources</FormLabel>
                <FormHelperText sx={{ mx: 0 }}>Grants, awards, and sponsors.</FormHelperText>
            </Box>
            <Stack spacing={1}>
                <Button
                    size="medium"
                    variant="contained"
                    disableElevation
                    startIcon={<Plus size={16} />}
                    onClick={() => onFundingsChange([...fundings, { funder: '', id: '' }])}
                    sx={{ alignSelf: 'flex-start' }}
                >
                    Funding source
                </Button>
                {fundings.map((funding, index) => (
                    <Stack key={funding._id || index} direction="row" spacing={1} alignItems="flex-start">
                        <TextField
                            select
                            fullWidth
                            size="medium"
                            label="Funder"
                            value={funding.funder || ''}
                            onChange={(event) => updateFunding(index, { funder: event.target.value })}
                        >
                            <MenuItem value="">Select a funder</MenuItem>
                            {funding.funder && !FUNDING_SOURCES.includes(funding.funder) ? (
                                <MenuItem value={funding.funder}>{funding.funder}</MenuItem>
                            ) : null}
                            {FUNDING_SOURCES.map((fundingSource) => (
                                <MenuItem key={fundingSource} value={fundingSource}>
                                    {fundingSource}
                                </MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            fullWidth
                            size="medium"
                            label="Grant ID"
                            value={funding.id || ''}
                            onChange={(event) => updateFunding(index, { id: event.target.value })}
                        />
                        <IconButton
                            aria-label="Remove funding source"
                            color="error"
                            onClick={() =>
                                onFundingsChange(fundings.filter((_, fundingIndex) => fundingIndex !== index))
                            }
                        >
                            <Trash2 size={16} />
                        </IconButton>
                    </Stack>
                ))}
            </Stack>
        </>
    );
}

export default PublicationSettingsFundingSources;
