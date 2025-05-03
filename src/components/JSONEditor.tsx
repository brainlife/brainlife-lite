import Editor, { OnValidate } from '@monaco-editor/react';
import { useEffect, useState } from 'react';

type IJSONPrimitive = string | number | boolean | null;
export type IJSONObject = { [key: string]: IJSONPrimitive | IJSONObject | IJSONArray };
type IJSONArray = (IJSONPrimitive | IJSONObject | IJSONArray)[];
export type IJSON = IJSONObject | IJSONArray;

function JSONEditor({
    value,
    onChange,
    onValidate,
}: {
    value: IJSON;
    onChange: (json: IJSON) => void;
    onValidate: (isValid: boolean) => void;
}) {
    const [debouncedValue, setDebouncedValue] = useState<string | undefined>(() => {
        return JSON.stringify(value, null, 4);
    });
    const [lastEmittedValue, setLastEmittedValue] = useState<string | undefined>(() => {
        return JSON.stringify(value, null, 4);
    });

    useEffect(() => {
        const timeout = setTimeout(() => {
            if (debouncedValue === lastEmittedValue) return;
            let isValid = true;
            let JSONObj: IJSON;
            try {
                JSONObj = JSON.parse(debouncedValue || '');
                onChange(JSONObj);
                setLastEmittedValue(debouncedValue);
            } catch (error) {
                isValid = false;
            }
            onValidate(isValid);
        }, 500);

        return () => {
            clearTimeout(timeout);
        };
    }, [debouncedValue, lastEmittedValue, onChange, onValidate]);

    const handleValidate: OnValidate = (markers) => {
        onValidate(markers.length === 0);
    };

    return (
        <Editor
            height="60vh"
            onChange={(v) => setDebouncedValue(v)}
            language="json"
            value={debouncedValue}
            onValidate={handleValidate}
        />
    );
}

export default JSONEditor;
