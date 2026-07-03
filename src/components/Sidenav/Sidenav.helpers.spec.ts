import { describe, expect, it } from 'vitest';
import { isSelected } from './Sidenav.helpers';
import { ISidenavNavLink } from './Sidenav.types';

const myProjectsItem: Pick<ISidenavNavLink, 'matchPath' | 'matchScope'> = {
    matchPath: '/projects',
    matchScope: 'mine',
};

const publicProjectsItem: Pick<ISidenavNavLink, 'matchPath' | 'matchScope'> = {
    matchPath: '/projects',
    matchScope: 'public',
};

const myDatatypesItem: Pick<ISidenavNavLink, 'matchPath' | 'matchScope'> = {
    matchPath: '/datatypes',
    matchScope: 'mine',
};

const publicResourcesItem: Pick<ISidenavNavLink, 'matchPath' | 'matchScope'> = {
    matchPath: '/resources',
    matchScope: 'public',
};

const dashboardItem: Pick<ISidenavNavLink, 'matchPath' | 'matchScope'> = {
    matchPath: '/dashboard',
};

describe('isSelected', () => {
    it('highlights only projects list items on a project detail page', () => {
        const projectDetailContext = { isOnProjectDetailPage: true, isProjectMember: true };
        const pathname = '/projects/project-1/overview';
        const searchParams = new URLSearchParams();

        expect(isSelected(myProjectsItem, pathname, searchParams, projectDetailContext)).toBe(true);
        expect(isSelected(publicProjectsItem, pathname, searchParams, projectDetailContext)).toBe(false);
        expect(isSelected(myDatatypesItem, pathname, searchParams, projectDetailContext)).toBe(false);
        expect(isSelected(publicResourcesItem, pathname, searchParams, projectDetailContext)).toBe(false);
    });

    it('highlights public projects for non-members on a project detail page', () => {
        const projectDetailContext = { isOnProjectDetailPage: true, isProjectMember: false };
        const pathname = '/projects/project-1/overview';
        const searchParams = new URLSearchParams();

        expect(isSelected(publicProjectsItem, pathname, searchParams, projectDetailContext)).toBe(true);
        expect(isSelected(myProjectsItem, pathname, searchParams, projectDetailContext)).toBe(false);
        expect(isSelected(publicResourcesItem, pathname, searchParams, projectDetailContext)).toBe(false);
    });

    it('matches scoped list pages by pathname and scope', () => {
        const listContext = { isOnProjectDetailPage: false, isProjectMember: null };

        expect(
            isSelected(
                publicResourcesItem,
                '/resources',
                new URLSearchParams('scope=public'),
                listContext
            )
        ).toBe(true);
        expect(
            isSelected(
                publicResourcesItem,
                '/datatypes',
                new URLSearchParams('scope=public'),
                listContext
            )
        ).toBe(false);
    });

    it('matches plain path items without scope', () => {
        const listContext = { isOnProjectDetailPage: false, isProjectMember: null };

        expect(isSelected(dashboardItem, '/dashboard', new URLSearchParams(), listContext)).toBe(true);
        expect(isSelected(dashboardItem, '/resources', new URLSearchParams(), listContext)).toBe(false);
    });
});
