import { createRoutesFromChildren, type RouteObject } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { publicDatasetRoutes } from './PublicDatasetRoutes';

function listPaths(routes: RouteObject[], parent = ''): string[] {
    return routes.flatMap((route) => {
        const path = route.index ? `${parent}/(index)` : `${parent}/${route.path}`.replace(/\/+/g, '/');
        return [path, ...listPaths(route.children ?? [], route.index ? parent : path)];
    });
}

describe('publicDatasetRoutes', () => {
    it('keeps every public dataset route path, nesting and order', () => {
        expect(listPaths(createRoutesFromChildren(publicDatasetRoutes()))).toEqual([
            '/public-datasets',
            '/public-datasets/library',
            '/public-datasets/library/:collectionId',
            '/public-datasets/library/:collectionId/(index)',
            '/public-datasets/library/:collectionId/data',
            '/public-datasets/library/:collectionId/info',
            '/public-datasets/dandi',
            '/public-datasets/dandi/:identifier',
            '/public-datasets/dandi/:identifier/(index)',
            '/public-datasets/dandi/:identifier/data',
            '/public-datasets/ember',
            '/public-datasets/ember/:identifier',
            '/public-datasets/ember/:identifier/(index)',
            '/public-datasets/ember/:identifier/data',
            '/public-datasets/bossdb',
            '/public-datasets/bossdb/:identifier',
            '/public-datasets/bossdb/:identifier/(index)',
            '/public-datasets/bossdb/:identifier/data',
        ]);
    });
});
