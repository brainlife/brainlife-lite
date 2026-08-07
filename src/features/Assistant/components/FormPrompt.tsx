import AgentMarkdown from '@/components/Markdown/AgentMarkdown';
import { Box, Button, Tab, Tabs, TextField } from '@mui/material';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { EInputType, IForm, IFormInputProperties, IFormResponse, TFormValue } from '../contexts/AssistantContext.types';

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
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {options.map((o) => (
                <Button
                    key={o.id}
                    size="small"
                    variant={selected(o.id) ? 'contained' : 'outlined'}
                    disabled={disabled}
                    onClick={() => onPick(o.id)}
                    sx={{
                        borderRadius: '16px',
                        textTransform: 'none',
                        // light theme's outlined buttons are dark; the form floats on a dark bg
                        ...(!selected(o.id) && {
                            color: 'common.white',
                            borderColor: 'rgba(255,255,255,0.4)',
                            '&:hover': {
                                borderColor: 'common.white',
                                backgroundColor: 'rgba(255,255,255,0.08)',
                            },
                        }),
                    }}
                >
                    {o.option}
                </Button>
            ))}
        </Box>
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
        return (
            <TextField
                fullWidth
                autoFocus
                size="small"
                type={field.secret ? 'password' : numeric ? 'number' : 'text'}
                placeholder={field.placeholder}
                disabled={field.disabled}
                value={value ?? ''}
                onChange={(e) =>
                    setValue(field, numeric ? (e.target.value === '' ? null : Number(e.target.value)) : e.target.value)
                }
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        if (isLast) handleSubmit();
                        else advance();
                    }
                }}
                sx={{
                    // page theme is light but the form floats on the dark chat bg
                    '& .MuiOutlinedInput-root': { color: 'common.white' },
                    '& .MuiOutlinedInput-root fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                    '& .MuiOutlinedInput-root:hover fieldset': { borderColor: 'rgba(255,255,255,0.5)' },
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
        <Box
            sx={{
                mb: 1.5,
                border: '1px solid',
                borderColor: 'primary.main',
                borderRadius: '16px',
                // floats over the chat: opaque bg + shadow so messages don't bleed through
                backgroundColor: '#1a2030',
                boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
                overflow: 'hidden',
            }}
        >
            {current && (
                <>
                    <Tabs
                        value={tab}
                        onChange={(_, v) => setTab(v)}
                        variant="scrollable"
                        scrollButtons="auto"
                        textColor="inherit"
                        sx={{ minHeight: 40, borderBottom: '1px solid rgba(255,255,255,0.1)' }}
                    >
                        {fields.map((f) => (
                            <Tab
                                key={f.id}
                                icon={isAnswered(f, values[f.id]) ? <Check size={14} /> : undefined}
                                iconPosition="start"
                                label={
                                    <Box
                                        component="span"
                                        sx={{
                                            display: 'block',
                                            maxWidth: 140,
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                        }}
                                    >
                                        {f.label}
                                    </Box>
                                }
                                sx={{ textTransform: 'none', minHeight: 40 }}
                            />
                        ))}
                    </Tabs>
                    <Box sx={{ p: 2 }}>
                        {current.type !== EInputType.TEXT && (
                            <Box sx={{ mb: 1.5, '& p': { my: 0 } }}>
                                {/* escaped so the required marker isn't eaten as emphasis */}
                                <AgentMarkdown markdown={current.label + (current.required ? ' \\*' : '')} />
                            </Box>
                        )}
                        {renderField(current)}
                    </Box>
                </>
            )}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, px: 2, pb: 2, pt: current ? 0 : 2 }}>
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
            </Box>
        </Box>
    );
}

export default FormPrompt;
