import { ButtonOwnProps } from '@mui/material';
import { BrainCog, Folder, LayoutGrid, Database } from 'lucide-react';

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
