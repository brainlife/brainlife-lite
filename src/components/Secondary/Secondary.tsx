import { ITask } from '@/models/Instance.model';
import { IProduct } from '@/models/Product.model';
import { Typography } from '@mui/material';
import { TrafficCone } from 'lucide-react';
import SecondaryAnat from './SecondaryAnat';
import { ESecondaryDatatypeIds } from './Secondary.consts';

/**
 * Secondary data is data that is produced from the validator task. It is archived by
 * the app-archive-secondary task in order to be made available to jupyter notebooks.
 * It is data saved to the disk, and is meant to store binaries (such as slice images
 * created to display/visualize the data object)
 */
function Secondary({
    datatypeId,
    validatorTask,
    outputId,
    product,
}: {
    datatypeId?: string;
    validatorTask?: ITask;
    outputId?: string;
    product?: IProduct;
    datatypeTags?: string[];
}) {
    if (!datatypeId || !validatorTask || !outputId || !product) {
        return null;
    }

    switch (datatypeId) {
        case ESecondaryDatatypeIds.ANATT1W:
        case ESecondaryDatatypeIds.ANATT2W:
        case ESecondaryDatatypeIds.ANATFLAIR:
            return <SecondaryAnat validatorTaskId={validatorTask?._id} outputId={outputId} />;
        case ESecondaryDatatypeIds.DWI:
        case ESecondaryDatatypeIds.FUNC:
        case ESecondaryDatatypeIds.TRACKTCK:
        case ESecondaryDatatypeIds.TRACKTRK:
        case ESecondaryDatatypeIds.ROIS:
        case ESecondaryDatatypeIds.WMC:
        case ESecondaryDatatypeIds.FREESURFER:
        case ESecondaryDatatypeIds.TRACTPROFILE:
        case ESecondaryDatatypeIds.TRACTMEASURES:
        case ESecondaryDatatypeIds.PARCSTATS:
        case ESecondaryDatatypeIds.MICROPERIMETRY:
        default:
            return (
                <Typography variant="body2" color="warning" sx={{ display: 'flex' }}>
                    <TrafficCone color="orange" style={{ marginRight: '8px' }} size={20} />
                    No validation visualization for this datatype yet.
                </Typography>
            );
    }
}

export default Secondary;
