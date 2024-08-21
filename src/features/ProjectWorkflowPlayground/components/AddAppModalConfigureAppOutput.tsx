import { IAddAppModalConfigureOutputs } from './AddAppModalConfigureApp';

function AddAppModalConfigureAppOutput({
    output,
    onUpdateOutputConfiguration,
}: {
    output: IAddAppModalConfigureOutputs;
    onUpdateOutputConfiguration: (
        outputArgs: Partial<{ archive: boolean; archiveDesc: string; tags: string[] }>
    ) => void;
}) {
    return <></>;
}

export default AddAppModalConfigureAppOutput;
