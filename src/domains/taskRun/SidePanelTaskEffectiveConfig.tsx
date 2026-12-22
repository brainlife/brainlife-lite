import { useMemo, useState } from 'react';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Button,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { ChevronDown } from 'lucide-react';
import { ITask } from '@/domains/instance/Instance.model';
import { effectiveConfigJson } from '@/domains/taskRun/effectiveTaskConfig';
import { downloadFile } from '@/lib/downloadFile';

function SidePanelTaskEffectiveConfig({ task }: { task: ITask }) {
    const [query, setQuery] = useState('');
    const [feedback, setFeedback] = useState('');
    const json = useMemo(() => effectiveConfigJson(task.config), [task.config]);
    const lines = useMemo(() => json.split('\n'), [json]);
    const matches = useMemo(() => {
        const normalized = query.trim().toLocaleLowerCase();
        if (!normalized) return [];
        return lines.flatMap((line, index) =>
            line.toLocaleLowerCase().includes(normalized) ? [{ line, number: index + 1 }] : []
        );
    }, [lines, query]);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(json);
            setFeedback('Config copied.');
        } catch {
            setFeedback('Copy failed. Use Download instead.');
        }
    };

    return (
        <Accordion disableGutters sx={{ minHeight: 0, borderBottom: 'none' }} variant="outlined">
            <AccordionSummary
                sx={{ minHeight: 0 }}
                slotProps={{ content: { sx: { marginY: '8px' } } }}
                expandIcon={<ChevronDown />}
            >
                <Typography variant="body2">config.json</Typography>
            </AccordionSummary>
            <AccordionDetails>
                <Stack spacing={1.25}>
                    <TextField
                        size="small"
                        fullWidth
                        label="Search config"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                    />
                    {query.trim() && (
                        <Typography variant="caption" role="status">
                            {matches.length} matching {matches.length === 1 ? 'line' : 'lines'}
                        </Typography>
                    )}
                    <Stack direction="row" spacing={1}>
                        <Button size="small" onClick={() => void copy()}>
                            Copy JSON
                        </Button>
                        <Button
                            size="small"
                            onClick={() =>
                                downloadFile(
                                    `config-${task._id || 'task'}.json`,
                                    `${json}\n`,
                                    'application/json;charset=utf-8'
                                )
                            }
                        >
                            Download JSON
                        </Button>
                    </Stack>
                    {feedback && (
                        <Typography variant="caption" role="status">
                            {feedback}
                        </Typography>
                    )}
                    <Box
                        component="pre"
                        aria-label="Effective config JSON"
                        tabIndex={0}
                        sx={{
                            m: 0,
                            p: 1.5,
                            maxHeight: 420,
                            overflow: 'auto',
                            bgcolor: '#111827',
                            color: '#e5e7eb',
                            borderRadius: 1,
                            fontSize: 12,
                            lineHeight: 1.55,
                            whiteSpace: 'pre-wrap',
                            overflowWrap: 'anywhere',
                        }}
                    >
                        {(query.trim() ? matches.map((match) => `${match.number}: ${match.line}`) : lines).join('\n')}
                    </Box>
                </Stack>
            </AccordionDetails>
        </Accordion>
    );
}

export default SidePanelTaskEffectiveConfig;
