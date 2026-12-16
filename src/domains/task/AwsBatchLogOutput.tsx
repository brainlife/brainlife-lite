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
            {invalid
                ? 'Logs hidden because the task run changed.'
                : selected
                  ? binary
                      ? 'This log cannot be displayed as text. Use Download log to inspect it.'
                      : lines
                        ? lines.map((line, index) => (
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
                          ))
                        : loading
                          ? 'Loading log excerpt…'
                          : 'No log excerpt available.'
                  : !events.length
                    ? 'No log events loaded yet.'
                    : events.map((event, index) => (
                          <Box key={index}>
                              <Box component="span" sx={{ color: '#93c5fd' }}>
                                  [{new Date(event.timestamp).toLocaleTimeString()}]{' '}
                              </Box>
                              <Box
                                  component="span"
                                  sx={{
                                      color: /error|fatal/i.test(event.message)
                                          ? '#fca5a5'
                                          : /warn/i.test(event.message)
                                            ? '#fde68a'
                                            : 'inherit',
                                  }}
                              >
                                  {event.message}
                              </Box>
                          </Box>
                      ))}
        </Box>
    );
}
