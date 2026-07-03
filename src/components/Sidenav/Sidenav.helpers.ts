import { matchPath } from 'react-router-dom';
import { ISidenavNavLink } from './Sidenav.types';

export function isSelected(
    item: Pick<ISidenavNavLink, 'matchPath' | 'matchScope'>,
    pathname: string,
    searchParams: URLSearchParams,
    projectNavContext: { isOnProjectDetailPage: boolean; isProjectMember: boolean | null }
) {
    if (projectNavContext.isOnProjectDetailPage && item.matchScope) {
        if (projectNavContext.isProjectMember === null) {
            return false;
        }

        if (item.matchScope === 'mine') {
            return projectNavContext.isProjectMember;
        }

        return !projectNavContext.isProjectMember;
    }

    if (item.matchScope && item.matchPath) {
        const pathMatches =
            typeof item.matchPath === 'string'
                ? !!matchPath(item.matchPath, pathname)
                : item.matchPath.some((path) => !!matchPath(path, pathname));

        if (pathMatches) {
            return searchParams.get('scope') === item.matchScope;
        }
    }

    if (!item.matchPath) {
        return false;
    }

    if (typeof item.matchPath === 'string') {
        return !!matchPath(item.matchPath, pathname);
    }

    return item.matchPath.some((path) => !!matchPath(path, pathname));
}
