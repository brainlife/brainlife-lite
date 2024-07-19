import { IProject } from '../../../src/models/Project.model';

const ProjectsAdminssApiResponse: { projects: IProject[]; count: number } = {
    projects: [
        {
            _id: '1',
            user_id: '2',
            admins: ['2'],
            members: ['1', '2'],
            guests: ['1', '3'],
            name: 'ADMIN PROJECT 1',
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
            _id: '2',
            user_id: '2',
            admins: ['2'],
            members: ['1', '2'],
            guests: ['1', '3'],
            name: 'ADMIN PROJECT 2',
            desc: 'lorem ipsum dolor sit amet',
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
    ],
    count: 2,
};

export default ProjectsAdminssApiResponse;
