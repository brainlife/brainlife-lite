import { matchPath } from 'react-router-dom';
import { ISidenavNavLink } from './Sidenav.types';

export type SidenavNavContext = {
    project: {
        isOnProjectDetailPage: boolean;
        isProjectMember: boolean | null;
    };
    resource: {
        isOnResourceDetailPage: boolean;
        isResourceMember: boolean | null;
    };
    app: {
        isOnAppDetailPage: boolean;
        isAppMember: boolean | null;
    };
    datatype: {
        isOnDatatypeDetailPage: boolean;
        isDatatypeMember: boolean | null;
    };
    publication: {
        isOnPublicationDetailPage: boolean;
        isPublicationMine: boolean | null;
    };
};

export const defaultSidenavNavContext: SidenavNavContext = {
    project: { isOnProjectDetailPage: false, isProjectMember: null },
    resource: { isOnResourceDetailPage: false, isResourceMember: null },
    app: { isOnAppDetailPage: false, isAppMember: null },
    datatype: { isOnDatatypeDetailPage: false, isDatatypeMember: null },
    publication: { isOnPublicationDetailPage: false, isPublicationMine: null },
};

function pathMatches(item: Pick<ISidenavNavLink, 'matchPath'>, pathname: string): boolean {
    if (!item.matchPath) {
        return false;
    }

    if (typeof item.matchPath === 'string') {
        return !!matchPath(item.matchPath, pathname);
    }

    return item.matchPath.some((path) => !!matchPath(path, pathname));
}

export function isSelected(
    item: Pick<ISidenavNavLink, 'matchPath' | 'matchScope'>,
    pathname: string,
    searchParams: URLSearchParams,
    navContext: SidenavNavContext
) {
    const {
        project: projectNavContext,
        resource: resourceNavContext,
        app: appNavContext,
        datatype: datatypeNavContext,
        publication: publicationNavContext,
    } = navContext;

    // SPECIAL CASES: highlight correct (My vs Public) side nav item when on detail page
    if (projectNavContext.isOnProjectDetailPage && item.matchScope && item.matchPath === '/projects') {
        if (projectNavContext.isProjectMember === null) {
            return false;
        }

        if (item.matchScope === 'mine') return projectNavContext.isProjectMember;
        return !projectNavContext.isProjectMember;
    }
    if (resourceNavContext.isOnResourceDetailPage && item.matchScope && item.matchPath === '/resources') {
        if (resourceNavContext.isResourceMember === null) {
            return false;
        }

        if (item.matchScope === 'mine') return resourceNavContext.isResourceMember;
        return !resourceNavContext.isResourceMember;
    }
    if (appNavContext.isOnAppDetailPage && item.matchScope && item.matchPath === '/apps') {
        if (appNavContext.isAppMember === null) {
            return false;
        }

        if (item.matchScope === 'mine') return appNavContext.isAppMember;
        return !appNavContext.isAppMember;
    }
    if (publicationNavContext.isOnPublicationDetailPage && item.matchScope && item.matchPath === '/publications') {
        if (publicationNavContext.isPublicationMine === null) {
            return false;
        }

        if (item.matchScope === 'mine') return publicationNavContext.isPublicationMine;
        return !publicationNavContext.isPublicationMine;
    }
    if (datatypeNavContext.isOnDatatypeDetailPage && item.matchScope && item.matchPath === '/datatypes') {
        if (datatypeNavContext.isDatatypeMember === null) {
            return false;
        }

        if (item.matchScope === 'mine') return datatypeNavContext.isDatatypeMember;
        return !datatypeNavContext.isDatatypeMember;
    }

    if (item.matchScope && item.matchPath) {
        if (pathMatches(item, pathname)) {
            return searchParams.get('scope') === item.matchScope;
        }
    }

    return pathMatches(item, pathname);
}
