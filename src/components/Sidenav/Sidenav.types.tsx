import { ButtonOwnProps } from '@mui/material';
import { BrainCog, Folder, LayoutGrid } from 'lucide-react';

export interface ISidenavItem {
    name: string;
    path?: string;
    icon?: JSX.Element;
    description?: string;
    matchPath: string | string[];
    allowedRoles?: string[];
    buttonProps?: ButtonOwnProps;
}

export const SIDENAV_GENERAL_ITEMS: ISidenavItem[] = [
    {
        name: 'Projects',
        path: '/projects',
        icon: <Folder />,
        description: 'view my projects',
        matchPath: ['/projects/myprojects', '/projects/public', '/projects/:projectId/*'],
        allowedRoles: undefined,
    },
    {
        name: 'Apps',
        path: '/apps',
        icon: <LayoutGrid />,
        description: 'explore available apps',
        matchPath: '/apps',
        allowedRoles: undefined,
    },
    {
        name: 'Collections',
        path: '/collections',
        icon: <BrainCog />,
        description: 'explore existing collections',
        matchPath: ['/collections', '/collections/:collectionId/*'],
        allowedRoles: undefined,
    },
];
