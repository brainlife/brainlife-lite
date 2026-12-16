import { isValidElement } from 'react';
import { createRoutesFromChildren, type RouteObject } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { publicDatasetRoutes } from './PublicDatasetRoutes';

function listPaths(routes: RouteObject[], parent = ''): string[] {
    return routes.flatMap((route) => {
        const path = route.index ? `${parent}/(index)` : `${parent}/${route.path}`.replace(/\/+/g, '/');
        return [path, ...listPaths(route.children ?? [], route.index ? parent : path)];
    });
}

// Names what each route renders; a redirect also shows where it points.
function listElements(routes: RouteObject[], parent = ''): string[] {
    return routes.flatMap((route) => {
        const path = route.index ? `${parent}/(index)` : `${parent}/${route.path}`.replace(/\/+/g, '/');
        const element = route.element;
        let rendered = 'none';
        if (isValidElement(element)) {
            const type = element.type as { name?: string };
            const { to } = element.props as { to?: string };
            rendered = to === undefined ? type.name ?? 'Unknown' : `${type.name} to ${to}`;
        }
        return [`${path}: ${rendered}`, ...listElements(route.children ?? [], route.index ? parent : path)];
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

    it('keeps what every public dataset route renders', () => {
        expect(listElements(createRoutesFromChildren(publicDatasetRoutes()))).toMatchInlineSnapshot(`
          [
            "/public-datasets: PublicDatasetsAggregatePage",
            "/public-datasets/library: CollectionsSearchPage",
            "/public-datasets/library/:collectionId: CollectionPage",
            "/public-datasets/library/:collectionId/(index): CollectionOverview",
            "/public-datasets/library/:collectionId/data: CollectionData",
            "/public-datasets/library/:collectionId/info: Navigate to ..",
            "/public-datasets/dandi: DANDISearchPage",
            "/public-datasets/dandi/:identifier: DANDIPage",
            "/public-datasets/dandi/:identifier/(index): DANDIOverview",
            "/public-datasets/dandi/:identifier/data: DANDIData",
            "/public-datasets/ember: EmberSearchPage",
            "/public-datasets/ember/:identifier: EmberPage",
            "/public-datasets/ember/:identifier/(index): EmberOverview",
            "/public-datasets/ember/:identifier/data: EmberData",
            "/public-datasets/bossdb: BossDBSearchPage",
            "/public-datasets/bossdb/:identifier: BossDBPage",
            "/public-datasets/bossdb/:identifier/(index): BossDBOverview",
            "/public-datasets/bossdb/:identifier/data: BossDBData",
          ]
        `);
    });
});
