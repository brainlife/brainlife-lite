import { useAuth } from '@/contexts/AuthContext';
import { useMemo } from 'react';

/**
 * Returns true when the current user has the `admin` scope on the warehouse
 * service, mirroring warehouse-next's `Vue.config.hasRole('admin')` check.
 *
 * Used to gate brainlife-admin-only fields such as the per-publication-group
 * S3 bucket and prefix on the publication edit page.
 */
export function useIsBrainlifeAdmin(): boolean {
    const { auth } = useAuth();
    return useMemo(() => {
        const warehouseScopes = auth.payload?.scopes?.warehouse;
        if (!warehouseScopes) return false;
        return warehouseScopes.includes('admin');
    }, [auth.payload?.scopes?.warehouse]);
}

export default useIsBrainlifeAdmin;
