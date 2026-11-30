/**
 * Datatypes a user can upload from local files. Ported from the legacy uploader, which only offers datatypes whose
 * files can be sent one file per slot ("until we can handle directory upload").
 */
export const UPLOADABLE_DATATYPE_IDS = [
    '58c33bcee13a50849b25879a', // t1
    '594c0325fa1d2e5a1f0beda5', // t2
    '5d9cf81c0eed545f51bf75df', // flair
    '58c33c5fe13a50849b25879b', // dwi
    '59b685a08e5d38b0b331ddc5', // task
    '5ebe0bbbb969982124072325', // oct
    '5907d922436ee50ffde9c549', // track/tck
    '5b956f6cd7b3f1e24e9121ce', // track/trk
    '5c390505f9109beac42b00df', // fmap
    '604976b3ebfe45c4633ae3d2', // microperimetry
    '599f305ad1f46fec1759f363', // tractmeasures
    '5ed0352de3f453b13b267dae', // generic/network
    '604a4553ebfe4559de3af944', // generic/timeseries
    '5a281aee2c214c9ba83ce620', // neuro/mask
    '6668838b829dd9abdbba0338', // neuro/ps-oct
    '681238fcda629ed3b169d916', // neuro/tract-tracing
    '68dc0642f9e4ee316ef66c03', // tif
];

export const FMAP_DATATYPE_ID = '5c390505f9109beac42b00df';

/** The fmap datatype needs a different set of files depending on how the field map was acquired. */
export const FMAP_SUBTYPES = [
    {
        datatypeTag: 'phasediff',
        fileIds: ['phasediff', 'phasediff_json', 'magnitude1', 'magnitude1_json', 'magnitude2', 'magnitude2_json'],
    },
    {
        datatypeTag: '2phasemag',
        fileIds: [
            'phase1',
            'phase1_json',
            'phase2',
            'phase2_json',
            'magnitude1',
            'magnitude1_json',
            'magnitude2',
            'magnitude2_json',
        ],
    },
    {
        datatypeTag: 'single',
        fileIds: ['magnitude', 'magnitude_json', 'fieldmap', 'fieldmap_json'],
    },
    {
        datatypeTag: 'pepolar',
        fileIds: ['epi1', 'epi1_json', 'epi2', 'epi2_json'],
    },
];

/** Every upload can carry an optional metadata .json, merged into the data object's metadata instead of uploaded. */
export const SIDECAR_FILE = {
    id: 'sidecar',
    ext: 'json',
    filename: 'sidecar.json',
    desc: 'Optional metadata .json',
    required: false,
};
