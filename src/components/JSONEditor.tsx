import Editor, { OnValidate } from '@monaco-editor/react';

type IJSONPrimitive = string | number | boolean | null;
export type IJSONObject = { [key: string]: IJSONPrimitive | IJSONObject | IJSONArray };
type IJSONArray = (IJSONPrimitive | IJSONObject | IJSONArray)[];
export type IJSON = IJSONPrimitive | IJSONObject | IJSONArray;

function JSONEditor({
    value,
    onChange,
    onValidate,
    disabled,
}: {
    value: string;
    onChange: (json: string | undefined) => void;
    onValidate?: (isValid: boolean) => void;
    disabled?: boolean;
}) {
    const handleValidate: OnValidate = (markers) => {
        if (onValidate) onValidate(markers.length === 0);
    };

    return (
        <Editor
            height="100%"
            width="100%"
            onChange={(v) => onChange(v)}
            language="json"
            onValidate={handleValidate}
            value={value}
            options={{
                readOnly: disabled,
                automaticLayout: true,
                minimap: { enabled: false },
                scrollbar: { vertical: 'auto', horizontal: 'hidden' },
            }}
        />
    );
}

export default JSONEditor;
