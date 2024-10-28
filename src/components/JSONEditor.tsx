import Editor, { OnValidate } from '@monaco-editor/react';

function JSONEditor({
    value,
    onChange,
    onValidate,
}: {
    value: string;
    onChange: (json: string | undefined) => void;
    onValidate: (isValid: boolean) => void;
}) {
    const handleValidate: OnValidate = (markers) => {
        onValidate(markers.length === 0);
    };

    return <Editor height="40vh" onChange={onChange} language="json" value={value} onValidate={handleValidate} />;
}

export default JSONEditor;
