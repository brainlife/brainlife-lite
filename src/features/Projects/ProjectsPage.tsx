import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import { useAuth } from '@/contexts/AuthContext';
import Box from '@mui/material/Box';
import Tab, { TabProps } from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { useMemo } from 'react';
import { Link, Outlet, matchPath, useLocation } from 'react-router-dom';
import PublicProjects from './components/PublicProjects';

function TabThatAcceptsReactRouterDomLink(props: TabProps<'link', { component: typeof Link; to: string | undefined }>) {
    return <Tab {...props} />;
}

function ProjectsPage() {
    const { auth } = useAuth();
    const { pathname } = useLocation();
    const currentIndex = useMemo(() => {
        if (matchPath('/projects/myprojects', pathname)) return 0;
        if (matchPath('/projects/public', pathname)) return 1;
        return -1;
    }, [pathname]);

    if (!auth.payload.sub) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={{ display: 'flex', flexDirection: 'column' }}>
                <Breadcrumbs breadcrumbs={[{ name: 'Projects' }]} sx={{ my: 1 }} />
                <PublicProjects />
            </Box>
        );
    }

    return (
        <Box margin={AppRoutesStyles.margin}>
            <Breadcrumbs breadcrumbs={[{ name: 'Projects' }]} sx={{ my: 1 }} />
            <Tabs value={currentIndex}>
                <TabThatAcceptsReactRouterDomLink
                    value={0}
                    component={Link}
                    to="/projects/myprojects"
                    label="My Projects"
                ></TabThatAcceptsReactRouterDomLink>
                <TabThatAcceptsReactRouterDomLink
                    value={1}
                    component={Link}
                    to="/projects/public"
                    label="Browse Public Projects"
                ></TabThatAcceptsReactRouterDomLink>
            </Tabs>
            <Outlet />
        </Box>
    );
}

export default ProjectsPage;
