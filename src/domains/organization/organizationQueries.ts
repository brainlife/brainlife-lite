import { queryOptions } from '@tanstack/react-query';
import axiosInstance from '@/app/axios.config';
import { retryUnlessRefused } from '@/lib/queryRetry';
import { OrganizationRoles } from './organizationRoles';

export type OrganizationKind = 'lab' | 'center';

export interface IOrganization {
    _id: string;
    name: string;
    kind: OrganizationKind;
    /** id of the center a lab belongs to */
    parent?: string | null;
    /** one of the shapes auth stores: [{role, members}] or {admin: [], admins: []} */
    roles?: OrganizationRoles;
    /** auth id of the creator, who counts as an administrator */
    owner?: string | number | null;
}

const url = (path: string) => `${import.meta.env.VITE_AUTH_API_URL}${path}`;

export const organizationQueries = {
    /** Organizations the user holds a role in; platform administrators get all of them. */
    list: () =>
        queryOptions({
            queryKey: ['organization', 'list'],
            queryFn: async ({ signal }) => {
                const res = await axiosInstance.get<IOrganization[]>(url('organization'), { signal });
                return res.data;
            },
            retry: retryUnlessRefused,
        }),
    detail: (organizationId: string | null | undefined) =>
        queryOptions({
            queryKey: ['organization', 'detail', organizationId ?? ''],
            queryFn: async ({ signal }) => {
                const res = await axiosInstance.get<IOrganization>(
                    url(`organization/${encodeURIComponent(organizationId ?? '')}`),
                    { signal }
                );
                return res.data;
            },
            enabled: !!organizationId,
            retry: retryUnlessRefused,
        }),
};
