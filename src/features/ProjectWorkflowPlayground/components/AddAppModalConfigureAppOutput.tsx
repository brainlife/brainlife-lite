import { IAddAppModalConfigureOutputs } from './AddAppModal.types';

function AddAppModalConfigureAppOutput({
    output,
    onUpdateOutputConfiguration,
}: {
    output: IAddAppModalConfigureOutputs;
    onUpdateOutputConfiguration: (outputArgs: Partial<IAddAppModalConfigureOutputs['configs']>) => void;
}) {
    return <></>;
}

export default AddAppModalConfigureAppOutput;
