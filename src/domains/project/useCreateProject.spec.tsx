import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { IProject } from './Project.model';
import { projectQueries } from './projectQueries';
import useCreateProject from './useCreateProject';

const post = vi.hoisted(() => vi.fn());

vi.mock('@/app/axios.config', () => ({ default: { post } }));

const existingProject = { _id: 'p0' } as IProject;
const createdProject = { _id: 'p1' } as IProject;

describe('useCreateProject', () => {
    let queryClient: QueryClient;
    const refreshJwt = vi.fn();

    beforeEach(() => {
        queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
        refreshJwt.mockReset().mockResolvedValue(undefined);
        post.mockReset().mockResolvedValue({ data: createdProject });
    });

    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    it("adds the project to the passed user's cached list and refreshes the jwt", async () => {
        const userProjectsKey = projectQueries.list.userProjects('u1').queryKey;
        const otherUserKey = projectQueries.list.userProjects('u2').queryKey;
        queryClient.setQueryData(userProjectsKey, [existingProject]);
        queryClient.setQueryData(otherUserKey, [existingProject]);
        const invalidate = vi.spyOn(queryClient, 'invalidateQueries');

        const { result } = renderHook(() => useCreateProject({ userId: 'u1', refreshJwt }), { wrapper });
        await result.current.mutateAsync({ name: 'new' });

        await waitFor(() => expect(refreshJwt).toHaveBeenCalledTimes(1));
        expect(queryClient.getQueryData(userProjectsKey)).toEqual([existingProject, createdProject]);
        expect(queryClient.getQueryData(otherUserKey)).toEqual([existingProject]);
        expect(invalidate).toHaveBeenCalledWith({ queryKey: [...projectQueries.list.paginated(), 'u1'] });
    });
});
