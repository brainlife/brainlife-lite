import AuthRouteGuard from '@/guards/AuthRouteGuard';
import { ProjectListScope } from '@/components/Sidenav/Sidenav.types';
import { Navigate, useSearchParams } from 'react-router-dom';
import MyApps from './components/MyApps';
import PublicApps from './components/PublicApps';

function AppsPage() {
    const [searchParams] = useSearchParams();
    const scope = searchParams.get('scope') as ProjectListScope | undefined;

    if (scope !== 'mine' && scope !== 'public') {
        return <Navigate replace to="/apps?scope=public" />;
    }

    if (scope === 'mine') {
        return (
            <AuthRouteGuard>
                <MyApps />
            </AuthRouteGuard>
        );
    }

    return <PublicApps />;
}

export default AppsPage;
