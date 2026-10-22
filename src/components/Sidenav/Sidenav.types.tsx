import { ButtonOwnProps } from '@mui/material';
import {
    Database,
    FlaskConical,
    Folder,
    FolderOpen,
    HardDrive,
    LayoutDashboard,
    LayoutGrid,
    Server,
    Settings,
    Shapes,
    Shield,
} from 'lucide-react';
import { SkaiIcon } from '../SkaiIcon';

export const SIDEBAR_WIDTH = 250;
export const SIDEBAR_WIDTH_SMALL = 60;
export const SIDENAV_SIDE_PADDING = 1.25;

const NAV_ICON_SIZE = 18;

export type ProjectListScope = 'mine' | 'public';

export interface ISidenavNavLink {
    name: string;
    path?: string;
    icon?: JSX.Element;
    matchPath?: string | string[];
    matchScope?: ProjectListScope;
    disabled?: boolean;
    requiresAuth?: boolean;
    requiresAdmin?: boolean;
    requiresEngine?: boolean;
    buttonProps?: ButtonOwnProps;
    action?: {
        path: string;
        ariaLabel?: string;
        requiresWarehouseScope?: string;
    };
}

export interface ISidenavItem extends ISidenavNavLink {
    children?: ISidenavNavLink[];
}

export interface ISidenavSection {
    title: string;
    requiresAuth?: boolean;
    items: ISidenavItem[];
}

export const SIDENAV_SECTIONS: ISidenavSection[] = [
    {
        title: 'Me',
        requiresAuth: true,
        items: [
            {
                name: 'Dashboard',
                path: '/dashboard',
                icon: <LayoutDashboard size={NAV_ICON_SIZE} />,
                matchPath: '/dashboard',
                requiresAuth: true,
            },
            {
                name: 'My Projects',
                path: '/projects?scope=mine',
                icon: <Folder size={NAV_ICON_SIZE} />,
                matchPath: '/projects',
                matchScope: 'mine',
            },
            {
                name: 'My Resources',
                path: '/resources?scope=mine',
                icon: <Server size={NAV_ICON_SIZE} />,
                matchPath: '/resources',
                matchScope: 'mine',
                action: {
                    path: '/resources?scope=mine&new=true',
                    ariaLabel: 'New resource',
                },
            },
            {
                name: 'My Apps',
                path: '/apps?scope=mine',
                icon: <LayoutGrid size={NAV_ICON_SIZE} />,
                matchPath: '/apps',
                matchScope: 'mine',
                action: {
                    path: '/apps?scope=mine&new=true',
                    ariaLabel: 'New app',
                },
            },
            {
                name: 'My Datatypes',
                path: '/datatypes?scope=mine',
                icon: <Shapes size={NAV_ICON_SIZE} />,
                matchPath: '/datatypes',
                matchScope: 'mine',
                action: {
                    path: '/datatypes?scope=mine&new=true',
                    ariaLabel: 'New datatype',
                    requiresWarehouseScope: 'datatype.create',
                },
            },
            {
                name: 'Validation Engine',
                path: '/connects-validation-engine',
                icon: <Settings size={NAV_ICON_SIZE} />,
                matchPath: '/connects-validation-engine',
                requiresAuth: true,
                requiresEngine: true,
            },
            {
                name: 'Admin',
                path: '/admin',
                icon: <Shield size={NAV_ICON_SIZE} />,
                matchPath: '/admin',
                requiresAuth: true,
                requiresAdmin: true,
            },
        ],
    },
    {
        title: 'Explore',
        items: [
            {
                name: 'SKAI',
                path: '/skai',
                icon: <SkaiIcon size={NAV_ICON_SIZE} />,
                matchPath: '/skai',
                requiresAuth: true,
            },
            {
                name: 'Research',
                path: '/research',
                icon: <FlaskConical size={NAV_ICON_SIZE} />,
                matchPath: ['/research', '/publications/:publicationId', '/publications/:publicationId/*'],
            },
            {
                name: 'Public Datasets',
                path: '/public-datasets',
                icon: <Database size={NAV_ICON_SIZE} />,
                matchPath: [
                    '/public-datasets',
                    '/public-datasets/library',
                    '/public-datasets/library/:collectionId/*',
                    '/public-datasets/dandi',
                    '/public-datasets/dandi/:identifier/*',
                    '/public-datasets/ember',
                    '/public-datasets/ember/:identifier/*',
                    '/public-datasets/bossdb',
                    '/public-datasets/bossdb/:identifier/*',
                ],
            },
            {
                name: 'Apps',
                path: '/apps?scope=public',
                icon: <LayoutGrid size={NAV_ICON_SIZE} />,
                matchPath: '/apps',
                matchScope: 'public',
            },
            {
                name: 'Datatypes',
                path: '/datatypes?scope=public',
                icon: <Shapes size={NAV_ICON_SIZE} />,
                matchPath: '/datatypes',
                matchScope: 'public',
            },
            {
                name: 'Public Projects',
                path: '/projects?scope=public',
                icon: <FolderOpen size={NAV_ICON_SIZE} />,
                matchPath: '/projects',
                matchScope: 'public',
            },
            {
                name: 'Public Resources',
                path: '/resources?scope=public',
                icon: <HardDrive size={NAV_ICON_SIZE} />,
                requiresAuth: true,
                matchPath: '/resources',
                matchScope: 'public',
            },
        ],
    },
];
