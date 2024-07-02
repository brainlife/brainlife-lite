import { IFunding } from '../../models/Publication.model';
import BLEditable from './BLEditable';
import { IBLEditable } from './BLEditable.models';
import BLEditableFundingSourceInput from './BLEditableFundingSourceInput';
import BlEditableFundingSourcePreview from './BLEditableFundingSourcePreview';

function BLEditableFundingSource(props: IBLEditable<IFunding>) {
    return (
        <BLEditable
            {...props}
            CustomBLEditableInput={BLEditableFundingSourceInput}
            CustomBLEditablePreview={BlEditableFundingSourcePreview}
        />
    );
}

export default BLEditableFundingSource;
