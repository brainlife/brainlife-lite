import { matchPath } from 'react-router-dom';

export function isSelected(matchPathArg: string | string[] | undefined, pathname: string) {
    if (!matchPathArg) {
        return false;
    }

    if (typeof matchPathArg === 'string') {
        return !!matchPath(matchPathArg, pathname);
    }

    return matchPathArg.some((path) => !!matchPath(path, pathname));
}
