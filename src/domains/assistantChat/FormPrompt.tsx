import AgentMarkdown from './AgentMarkdown';
import { Box, Button, Divider, Paper, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import { Check } from 'lucide-react';
import { useState } from 'react';
import {
    EInputType,
    IForm,
    IFormInputProperties,
    IFormResponse,
    TFormValue,
} from '@/domains/assistant/Assistant.model';

// ponytail: IFormResponse.value is scalar, so multi-selects join option ids with ','
export const MULTI_SEPARATOR = ',';

const SELECT_TYPES = new Set([EInputType.ENUM_INPUT, EInputType.PLATFORM_SELECT, EInputType.TOOL_SELECT]);

function isAnswered(field: IFormInputProperties, value: TFormValue | undefined) {
    if (field.type === EInputType.TEXT) return true;
    return value !== undefined && value !== null && value !== '';
}

function OptionButtons({
    options,
    selected,
    disabled,
    onPick,
}: {
    options: { id: string; option: string }[];
    selected: (id: string) => boolean;
    disabled?: boolean;
    onPick: (id: string) => void;
}) {
    return (
        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            {options.map((o) => (
                <Button
                    key={o.id}
                    size="small"
                    variant={selected(o.id) ? 'contained' : 'outlined'}
                    disabled={disabled}
                    onClick={() => onPick(o.id)}
                    sx={{ borderRadius: '16px', textTransform: 'none' }}
                >
                    {o.option}
                </Button>
            ))}
        </Stack>
    );
}

function FormPrompt({ form, onSubmit }: { form: IForm; onSubmit: (responses: IFormResponse[]) => void }) {
    const fields = form.fields ?? [];
    const [tab, setTab] = useState(0);
    const [values, setValues] = useState<Record<string, TFormValue>>(() =>
        Object.fromEntries(fields.filter((f) => f.defaultValue !== undefined).map((f) => [f.id, f.defaultValue!]))
    );
    const [submitted, setSubmitted] = useState(false);

    const isLast = tab >= fields.length - 1;
    const complete = fields.every((f) => !f.required || isAnswered(f, values[f.id]));

    const advance = () => setTab((t) => Math.min(t + 1, fields.length - 1));

    const setValue = (field: IFormInputProperties, value: TFormValue, autoAdvance = false) => {
        setValues((prev) => ({ ...prev, [field.id]: value }));
        if (autoAdvance && !isLast) advance();
    };

    const handleSubmit = () => {
        if (!complete || submitted) return;
        setSubmitted(true);
        onSubmit(
            fields.filter((f) => f.type !== EInputType.TEXT).map((f) => ({ id: f.id, value: values[f.id] ?? null }))
        );
    };

    const renderField = (field: IFormInputProperties) => {
        const value = values[field.id];

        if (field.type === EInputType.TEXT) {
            return <AgentMarkdown markdown={field.label} />;
        }

        if (field.type === EInputType.BOOLEAN_INPUT) {
            return (
                <OptionButtons
                    options={[
                        { id: 'true', option: 'Yes' },
                        { id: 'false', option: 'No' },
                    ]}
                    selected={(id) => value === (id === 'true')}
                    disabled={field.disabled}
                    onPick={(id) => setValue(field, id === 'true', true)}
                />
            );
        }

        if (SELECT_TYPES.has(field.type)) {
            const options = field.options ?? [];
            if (field.multiple) {
                const picked = String(value ?? '')
                    .split(MULTI_SEPARATOR)
                    .filter(Boolean);
                return (
                    <OptionButtons
                        options={options}
                        selected={(id) => picked.includes(id)}
                        disabled={field.disabled}
                        onPick={(id) => {
                            const next = picked.includes(id) ? picked.filter((p) => p !== id) : [...picked, id];
                            setValue(field, next.join(MULTI_SEPARATOR) || null);
                        }}
                    />
                );
            }
            return (
                <OptionButtons
                    options={options}
                    selected={(id) => value === id}
                    disabled={field.disabled}
                    onPick={(id) => setValue(field, id, true)}
                />
            );
        }

        const numeric = field.type === EInputType.NUMERIC_INPUT;
        let inputType = 'text';
        if (field.secret) inputType = 'password';
        else if (numeric) inputType = 'number';

        const handleInputChange = (text: string) => {
            if (!numeric) setValue(field, text);
            else setValue(field, text === '' ? null : Number(text));
        };

        return (
            <TextField
                fullWidth
                autoFocus
                size="small"
                type={inputType}
                placeholder={field.placeholder}
                disabled={field.disabled}
                value={value ?? ''}
                onChange={(e) => handleInputChange(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        if (isLast) handleSubmit();
                        else advance();
                    }
                }}
                slotProps={{
                    htmlInput: {
                        min: field.min,
                        max: field.max,
                        minLength: field.minLength,
                        maxLength: field.maxLength,
                    },
                }}
            />
        );
    };

    const current = fields[tab];

    return (
        // floats over the chat: opaque paper + shadow so messages don't bleed through
        <Paper variant="outlined" sx={{ mb: 1.5, overflow: 'hidden', borderColor: 'primary.main', boxShadow: 6 }}>
            {current && (
                <>
                    <Tabs
                        value={tab}
                        onChange={(_, v: number) => setTab(v)}
                        variant="scrollable"
                        scrollButtons="auto"
                        textColor="inherit"
                        sx={{ minHeight: 40 }}
                    >
                        {fields.map((f) => (
                            <Tab
                                key={f.id}
                                icon={isAnswered(f, values[f.id]) ? <Check size={14} /> : undefined}
                                iconPosition="start"
                                label={
                                    <Typography component="div" variant="inherit" noWrap sx={{ maxWidth: 140 }}>
                                        {f.label}
                                    </Typography>
                                }
                                sx={{ textTransform: 'none', minHeight: 40 }}
                            />
                        ))}
                    </Tabs>
                    <Divider />
                    <Box sx={{ p: 2 }}>
                        {current.type !== EInputType.TEXT && (
                            <Box sx={{ mb: 1.5 }}>
                                {/* escaped so the required marker isn't eaten as emphasis */}
                                <AgentMarkdown markdown={current.label + (current.required ? ' \\*' : '')} />
                            </Box>
                        )}
                        {renderField(current)}
                    </Box>
                </>
            )}
            <Stack
                direction="row"
                spacing={1}
                useFlexGap
                justifyContent="flex-end"
                sx={{ px: 2, pb: 2, pt: current ? 0 : 2 }}
            >
                {current && !isLast && (
                    <Button size="small" sx={{ textTransform: 'none' }} onClick={advance}>
                        Next
                    </Button>
                )}
                {(!current || isLast) && (
                    <Button
                        size="small"
                        variant="contained"
                        sx={{ textTransform: 'none' }}
                        disabled={!complete || submitted}
                        onClick={handleSubmit}
                    >
                        {form.submitLabel ?? 'Send'}
                    </Button>
                )}
            </Stack>
        </Paper>
    );
}

export default FormPrompt;
