import BLEditable from './BLEditable';
import { IBLEditable } from './BLEditable.models';
import BLEditableTextInput from './BLEditableTextInput';
import BlEditableTextPreview from './BLEditableTextPreview';

function BLEditableText(props: IBLEditable<string>) {
    return (
        <BLEditable
            {...props}
            CustomBLEditableInput={BLEditableTextInput}
            CustomBLEditablePreview={BlEditableTextPreview}
        />
    );
}

export default BLEditableText;
