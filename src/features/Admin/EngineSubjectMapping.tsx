import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Box, Button, IconButton, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { X } from 'lucide-react';
import { engineApi, engineError, SubjectMapping } from '@/features/ValidationEngine/validationEngine';

export default function EngineSubjectMapping() {
    const cache = useQueryClient();
    const mapping = useQuery({ queryKey: ['engine-admin-mapping'], queryFn: engineApi.adminMapping });
    const catalogue = useQuery({ queryKey: ['engine-admin-catalogue'], queryFn: engineApi.adminCatalogue });
    const [draft, setDraft] = useState<SubjectMapping>();
    const rows = draft?.subjects || mapping.data?.subjects || [];
    const subjects = [
        ...new Set((catalogue.data || []).map((gt) => gt.subject).filter((subject): subject is string => !!subject)),
    ].sort();
    const edit = (subjects: SubjectMapping['subjects']) =>
        setDraft({ revision: draft?.revision ?? mapping.data?.revision, subjects });
    const save = useMutation({
        mutationFn: () => engineApi.saveMapping(rows, draft?.revision ?? mapping.data?.revision),
        onSuccess: async (value) => {
            setDraft(undefined);
            cache.setQueryData(['engine-admin-mapping'], value);
            await cache.invalidateQueries({ queryKey: ['validation-engine', 'config'] });
            await cache.invalidateQueries({ queryKey: ['validation-engine', 'leaderboard'] });
        },
    });
    return (
        <Stack spacing={2}>
            <Typography variant="h6">Anonymous subject mapping</Typography>
            <Alert severity="info">
                Administrator-only information. Submitters see the anonymous labels, never these reference subjects or
                filenames.
            </Alert>
            <Typography variant="body2" color="text.secondary">
                Assign labels such as 01 and 02 (or 00001 and 00002) to the reference subjects. Use exactly the same
                labels and zero padding when preparing the participant files. This mapping does not rename or publish
                the source datasets. Saving creates a new mapping version; existing batches keep their original mapping,
                and the leaderboard shows results for the current version.
            </Typography>
            {(mapping.error || catalogue.error || save.error) && (
                <Alert severity="error">{engineError(mapping.error || catalogue.error || save.error)}</Alert>
            )}
            <Box sx={{ maxHeight: 420, overflowY: 'auto', pt: 1 }}>
                <Stack spacing={2}>
                    {rows.map((row, index) => (
                        <Stack
                            key={index}
                            direction={{ xs: 'column', sm: 'row' }}
                            spacing={1}
                            alignItems={{ sm: 'center' }}
                        >
                            <TextField
                                label="Anonymous label"
                                placeholder="01"
                                value={row.alias}
                                size="small"
                                disabled={save.isPending}
                                helperText="Use at least two digits, without sub-."
                                onChange={(event) =>
                                    edit(
                                        rows.map((item, i) =>
                                            i === index ? { ...item, alias: event.target.value } : item
                                        )
                                    )
                                }
                            />
                            <TextField
                                select
                                label="Private reference subject"
                                size="small"
                                value={row.subject}
                                disabled={save.isPending}
                                sx={{ flex: 1, minWidth: 180 }}
                                onChange={(event) =>
                                    edit(
                                        rows.map((item, i) =>
                                            i === index ? { ...item, subject: event.target.value } : item
                                        )
                                    )
                                }
                            >
                                {subjects.map((subject) => (
                                    <MenuItem key={subject} value={subject}>
                                        {subject}
                                    </MenuItem>
                                ))}
                            </TextField>
                            <IconButton
                                disabled={save.isPending}
                                aria-label={`Remove mapping ${index + 1}`}
                                onClick={() => edit(rows.filter((_, i) => i !== index))}
                            >
                                <X size={18} />
                            </IconButton>
                        </Stack>
                    ))}
                </Stack>
            </Box>
            <Stack direction="row" spacing={1}>
                <Button
                    disabled={save.isPending || mapping.isLoading || !!mapping.error}
                    onClick={() => {
                        let next = 1;
                        while (rows.some((row) => row.alias === String(next).padStart(2, '0'))) next++;
                        edit([...rows, { alias: String(next).padStart(2, '0'), subject: '' }]);
                    }}
                >
                    Add subject
                </Button>
                <Button
                    variant="contained"
                    disabled={
                        save.isPending ||
                        !draft ||
                        !rows.length ||
                        rows.some((row) => !/^\d{2,}$/.test(row.alias) || !row.subject)
                    }
                    onClick={() => save.mutate()}
                >
                    Save private mapping
                </Button>
            </Stack>
            {save.isSuccess && !draft && <Alert severity="success">The shared anonymous mapping is saved.</Alert>}
        </Stack>
    );
}
