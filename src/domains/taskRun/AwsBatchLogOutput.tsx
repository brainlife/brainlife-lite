import { RefObject } from 'react';
import { Box } from '@mui/material';
import { AwsLogEvent } from '@/domains/awsBatch/useAwsBatchLogs';
import { diagnosticLogLines } from '@/domains/awsBatch/useAwsTaskLogTarget';

interface Props {
    viewport: RefObject<HTMLDivElement>;
    errorLine: RefObject<HTMLDivElement>;
    events: AwsLogEvent[];
    selected: boolean;
    lines?: ReturnType<typeof diagnosticLogLines>;
    binary?: boolean;
    loading: boolean;
    invalid: boolean;
    onFollow: (follow: boolean) => void;
}

function logMessageColor(message: string) {
    if (/error|fatal/i.test(message)) return '#fca5a5';
    if (/warn/i.test(message)) return '#fde68a';
    return 'inherit';
}

function LogContent({
    errorLine,
    events,
    selected,
    lines,
    binary,
    loading,
    invalid,
}: Omit<Props, 'viewport' | 'onFollow'>) {
    if (invalid) return 'Logs hidden because the task run changed.';
    if (selected) {
        if (binary) return 'This log cannot be displayed as text. Use Download log to inspect it.';
        if (!lines) return loading ? 'Loading log excerpt…' : 'No log excerpt available.';
        return lines.map((line, index) => (
            <Box
                key={index}
                ref={line.highlighted ? errorLine : undefined}
                aria-label={line.highlighted ? 'Selected log line' : undefined}
                sx={line.highlighted ? { bgcolor: '#713f12', color: '#fef3c7' } : undefined}
            >
                {line.lineNumber !== undefined && (
                    <Box component="span" sx={{ color: '#93c5fd' }}>
                        {line.lineNumber}{' '}
                    </Box>
                )}
                {line.text || ' '}
            </Box>
        ));
    }
    if (!events.length) return 'No log events loaded yet.';
    return events.map((event, index) => (
        <Box key={index}>
            <Box component="span" sx={{ color: '#93c5fd' }}>
                [{new Date(event.timestamp).toLocaleTimeString()}]{' '}
            </Box>
            <Box component="span" sx={{ color: logMessageColor(event.message) }}>
                {event.message}
            </Box>
        </Box>
    ));
}

export default function AwsBatchLogOutput({
    viewport,
    errorLine,
    events,
    selected,
    lines,
    binary,
    loading,
    invalid,
    onFollow,
}: Props) {
    return (
        <Box
            ref={viewport}
            role="region"
            aria-label={selected ? 'Selected log output' : 'CloudWatch log output'}
            tabIndex={0}
            onScroll={() => {
                const el = viewport.current;
                if (el && !selected) onFollow(el.scrollHeight - el.scrollTop - el.clientHeight < 30);
            }}
            sx={{
                bgcolor: '#111827',
                color: '#e5e7eb',
                p: 1.5,
                maxHeight: 420,
                overflow: 'auto',
                fontFamily: 'monospace',
                fontSize: 12,
                whiteSpace: 'pre-wrap',
                overflowWrap: 'anywhere',
            }}
        >
            <LogContent
                errorLine={errorLine}
                events={events}
                selected={selected}
                lines={lines}
                binary={binary}
                loading={loading}
                invalid={invalid}
            />
        </Box>
    );
}
