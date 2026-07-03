import AuthRouteGuard from '@/guards/AuthRouteGuard';
import { ProjectListScope } from '@/components/Sidenav/Sidenav.types';
import { Navigate, useSearchParams } from 'react-router-dom';
import MyDatatypes from './MyDatatypes';
import PublicDatatypes from './PublicDatatypes';

function DatatypesPage() {
    const [searchParams] = useSearchParams();
    const scope = searchParams.get('scope') as ProjectListScope | undefined;

    if (scope !== 'mine' && scope !== 'public') {
        return <Navigate replace to="/datatypes?scope=public" />;
    }

    if (scope === 'mine') {
        return (
            <AuthRouteGuard>
                <MyDatatypes />
            </AuthRouteGuard>
        );
    }

    return <PublicDatatypes />;
}

export default DatatypesPage;
