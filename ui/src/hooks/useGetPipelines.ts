export interface IPipeline {
    _id: string;
    name: string;
    description: string;
}

const mockPipelines = {
    pipelines: [
        {
            name: 'DWI Pipeline',
            description: '',
            apps: [
                {
                    _id: '5dc1c2e57f55b85a93bd3021',
                    name: 'QSIPrep - Preprocessing workflow',
                    description:
                        'Preprocessing of diffusion MRI data. It includes automatically generated preprocessing pipelines that correctly group, distortion correct, motion correct, denoise, coregister and resample your scans, producing visual reports and QC metrics.',
                    inputs: [
                        {
                            _id: '5dc1c2e57f55b8d0b9bd3023',
                            optional: false,
                            multi: false,
                            id: 't1',
                            desc: 'T1 anatomical image',
                        },
                    ],
                    outputs: [],
                },
            ],
        },
    ],
    count: 0,
};

function useGetPipelines() {}
