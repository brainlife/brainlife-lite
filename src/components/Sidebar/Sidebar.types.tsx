import { ButtonProps } from '@chakra-ui/react';
import { BarChart3, BookOpenText, BrainCircuit, BrainCog, Folder, LayoutGrid, NotepadText } from 'lucide-react';

export interface ISidebarItem {
    name: string;
    path: string;
    icon: JSX.Element;
    description: string;
    matchPath: string | string[];
    allowedRoles?: string[];
    children: ISidebarItem[];
    buttonProps?: ButtonProps;
}

export const SIDEBAR_GENERAL_ITEMS: ISidebarItem[] = [
    {
        name: 'Projects',
        path: '/projects',
        icon: <Folder />,
        description: 'view my projects',
        matchPath: ['/projects/myprojects', '/projects/public'],
        allowedRoles: undefined,
        children: [],
    },
    {
        name: 'Apps',
        path: '/apps',
        icon: <LayoutGrid />,
        description: 'explore available apps',
        matchPath: '/apps',
        allowedRoles: undefined,
        children: [],
    },
    {
        name: 'Collections',
        path: '/collections',
        icon: <BrainCog />,
        description: 'explore existing collections',
        matchPath: ['/collections', '/collections/:collectionId'],
        allowedRoles: undefined,
        children: [],
    },
];

export const SIDEBAR_PROJECT_TABS: ISidebarItem[] = [
    {
        name: 'Details',
        path: '',
        icon: <NotepadText style={{ marginRight: '5px' }} />,
        description: 'name, readme, and citations',
        matchPath: '/projects/:projectId',
        allowedRoles: undefined,
        children: [],
    },
    {
        name: 'Workflow',
        path: 'workflow',
        icon: <BrainCircuit style={{ marginRight: '5px' }} />,
        description: 'add data to project and run apps',
        matchPath: '/projects/:projectId/workflow',
        allowedRoles: undefined,
        children: [
            {
                name: 'Data',
                path: 'workflow/data',
                icon: <></>,
                description: '',
                matchPath: '/projects/:projectId/workflow/data/*',
                allowedRoles: undefined,
                children: [],
            },
            {
                name: 'Processing',
                path: 'workflow/processing',
                icon: <></>,
                description: '',
                matchPath: '/projects/:projectId/workflow/processing/*',
                allowedRoles: undefined,
                children: [],
            },
        ],
    },
    {
        name: 'Analysis',
        path: 'analysis',
        icon: <BarChart3 style={{ marginRight: '5px' }} />,
        description: 'jupyter notebooks for analyzing data',
        matchPath: '/projects/:projectId/analysis',
        allowedRoles: undefined,
        children: [],
    },
    {
        name: 'Publication',
        path: 'publications',
        icon: <BookOpenText style={{ marginRight: '5px' }} />,
        description: 'share results',
        matchPath: '/projects/:projectId/publications',
        allowedRoles: undefined,
        children: [],
    },
];
