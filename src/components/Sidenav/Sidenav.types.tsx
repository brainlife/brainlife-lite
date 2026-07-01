import bossdbLogo from '@/assets/bossdb.png';
import dandiLogo from '@/assets/dandi.png';
import emberLogo from '@/assets/ember.png';
import { ButtonOwnProps } from '@mui/material';
import {
    AppWindow,
    Database,
    FlaskConical,
    Folder,
    FolderOpen,
    HardDrive,
    LayoutDashboard,
    LayoutGrid,
    Server,
    Shapes,
} from 'lucide-react';
import { SkaiIcon } from '../SkaiIcon';

export const SIDEBAR_WIDTH = 250;
export const SIDEBAR_WIDTH_SMALL = 60;
export const SIDENAV_SIDE_PADDING = 1.25;

const NAV_ICON_SIZE = 18;

export interface ISidenavNavLink {
    name: string;
    path?: string;
    icon?: JSX.Element;
    matchPath?: string | string[];
    disabled?: boolean;
    requiresAuth?: boolean;
    buttonProps?: ButtonOwnProps;
}

export interface ISidenavItem extends ISidenavNavLink {
    children?: ISidenavNavLink[];
}

export interface ISidenavSection {
    title: string;
    items: ISidenavItem[];
}

export const SIDENAV_SECTIONS: ISidenavSection[] = [
    {
        title: 'Me',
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
                path: '/projects/myprojects',
                icon: <Folder size={NAV_ICON_SIZE} />,
                matchPath: ['/projects/myprojects', '/projects/:projectId/*'],
            },
            {
                name: 'My Resources',
                path: '/resources/myresources',
                icon: <Server size={NAV_ICON_SIZE} />,
                matchPath: '/resources/myresources',
                requiresAuth: true,
            },
            {
                name: 'My Apps',
                icon: <AppWindow size={NAV_ICON_SIZE} />,
                disabled: true,
            },
            {
                name: 'My Datatypes',
                icon: <Shapes size={NAV_ICON_SIZE} />,
                disabled: true,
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
                matchPath: '/research',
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
                    '/public-datasets/ember/:id/*',
                    '/public-datasets/bossdb',
                    '/public-datasets/bossdb/:id/*',
                    '/public-datasets/bossdb/s3-browser',
                ],
                children: [
                    {
                        name: 'Dataset Library',
                        path: '/public-datasets/library',
                        matchPath: ['/public-datasets/library', '/public-datasets/library/:collectionId/*'],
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
                        matchPath: ['/public-datasets/ember', '/public-datasets/ember/:id/*'],
                        icon: (
                            <img style={{ height: NAV_ICON_SIZE, borderRadius: '50%' }} src={emberLogo} alt="EMBER" />
                        ),
                    },
                    {
                        name: 'BossDB',
                        path: '/public-datasets/bossdb',
                        matchPath: [
                            '/public-datasets/bossdb',
                            '/public-datasets/bossdb/:id/*',
                            '/public-datasets/bossdb/s3-browser',
                        ],
                        icon: (
                            <img style={{ height: NAV_ICON_SIZE, borderRadius: '50%' }} src={bossdbLogo} alt="BossDB" />
                        ),
                    },
                ],
            },
            {
                name: 'Apps',
                path: '/apps',
                icon: <LayoutGrid size={NAV_ICON_SIZE} />,
                matchPath: ['/apps', '/apps/:appId/*'],
            },
            {
                name: 'Datatypes',
                icon: <Shapes size={NAV_ICON_SIZE} />,
                disabled: true,
            },
            {
                name: 'Projects',
                path: '/projects/public',
                icon: <FolderOpen size={NAV_ICON_SIZE} />,
                matchPath: ['/projects/public'],
            },
            {
                name: 'Resources',
                path: '/resources',
                icon: <HardDrive size={NAV_ICON_SIZE} />,
                matchPath: '/resources',
            },
        ],
    },
];
