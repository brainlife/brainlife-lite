import { matchPath } from 'react-router-dom';
import { ISidenavNavLink } from './Sidenav.types';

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
    projectNavContext: { isOnProjectDetailPage: boolean; isProjectMember: boolean | null }
) {
    if (projectNavContext.isOnProjectDetailPage && item.matchScope && item.matchPath === '/projects') {
        if (projectNavContext.isProjectMember === null) {
            return false;
        }

        if (item.matchScope === 'mine') {
            return projectNavContext.isProjectMember;
        }

        return !projectNavContext.isProjectMember;
    }

    if (item.matchScope && item.matchPath) {
        if (pathMatches(item, pathname)) {
            return searchParams.get('scope') === item.matchScope;
        }
    }

    return pathMatches(item, pathname);
}
