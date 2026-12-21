import { Chip, Stack, Typography } from '@mui/material';
import { IApp } from '@/domains/app/App.model';
import { getRuleMatchFilters } from '@/domains/rule/Rule.helpers';
import { IRule } from '@/domains/rule/Rule.model';

const denseChipSx = {
    height: 18,
    '& .MuiChip-label': { px: 0.75, typography: 'caption', lineHeight: 1 },
};

function RuleMatchFilters({ rule, app }: { rule: IRule; app: IApp | undefined | null }) {
    const filters = getRuleMatchFilters(rule, app);
    if (!filters) return null;
    const { globalSubject, globalSession, perInput } = filters;

    return (
        <Stack spacing={0.75} sx={{ mt: 1.5 }}>
            {(globalSubject || globalSession) && (
                <Stack direction="row" flexWrap="wrap" gap={0.75} alignItems="center">
                    <Typography variant="caption" color="text.secondary" sx={{ mr: 0.5 }}>
                        Global filter
                    </Typography>
                    {globalSubject && (
                        <Chip size="small" variant="outlined" label={`subject: ${globalSubject}`} sx={denseChipSx} />
                    )}
                    {globalSession && (
                        <Chip size="small" variant="outlined" label={`session: ${globalSession}`} sx={denseChipSx} />
                    )}
                </Stack>
            )}
            {perInput.map(({ inputId, subject, session }) => (
                <Stack key={inputId} direction="row" flexWrap="wrap" gap={0.75} alignItems="center">
                    <Typography variant="caption" color="text.secondary" sx={{ mr: 0.5 }}>
                        {inputId} filter
                    </Typography>
                    {subject && <Chip size="small" variant="outlined" label={`subject: ${subject}`} sx={denseChipSx} />}
                    {session && <Chip size="small" variant="outlined" label={`session: ${session}`} sx={denseChipSx} />}
                </Stack>
            ))}
        </Stack>
    );
}

export default RuleMatchFilters;
