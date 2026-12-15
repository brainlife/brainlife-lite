import { ITask } from '@/domains/instance/Instance.model';
import { IProduct } from '@/domains/task/Product.model';
import { Typography } from '@mui/material';
import { TrafficCone } from 'lucide-react';
import SecondaryAnat from './SecondaryAnat';

export enum ESecondaryDatatypeIds {
    ANATT1W = '58c33bcee13a50849b25879a',
    ANATT2W = '594c0325fa1d2e5a1f0beda5',
    ANATFLAIR = '5d9cf81c0eed545f51bf75df',
    DWI = '58c33c5fe13a50849b25879b',
    FUNC = '59b685a08e5d38b0b331ddc5',
    TRACKTCK = '5907d922436ee50ffde9c549',
    TRACKTRK = '5b956f6cd7b3f1e24e9121ce',
    ROIS = '5be9ea0315a8683a39a1ebd9',
    WMC = '5cc1d64c44947d8aea6b2d8b',
    FREESURFER = '58cb22c8e13a50849b25882e',
    TRACTPROFILE = '5965467cb09297d8d81bdbcd',
    ASHS = '5e4c47041eafffca2efa3545',
    TRACTMEASURES = '599f305ad1f46fec1759f363',
    PARCSTATS = '5edd3b77c5972b8c47b3a2c3',
    MICROPERIMETRY = '604976b3ebfe45c4633ae3d2',
}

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
    skipFollow = true,
    token,
}: {
    datatypeId?: string;
    validatorTask?: ITask;
    outputId?: string;
    product?: IProduct;
    skipFollow?: boolean;
    datatypeTags?: string[];
    token: string | undefined;
}) {
    if (!datatypeId || !validatorTask || !outputId || !product) {
        return null;
    }

    switch (datatypeId) {
        case ESecondaryDatatypeIds.ANATT1W:
        case ESecondaryDatatypeIds.ANATT2W:
        case ESecondaryDatatypeIds.ANATFLAIR:
            return <SecondaryAnat validatorTaskId={validatorTask?._id} outputId={outputId} token={token} />;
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
            if (
                product.product?.brainlife?.some(
                    (item) =>
                        (!skipFollow || !item._follow) && (item.type === 'plotly' || item.type.startsWith('image/'))
                )
            )
                return null;
            return (
                <Typography variant="body2" color="warning" sx={{ display: 'flex' }}>
                    <TrafficCone color="orange" style={{ marginRight: '8px' }} size={20} />
                    No validation visualization for this datatype yet.
                </Typography>
            );
    }
}

export default Secondary;
