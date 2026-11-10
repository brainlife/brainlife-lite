import { Box, Typography } from '@mui/material';

export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

function JsonTreeNode({ label, value, depth = 0 }: { label?: string; value: JsonValue; depth?: number }) {
    const isArray = Array.isArray(value);
    const isObject = typeof value === 'object' && value !== null;

    if (!isObject) {
        let rendered = String(value);
        let color = 'text.primary';

        if (typeof value === 'string') {
            rendered = `"${value}"`;
            color = 'success.dark';
        } else if (typeof value === 'number') {
            color = 'warning.dark';
        } else if (typeof value === 'boolean') {
            color = 'primary.main';
        } else if (value === null) {
            rendered = 'null';
            color = 'text.secondary';
        }

        return (
            <Box sx={{ pl: depth ? 2 : 0 }}>
                <Typography
                    component="span"
                    sx={{ fontSize: 'inherit', lineHeight: 'inherit', color: 'primary.main', fontWeight: 600 }}
                >
                    {label ? `${label}: ` : ''}
                </Typography>
                <Typography component="span" sx={{ fontSize: 'inherit', lineHeight: 'inherit', color }}>
                    {rendered}
                </Typography>
            </Box>
        );
    }

    const entries = isArray
        ? (value as JsonValue[]).map((item, index) => [String(index), item] as const)
        : Object.entries(value as { [key: string]: JsonValue });

    const summary = isArray ? `Array(${entries.length})` : `Object(${entries.length})`;

    return (
        <Box sx={{ pl: depth ? 2 : 0 }}>
            <details open={depth < 2}>
                <summary style={{ cursor: 'pointer' }}>
                    <Typography
                        component="span"
                        sx={{ fontSize: 'inherit', lineHeight: 'inherit', color: 'primary.main', fontWeight: 600 }}
                    >
                        {label ? `${label}: ` : ''}
                    </Typography>
                    <Typography
                        component="span"
                        sx={{ fontSize: 'inherit', lineHeight: 'inherit', color: 'text.secondary' }}
                    >
                        {summary}
                    </Typography>
                </summary>
                <Box sx={{ mt: 0.5 }}>
                    {entries.map(([childKey, childValue]) => (
                        <JsonTreeNode key={childKey} label={childKey} value={childValue} depth={depth + 1} />
                    ))}
                </Box>
            </details>
        </Box>
    );
}

export default function JsonTreeView({ value, compact = false }: { value: JsonValue; compact?: boolean }) {
    return (
        <Box
            sx={{
                fontFamily: 'Monaco, Menlo, Consolas, monospace',
                fontSize: compact ? 11 : 13,
                lineHeight: 1.6,
                overflowWrap: 'anywhere',
            }}
        >
            <JsonTreeNode value={value} />
        </Box>
    );
}
