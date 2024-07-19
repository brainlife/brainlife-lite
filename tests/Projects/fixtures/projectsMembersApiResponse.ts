import { IProject } from '../../../src/models/Project.model';

const ProjectsMembersApiResponse: { projects: IProject[]; count: number } = {
    projects: [
        {
            _id: 'member-project-1',
            user_id: '3',
            admins: ['1'],
            members: ['1', '2'],
            guests: ['1', '2'],
            name: 'MEMBER PROJECT 1',
            desc: 'my description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghimy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghimy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghimy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghimy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghimy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\nmy description\nabc\ndef\nghi\n',
            access: 'private',
            listed: false,
            agreements: [
                {
                    agreement: '# AGREE\n\n## GIMME YA DATUH\n#### plz',
                    _id: '667b5a37a0876ca3b7510640',
                },
                {
                    agreement:
                        'Data Use Agreement for [Dataset Name]\n\nDue to the sensitive nature of the <Dataset Name> dataset and to protect the confidentiality and privacy of data subjects, data protection pseudonymization (defacing) has been applied. This agreement governs the use of this pseudonymized dataset. A user who accesses this data agrees to be bound by its terms.\nUsers agree to the following conditions of use:\n\nAs a user of the dataset, you are the data controller of this dataset at the point of download. This means that you control the purposes and means of processing this specific dataset and therefore you have the responsibility to:\n• Protect the privacy and confidentiality of the data subjects at all times\n• Never attempt to re-identify the data subjects by any means or technology\n• Never transfer this data to another user\n• Report cases of data breach and incidental findings to the data provider\n\nFurthermore, by downloading the dataset the controller agrees that the following statement will always accompany any public use of the data (for an analysis, publication, blog, slide presentation, or similar):\n\nData provided in part by <Dataset Name> <Funder Names>This publication benefitted at least in part from the use of data or technology provided by brainlife.io (NSF BCS 1734853 to Franco Pestilli). These data were managed and processed using brainlife.io (Hayashi, Caron, Heinsfeld, et al., in review, DOI:10.48550/arXiv.2306.02183)\n\nRelevant Definitions\nData Controller: A natural or legal person, public authority, agency, or other body that, alone or jointly with others, determines the purposes and means of the processing of personal data.\nData Providers: <Name of Data providers>\nData Processing: Any operation or set of operations performed on personal data including data download, storage, analysis, pseudonymization, anonymization, data transfer, etc.\nPseudonymization: The processing of personal data in such a manner that the personal data can no longer be attributed to a specific data subject without the use of additional information, provided that such additional information is kept separately and is subject to technical and organizational measures to ensure that the personal data are not attributed to an identified or identifiable natural person.\n',
                    _id: '6668acbcecb364dbb5b617c8',
                },
            ],
            limitResource: false,
            publishParticipantsInfo: false,
            stats: {
                datasets: {
                    datatypes: [],
                    datatypes_detail: [],
                },
                resources: [],
                apps: [],
                groupanalysis: {
                    sessions: [],
                },
                comments: 0,
                instances: {
                    requested: 0,
                    running: 0,
                    failed: 0,
                    finished: 0,
                    stopped: 0,
                },
                publications: 6,
                rules: {
                    active: 0,
                    inactive: 0,
                },
            },
            xnat: {
                enabled: false,
                scans: [],
            },
            noPublicResource: false,
            removed: false,
            relatedPapers: [],
            importedDLDatasets: [],
            create_date: '2023-11-14T22:50:43.561Z',
            update_date: '2024-06-27T19:05:38.830Z',
            group_id: 5,
            __v: 71,
            avatar: 'https://marketplace.canva.com/EAFYL6Ckhfo/1/0/1600w/canva-bright-colorful-playful-funny-donuts-food-circle-logo-pDkTGKYJQmI.jpg',
            readme: '### This is generated using markdown!\n**bolded text**\n~~strikethrough~~\n_italics_\n```helloworld()```',
        },
        {
            _id: '65e0fe45c1e6e2cc571285c6',
            user_id: '1',
            admins: ['1', '3'],
            members: ['2', '3'],
            guests: ['4'],
            name: 'MEMBER PROJECT 2',
            desc: 'abnaedfbaer ',
            access: 'public',
            listed: true,
            agreements: [
                {
                    agreement:
                        '\nData Use Agreement for [Dataset Name]\n\nDue to the sensitive nature of the <Dataset Name> dataset and to protect the confidentiality and privacy of data subjects, data protection pseudonymization (defacing) has been applied. This agreement governs the use of this pseudonymized dataset. A user who accesses this data agrees to be bound by its terms.\nUsers agree to the following conditions of use:\n\nAs a user of the dataset, you are the data controller of this dataset at the point of download. This means that you control the purposes and means of processing this specific dataset and therefore you have the responsibility to:\n• Protect the privacy and confidentiality of the data subjects at all times\n• Never attempt to re-identify the data subjects by any means or technology\n• Never transfer this data to another user\n• Report cases of data breach and incidental findings to the data provider\n\nFurthermore, by downloading the dataset the controller agrees that the following statement will always accompany any public use of the data (for an analysis, publication, blog, slide presentation, or similar):\n\nData provided in part by <Dataset Name> <Funder Names>This publication benefitted at least in part from the use of data or technology provided by brainlife.io (NSF BCS 1734853 to Franco Pestilli). These data were managed and processed using brainlife.io (Hayashi, Caron, Heinsfeld, et al., in review, DOI:10.48550/arXiv.2306.02183)\n\nRelevant Definitions\nData Controller: A natural or legal person, public authority, agency, or other body that, alone or jointly with others, determines the purposes and means of the processing of personal data.\nData Providers: <Name of Data providers>\nData Processing: Any operation or set of operations performed on personal data including data download, storage, analysis, pseudonymization, anonymization, data transfer, etc.\nPseudonymization: The processing of personal data in such a manner that the personal data can no longer be attributed to a specific data subject without the use of additional information, provided that such additional information is kept separately and is subject to technical and organizational measures to ensure that the personal data are not attributed to an identified or identifiable natural person.\n',
                    _id: '668eaac87966c6bb345f1b61',
                },
            ],
            limitResource: false,
            publishParticipantsInfo: false,
            stats: {
                datasets: {
                    datatypes_detail: [
                        {
                            type: '58c33c5fe13a50849b25879b',
                            subject_count: 1,
                            count: 1,
                            size: 216330240,
                            _id: '66626e09332c3e8e8b0031d1',
                        },
                        {
                            type: '592dded1436ee50ffd88f5d0',
                            subject_count: 1,
                            count: 2,
                            size: 6471680,
                            _id: '66626e09332c3e8e8b0031d2',
                        },
                        {
                            type: '59c3eae633fc1cf9ead71679',
                            subject_count: 1,
                            count: 3,
                            size: 1043271680,
                            _id: '66626e09332c3e8e8b0031d3',
                        },
                        {
                            type: '58f10a90436ee50ffd9063c5',
                            subject_count: 1,
                            count: 1,
                            size: 1885440000,
                            _id: '66626e09332c3e8e8b0031d4',
                        },
                    ],
                    subject_count: 1,
                    count: 7,
                    size: 3151513600,
                    datatypes: [],
                },
                instances: {
                    requested: 0,
                    running: 0,
                    failed: 0,
                    finished: 4,
                    stopped: 0,
                },
                resources: [
                    {
                        resource_id: '655e4c0e167b816ae7ece131',
                        name: 'My resource',
                        services: [
                            'brainlife/ga-launcher',
                            'brainlife/app-stage',
                            'brainlife/app-slicer-fsl',
                            'brainlife/app-archive',
                            'brainlife/app-tractseg',
                        ],
                        count: 17,
                        total_walltime: 50010745,
                        _id: '669535089b0bae27b5fa7180',
                    },
                ],
                apps: [
                    {
                        count: 4,
                        app: '5b82d7f4e2f4f800275e020f',
                        task: {
                            _id: '665fa487d9d21273f1dbe183',
                            name: 'TractSeg',
                            config: {
                                preprocess: false,
                                csd: 'csd',
                                dwi: '../665fa3a5d9d21273f1dbe07b/65e0fe57c1e6e2cc571285f8/dwi.nii.gz',
                                bvecs: '../665fa3a5d9d21273f1dbe07b/65e0fe57c1e6e2cc571285f8/dwi.bvecs',
                                bvals: '../665fa3a5d9d21273f1dbe07b/65e0fe57c1e6e2cc571285f8/dwi.bvals',
                                _app: '5b82d7f4e2f4f800275e020f',
                            },
                            service: 'brainlife/app-tractseg',
                            service_branch: '1.7.3',
                            deps_config: [
                                {
                                    task: '665fa3a5d9d21273f1dbe07b',
                                    subdirs: ['65e0fe57c1e6e2cc571285f8'],
                                    _id: '665fa487d9d21273f1dbe184',
                                },
                            ],
                            instance_id: '665fa3a4d9d21273f1dbe071',
                            resource_id: '655e4c0e167b816ae7ece131',
                            commit_id: '3ad060b8ef6826256c5f9742682a619c0e7be3f9',
                            user_id: '1',
                            create_date: '2024-06-04T23:34:31.461Z',
                            start_date: '2024-06-04T23:35:02.511Z',
                            finish_date: '2024-06-05T13:22:55.641Z',
                        },
                        _id: '669535089b0bae27b5fa717d',
                    },
                    {
                        count: 1,
                        app: '617061bffc8eb9a0ee00a911',
                        task: {
                            _id: '6660734946e7e548533af012',
                            name: 'Generate images of all DWI volumes and create gif',
                            config: {
                                input: '../665fa3a5d9d21273f1dbe07b/65e0fe57c1e6e2cc571285f8/dwi.nii.gz',
                                bvecs: '../665fa3a5d9d21273f1dbe07b/65e0fe57c1e6e2cc571285f8/dwi.bvecs',
                                bvals: '../665fa3a5d9d21273f1dbe07b/65e0fe57c1e6e2cc571285f8/dwi.bvals',
                                _app: '617061bffc8eb9a0ee00a911',
                            },
                            service: 'brainlife/app-slicer-fsl',
                            service_branch: 'montage-v1.0',
                            deps_config: [
                                {
                                    task: '665fa3a5d9d21273f1dbe07b',
                                    subdirs: ['65e0fe57c1e6e2cc571285f8'],
                                    _id: '6660734946e7e548533af013',
                                },
                            ],
                            instance_id: '665fa3a4d9d21273f1dbe071',
                            resource_id: '655e4c0e167b816ae7ece131',
                            commit_id: 'eb290019693bdcdbabf855f4d2c1a6dd347dbc2d',
                            user_id: '1',
                            create_date: '2024-06-05T14:16:41.789Z',
                            start_date: '2024-06-05T14:16:42.169Z',
                            finish_date: '2024-06-05T14:18:25.927Z',
                        },
                        _id: '669535089b0bae27b5fa717e',
                    },
                    {
                        count: 1,
                        app: '5e88c6f0952fef0a3d7abf59',
                        task: {
                            _id: '665fa3a5d9d21273f1dbe085',
                            name: 'Generate images of DWI',
                            config: {
                                volume: '',
                                input: '../665fa3a5d9d21273f1dbe07b/65e0fe57c1e6e2cc571285f8/dwi.nii.gz',
                                bvecs: '../665fa3a5d9d21273f1dbe07b/65e0fe57c1e6e2cc571285f8/dwi.bvecs',
                                bvals: '../665fa3a5d9d21273f1dbe07b/65e0fe57c1e6e2cc571285f8/dwi.bvals',
                                _app: '5e88c6f0952fef0a3d7abf59',
                            },
                            service: 'brainlife/app-slicer-fsl',
                            service_branch: 'master-app-v1.0.0',
                            deps_config: [
                                {
                                    task: '665fa3a5d9d21273f1dbe07b',
                                    subdirs: ['65e0fe57c1e6e2cc571285f8'],
                                    _id: '665fa3a5d9d21273f1dbe086',
                                },
                            ],
                            instance_id: '665fa3a4d9d21273f1dbe071',
                            resource_id: '655e4c0e167b816ae7ece131',
                            commit_id: 'cd8fc45fc46c831a06378c179ee99f674932f74e',
                            user_id: '1',
                            create_date: '2024-06-04T23:30:45.140Z',
                            start_date: '2024-06-04T23:30:58.820Z',
                            finish_date: '2024-06-04T23:31:11.476Z',
                        },
                        _id: '669535089b0bae27b5fa717f',
                    },
                ],
                rules: {
                    active: 3,
                    inactive: 0,
                },
                publications: 5,
                groupanalysis: {
                    sessions: [
                        {
                            task_id: '6669c1c32009afba2ed70f77',
                            config: {
                                container: 'brainlife/ga-python:lab328-dipy141-pybrainlife-1.0',
                            },
                            _id: '669535089b0bae27b5fa717c',
                        },
                    ],
                },
                comments: 2,
            },
            xnat: {
                enabled: false,
                scans: [],
            },
            noPublicResource: false,
            removed: false,
            relatedPapers: [],
            importedDLDatasets: [],
            create_date: '2024-02-29T21:59:33.130Z',
            update_date: '2024-07-10T15:37:44.326Z',
            group_id: 15,
            __v: 17,
            pipelines: {
                type: 'group',
                name: '',
                open: true,
                color: 'inherit',
                items: [
                    {
                        type: 'rule',
                        ruleId: '665fa3a4cc9adcd624075d43',
                        id: '0.0966521685804218',
                    },
                    {
                        type: 'rule',
                        ruleId: '665fa486cc9adcd624075e18',
                        id: '0.37644100819298587',
                    },
                    {
                        type: 'rule',
                        ruleId: '66607347ae32b30ec3f1a866',
                        id: '0.1813914231630076',
                    },
                ],
            },
            readme: '## THIS IS A README\n\nThis explains exactly what is going on\n```\nif (some condition) {\n    doSmth();\n} else {\n    doSmthElse();\n} finally {\n    doSomeFinalThing();\n}\n```',
        },
    ],
    count: 2,
};

export default ProjectsMembersApiResponse;
