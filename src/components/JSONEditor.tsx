import Editor, { OnValidate } from '@monaco-editor/react';

type IJSONPrimitive = string | number | boolean | null;
export type IJSONObject = { [key: string]: IJSONPrimitive | IJSONObject | IJSONArray };
type IJSONArray = (IJSONPrimitive | IJSONObject | IJSONArray)[];
export type IJSON = IJSONPrimitive | IJSONObject | IJSONArray;

function JSONEditor({
    value,
    onChange,
    onValidate,
}: {
    value: string;
    onChange: (json: string | undefined) => void;
    onValidate?: (isValid: boolean) => void;
}) {
    // const [debouncedValue, setDebouncedValue] = useState<string | undefined>(() => {
    //     return JSON.stringify(value, null, 4);
    // });
    // const [lastEmittedValue, setLastEmittedValue] = useState<string | undefined>(() => {
    //     return JSON.stringify(value, null, 4);
    // });

    /**
     * TODO: Lets change this component to output any arbitrary string.
     * We want to be able to save intermediary states where the JSON is invalid
     * We should also to validation from outside the component.
     * (Think of isValid as a prop in the TextField component for example)
     */
    // useEffect(() => {
    //     const timeout = setTimeout(() => {
    //         if (debouncedValue === lastEmittedValue) return;
    //         let isValid = true;
    //         let JSONObj: IJSON;
    //         try {
    //             JSONObj = JSON.parse(debouncedValue || '');
    //             onChange(JSONObj);
    //             setLastEmittedValue(debouncedValue);
    //         } catch (error) {
    //             isValid = false;
    //         }
    //         onValidate(isValid);
    //     }, 500);

    //     return () => {
    //         clearTimeout(timeout);
    //     };
    // }, [debouncedValue, lastEmittedValue, onChange, onValidate]);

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
                automaticLayout: true,
                minimap: { enabled: false },
                scrollbar: { vertical: 'auto', horizontal: 'hidden' },
            }}
        />
    );
}

export default JSONEditor;
