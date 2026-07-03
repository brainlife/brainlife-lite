import AuthRouteGuard from '@/guards/AuthRouteGuard';
import { ProjectListScope } from '@/components/Sidenav/Sidenav.types';
import { Navigate, useSearchParams } from 'react-router-dom';
import MyResources from './components/MyResources';
import PublicResources from './components/PublicResources';

function ResourcesPage() {
    const [searchParams] = useSearchParams();
    const scope = searchParams.get('scope') as ProjectListScope | undefined;

    if (scope !== 'mine' && scope !== 'public') {
        return <Navigate replace to="/resources?scope=public" />;
    }

    if (scope === 'mine') {
        return (
            <AuthRouteGuard>
                <MyResources />
            </AuthRouteGuard>
        );
    }

    return <PublicResources />;
}

export default ResourcesPage;
