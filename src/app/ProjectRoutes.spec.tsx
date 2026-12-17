import { isValidElement, type ReactNode } from 'react';
import { createRoutesFromChildren, type RouteObject } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { projectRoutes } from './ProjectRoutes';

function listPaths(routes: RouteObject[], parent = ''): string[] {
    return routes.flatMap((route) => {
        const path = route.index ? `${parent}/(index)` : `${parent}/${route.path}`.replace(/\/+/g, '/');
        return [path, ...listPaths(route.children ?? [], route.index ? parent : path)];
    });
}

function elementName(node: ReactNode): string {
    if (!isValidElement(node)) return String(node);
    const type = node.type as { displayName?: string; name?: string } | string;
    return typeof type === 'string' ? type : type.displayName ?? type.name ?? 'Unknown';
}

// Lists each route's wrapper chain with the guard props, e.g. "AuthRouteGuard > ProjectRouteGuard{...} > ProjectData".
function describeGuards(node: ReactNode): string {
    if (!isValidElement(node)) return '';
    const name = elementName(node);
    if (!name.endsWith('Guard')) return name;
    const { children, ...guardProps } = node.props as { children?: ReactNode };
    const props = Object.keys(guardProps).length ? JSON.stringify(guardProps) : '';
    return `${name}${props} > ${describeGuards(children)}`;
}

function listGuards(routes: RouteObject[], parent = ''): string[] {
    return routes.flatMap((route) => {
        const path = route.index ? `${parent}/(index)` : `${parent}/${route.path}`.replace(/\/+/g, '/');
        return [
            `${path}: ${describeGuards(route.element)}`,
            ...listGuards(route.children ?? [], route.index ? parent : path),
        ];
    });
}

describe('projectRoutes', () => {
    it('keeps every project route path, nesting and order', () => {
        expect(listPaths(createRoutesFromChildren(projectRoutes()))).toEqual([
            '/projects',
            '/projects/:projectId/settings',
            '/projects/:projectId',
            '/projects/:projectId/competition-review',
            '/projects/:projectId/(index)',
            '/projects/:projectId/data/:datasetId?',
            '/projects/:projectId/data-s3',
            '/projects/:projectId/processing',
            '/projects/:projectId/processing/(index)',
            '/projects/:projectId/processing/pipeline',
            '/projects/:projectId/processing/processes',
            '/projects/:projectId/processing/processes/:instanceId/editor',
            '/projects/:projectId/analysis',
            '/projects/:projectId/publications',
        ]);
    });

    it('keeps every project route guard and its access lists', () => {
        expect(listGuards(createRoutesFromChildren(projectRoutes()))).toMatchInlineSnapshot(`
          [
            "/projects: ProjectsPage",
            "/projects/:projectId/settings: AuthRouteGuard > ProjectRouteGuard{"publicProjectAccess":["admin"],"listedProjectAccess":["admin"],"privateProjectAccess":["admin"]} > ProjectSettings",
            "/projects/:projectId: ProjectRouteGuard{"publicProjectAccess":"all","listedProjectAccess":"all","privateProjectAccess":["admin","member","guest"]} > ProjectPageRoute",
            "/projects/:projectId/competition-review: AuthRouteGuard > ProjectRouteGuard{"publicProjectAccess":["admin","member","guest"],"listedProjectAccess":["admin","member","guest"],"privateProjectAccess":["admin","member","guest"]} > ProjectAgreementsGuard > CompetitionReview",
            "/projects/:projectId/(index): ProjectRouteGuard{"publicProjectAccess":"all","listedProjectAccess":"all","privateProjectAccess":["admin","member","guest"]} > ProjectOverview",
            "/projects/:projectId/data/:datasetId?: AuthRouteGuard > ProjectRouteGuard{"publicProjectAccess":"all","listedProjectAccess":["admin","member","guest"],"privateProjectAccess":["admin","member","guest"]} > ProjectAgreementsGuard > ProjectData",
            "/projects/:projectId/data-s3: AuthRouteGuard > ProjectRouteGuard{"publicProjectAccess":"all","listedProjectAccess":["admin","member","guest"],"privateProjectAccess":["admin","member","guest"]} > ProjectDataS3",
            "/projects/:projectId/processing: AuthRouteGuard > ProjectRouteGuard{"publicProjectAccess":["admin","member"],"listedProjectAccess":["admin","member"],"privateProjectAccess":["admin","member"]} > ProjectProcessing",
            "/projects/:projectId/processing/(index): ProjectProcessingSummary",
            "/projects/:projectId/processing/pipeline: ProjectProcessingPipeline",
            "/projects/:projectId/processing/processes: ProjectProcessingProcesses",
            "/projects/:projectId/processing/processes/:instanceId/editor: ProjectProcessEditor",
            "/projects/:projectId/analysis: AuthRouteGuard > ProjectRouteGuard{"publicProjectAccess":["admin","member"],"listedProjectAccess":["admin","member"],"privateProjectAccess":["admin","member"]} > ProjectAnalyses",
            "/projects/:projectId/publications: AuthRouteGuard > ProjectRouteGuard{"publicProjectAccess":["admin","member"],"listedProjectAccess":["admin","member"],"privateProjectAccess":["admin","member"]} > ProjectPublications",
          ]
        `);
    });
});
