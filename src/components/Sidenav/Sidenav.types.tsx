import bossdbLogo from '@/assets/bossdb.png';
import dandiLogo from '@/assets/dandi.png';
import emberLogo from '@/assets/ember.png';
import { ButtonOwnProps } from '@mui/material';
import {
    BookOpen,
    Database,
    Folder,
    FolderOpen,
    Globe,
    HardDrive,
    LayoutDashboard,
    LayoutGrid,
    Library,
    Server,
    Shapes,
    Shield,
} from 'lucide-react';
import { SkaiIcon } from '../SkaiIcon';

export const SIDEBAR_WIDTH = 240;
export const SIDEBAR_WIDTH_SMALL = 60;
export const SIDENAV_SIDE_PADDING = 1.25;

const NAV_ICON_SIZE = 15;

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
            },
            {
                name: 'My Projects',
                path: '/projects?scope=mine',
                icon: <Folder size={NAV_ICON_SIZE} />,
                matchPath: '/projects',
                matchScope: 'mine',
                action: {
                    path: '/projects?scope=mine&new=true',
                    ariaLabel: 'New project',
                },
            },
            {
                name: 'My Publications',
                path: '/publications?scope=mine',
                icon: <BookOpen size={NAV_ICON_SIZE} />,
                matchPath: '/publications',
                matchScope: 'mine',
                action: {
                    path: '/publications?scope=mine&new=true',
                    ariaLabel: 'New publication',
                },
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
                name: 'Admin',
                path: '/admin',
                icon: <Shield size={NAV_ICON_SIZE} />,
                matchPath: ['/admin', '/mui'],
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
                name: 'Public Publications',
                path: '/publications?scope=public',
                icon: <Library size={NAV_ICON_SIZE} />,
                matchPath: '/publications',
                matchScope: 'public',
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
                children: [
                    {
                        name: 'Dataset Library',
                        path: '/public-datasets/library',
                        matchPath: ['/public-datasets/library', '/public-datasets/library/:collectionId/*'],
                        icon: <Globe size={NAV_ICON_SIZE} />,
                    },
                    {
                        name: 'DANDI',
                        path: '/public-datasets/dandi',
                        matchPath: ['/public-datasets/dandi', '/public-datasets/dandi/:identifier/*'],
                        icon: (
                            <img style={{ height: NAV_ICON_SIZE, borderRadius: '50%' }} src={dandiLogo} alt="DANDI" />
                        ),
                    },
                    {
                        name: 'EMBER',
                        path: '/public-datasets/ember',
                        matchPath: ['/public-datasets/ember', '/public-datasets/ember/:identifier/*'],
                        icon: (
                            <img style={{ height: NAV_ICON_SIZE, borderRadius: '50%' }} src={emberLogo} alt="EMBER" />
                        ),
                    },
                    {
                        name: 'BossDB',
                        path: '/public-datasets/bossdb',
                        matchPath: ['/public-datasets/bossdb', '/public-datasets/bossdb/:identifier/*'],
                        icon: (
                            <img style={{ height: NAV_ICON_SIZE, borderRadius: '50%' }} src={bossdbLogo} alt="BossDB" />
                        ),
                    },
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
