import AuthRouteGuard from '@/guards/AuthRouteGuard';
import { ReactNode } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';

function ScopePage({ basePath, mine, publicView }: { basePath: string; mine: ReactNode; publicView: ReactNode }) {
    const [searchParams] = useSearchParams();
    const scope = searchParams.get('scope');

    if (scope !== 'mine' && scope !== 'public') {
        return <Navigate replace to={`${basePath}?scope=public`} />;
    }

    if (scope === 'mine') {
        return <AuthRouteGuard>{mine}</AuthRouteGuard>;
    }

    return publicView;
}

export default ScopePage;
