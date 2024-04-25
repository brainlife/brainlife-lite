import { IAnalysis } from './useGetAnalyses';
import { IDataType } from './useGetDataTypes';

export interface IRelease {
    id: string;
    datatypes: IDataType[];
    notebook?: IAnalysis;
    numSubjects: number;
    size: string;
}

export interface IPublication {
    id: string;
    name: string;
    description: string;
    doi: string;
    create_date: string;
    isRemoved: boolean;
    releases: IRelease[];
}

export const mockPublications: IPublication[] = [
    {
        id: '1289hfg38q743',
        name: 'UCLA Publications Example',
        description: 'This project is an example of how to generate a publication via brainlife.io',
        doi: '10.25663/brainlife.pub.52',
        create_date: '2024-02-26T11:00:22.000Z',
        isRemoved: false,
        releases: [
            {
                id: '893qt4q3489ghqgear',
                datatypes: [
                    {
                        _id: '98nage9rbnea9r8ghae',
                        name: 'neuro/anat/t1w',
                        desc: '',
                        datatype_tags: [],
                        _datatype_tags: ['qsiprep'],
                    },
                ],
                notebook: undefined,
                numSubjects: 19,
                size: '232 MB',
            },
            {
                id: '289hr982h98hger',
                datatypes: [
                    {
                        _id: '58c33bcee13a50849b25879a',
                        name: 'neuro/anat/t1w',
                        desc: 'T1-weighted magnetic resonance data (MRI), saved in NIfTI-1 format.',
                        datatype_tags: [
                            {
                                _id: '5dd857f7936ca3084ac57816',
                                datatype_tag: 'single_shell',
                                desc: 'Only contains b0 and specific bvalue slices',
                            },
                            {
                                _id: '5dd857f7936ca378a5c57815',
                                datatype_tag: 'b0',
                                desc: 'Only contains b0',
                            },
                            {
                                _id: '5ed7e185da6645108b8ecf47',
                                datatype_tag: 'preprocessed',
                                desc: 'Image is preprocessed by various dwi preprocessing App, and in general, the image is aligned to the t1w from the same subject.',
                            },
                        ],
                        _datatype_tags: ['qsiprep', 'preprocessed', 'normalized'],
                    },
                    {
                        _id: 'ergiuonerwoaign23490',
                        name: 'dwi',
                        desc: 'Diffusion-weighted magnetic resonance data (dMRI), saved in NIfTI-1 format.',
                        datatype_tags: [],
                        _datatype_tags: ['single__shell', 'normalized'],
                    },
                    {
                        _id: '2398fh298hg32434gw',
                        name: 'parc-stats',
                        desc: 'Parcellation Statistics',
                        datatype_tags: [],
                        _datatype_tags: ['mri_segstats'],
                    },
                    {
                        _id: '2398fht2948egha98rgb',
                        name: 'net-stats',
                        desc: 'This datatype is intended for network-related statistics. In similar vein as parc-stats',
                        datatype_tags: [],
                        _datatype_tags: ['time series', 'network-preprocess', 'measurements'],
                    },
                ],
                notebook: {
                    id: '23938fh2389hfb398gh',
                    name: 'Python3',
                    description: '',
                    status: 'RUNNING',
                    create_date: '2020-02-07',
                    statusString: 'Currently running',
                },
                numSubjects: 23,
                size: '1.2 GB',
            },
        ],
    },
    {
        id: 'g3908hq9rgb80hq34958gh',
        name: 'Another publication',
        description:
            'Lorem ipsum dolor sit amet consectetur, adipisicing elit. Tempore molestias placeat expedita, ad eum cupiditate ullam eos sequi corporis asperiores deserunt possimus perspiciatis ipsa, maiores dicta ea aliquid, quos numquam.',
        doi: '10.25633/brainlife.pub.23',
        create_date: '2021-02-13',
        isRemoved: true,
        releases: [],
    },
];

function useGetPublications() {
    return mockPublications;
}

export default useGetPublications;
