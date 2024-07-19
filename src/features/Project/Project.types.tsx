import { BarChart3, BookOpenText, BrainCircuit, NotepadText } from 'lucide-react';

interface IProjectTab {
    name: string;
    link: string;
    icon: JSX.Element;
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
        children: [
            {
                name: 'Edit project',
                link: 'edit',
                icon: <></>,
                description: '',
                matchPath: '/projects/:projectId/edit',
                allowedRoles: ['admin'],
                children: [],
            },
        ],
    },
    {
        name: 'Workflow',
        link: 'workflow',
        icon: <BrainCircuit style={{ marginRight: '5px' }} />,
        description: 'data, automations, jobs',
        matchPath: '/projects/:projectId/workflow',
        allowedRoles: undefined,
        children: [
            {
                name: 'Data',
                link: 'workflow/data',
                icon: <></>,
                description: '',
                matchPath: '/projects/:projectId/workflow/data/*',
                allowedRoles: undefined,
                children: [],
            },
            {
                name: 'Pipelines',
                link: 'workflow/pipelines',
                icon: <></>,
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
        children: [
            {
                name: 'New Publication',
                link: 'publications/new',
                icon: <></>,
                description: '',
                matchPath: '/projects/:projectId/publications/new',
                allowedRoles: ['admin', 'member'],
                children: [],
            },
        ],
    },
];
