import { NotepadText, BrainCircuit, BarChart3, BookOpenText } from 'lucide-react';

export const PROJECT_TABS = [
    {
        name: 'Project',
        link: '',
        icon: <NotepadText style={{ marginRight: '5px' }} />,
        description: 'summary and details',
        matchPath: '/projects/:projectId',
    },
    {
        name: 'Workflow',
        link: 'workflow',
        icon: <BrainCircuit style={{ marginRight: '5px' }} />,
        description: 'data, automations, jobs',
        matchPath: '/projects/:projectId/workflow/*',
    },
    {
        name: 'Analysis',
        link: 'analysis',
        icon: <BarChart3 style={{ marginRight: '5px' }} />,
        description: 'jupyter notebooks for analyzing data',
        matchPath: '/projects/:projectId/analysis',
    },
    {
        name: 'Publication',
        link: 'publications',
        icon: <BookOpenText style={{ marginRight: '5px' }} />,
        description: 'share results',
        matchPath: '/projects/:projectId/publications/*',
    },
];
