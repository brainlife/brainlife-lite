import AuthRouteGuard from '@/guards/AuthRouteGuard';
import { Navigate, useSearchParams } from 'react-router-dom';
import MyProjects from './components/MyProjects';
import PublicProjects from './components/PublicProjects';
import { ProjectListScope } from '@/components/Sidenav/Sidenav.types';

function ProjectsPage() {
    const [searchParams] = useSearchParams();
    const scope = searchParams.get('scope') as ProjectListScope | undefined;

    if (scope !== 'mine' && scope !== 'public') {
        return <Navigate replace to="/projects?scope=public" />;
    }

    if (scope === 'mine') {
        return (
            <AuthRouteGuard>
                <MyProjects />
            </AuthRouteGuard>
        );
    }

    return <PublicProjects />;
}

export default ProjectsPage;
