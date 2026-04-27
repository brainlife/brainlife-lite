import { ButtonOwnProps } from '@mui/material';
import { Bot, BookOpenText, BrainCog, Database, Folder, LayoutDashboard, LayoutGrid } from 'lucide-react';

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
        name: 'Dashboard',
        path: '/dashboard',
        icon: <LayoutDashboard />,
        description: 'view dashboard',
        matchPath: '/dashboard',
        allowedRoles: undefined,
    },
    {
        name: 'SKAI',
        path: '/assistant',
        icon: <Bot />,
        description: 'view assistant',
        matchPath: '/assistant',
        allowedRoles: undefined,
    },
    {
        name: 'Projects',
        path: '/projects',
        icon: <Folder />,
        description: 'view projects',
        matchPath: ['/projects', '/projects/myprojects', '/projects/public', '/projects/:projectId/*'],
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
        name: 'Publications',
        path: '/publications',
        icon: <BookOpenText />,
        description: 'explore publications',
        matchPath: ['/publications', '/publications/:publicationId', '/pubs', '/pubs/:publicationId'],
        allowedRoles: undefined,
    },
    {
        name: 'OpenNeuro',
        path: '/collections',
        icon: <BrainCog />,
        description: 'explore existing collections',
        matchPath: ['/collections', '/collections/:collectionId/*'],
        allowedRoles: undefined,
    },
    {
        name: 'DANDI',
        path: '/dandi',
        icon: <Database />,
        description: 'explore DANDI datasets',
        matchPath: ['/dandi', '/dandi/:dandisetId/*'],
        allowedRoles: undefined,
    },
    {
        name: 'EMBER',
        path: '/ember',
        icon: <Database />,
        description: 'explore EMBER datasets',
        matchPath: ['/ember', '/ember/:identifier/*'],
        allowedRoles: undefined,
    },
    {
        name: 'BossDB',
        path: '/bossdb',
        icon: <Database />,
        description: 'explore BossDB datasets',
        matchPath: ['/bossdb', '/bossdb/:collectionId/*'],
        allowedRoles: undefined,
    },
];
