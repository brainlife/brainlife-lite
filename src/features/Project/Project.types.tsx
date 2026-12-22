import { ReactNode } from 'react';
import { BarChart3, BookOpenText, BrainCircuit, NotepadText } from 'lucide-react';

interface IProjectTab {
    name: string;
    link: string;
    icon: ReactNode;
    description: string;
    matchPath: string;
    allowedRoles?: string[];
    children: IProjectTab[];
}

export const PROJECT_TABS: IProjectTab[] = [
    {
        name: 'Project Details',
        link: '',
        icon: <NotepadText style={{ marginRight: '5px' }} />,
        description: 'summary and details',
        matchPath: '/projects/:projectId',
        allowedRoles: undefined,
        children: [],
    },
    {
        name: 'Workflow',
        link: 'workflow',
        icon: <BrainCircuit style={{ marginRight: '5px' }} />,
        description: 'data and processing',
        matchPath: '/projects/:projectId/workflow',
        allowedRoles: undefined,
        children: [
            {
                name: 'Data',
                link: 'workflow/data',
                icon: null,
                description: '',
                matchPath: '/projects/:projectId/workflow/data/*',
                allowedRoles: undefined,
                children: [],
            },
            {
                name: 'Pipelines',
                link: 'workflow/pipelines',
                icon: null,
                description: '',
                matchPath: '/projects/:projectId/workflow/pipelines',
                allowedRoles: undefined,
                children: [],
            },
        ],
    },
    {
        name: 'Analysis',
        link: 'analysis',
        icon: <BarChart3 style={{ marginRight: '5px' }} />,
        description: 'jupyter notebooks for analyzing data',
        matchPath: '/projects/:projectId/analysis',
        allowedRoles: undefined,
        children: [],
    },
    {
        name: 'Publication',
        link: 'publications',
        icon: <BookOpenText style={{ marginRight: '5px' }} />,
        description: 'share results',
        matchPath: '/projects/:projectId/publications',
        allowedRoles: undefined,
        children: [],
    },
];
